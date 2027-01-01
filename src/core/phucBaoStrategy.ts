import { terrainOf } from './fieldEffects.ts'
import type { Engine } from './engine.ts'
import { sideOf, type Action, type Side, type State } from './model.ts'
import { passiveOf } from './passives.ts'
import type { Strategy } from './strategies.ts'
import { canCallStorm, stormOf } from './weather.ts'

// The search calls this on worlds sampled from the public roster and known lanes.
export function stormPressure(s: State, side: Side, beats: number, cards: Engine['cards']) {
  let value = 0
  for (const [i, unit] of s.men.entries()) {
    if (unit.p >= 5 || passiveOf(unit.id) === 'stormproof') continue
    const owner = sideOf(i)
    const king = cards[unit.id].king
    const fallIn = 5 - unit.p
    const cost =
      fallIn > beats
        ? beats * (unit.p >= 2 ? 7 : 4)
        : (king ? (s.seals[owner] ? 115 : 310) : 72) / fallIn
    value += owner === side ? -cost : cost
  }
  return value
}

export function phucBaoValue(s: State, side: Side, home: number[]) {
  const line = home.filter((i) => s.men[i].p > 0 && s.men[i].p < 4)
  const storm = stormOf(s)
  let value = 0
  for (const i of home) {
    const unit = s.men[i]
    const enemy = s.men[i ^ 4].p
    switch (unit.id) {
      case 'PB-V':
        if (!unit.f && canCallStorm(s, side)) {
          value += line.length * 5
          if (line.length >= 2 && line.some((j) => s.men[j].p >= 2)) value += 12
        }
        break
      case 'PB-T1':
        if (unit.n >= 2 && canCallStorm(s, side) && unit.p >= 1 && unit.p <= 3) {
          if (line.some((j) => i !== j && s.men[j].p === unit.p)) value += 12
        }
        break
      case 'PB-T2':
        if (unit.p >= 1 && unit.p <= 3 && unit.n && storm && storm.remaining >= 2) value += 6
        if (unit.n === 3 && terrainOf(s, side) === 'water') value += 10
        break
      case 'PB-T3':
        if (unit.p > 0 && unit.p < 4 && enemy >= 2 && enemy <= 4) value += storm ? 13 : 5
        break
    }
  }
  return value
}

export function phucBaoPlan(s: State, a: Action, cards: Engine['cards']) {
  if (a.kind !== 'cast') return 0
  switch (a.code) {
    case 'PB-V:0':
    case 'PB-T1:3':
      return Math.max(
        -45,
        Math.min(35, stormPressure(s, s.at, a.code === 'PB-V:0' ? 3 : 2, cards) / 4),
      )
    case 'PB-T2:1': {
      const storm = stormOf(s)
      if (!storm) return 0
      const pressureLost =
        stormPressure(s, s.at, storm.remaining, cards) -
        stormPressure(s, s.at, storm.remaining - 1, cards)
      const water = terrainOf(s, s.at) === 'water' ? 3 : 12
      return Math.max(-25, Math.min(25, water - pressureLost / 3))
    }
    case 'PB-T1:0':
    case 'PB-T2:0':
    case 'PB-T3:0':
    case 'PB-T3:2':
    case 'PB-F1:0':
    case 'PB-F1:1':
    case 'PB-F1:2':
    case 'PB-F2:2':
    case 'PB-F2:3':
      return 8
    default:
      return 0
  }
}

export function phucBaoStrategy({ cards, indices }: Pick<Engine, 'cards' | 'indices'>): Strategy {
  return {
    width: 5,
    depth: 6,
    extend(s, a, side) {
      if (a.kind === 'promote' || a.kind === 'swim') return true
      if (a.kind === 'move') {
        const to = s.men[a.i].p + a.n
        return sideOf(a.i) === side ? to <= 3 : to >= 3 && to <= 4
      }
      return phucBaoPlan(s, a, cards) > 0
    },
    shape: (s, side) => phucBaoValue(s, side, indices[side]),
    plan: (s, a) => phucBaoPlan(s, a, cards),
  }
}
