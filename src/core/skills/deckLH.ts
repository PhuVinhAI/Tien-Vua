import { terrainOf } from '../fieldEffects.ts'
import { sideOf } from '../model.ts'
import { giveOneForce, other, pairs, pushAllTwo, pushTwo } from './shared.ts'
import type { SkillTable, TargetContext } from './types.ts'

export function pairedBridges(
  { friendly, pos, on, same, add }: TargetContext,
  min: number,
  max: number,
) {
  const ready = friendly.filter(
    (i) => pos(i) >= min && pos(i) <= max && on(other(i)) && pos(other(i)) > 0,
  )
  pairs(ready, (x, y) => {
    if (same(x, y)) add([x, y], [other(x), other(y)])
  })
}

export const deckLH = {
  'LH-V:0': {
    targets({ add }) {
      add()
    },
    resolve({ raiseField }) {
      raiseField('flood', 'own', 2)
    },
  },
  'LH-V:1': {
    targets({ allies, low, pos, one }) {
      one(allies.filter((i) => pos(i) <= 1 && low(i)))
    },
    resolve({ x, pos, force, move }) {
      move(x, pos(x) + 1)
      force(x, 1)
    },
  },
  'LH-V:2': {
    targets({ friendly, men, on, push }) {
      push(friendly.filter((i) => men[i].swam && on(other(i))).map(other))
    },
    resolve: pushTwo,
  },
  'LH-V:3': {
    targets({ allies, pos, on, add }) {
      for (const i of allies) {
        const enemy = other(i)
        if (pos(i) >= 2 && on(enemy) && pos(enemy) >= 2) add([i], [enemy])
      }
    },
    resolve({ x, pos, move, push }) {
      move(x, pos(x) - 1)
      push(other(x), 2)
    },
  },
  'LH-V:4': {
    targets(ctx) {
      pairedBridges(ctx, 2, 4)
    },
    resolve({ caster, state, multi }) {
      multi(terrainOf(state, sideOf(caster)) === 'water' ? 3 : 2)
    },
  },
  'LH-T1:0': {
    targets({ state, friendly, low, pos, one }) {
      const { main, steps } = state
      if (steps === 1 && friendly.includes(main) && pos(main) === 1 && low(main)) one([main])
    },
    resolve: giveOneForce,
  },
  'LH-T1:1': {
    targets({ allies, pos, low, one }) {
      one(allies.filter((i) => pos(i) >= 1 && pos(i) <= 3 && low(i)))
    },
    resolve({ x, pos, move, force }) {
      move(x, pos(x) - 1)
      force(x, 1)
    },
  },
  'LH-T1:2': {
    targets({ allies, men, pos, one }) {
      one(allies.filter((i) => men[i].swam && pos(i) >= 2))
    },
    resolve({ x, pos, move, force }) {
      move(x, pos(x) - 2)
      force(x, 1)
    },
  },
  'LH-T1:3': {
    targets({ allies, pos, low, add }) {
      for (const front of allies.filter((i) => pos(i) >= 3))
        for (const back of allies.filter((i) => pos(i) <= 1 && low(i))) add([front, back])
    },
    resolve({ x, y, pos, move, force }) {
      move(x, pos(x) - 2)
      move(y, pos(y) + 1)
      force(y, 1)
    },
  },
  'LH-T2:0': {
    targets({ friendly, men, caster, low, add }) {
      if (low(caster) && friendly.some((i) => men[i].swam)) add()
    },
    resolve({ caster, force }) {
      force(caster, 1)
    },
  },
  'LH-T2:1': {
    targets({ friendly, men, pos, one }) {
      one(friendly.filter((i) => men[i].swam && pos(i) >= 1 && pos(i) <= 3))
    },
    resolve({ x, pos, move }) {
      move(x, pos(x) + 1)
    },
  },
  'LH-T2:2': {
    targets({ state, team, actor, across, on, out, push }) {
      const start = terrainOf(state, team) === 'water' ? 1 : 2
      if (actor.p >= start && on(across) && out(across)) push([across])
    },
    resolve: pushTwo,
  },
  'LH-T2:3': {
    targets({ friendly, men, pos, on, add }) {
      for (const i of friendly)
        if (men[i].swam && pos(i) >= 2 && on(other(i)) && pos(other(i)) > 0) add([i], [other(i)])
    },
    resolve({ x, pos, push, move }) {
      push(other(x), 3)
      move(x, pos(x) - 1)
    },
  },
  'LH-T3:0': {
    targets({ actor, allies, pos, add }) {
      if (actor.p === 0 && allies.some((i) => pos(i) > 0 && pos(i) <= 3)) add()
    },
    resolve({ caster, move, force }) {
      move(caster, 1)
      force(caster, 1)
    },
  },
  'LH-T3:1': {
    targets({ actor, across, on, out, push }) {
      if (actor.p > 0 && on(across) && out(across)) push([across])
    },
    resolve({ x, push }) {
      push(x, 1)
    },
  },
  'LH-T3:2': {
    targets({ state, friendly, men, pos, one }) {
      one(friendly.filter((i) => pos(i) === 4 && (state.main === i || men[i].swam)))
    },
    resolve({ caster, x, state, move }) {
      move(x, terrainOf(state, sideOf(caster)) === 'water' ? 2 : 3)
    },
  },
  'LH-T3:3': {
    targets({ actor, across, beside, pos, on, caster, add }) {
      if (actor.p < 2 || !on(across) || pos(across) < 2) return
      for (const i of beside.filter((j) => on(other(j)) && pos(other(j)) >= 2))
        add([i], [other(caster), other(i)])
    },
    resolve: pushAllTwo,
  },
} satisfies SkillTable
