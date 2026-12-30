import { flagSquare, tileColor } from '../orders.ts'
import { palette, sameShade, shade, spreadColors } from '../tileFormation.ts'
import { subsets } from '../promotion.ts'
import type { Man } from '../model.ts'
import { other, pairs, blockOnly, pushAllTwo } from './shared.ts'
import {
  COMBO_REVISION,
  RULES_REVISION,
  TU_SAC_REVISION,
  type SkillRule,
  type SkillTable,
  type TargetContext,
} from './types.ts'

const justPushed = (direction: Man['d']) => direction === 'hit' || direction === 'pushed'
export const canRespondWithDiemSac = (
  friendly: readonly number[],
  men: readonly Pick<Man, 'd'>[],
) => friendly.length === 3 && friendly.some((i) => justPushed(men[i].d))
export const crossFire =
  (count: 2 | 3): SkillRule['targets'] =>
  ({ pos, friendly, enemies, add }) => {
    const colors = palette(pos, friendly)
    const covered = enemies.filter((k) => colors.has(shade(pos, k)))
    for (const line of subsets(covered, count))
      if (palette(pos, line).size === count) add(line, line)
  }
type Volley = 'TS-V:4' | 'TS-B:4'
export function colorVolleySteps(
  code: Volley,
  pos: (i: number) => number,
  home: number[],
  revision: number = RULES_REVISION,
) {
  const fullSteps = code === 'TS-V:4' ? 2 : 3
  return revision >= TU_SAC_REVISION && home.filter((i) => pos(i) < 5).length === 3
    ? fullSteps - 1
    : fullSteps
}
export function colorVolley(code: Volley): SkillRule {
  return {
    targets({ revision, pos, friendly, enemies, add }) {
      const colors = spreadColors(
        pos,
        friendly,
        code === 'TS-B:4' ? 'all' : 2,
        revision < TU_SAC_REVISION ? 4 : 3,
      )
      if (!colors) return
      const hits = enemies.filter((i) => colors.has(shade(pos, i)))
      if (hits.length) add(hits, hits)
    },
    resolve({ revision, pos, caster, own, multi }) {
      multi(colorVolleySteps(code, pos, own(caster), revision))
    },
  }
}
function intoEmptyColor({ pos, friendly, allies }: TargetContext, step: 1 | -1) {
  const colors = palette(pos, friendly)
  return allies.filter((i) => {
    const dest = pos(i) + step
    return dest >= 0 && dest <= 4 && !colors.has(tileColor(i, dest))
  })
}
export const fillColor =
  (step: 1 | -1): SkillRule['targets'] =>
  (ctx) =>
    ctx.one(intoEmptyColor(ctx, step))
const followColor: SkillRule['resolve'] = ({ caster, x, pos, move }) => {
  move(caster, flagSquare(caster, shade(pos, x)))
}
export const deckTS = {
  // Kỳ Vương. Public order choices must not depend on the hidden king's lane.
  'TS-V:0': {
    targets({ friendly, pos, one }) {
      one(
        friendly.filter(
          (i) =>
            pos(i) < 4 &&
            friendly.some((j) => j !== i && shade(pos, j) === tileColor(i, pos(i) + 1)),
        ),
      )
    },
    resolve({ x, pos, move, force }) {
      move(x, pos(x) + 1)
      force(x, 1)
    },
  },
  'TS-V:1': {
    targets({ revision, state, team, friendly, men, enemies, pos, caster, push }) {
      if (
        state.who !== team &&
        (revision < TU_SAC_REVISION || !canRespondWithDiemSac(friendly, men))
      )
        return
      push(enemies.filter((i) => sameShade(pos, i, caster)))
    },
    resolve({ x, expose, push }) {
      expose(x)
      push(x, 1)
    },
  },
  'TS-V:2': {
    targets({ caster, allies, enemies, pos, add }) {
      for (const i of allies)
        if (sameShade(pos, caster, i))
          for (const j of enemies) if (sameShade(pos, caster, j)) add([i, j], [j])
    },
    resolve({ x, y, force, push }) {
      force(x, 1)
      push(y, 2)
    },
  },
  'TS-V:3': { targets: crossFire(2), resolve: pushAllTwo },
  'TS-V:4': colorVolley('TS-V:4'),
  // Thợ dệt
  'TS-D:0': {
    targets({ allies, pos, caster, one }) {
      one(allies.filter((i) => !sameShade(pos, i, caster)))
    },
    resolve({ caster, x, pos, move, force }) {
      move(x, flagSquare(x, shade(pos, caster)))
      force(x, 1)
    },
  },
  'TS-D:1': {
    targets({ allies, caster, pos, low, one }) {
      one(allies.filter((i) => pos(i) > 0 && low(i) && sameShade(pos, i, caster)))
    },
    resolve({ x, pos, move, force }) {
      move(x, pos(x) - 1)
      force(x, 1)
    },
  },
  'TS-D:2': {
    targets(ctx) {
      const { revision, caster, pos, one, add } = ctx
      one(intoEmptyColor(ctx, 1))
      if (revision >= COMBO_REVISION)
        for (const x of intoEmptyColor(ctx, -1)) if (sameShade(pos, x, caster)) add([x], [], -1)
    },
    resolve({ action, x, pos, move, force }) {
      move(x, pos(x) + (action.distance ?? 1))
      force(x, 1)
    },
  },
  'TS-D:3': {
    targets({ friendly, pos, out, add }) {
      pairs(friendly.filter(out), (x, y) => {
        if (sameShade(pos, x, y)) add([x, y])
      })
    },
    resolve({ list, move, force }) {
      for (const x of list) move(x, 0)
      for (const x of list) force(x, 1)
    },
  },
  // Xạ kỳ
  'TS-X:0': {
    targets({ men, caster, pos, enemies, push }) {
      push(enemies.filter((i) => justPushed(men[i].d) && sameShade(pos, caster, i)))
    },
    resolve({ caster, x, push, force }) {
      push(x, 1)
      force(caster, 1)
    },
  },
  'TS-X:1': {
    targets({ caster, enemies, pos, one }) {
      one(enemies.filter((i) => !sameShade(pos, caster, i)))
    },
    resolve: followColor,
  },
  'TS-X:2': {
    targets({ caster, enemies, pos, push }) {
      push(enemies.filter((i) => sameShade(pos, caster, i)))
    },
    resolve({ x, push }) {
      push(x, 3)
    },
  },
  'TS-X:3': {
    targets({ caster, enemies, pos, add }) {
      for (const i of enemies)
        if (pos(i) <= 2 && sameShade(pos, caster, i)) {
          const landing = tileColor(i, pos(i) + 2)
          for (const j of enemies) if (i !== j && shade(pos, j) === landing) add([i, j], [i, j])
        }
    },
    resolve({ x, multi }) {
      multi((i) => (i === x ? 2 : 3))
    },
  },
  // Kỳ vệ
  'TS-H:0': {
    targets({ pending, allies, caster, pos, one }) {
      one(pending?.hits.filter((i) => allies.includes(i) && sameShade(pos, caster, i)) ?? [])
    },
    resolve: blockOnly,
  },
  'TS-H:1': {
    targets({ caster, allies, low, pos, one }) {
      if (pos(caster) < 4)
        one(allies.filter((i) => low(i) && shade(pos, i) === tileColor(caster, pos(caster) + 1)))
    },
    resolve({ x, caster, pos, move, force }) {
      move(caster, pos(caster) + 1)
      force(x, 1)
    },
  },
  'TS-H:2': {
    targets({ caster, pending, allies, pos, add }) {
      if (pending?.hits.length !== 1) return
      const x = pending.hits[0]
      if (allies.includes(x) && !sameShade(pos, x, caster)) add([x])
    },
    resolve: followColor,
  },
  'TS-H:3': {
    targets({ men, allies, caster, pos, on, add }) {
      for (const i of allies)
        if (justPushed(men[i].d) && sameShade(pos, caster, i) && on(other(i))) add([i], [other(i)])
    },
    resolve({ x, push }) {
      push(other(x), 3)
    },
  },
} satisfies SkillTable
