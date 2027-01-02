import { terrainOf } from '../fieldEffects.ts'
import { canCallStorm, canPullStorm, stormOf } from '../weather.ts'
import { other, pushAllTwo, pushTwo, supportAllies, supportOneForce } from './shared.ts'
import type { SkillTable } from './types.ts'

export const neighboringBridges = (i: number, j: number) => Math.abs((i % 4) - (j % 4)) === 1

export const deckPB = {
  'PB-V:0': {
    targets({ state, team, friendly, pos, add, revision }) {
      if (!canCallStorm(state, team, revision)) return
      const line = friendly.filter((i) => pos(i) >= 1 && pos(i) <= 3)
      if (line.length >= 2 && line.some((i) => pos(i) >= 2)) add()
    },
    resolve({ callStorm }) {
      callStorm(3)
    },
  },
  'PB-V:1': {
    targets({ allies, pos, one }) {
      one(allies.filter((i) => pos(i) >= 2))
    },
    resolve({ state, x, move, pos, force }) {
      move(x, pos(x) - 1)
      if (stormOf(state)) force(x, 1)
    },
  },
  'PB-V:2': {
    targets({ state, men, allies, pos, on, push }) {
      const { main } = state
      if (!allies.includes(main) || pos(main) < 2 || men[main].d !== 'pushed') return
      const enemy = other(main)
      if (on(enemy) && pos(enemy) > 0) push([enemy])
    },
    resolve: pushTwo,
  },
  'PB-V:3': {
    targets({ state, friendly, enemies, pos, push }) {
      if (!stormOf(state)) return
      const line = friendly.filter((i) => pos(i) >= 2)
      push(
        enemies.filter(
          (i) =>
            pos(i) >= 2 && line.includes(other(i)) && line.some((j) => neighboringBridges(i, j)),
        ),
      )
    },
    resolve: pushTwo,
  },
  'PB-V:4': {
    targets({ enemies, pos, add }) {
      for (const x of enemies.filter((i) => pos(i) === 3))
        for (const y of enemies.filter((i) => pos(i) === 4 && neighboringBridges(x, i)))
          add([x, y], [x, y])
    },
    resolve: pushAllTwo,
  },
  'PB-T1:0': {
    targets({ state, actor, allies, men, pos, add }) {
      const { main } = state
      if (actor.p === 0 && allies.includes(main) && pos(main) === 1 && men[main].d === 'pushed')
        add()
    },
    resolve({ caster, move, force }) {
      move(caster, 1)
      force(caster, 1)
    },
  },
  'PB-T1:1': {
    targets(c) {
      if (c.actor.p >= 1 && c.actor.p <= 3) c.one(supportAllies(c).filter(c.low))
    },
    resolve: supportOneForce,
  },
  'PB-T1:2': {
    targets({ actor, allies, men, pos, one }) {
      if (actor.p >= 2) one(allies.filter((i) => pos(i) >= 1 && pos(i) <= 3 && men[i].n <= 1))
    },
    resolve({ caster, x, move, force }) {
      move(caster, 0)
      force(x, 2)
    },
  },
  'PB-T1:3': {
    targets({ state, team, actor, beside, add, revision }) {
      if (canCallStorm(state, team, revision) && (actor.p === 2 || actor.p === 3) && beside.length)
        add()
    },
    resolve({ callStorm }) {
      callStorm(2)
    },
  },
  'PB-T2:0': {
    targets({ actor, add }) {
      if (actor.p === 2 || actor.p === 3) add()
    },
    resolve({ caster, pos, move, force }) {
      move(caster, pos(caster) - 1)
      force(caster, 1)
    },
  },
  'PB-T2:1': {
    targets({ state, team, actor, add }) {
      if (actor.p >= 1 && actor.p <= 3 && canPullStorm(state, team)) add()
    },
    resolve({ pullStorm }) {
      pullStorm()
    },
  },
  'PB-T2:2': {
    targets({ state, team, allies, friendly, men, pos, same, one }) {
      if (terrainOf(state, team) !== 'water') return
      one(
        allies.filter(
          (i) => pos(i) >= 3 && friendly.some((j) => i !== j && same(i, j) && men[j].swam),
        ),
      )
    },
    resolve({ x, move }) {
      move(x, 1)
    },
  },
  'PB-T2:3': {
    targets({ state, team, allies, pos, on, add }) {
      if (terrainOf(state, team) !== 'water') return
      for (const i of allies)
        if (pos(i) >= 2 && pos(i) <= 3 && on(other(i)) && pos(other(i)) >= 3) add([i], [other(i)])
    },
    resolve({ x, move, push }) {
      move(x, 1)
      push(other(x), 2)
    },
  },
  'PB-T3:0': {
    targets({ actor, across, pos, add }) {
      if (actor.p === 1 && pos(across) >= 2 && pos(across) <= 3) add()
    },
    resolve({ caster, move, force }) {
      move(caster, 2)
      force(caster, 1)
    },
  },
  'PB-T3:1': {
    targets({ actor, across, pos, push }) {
      if (actor.p > 0 && pos(across) >= 1 && pos(across) <= 2) push([across])
    },
    resolve({ x, push }) {
      push(x, 1)
    },
  },
  'PB-T3:2': {
    targets({ state, actor, across, men, pos, push }) {
      if (
        stormOf(state) &&
        actor.p > 0 &&
        state.main === across &&
        pos(across) === 3 &&
        men[across].d === 'pushed'
      )
        push([across])
    },
    resolve({ x, push }) {
      push(x, 1)
    },
  },
  'PB-T3:3': {
    targets({ actor, across, enemies, pos, push }) {
      if (actor.p >= 2 && actor.p <= 3 && pos(across) === 2)
        push(enemies.filter((i) => pos(i) >= 3 && neighboringBridges(across, i)))
    },
    resolve({ caster, x, push, pos, move }) {
      push(x, 2)
      move(caster, pos(caster) + 1)
    },
  },
} satisfies SkillTable
