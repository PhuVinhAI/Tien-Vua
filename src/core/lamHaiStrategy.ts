import { terrainOf } from './fieldEffects.ts'
import { sideOf, type Action, type Side, type State } from './model.ts'
import type { Strategy } from './strategies.ts'

export function lamHaiValue(s: State, side: Side, home: number[]) {
  const lanes = home.filter((i) => s.men[i].p < 5)
  const water = terrainOf(s, side) === 'water'
  const swam = lanes.some((i) => s.men[i].swam)
  let value = 0
  for (const i of lanes) {
    const unit = s.men[i]
    const enemy = s.men[i ^ 4].p
    switch (unit.id) {
      case 'LH-V':
        if (!unit.f && !s.orders[side] && !water) value += 8
        if (unit.n && swam && !unit.form) value += 14
        break
      case 'LH-T1':
        if (!unit.f && !unit.n) value += 5
        if (unit.n >= 2 && swam) value += 12
        break
      case 'LH-T2':
        if (swam && (!unit.f || unit.n > 0)) value += 15
        if (unit.n >= 2 && unit.p >= (water ? 1 : 2) && enemy > 0 && enemy < 5)
          value += enemy >= 3 ? 21 : 9
        break
      case 'LH-T3':
        if (!unit.f && unit.p === 0 && lanes.some((j) => s.men[j].p > 0 && s.men[j].p < 4))
          value += 7
        if (unit.n >= 2 && lanes.some((j) => j !== i && s.men[j].p === unit.p)) value += 10
        break
    }
  }
  return value
}

export function lamHaiPlan(s: State, a: Action) {
  if (a.kind !== 'cast') return 0
  switch (a.code) {
    case 'LH-V:0':
    case 'LH-F1:0':
      return s.men.some((m, i) => sideOf(i) === s.at && m.p >= 2 && m.p < 5) ? 10 : 3
    case 'LH-T1:0':
    case 'LH-V:1':
    case 'LH-F1:2': {
      const target = s.men[a.a[0]]
      return target.id === 'LH-V' || target.n === 1 ? 11 : 6
    }
    case 'LH-V:2':
    case 'LH-T2:3':
    case 'LH-F2:2':
      return 11
    case 'LH-T2:0':
    case 'LH-T3:0':
    case 'LH-F2:0':
      return 7
    default:
      return 0
  }
}

export function lamHaiStrategy(indices: number[][]): Strategy {
  return {
    width: 5,
    depth: 6,
    extend(s, a, side) {
      if (a.kind === 'swim') return true
      if (a.kind === 'move') {
        if (sideOf(a.i) !== side) return false
        const to = s.men[a.i].p + a.n
        return to === 1 || (to <= 3 && indices[side].some((i) => i !== a.i && s.men[i].p === to))
      }
      return lamHaiPlan(s, a) > 0
    },
    shape: (s, side) => lamHaiValue(s, side, indices[side]),
    plan: lamHaiPlan,
  }
}
