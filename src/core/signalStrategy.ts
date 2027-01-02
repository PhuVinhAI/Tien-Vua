import type { Action, Side, State } from './model.ts'
import { tileColor } from './orders.ts'
import type { Strategy } from './strategies.ts'
import {
  followingColor,
  guarding,
  guards,
  hasTuSac,
  heldColors,
  markColor,
  onColor,
  oneStepCells,
  relayMark,
  relayTargets,
  tsForms,
} from './tuSac.ts'

const lanes = (side: number) => [0, 1, 2, 3].map((i) => i + 4 * side)
const available = (s: State, lane: number, tier: number) =>
  s.men[lane].n >= tier && !(s.men[lane].used & (1 << tier))
const chargedByFormation = new Set([
  'TS-V:0',
  'TS-D:0',
  'TS-D:1',
  'TS-D:2',
  'TS-H:1',
  'TS-A:0',
  'TS-B:0',
  'TS-D-VS:1',
  'TS-D-VS:2',
  'TS-H-VS:1',
])
const opensRelay = new Set(['TS-V:1', 'TS-A:1', 'TS-B:1', 'TS-X:1', 'TS-X-VS:1'])

export function signalShape(s: State, side: Side) {
  if (!hasTuSac(s.teams[side])) return 0
  const pos = (i: number) => s.men[i].p
  const home = lanes(side)
  const mark = relayMark(s, side)
  const color = mark ? markColor(mark) : -1
  const foes = mark ? relayTargets(s.men, mark) : []
  const vulnerable = foes.some((i) => pos(i) >= 3)
  const colors = heldColors(pos, home)
  let score = 0
  for (const i of home) {
    const u = s.men[i]
    if (u.p >= 5) continue
    const friends = home.filter((j) => j !== i && pos(j) < 5)
    const own = tileColor(i, u.p)
    switch (u.id) {
      case 'TS-V':
        if (
          foes.length &&
          available(s, i, 2) &&
          friends.some(
            (j) => guarding(pos(j)) && s.men[j].n < 3 && (u.form || onColor(pos, j, color)),
          )
        )
          score += vulnerable ? 42 : 20
        if (u.form === tsForms.divine && s.tsMandate?.lane === i)
          score += 12 * colors.size + (s.tsMandate.pre !== undefined ? 38 : 0)
        break
      case 'TS-D':
        if (
          !u.f &&
          friends.some(
            (j) =>
              s.men[j].n < 3 && oneStepCells(pos(j)).some((cell) => tileColor(j, cell) === own),
          )
        )
          score += 13
        break
      case 'TS-X':
        if (
          foes.length &&
          guarding(u.p) &&
          (own === color || (u.form === tsForms.archer && followingColor(own) === color))
        )
          score += available(s, i, 2) ? (vulnerable ? 46 : 23) : 10
        break
      case 'TS-H':
        if (guarding(u.p) && (!u.f || available(s, i, 2)))
          score += friends.some((j) => pos(j) >= 3 && onColor(pos, j, own)) ? 16 : 0
        break
    }
  }
  return score + colors.size * 3
}

export function signalPlan(s: State, a: Action, side: Side) {
  if (!hasTuSac(s.teams[side])) return 0
  const home = lanes(side)
  if (a.kind === 'promote')
    return a.form.startsWith('TS-') ? (a.form === tsForms.emperor ? 200 : 13) : 0
  if (a.kind === 'move') {
    const destination = s.men[a.i].p + a.n
    if (!guarding(destination)) return 0
    if (a.i >> 2 !== side) {
      const color = tileColor(a.i, destination)
      const pos = (i: number) => s.men[i].p
      const ready = home.some(
        (i) => (s.men[i].id === 'TS-V' || s.men[i].id === 'TS-X') && available(s, i, 2),
      )
      return guards(pos, home, color) &&
        lanes(1 - side).some((i) => i !== a.i && onColor(pos, i, color))
        ? ready
          ? 22
          : 8
        : 0
    }
    return 3 * heldColors((i) => (i === a.i ? destination : s.men[i].p), home).size
  }
  if (a.kind !== 'cast' || !a.code.startsWith('TS-')) return 0
  if (a.relay) return 15 + a.hits.filter((i) => s.men[i].p >= 3).length * 7
  if (opensRelay.has(a.code)) {
    const target = a.hits[0]
    const hues = tileColor(target, s.men[target].p + 1)
    const alternate = lanes(1 - side).some(
      (i) => i !== target && onColor((j) => s.men[j].p, i, hues),
    )
    return alternate && guards((i) => s.men[i].p, home, hues) ? 17 : 4
  }
  if (chargedByFormation.has(a.code))
    return a.a.reduce((n, i) => n + (s.men[i].n === 1 || s.men[i].n === 2 ? 8 : 0), 4)
  if (s.ask === 'block') return 12 + a.a.filter((i) => s.men[i].p >= 3).length * 8
  if (a.code === 'TS-D:0L' || a.code === 'TS-X:0') return 9
  return a.hits.length * 4
}

export function signalThrone(s: State, side: number, i: number) {
  const king = s.men[i]
  const pos = (j: number) => s.men[j].p
  const home = lanes(side)
  const colors = heldColors(pos, home)
  if (king.form === tsForms.holy) {
    const shade = tileColor(i, king.p)
    return 94 + home.filter((j) => j !== i && onColor(pos, j, shade)).length * 15
  }
  return (
    125 + colors.size * 14 + (s.tsMandate?.pre !== undefined && s.tsMandate.lane === i ? 33 : 0)
  )
}

export function signalStrategy(): Strategy {
  return {
    width: 5,
    depth: 6,
    extend(s, a) {
      if (a.kind === 'move') return guarding(s.men[a.i].p + a.n)
      return (
        a.kind === 'promote' ||
        (a.kind === 'cast' && (!a.hits.length || !!a.relay || opensRelay.has(a.code) || !!s.ask))
      )
    },
    shape: signalShape,
    plan: signalPlan,
  }
}
