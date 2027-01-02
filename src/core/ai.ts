// Search is shared by the Web Worker and the cooperative main-thread fallback.
import { palette, sameShade, shade, spreadColors } from './tileFormation.ts'
import { activeFields, coversSide, terrainOf } from './fieldEffects.ts'
import type { Action, Man, Masked, Side, State } from './model.ts'
import type { Engine } from './engine.ts'
import { observationWorlds } from './observations.ts'
import { createProfiles, type BotProfile, type Strategy } from './strategies.ts'
import { adaptiveStrategy, partnerPlays } from './adaptive.ts'
import { stormPressure } from './phucBaoStrategy.ts'
import { stormOf } from './weather.ts'
import { neighboringBridges } from './skills/deckPB.ts'
import type { Difficulty } from './difficulty.ts'
import { attackRoads, isVoSong, legacyXpUnit, mandateTarget, xpForms } from './xungPhong.ts'
export type { Profile, BotProfile } from './strategies.ts'

export interface Decision {
  action: Action
  nodes: number
  worlds: number
  depth?: number
  choices?: [string, number][]
}
type Search<T> = Generator<void, T, unknown>

export function createStrategists(E: Engine) {
  const { cards, indices, legal, actionKey } = E
  const step = (s: State, a: Action) => E.step(s, a, undefined, undefined, false)
  const generals = { ...createProfiles(E), custom: adaptiveStrategy(E) }
  const isKing = (m: Man) => cards[m.id].king
  const progress = [0, 8, 17, 31, 54, 82, 103]
  const front = (s: State, t: number) => indices[t].find((i) => s.men[i].p < 5 && isKing(s.men[i]))
  const crisis = (s: State, t: number) => {
    if (s.seals[t]) return false
    const king = front(s, t)
    return king !== undefined && s.men[king].p >= 2
  }
  function orderValue(s: State, t: number) {
    // Score only the side that can actually be pushed. The mover may choose
    // the safest friendly piece or the most vulnerable enemy on that side.
    let best = -Infinity
    for (const i of E.pushTargets(s)) {
      const x = s.men[i],
        a = i >> 2,
        near = x.p >= 3
      const fall = near ? (isKing(x) ? (s.seals[a] ? 114 : 440) : 59) : x.p === 2 ? 25 : 11
      best = Math.max(best, (a === t ? -1 : 1) * fall)
    }
    return best === -Infinity ? 0 : best * (s.phase === 'move' ? 1 : 0.73)
  }
  // Value the current form, not the forfeited stock of Lực. Evaluate
  // only geometry and the identifications available to this sampled world.
  function throne(s: State, t: number, i: number) {
    const men = s.men,
      king = men[i]
    const enemies = indices[1 - t].filter((k) => men[k].p < 5)
    const home = indices[t].filter((k) => men[k].p < 5)
    const p = (k: number) => men[k].p
    const charged = king.n === 3 && !s.ult[t]
    switch (king.form) {
      case xpForms.holy:
        return 84 + attackRoads(s, cards, i).length * 14
      case xpForms.divine:
        return (
          128 +
          attackRoads(s, cards, i).length * 15 +
          (mandateTarget(s, cards, i) === undefined ? 0 : 68)
        )
      case xpForms.emperor:
        return 900
      case 'XP-A': {
        const prey = enemies.find((k) => enemies.every((j) => j === k || p(j) < p(k)))
        return (
          115 +
          (prey === undefined
            ? 0
            : (men[prey].f ? 26 : 12) +
              (charged && p(prey) === king.p + 1 && isKing(men[prey]) ? 88 : 0))
        )
      }
      case 'XP-B':
        return (
          118 +
          enemies.filter((k) => p(k) && enemies.some((j) => j !== k && p(k) === p(j))).length * 16
        )
      case 'LT-A': {
        const pairs = home.filter((k) => p(k) === p(k ^ 4) && p(k) > 0)
        return 108 + pairs.length * 21 + (pairs.length >= 3 && charged ? 72 : 0)
      }
      case 'LT-B':
        return (
          123 +
          new Set(home.filter((k) => p(k) + p(k ^ 4) === 4).map(p)).size * 18 +
          enemies.filter((k) => p(k) <= 1).length * (charged ? 13 : 3)
        )
      case 'TS-A': {
        const gathered = home.filter((k) => sameShade(p, k, i))
        const pressure = enemies.filter((k) => sameShade(p, k, i)).length
        return (
          102 +
          11 * gathered.length +
          10 * pressure +
          (charged && p(i ^ 4) < 5 && gathered.filter((k) => p(k ^ 4) < 5).length >= 3 ? 60 : 0)
        )
      }
      case 'TS-B': {
        const formation = charged ? spreadColors(p, home, 'all') : undefined
        const volley = !formation
          ? 0
          : formation.size === 4
            ? 62
            : enemies.reduce(
                (score, k) => score + (formation.has(shade(p, k)) ? (p(k) >= 3 ? 16 : 7) : 0),
                0,
              )
        return 91 + 13 * palette(p, home).size + volley
      }
      case 'TC-A':
        return (
          109 +
          home.filter((k) => p(k) > king.p).length * 16 +
          (charged ? home.filter((k) => p(k) < king.p).length * 16 : 0)
        )
      case 'TC-B':
        return 92 + (4 - home.length) * 24 + (!s.seals[t] && charged && home.length === 1 ? 56 : 0)
      case 'HT-A':
        return 106 + home.filter((k) => k !== i && p(k) === 3).length * 14 + (charged ? 16 : 0)
      case 'HT-B':
        return 108 + home.filter((k) => k !== i && p(k) >= 3 && p(k ^ 4) < 5).length * 15
      case 'LH-F1': {
        const water = terrainOf(s, i < 4 ? 0 : 1) === 'water'
        const nearEdge = home.filter((k) => p(k) >= 3 && p(k ^ 4) > 0 && p(k ^ 4) < 5)
        const paired = nearEdge.some((k) => nearEdge.some((j) => j !== k && p(j) === p(k)))
        return 101 + (water ? 10 : 0) + (water && charged && paired ? 55 : 0)
      }
      case 'LH-F2':
        return (
          103 +
          (p(i) >= 2 && p(i ^ 4) >= 2 && p(i ^ 4) < 5 ? 14 : 0) +
          (charged &&
          p(i) >= 3 &&
          p(i ^ 4) >= 3 &&
          p(i ^ 4) < 5 &&
          enemies.filter((j) => p(j) >= 3).length >= 2
            ? 51
            : 0)
        )
      case 'PB-F1': {
        const brink = enemies.filter((k) => p(k) >= 3)
        const pair = brink.some((k) => brink.some((j) => neighboringBridges(k, j)))
        return 79 + (stormOf(s) ? 14 + 9 * brink.length + (pair && charged ? 26 : 0) : 0)
      }
      case 'PB-F2': {
        const linked = home.filter((k) => p(k) >= 2 && p(k) <= 3 && p(k ^ 4) >= 2 && p(k ^ 4) < 5)
        const pair = linked.some((k) => linked.some((j) => j !== k && p(k) === p(j)))
        return (
          86 +
          (terrainOf(s, i < 4 ? 0 : 1) === 'water'
            ? 12 + 7 * linked.length + (pair && charged ? 35 : 0)
            : 0)
        )
      }
      default:
        return 0
    }
  }
  function material(s: State, t: number) {
    const seals = s.seals[t],
      m = s.men
    let v = [0, 161, 269, 356][seals]
    for (const i of indices[t]) {
      const x = m[i],
        king = isKing(x)
      if (x.p < 5 && isVoSong(x.form)) v += x.usedUltimate ? 24 : 43
      if (king) {
        v -= progress[x.p] * (seals ? 1.48 : 3.7)
        v += x.n * 22 + (x.n === 3 ? 15 : 0) + (x.known ? 0 : 27) + (!x.f ? 24 : 0)
        if (!seals && x.p === 4) v -= 70
        if (s.ult[t]) v -= 9
        if (x.form) v += throne(s, t, i)
        continue
      }
      if (x.p >= 5) {
        v -= x.p === 6 ? 91 : 77
        if (x.p === 5 && x.n === 3 && cards[x.id].skills[3].type === 'V') v += 44
        if (x.r === 3 && cards[x.id].skills[3].type === 'R') v += 25
        continue
      }
      v -= progress[x.p] * 0.84
      v += x.n * 18 + (x.n >= 2 ? 8 : 0) + (x.f ? 0 : 12) + (x.known ? 0 : 5)
      const first = (!s.xpRules ? (legacyXpUnit(x.id) ?? cards[x.id]) : cards[x.id]).skills[0]
      if (x.l && (first.reveal || first.type === 'L')) v += 12
    }
    return v
  }
  function evaluate(s: State, me: Side, gen: Strategy) {
    if (s.won >= 0) return s.won === 2 ? 0 : s.won === me ? 20000 : -20000
    let v = material(s, me) - material(s, 1 - me)
    const storm = stormOf(s)
    if (storm) v += stormPressure(s, me, storm.remaining, cards)
    if (s.fields?.length) {
      for (const side of [0, 1] as const) {
        const tides = activeFields(s).filter(
          (field) => field.id === 'flood' && coversSide(field, side),
        )
        if (!tides.length || terrainOf(s, side) !== 'water') continue
        for (const i of indices[side]) {
          const p = s.men[i].p
          if (p < 5 && tides.every((field) => !(field.spent & (1 << i))))
            v += (side === me ? 1 : -1) * (p >= 2 ? 9 : 4)
        }
      }
    }
    if (s.phase !== 'open') {
      const mover = s.phase === 'post' ? 1 - s.who : s.who
      v += (mover === me ? 1 : -1) * orderValue(s, mover)
    }
    if (s.ask === 'gift') v += s.at === me ? 21 : -21
    return v + gen.shape(s, me) + (s.at === me ? 2 : -2)
  }
  // Enumerate legal colour assignments using only the public roster and previously seen identities.
  function worlds(masked: Masked, me: Side): State[] {
    return observationWorlds(masked, indices, me)
  }
  function useful(s: State, a: Action): boolean {
    if (a.kind !== 'reset') return true
    const u = s.men[a.i]
    if (a.kind === 'reset')
      return u.p > 0 || u.f || u.used !== 0 || u.n !== 0 || (isKing(u) && s.orders[s.at])
    return true
  }
  function* search(
    masked: Masked,
    profile: BotProfile,
    effort = 1,
    difficulty: Difficulty = 'hard',
  ): Search<Decision> {
    // Only the limit changes with hardware. Difficulty is a separate player choice.
    if (difficulty === 'normal') effort = Math.min(effort, 0.16)
    const me = masked.at,
      gen = generals[profile],
      list = worlds(masked, me),
      first = list[0]
    const options = legal(first).filter((a) => useful(first, a))
    if (!options.length) throw Error('Không còn nước hợp lệ.')
    if (options.length === 1) return { action: options[0], nodes: 1, worlds: list.length }
    // Try an alternative when a push or charge transfer has brought the game back to the same position.
    // Terminal wins and forced moves keep their original priority.
    const repetitionPenalty = (a: Action) => {
      if (a.kind === 'cast' && masked.recentCasts?.includes(E.castSignature(masked, a))) return 500
      if (a.kind !== 'move' || !masked.recent) return 0
      const key = E.moveSignature(masked, a)
      const last = masked.recent.lastIndexOf(key)
      return last < 0 ? 0 : 500 + last * 12
    }
    let nodes = 0
    function expand(s: State, a: Action) {
      nodes++
      let next = step(s, a)
      // An unopposed declaration or mandatory pass is not a strategic ply.
      for (let n = 0; n < 6 && next.won < 0; n++) {
        if (next.ask === 'block' && next.seals[next.at] > 0) break
        if (
          !next.ask &&
          (next.phase === 'move' ||
            next.phase === 'open' ||
            (next.at === next.who && next.seals[next.at]))
        )
          break
        const allowed = legal(next)
        if (allowed.length !== 1) break
        next = step(next, allowed[0])
      }
      return next
    }
    function preview(s: State) {
      if (s.won >= 0 || s.ask !== 'block') return evaluate(s, me, gen)
      const ok = evaluate(step(s, { kind: 'allow' }), me, gen)
      let best = ok
      for (const a of legal(s)) {
        if (a.kind === 'allow') continue
        const score = evaluate(step(s, a), me, gen)
        best = s.at === me ? Math.max(best, score) : Math.min(best, score)
      }
      return best
    }
    function* look(
      s: State,
      d: number,
      alpha: number,
      beta: number,
      extra: boolean,
    ): Search<number> {
      if (s.won >= 0) return s.won === 2 ? 0 : (s.won === me ? 1 : -1) * (20000 + 100 * d)
      if (nodes >= limit) {
        incomplete = true
        return preview(s)
      }
      if (d <= 0) return preview(s)
      const max = s.at === me,
        sign = max ? 1 : -1
      const actions = legal(s).filter((a) => useful(s, a))
      if (!actions.length) return preview(s)
      const ranked: { a: Action; x: State; v: number; order: number }[] = []
      for (const a of actions) {
        if ((nodes & 15) === 0) yield
        const x = expand(s, a)
        const v = preview(x),
          hint = max ? gen.plan(s, a, me) : 0
        ranked.push({ a, x, v, order: v * sign + hint })
      }
      ranked.sort((a, b) => b.order - a.order)
      const width = s.ask ? ranked.length : Math.min(ranked.length, d >= 3 ? gen.width : 3)
      const shortlist = ranked.slice(0, width)
      const wait = ranked.find((r) => r.a.kind === 'pass' || r.a.kind === 'allow')
      if (wait && !shortlist.includes(wait)) shortlist.push(wait)
      let val = max ? -Infinity : Infinity
      for (const r of shortlist) {
        let sc = r.v
        const follow = extra && max && gen.extend(s, r.a, me)
        if (s.ask === 'block' || d > 1 || follow)
          sc = yield* look(
            r.x,
            d - (s.ask === 'block' || follow ? 0 : 1),
            alpha,
            beta,
            extra && !follow,
          )
        if (incomplete) return sc
        if (Math.abs(sc) < 10000) sc = sc * 0.94 + r.v * 0.06
        if (max) {
          val = Math.max(val, sc)
          alpha = Math.max(alpha, val)
        } else {
          val = Math.min(val, sc)
          beta = Math.min(beta, val)
        }
        if (beta <= alpha) break
      }
      return val
    }
    let limit = Infinity,
      incomplete = false
    // The beginner opponent uses its own formation priorities and the immediate result.
    // It expects an attack to land and never looks ahead to an opponent's counter.
    // Deterministic variety is based entirely on public turn data.
    if (difficulty === 'easy') {
      const sample = list.slice(
        0,
        Math.max(1, indices[1 - me].filter((i) => masked.men[i].id === null).length),
      )
      const ranked: { action: Action; score: number }[] = []
      for (const a of options) {
        let score = 0
        for (const w of sample) {
          if ((nodes & 15) === 0) yield
          const next = expand(w, a)
          const end = next.ask === 'block' ? step(next, { kind: 'allow' }) : next
          score += (evaluate(end, me, gen) + gen.plan(w, a, me)) / sample.length
        }
        if (Math.abs(score) < 10000) score -= repetitionPenalty(a)
        ranked.push({ action: a, score })
      }
      ranked.sort((x, y) => y.score - x.score)
      // Leave close tactical alternatives in play. Never skip a forced win.
      const best = ranked[0].score
      const candidates = ranked.slice(0, 3).filter((r) => r.score >= best - 72)
      const seed = masked.turn * 7 + (masked.cmd + 1) * 3 + masked.main + 1 + options.length
      const pick = best > 19000 ? 0 : seed % candidates.length
      return {
        action: candidates[pick].action,
        nodes,
        worlds: sample.length,
        depth: 1,
        choices: ranked.map((r) => [actionKey(r.action), Math.round(r.score)]),
      }
    }
    const choices = options.map((a) => ({ a, fast: 0, base: 0, deep: 0, score: 0 }))
    // One balanced rotation of unknown enemy IDs suffices for move ordering.
    // Score the declaration itself over the full list as before.
    const hidden = indices[1 - me].filter((i) => !masked.men[i].id).length
    const probes = Math.max(1, hidden)
    const existing =
      profile === 'custom' ? new Set(options.filter((a) => a.kind === 'cast').map(actionKey)) : null
    for (const c of choices) {
      for (let index = 0; index < list.length; index++) {
        const world = list[index]
        if ((nodes & 15) === 0) yield
        const x = expand(world, c.a)
        let score = preview(x)
        const hint = gen.plan(world, c.a, me)
        if (c.a.kind === 'decree') score -= 5
        if (c.a.kind === 'reset') score -= 6
        c.fast += score / list.length
        c.base += hint / list.length
        if (existing && index < probes) {
          let bonus = 0
          for (const link of partnerPlays(E, x, c.a, me, world.turn, existing)) {
            if ((nodes & 15) === 0) yield
            const end = expand(link.before, link.action)
            const projected = preview(end)
            const gain = projected - evaluate(link.before, me, gen)
            const forced = projected > 19000 && link.risk === 1 && hidden === 0
            // Never credit an entire win for a line the opponent may interrupt.
            bonus = Math.max(bonus, link.risk * Math.min(forced ? 200 : 110, gain * 0.42))
          }
          c.base += bonus / probes
        }
      }
    }
    choices.sort((a, b) => b.fast + b.base - (a.fast + a.base))
    const shortlist = choices.slice(0, effort < 0.25 ? 4 : 9)
    for (const c of choices)
      if (['allow', 'pass'].includes(c.a.kind) && !shortlist.includes(c)) shortlist.push(c)
    const n = Math.min(
      list.length,
      Math.max(1, hidden) * (effort > 0.6 && options.length <= 4 ? 2 : 1),
    )
    const depth = effort < 0.25 ? 2 : effort < 0.7 ? 4 : gen.depth
    const per = Math.max(45, Math.floor((effort * 25600) / (shortlist.length * n)))
    for (const cand of shortlist) {
      for (let k = 0; k < n; k++) {
        const w = list[k],
          start = expand(w, cand.a)
        // Give each candidate and each hidden assignment its own budget.
        limit = nodes + per
        let val = preview(start)
        const horizon =
          depth +
          (gen.extend(w, cand.a, me) ? 1 : 0) +
          (effort > 0.7 && (crisis(w, me) || crisis(w, 1 - me)) ? 1 : 0)
        for (let h = 1; h < horizon; h++) {
          incomplete = false
          const v = yield* look(start, h, -Infinity, Infinity, h >= 2)
          if (incomplete) break
          val = v
          if (Math.abs(v) > 19000) break
        }
        cand.deep += val / n
      }
      const exact = Math.abs(cand.fast) > 19000
      cand.score = exact
        ? cand.fast * 1.5 + 0.01 * cand.deep
        : cand.deep * 0.72 + cand.fast * 0.28 + cand.base * 0.57
      if (Math.abs(cand.score) < 10000) cand.score -= repetitionPenalty(cand.a)
      if (cand.a.kind === 'reset' || cand.a.kind === 'decree') cand.score -= 4
    }
    shortlist.sort((a, b) => b.score - a.score)
    const best = shortlist[0]
    return {
      action: best.a,
      nodes,
      worlds: list.length,
      depth,
      choices: shortlist.map((c) => [actionKey(c.a), Math.round(c.score)]),
    }
  }
  function think(...args: Parameters<typeof search>): Decision {
    const task = search(...args)
    let part
    do {
      part = task.next()
    } while (!part.done)
    return part.value
  }
  return { think, worlds, search }
}
