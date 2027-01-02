// Vault lineups can combine any implemented units. Evaluate the actual bridge
// positions and events, without assuming which colour or slot holds a role.
import type { Engine } from './engine.ts'
import type { Action, Side, State } from './model.ts'
import { signalPlan, signalShape } from './signalStrategy.ts'
import { tidePlan, tideValue } from './tideStrategy.ts'
import { lamHaiPlan, lamHaiValue } from './lamHaiStrategy.ts'
import { hasLamHai } from './lamHai.ts'
import { phucBaoPlan, phucBaoValue } from './phucBaoStrategy.ts'
import { xungPhongPlan, xungPhongShape } from './xungPhongStrategy.ts'
import { lienTranPlan, lienTranShape } from './lienTranStrategy.ts'
import { thuThanhPlan, thuThanhShape } from './thuThanhStrategy.ts'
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
    plan(s, a, t) {
      if (a.kind === 'gift') return s.men[a.i].n === 2 ? 5 : 0
      const xp = xungPhongPlan(s, a, cards)
      const lt = lienTranPlan(s, a, t)
      const tc = thuThanhPlan(s, a, t, cards)
      const ts = signalPlan(s, a, t)
      const ht = tidePlan(s, a)
      const lh = lamHaiPlan(s, a)
      if (a.kind !== 'cast') return xp + lt + tc + ts + ht + lh
      // Prefer spending short-lived opportunities before changing the row.
      const timely = a.i >= 0 && (s.men[a.i].l || s.men[a.i].fallen)
      return (
        xp +
        lt +
        tc +
        ts +
        (timely ? 4 : 0) +
        Math.max(0, a.hits.length - 1) * 5 +
        (s.ask === 'block' ? 5 : 0) +
        ht +
        lh +
        phucBaoPlan(s, a, cards)
      )
    },
    shape(s, t) {
      const home = indices[t]
      let v = signalShape(s, t)
      if (s.teams[t].some((id) => id.startsWith('HT-'))) v += tideValue(s, home)
      if (hasLamHai(s.teams[t])) v += lamHaiValue(s, t, home)
      if (s.teams[t].some((id) => id.startsWith('PB-'))) v += phucBaoValue(s, t, home)
      if (s.teams[t].some((id) => id.startsWith('XP-'))) v += xungPhongShape(s, t, cards)
      v += lienTranShape(s, t) + thuThanhShape(s, t)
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
    if (a.i === origin && !a.relay) continue
    // A Vương Lệnh has no public source lane. Do not mistake the same
    // king's other skill for a different unit.
    if (first.kind === 'cast' && !a.relay && a.code.split(':')[0] === first.code.split(':')[0])
      continue
    yield { before: s, action: a, risk }
  }
}
