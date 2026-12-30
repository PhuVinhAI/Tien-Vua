import { tileColor } from '../orders.ts'
import { palette, sameShade } from '../tileFormation.ts'
import { other, pairs, pushAllTwo, blockOnly } from './shared.ts'
import { completeColors, crossFire, fillColor } from './deckTS.ts'
import type { SkillTable } from './types.ts'
export const promotionTS = {
  // Tụ Kỳ Vương
  'TS-A:0': {
    targets({ caster, allies, pos, one }) {
      one(allies.filter((i) => sameShade(pos, i, caster)))
    },
    resolve({ caster, x, force }) {
      force(caster, 1)
      force(x, 1)
    },
  },
  'TS-A:1': {
    targets({ caster, enemies, pos, push }) {
      push(
        enemies.filter(
          (i) => pos(i) < 4 && tileColor(i, pos(i) + 1) === tileColor(caster, pos(caster)),
        ),
      )
    },
    resolve({ caster, x, push, force }) {
      push(x, 1)
      force(caster, 1)
    },
  },
  'TS-A:2': {
    targets({ caster, allies, enemies, pos, push }) {
      if (allies.some((i) => sameShade(pos, caster, i)))
        push(enemies.filter((i) => sameShade(pos, i, caster)))
    },
    resolve({ caster, own, pos, x, push }) {
      const count = own(caster).filter((i) => sameShade(pos, caster, i)).length
      push(x, Math.min(3, count))
    },
  },
  'TS-A:3': {
    targets({ caster, pos, enemies, add }) {
      const group = enemies.filter((i) => sameShade(pos, caster, i))
      if (group.length >= 2) add(group, group)
    },
    resolve({ multi, hits, force }) {
      for (const k of hits) force(k, -1)
      multi(2)
    },
  },
  'TS-A:4': {
    targets({ caster, pos, allies, on, add }) {
      if (!on(other(caster))) return
      pairs(
        allies.filter((i) => sameShade(pos, i, caster) && on(other(i))),
        (x, y) => add([x, y], [other(caster), other(x), other(y)]),
      )
    },
    resolve({ caster, move, multi }) {
      move(caster, 0)
      multi(3)
    },
  },
  // Tán Kỳ Vương
  'TS-B:0': {
    targets({ friendly, pos, add }) {
      if (palette(pos, friendly).size >= 3) add()
    },
    resolve({ caster, own, pos, force }) {
      force(caster, palette(pos, own(caster)).size === 4 ? 2 : 1)
    },
  },
  'TS-B:1': {
    targets: fillColor(-1),
    resolve({ x, pos, move, force }) {
      move(x, pos(x) - 1)
      force(x, 1)
    },
  },
  'TS-B:2': {
    targets({ pending, friendly, pos, one }) {
      one(
        pending?.hits.filter(
          (i) => friendly.includes(i) && !friendly.some((j) => i !== j && sameShade(pos, i, j)),
        ) ?? [],
      )
    },
    resolve: blockOnly,
  },
  'TS-B:3': { targets: crossFire(3), resolve: pushAllTwo },
  'TS-B:4': {
    targets: completeColors(4),
    resolve({ multi }) {
      multi(3)
    },
  },
} satisfies SkillTable
