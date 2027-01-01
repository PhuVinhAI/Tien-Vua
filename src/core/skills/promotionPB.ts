import { terrainOf } from '../fieldEffects.ts'
import { passiveOf } from '../passives.ts'
import { stormOf } from '../weather.ts'
import { neighboringBridges } from './deckPB.ts'
import { giveOneForce, other, pairs, pushAllTwo } from './shared.ts'
import type { SkillTable } from './types.ts'

export const promotionPB = {
  'PB-F1:0': {
    targets({ state, actor, across, pos, push }) {
      if (stormOf(state) && actor.p <= 2 && pos(across) === 3) push([across])
    },
    resolve({ x, push }) {
      push(x, 1)
    },
  },
  'PB-F1:1': {
    targets({ state, last, men, enemies, pos, push }) {
      if (
        stormOf(state) &&
        last >= 0 &&
        pos(last) >= 2 &&
        pos(last) <= 3 &&
        men[last].d === 'pushed'
      )
        push(enemies.filter((i) => pos(i) === 3 && neighboringBridges(last, i)))
    },
    resolve({ x, push }) {
      push(x, 1)
    },
  },
  'PB-F1:2': {
    targets({ state, allies, men, pos, low, one }) {
      if (stormOf(state))
        one(allies.filter((i) => pos(i) === 1 && low(i) && passiveOf(men[i].id) === 'stormproof'))
    },
    resolve({ x, move, force }) {
      move(x, 2)
      force(x, 1)
    },
  },
  'PB-F1:3': {
    targets({ state, enemies, pos, add }) {
      if (!stormOf(state)) return
      pairs(
        enemies.filter((i) => pos(i) >= 2 && pos(i) <= 3),
        (x, y) => {
          if (neighboringBridges(x, y)) add([x, y], [x, y])
        },
      )
    },
    resolve({ multi }) {
      multi(1)
    },
  },
  'PB-F1:4': {
    targets({ state, enemies, pos, add }) {
      if (!stormOf(state)) return
      pairs(
        enemies.filter((i) => pos(i) >= 3),
        (x, y) => {
          if (neighboringBridges(x, y)) add([x, y], [x, y])
        },
      )
    },
    resolve: pushAllTwo,
  },
  'PB-F2:0': {
    targets({ state, team, actor, add }) {
      if (terrainOf(state, team) === 'water' && actor.p >= 2) add()
    },
    resolve({ caster, pos, move }) {
      move(caster, pos(caster) - 1)
    },
  },
  'PB-F2:1': {
    targets({ state, team, allies, pos, low, one }) {
      if (terrainOf(state, team) === 'water')
        one(allies.filter((i) => pos(i) >= 1 && pos(i) <= 3 && low(i)))
    },
    resolve: giveOneForce,
  },
  'PB-F2:2': {
    targets({ state, team, friendly, men, pos, one }) {
      if (terrainOf(state, team) === 'water')
        one(friendly.filter((i) => men[i].swam && pos(i) >= 2))
    },
    resolve({ x, move }) {
      move(x, 1)
    },
  },
  'PB-F2:3': {
    targets({ state, team, allies, pos, low, add }) {
      if (terrainOf(state, team) !== 'water') return
      for (const front of allies.filter((i) => pos(i) >= 3))
        for (const rear of allies.filter((i) => pos(i) === 1 && low(i))) add([front, rear])
    },
    resolve({ x, y, move, force }) {
      move(x, 2)
      move(y, 2)
      force(y, 1)
    },
  },
  'PB-F2:4': {
    targets({ state, team, friendly, pos, on, same, add }) {
      if (terrainOf(state, team) !== 'water') return
      const ready = friendly.filter(
        (i) => pos(i) >= 2 && pos(i) <= 3 && on(other(i)) && pos(other(i)) >= 2,
      )
      pairs(ready, (x, y) => {
        if (same(x, y)) add([x, y], [other(x), other(y)])
      })
    },
    resolve({ list, move, multi }) {
      for (const i of list) move(i, 0)
      multi(2)
    },
  },
} satisfies SkillTable
