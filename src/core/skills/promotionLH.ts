import { terrainOf } from '../fieldEffects.ts'
import { pairedBridges } from './deckLH.ts'
import { other, pushAllTwo, pushTwo } from './shared.ts'
import type { SkillTable } from './types.ts'

export const promotionLH = {
  'LH-F1:0': {
    targets({ state, team, allies, out, add }) {
      if (terrainOf(state, team) !== 'water' && allies.some(out)) add()
    },
    resolve({ raiseField }) {
      raiseField('flood', 'own', 1)
    },
  },
  'LH-F1:1': {
    targets({ allies, men, low, one }) {
      one(allies.filter((i) => men[i].swam && low(i)))
    },
    resolve({ caster, x, pos, move, force }) {
      force(x, 1)
      move(caster, pos(caster) - 1)
    },
  },
  'LH-F1:2': {
    targets({ state, team, allies, out, low, one }) {
      if (terrainOf(state, team) === 'water') one(allies.filter((i) => out(i) && low(i)))
    },
    resolve({ x, force, raiseField }) {
      force(x, 1)
      raiseField('flood', 'own', 2)
    },
  },
  'LH-F1:3': {
    targets(ctx) {
      if (terrainOf(ctx.state, ctx.team) === 'water') pairedBridges(ctx, 2, 3)
    },
    resolve: pushAllTwo,
  },
  'LH-F1:4': {
    targets(ctx) {
      if (terrainOf(ctx.state, ctx.team) === 'water') pairedBridges(ctx, 3, 4)
    },
    resolve({ list, move, multi }) {
      for (const i of list) move(i, 1)
      multi(3)
    },
  },
  'LH-F2:0': {
    targets({ actor, beside, add }) {
      if (actor.p <= 2 && beside.length) add()
    },
    resolve({ caster, pos, move, force }) {
      move(caster, pos(caster) + 1)
      force(caster, 1)
    },
  },
  'LH-F2:1': {
    targets({ actor, across, on, out, push }) {
      if (actor.p >= 2 && on(across) && out(across)) push([across])
    },
    resolve: pushTwo,
  },
  'LH-F2:2': {
    targets({ last, pos, on, out, push }) {
      if (last >= 0 && pos(last) >= 2 && pos(last) <= 3 && on(other(last)) && out(other(last)))
        push([last])
    },
    resolve: pushTwo,
  },
  'LH-F2:3': {
    targets({ actor, across, beside, on, out, add }) {
      if (actor.p < 2 || !on(across) || !out(across)) return
      for (const i of beside.filter((j) => on(other(j)) && out(other(j))))
        add([i], [across, other(i)])
    },
    resolve({ caster, pos, multi, move }) {
      multi((i) => (i === other(caster) ? 2 : 3))
      move(caster, pos(caster) - 1)
    },
  },
  'LH-F2:4': {
    targets({ actor, across, enemies, on, pos, add }) {
      if (actor.p < 3 || !on(across) || pos(across) < 3) return
      for (const i of enemies.filter((j) => j !== across && pos(j) >= 3)) add([i], [across, i])
    },
    resolve({ caster, multi, move }) {
      multi(3)
      move(caster, 1)
    },
  },
} satisfies SkillTable
