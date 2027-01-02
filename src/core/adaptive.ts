// Vault lineups can combine any implemented units. Evaluate the actual bridge
// positions and events, without assuming which colour or slot holds a role.
import type { Engine } from './engine.ts'
import type { Action, Side, State } from './model.ts'
import { signalValue } from './signalStrategy.ts'
import { tidePlan, tideValue } from './tideStrategy.ts'
import { lamHaiPlan, lamHaiValue } from './lamHaiStrategy.ts'
import { phucBaoPlan, phucBaoValue } from './phucBaoStrategy.ts'
import { tileColor } from './orders.ts'
import { xungPhongPlan, xungPhongShape } from './xungPhongStrategy.ts'
import type { Strategy } from './strategies.ts'

export function adaptiveStrategy({ cards, indices }: Engine): Strategy {
  return {
    width: 5,
    depth: 6,
    extend(s, a, t) {
      if (a.kind === 'move') return a.i >> 2 !== t && s.men[a.i].p + a.n < 5
      if (a.kind === 'gift' || a.kind === 'promote' || a.kind === 'banish' || a.kind === 'swim')
        return true
      return a.kind === 'cast' && !a.hits.length && !s.ask
    },
    plan(s, a) {
      if (a.kind === 'gift') return s.men[a.i].n === 2 ? 5 : 0
      const xp = s.xpRules ? xungPhongPlan(s, a, cards) : 0
      if (a.kind !== 'cast') return xp
      // Prefer spending short-lived opportunities before changing the row.
      const timely = a.i >= 0 && (s.men[a.i].l || s.men[a.i].fallen)
      return (
        xp +
        (timely ? 4 : 0) +
        Math.max(0, a.hits.length - 1) * 5 +
        (s.ask === 'block' ? 5 : 0) +
        tidePlan(s, a) +
        lamHaiPlan(s, a) +
        phucBaoPlan(s, a, cards)
      )
    },
    shape(s, t) {
      const home = indices[t],
        away = indices[1 - t],
        m = s.men
      const ours = [0, 0, 0, 0, 0],
        theirs = [0, 0, 0, 0, 0]
      let backs = 0,
        lined = 0,
        paired = 0,
        pressure = 0,
        targets = 0
      for (const i of away) {
        const p = m[i].p
        if (p > 4) continue
        if (++theirs[p] === 2) pressure += p + 1
        if (p > 0) targets++
      }
      for (const i of home) {
        const u = m[i]
        if (u.p > 4) continue
        if (++ours[u.p] === 2 && u.p) paired++
        if (u.p && u.p === m[i ^ 4].p) lined++
        if (u.d === 'back') backs++
      }
      let v = 0
      for (const i of home) {
        const u = m[i],
          p = u.p,
          op = m[i ^ 4]
        // Promoted rulers already receive their own positional score in throne().
        if (p > 4 || u.form || (s.xpRules && u.id.startsWith('XP-'))) continue
        const ready = (b: number) => u.n >= b && !(u.used & (1 << b))
        const order = !u.f && !s.orders[t]
        const ult = u.n === 3 && !s.ult[t]
        const last = s.main >= 0 && s.main >> 2 !== t && m[s.main].p < 5
        switch (u.id) {
          case 'TS-V':
          case 'TS-X':
          case 'TS-D':
          case 'TS-H':
            v += signalValue(s, i, home, away)
            break
          case 'XP-V':
            if (ready(2)) v += pressure * 4
            if (ult && lined >= 2) v += 62
            break
          case 'LT-V':
            if (paired && order) v += 19
            if (ready(1) && theirs[p]) v += 9
            if (p && ours[p] > 1 && ready(3)) v += 19
            if (ult && p && theirs[p] >= 2) v += 68
            break
          case 'TC-V':
            if (order && ours[3] + ours[4]) v += 12
            if (ult && !p && ours[4] >= 2) v += 68
            break
          case 'XP-K':
            if (last && !u.f) v += 11
            if (last && s.steps === 2 && ready(2)) v += 15
            break
          case 'XP-G':
            if (op.p < 5 && (!u.f || ready(1) || ready(2) || ready(3)))
              v += op.p * 3 + (op.known && cards[op.id].king ? 15 : 0)
            break
          case 'XP-T':
            if (
              u.l &&
              home.some((j) => i !== j && m[j].p < 5 && m[j].n < 3 && m[j].p === m[j ^ 4].p)
            )
              v += 12
            break
          case 'LT-C':
            if (ready(1) && ours[2] && theirs[2]) v += 12
            break
          case 'LT-H':
            if (p && ours[p] > 1 && ready(1)) v += 6
            break
          case 'LT-P':
            if (ready(2) || u.l) v += pressure * 4
            break
          case 'TC-L':
            if (!u.f || ready(2)) v += ours[3] + ours[4] ? 23 : 14
            break
          case 'TC-S':
            if (ready(1) && home.some((j) => i !== j && m[j].d === 'swap' && m[j].n < 3)) v += 9
            break
          case 'TC-C':
            if (backs && targets && !u.f) v += 22
            if (ready(3) && backs && ours[0] >= 2) v += targets * 8
            if (ready(2) && away.some((j) => m[j].p > p && m[j].p < 5)) v += 9
            break
          case 'HB1-QS':
            if (pressure && (u.l || ready(1) || ready(3))) v += Math.min(13, pressure * 3)
            break
          case 'HB1-HV':
            if (ours[p] > 1 && ready(2)) v += 16
            if (p && ours[p] > 1 && ready(1)) v += 8
            break
          case 'HB1-CK': {
            const linked = (x: number) => m[x].p < 5 && tileColor(i, p) === tileColor(x, m[x].p)
            const partners = home.filter((x) => x !== i && linked(x))
            if (p && ready(1) && partners.some((x) => m[x].n < 3)) v += 9
            if (ready(2) && away.some((x) => linked(x) && m[x].n)) v += 14
            if (ready(3) && op.p < 5 && partners.filter((x) => m[x ^ 4].p < 5).length >= 2) v += 43
            break
          }
          case 'HB1-DK':
            if (backs && ready(2)) v += 9
            if (backs && last && ready(3)) v += 18
            break
        }
      }
      if (s.teams[t].some((id) => id.startsWith('HT-'))) v += tideValue(s, home)
      if (s.teams[t].some((id) => id.startsWith('LH-'))) v += lamHaiValue(s, t, home)
      if (s.teams[t].some((id) => id.startsWith('PB-'))) v += phucBaoValue(s, t, home)
      if (s.xpRules && s.teams[t].some((id) => id.startsWith('XP-')))
        v += xungPhongShape(s, t, cards)
      return v
    },
  }
}

// Estimate the *opportunity* to chain into another piece before pruning.
// A simulated pass is conditional. The regular search also explores refusals,
// and every real decision starts again from a freshly masked view.
export function* partnerPlays(
  E: Engine,
  next: State,
  first: Action,
  me: Side,
  turn: number,
  existing: Set<string>,
) {
  if (
    next.turn !== turn ||
    next.won >= 0 ||
    first.kind === 'pass' ||
    first.kind === 'open' ||
    first.kind === 'allow' ||
    first.kind === 'decree'
  )
    return
  const simulate = (s: State, a: Action) => E.step(s, a, undefined, undefined, false)
  let s = next
  let risk = 1
  if (s.ask === 'block' && s.at !== me) {
    const responses = E.legal(s)
    if (responses.some((a) => a.kind === 'cast')) risk = 0.22
    else if (responses.some((a) => a.kind === 'swim')) risk = 0.55
    else if (s.seals[s.at]) risk = 0.73
    s = simulate(s, { kind: 'allow' })
  }
  if (s.ask || s.won >= 0 || s.phase === 'move' || s.phase === 'open') return
  if (s.at !== me) {
    if (s.pass) return
    const replies = E.legal(s)
    if (replies.length > 1) risk *= 0.8
    s = simulate(s, { kind: 'pass' })
  }
  if (s.at !== me || s.ask || s.turn !== turn) return
  const origin = first.kind === 'cast' ? first.i : -2
  for (const a of E.legal(s)) {
    if (a.kind !== 'cast' || existing.has(E.actionKey(a))) continue
    // A newly planted flag can immediately unlock another tier on its own lane.
    const flagChain = first.code === 'HB1-CK:0' && a.i === origin
    if (!flagChain && a.i === origin) continue
    // A Vương Lệnh has no public source lane. Do not mistake the same
    // king's other skill for a different unit.
    if (!flagChain && first.kind === 'cast' && a.code.split(':')[0] === first.code.split(':')[0])
      continue
    yield { before: s, action: a, risk }
  }
}
