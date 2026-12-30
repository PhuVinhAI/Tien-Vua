import type { State } from './model.ts'
import { tileColor } from './orders.ts'
import type { Strategy } from './strategies.ts'
import { gathering, palette, sameShade, shade, spreadColors } from './tileFormation.ts'
import { canRespondWithDiemSac } from './skills/deckTS.ts'

// The same score is used by the dedicated pilot and by mixed lineups. Only
// positions, known resources and our own units matter for color combinations.
export function signalValue(s: State, i: number, home: number[], away: number[]) {
  const actor = s.men[i],
    p = (k: number) => s.men[k].p
  if (actor.form || p(i) > 4) return 0
  const linked = home.filter((j) => j !== i && sameShade(p, i, j))
  const targets = away.filter((j) => sameShade(p, i, j))
  const ready = (b: number) => actor.n >= b && !(actor.used & (1 << b))
  switch (actor.id) {
    case 'TS-V': {
      const ultimate = !s.ult[i >> 2] && actor.n === 3
      const colors = palette(p, home)
      const covered = away.filter((j) => colors.has(shade(p, j)))
      const attacks = palette(p, covered).size
      const formation = ultimate ? spreadColors(p, home) : undefined
      const volley = !formation
        ? 0
        : formation.size === 4
          ? 66
          : covered.reduce((score, j) => score + (p(j) === 4 ? 15 : 7), 0)
      const canRespond =
        s.who !== i >> 2 &&
        canRespondWithDiemSac(
          home.filter((j) => p(j) < 5),
          s.men,
        )
      return (
        volley +
        (ready(3) && attacks >= 2 ? 16 : 0) +
        (ready(2) && linked.length && targets.length ? 15 : 0) +
        (ready(1) && targets.length ? (canRespond ? 15 : 7) : 0)
      )
    }
    case 'TS-X':
      return targets.reduce(
        (best, j) => Math.max(best, ready(2) ? (p(j) >= 2 ? 27 : 13) : !actor.f ? 6 : 1),
        0,
      )
    case 'TS-D':
      return (
        (!actor.f && home.some((j) => p(j) < 5 && !sameShade(p, i, j) && s.men[j].n < 3) ? 9 : 0) +
        (ready(1) && linked.some((j) => p(j) > 0 && s.men[j].n < 3) ? 7 : 0)
      )
    case 'TS-H':
      return (
        (!actor.f && linked.length ? 14 : 0) +
        (ready(2) && home.some((j) => p(j) < 5 && !sameShade(p, i, j)) ? 10 : 0) +
        (ready(3) && linked.some((j) => p(j ^ 4) < 5 && ['hit', 'pushed'].includes(s.men[j].d))
          ? 18
          : 0)
      )
    default:
      return 0
  }
}
export function signalStrategy(indices: number[][]): Strategy {
  return {
    width: 5,
    depth: 6,
    extend(s, a) {
      if (a.kind === 'move') return s.men[a.i].p + a.n <= 4
      return a.kind === 'promote' || (a.kind === 'cast' && (!a.hits.length || !!s.ask))
    },
    shape(s, t) {
      const friends = indices[t],
        enemies = indices[1 - t]
      return friends.reduce((sum, i) => sum + signalValue(s, i, friends, enemies), 0)
    },
    plan(s, a, t) {
      if (a.kind === 'promote') return 12
      if (a.kind === 'gift') return s.men[a.i].n === 2 ? 7 : 0
      if (a.kind === 'cast') {
        if (a.code === 'TS-D:0' || a.code === 'TS-D:2' || a.code === 'TS-H:1') {
          const ally = s.men[a.a[0]]
          return ally.n === 2 ? 11 : ally.n === 3 ? 0 : 4
        }
        if (a.code === 'TS-X:0' || a.code === 'TS-H:3' || (a.code === 'TS-V:1' && s.who !== t))
          return 8
        return 4 * Math.max(0, a.hits.length - 1)
      }
      if (a.kind !== 'move' || a.i >> 2 !== t || s.men[a.i].p + a.n > 4) return 0
      const after = (i: number) => s.men[i].p + (a.i === i ? a.n : 0)
      const home = indices[t],
        king = home.find((i) => s.men[i].id === 'TS-V')
      if (king === undefined) return 0
      const ruler = s.men[king]
      if (ruler.form === 'TS-B' || (!ruler.form && ruler.n === 3)) {
        const formation = spreadColors(after, home, ruler.form ? 'all' : 2)
        return formation ? (formation.size === 4 ? 14 : 8) : 0
      }
      if (ruler.form === 'TS-A' || ruler.n >= 2)
        return gathering(after, king, home, indices[1 - t]) ? 9 : 0
      return home.some(
        (i) => i !== a.i && s.men[i].p < 5 && tileColor(i, after(i)) === tileColor(a.i, after(a.i)),
      )
        ? 3
        : 0
    },
  }
}
