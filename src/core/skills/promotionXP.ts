import { RULES_REVISION } from './types.ts'
import type { SkillTable, SkillRule } from './types.ts'
import { pairs } from './shared.ts'
import { leader } from '../promotion.ts'
// Freeze the declared row size, including a King who later uses Hộ Giá.
export const aftershockSteps = (rowSize: number, revision: number = RULES_REVISION) =>
  revision < 85 ? rowSize + 1 : rowSize

const leaderChoices: SkillRule['targets'] = ({
  men,
  cards,
  caster,
  tier,
  enemies,
  pos,
  hidden,
  add,
}) => {
  const k = leader(
    men.map((x) => x.p),
    enemies,
  )
  if (k < 0) return
  if (tier === 0 && pos(k) > pos(caster)) add([k], [k])
  if (tier === 2 && !hidden(k))
    for (const y of enemies) if (men[y].n && pos(y) < pos(k)) add([k, y], [k])
  if (tier === 4 && !hidden(k) && cards[men[k].id].king && pos(k) === pos(caster) + 1)
    add([k], enemies)
}

export const promotionXP = {
  // Liệp Vương
  'XP-A:0': {
    targets: leaderChoices,
    resolve({ men, caster, x, pos, expose, move, push, force }) {
      const amount = men[x].f ? 2 : 1
      expose(x)
      const fell = push(x, amount)
      force(caster, 1)
      if (!fell) move(caster, pos(x))
    },
  },
  'XP-A:1': {
    targets({ men, caster, enemies, pos, hidden, one }) {
      one(
        enemies.filter(
          (x) =>
            !hidden(x) &&
            ['hit', 'pushed'].includes(men[x].d) &&
            pos(x) > 0 &&
            pos(caster) !== pos(x) - 1,
        ),
      )
    },
    resolve({ caster, x, pos, move, steal }) {
      move(caster, pos(x) - 1)
      steal(x, 1)
    },
  },
  'XP-A:2': {
    targets: leaderChoices,
    resolve({ x, y, push, steal }) {
      push(x, steal(y, 2))
    },
  },
  'XP-A:3': {
    targets({ pending, enemies, on, hidden, previewRetreats, add }) {
      if (!pending) return
      // Inspect this declaration's actual legs, including returns after
      // a would-be lethal hit. Hộ Giá is a relocation, never a retreat.
      const retreats = previewRetreats()
      for (const x of enemies)
        if (!hidden(x) && retreats.has(x)) {
          const src = pending.i
          add([x], src >= 0 && src !== x && on(src) && !hidden(src) ? [x, src] : [x])
        }
    },
    resolve({ x, multi }) {
      multi((k) => (k === x ? 3 : 2))
    },
  },
  'XP-A:4': {
    targets: leaderChoices,
    resolve({ x, pos, multi }) {
      const before = pos(x)
      multi((k) => (k === x ? 5 - before : before))
    },
  },

  // Chấn Vương
  'XP-B:0': {
    targets({ advanced, same, add }) {
      pairs(advanced, (x, y) => {
        if (same(x, y)) {
          add([x, y], [y])
          add([y, x], [x])
        }
      })
    },
    resolve({ caster, x, y, pos, paired, move, push, force }) {
      move(x, pos(x) - 1)
      const fell = push(y, 1)
      force(caster, fell || paired(y) ? 2 : 1)
    },
  },
  'XP-B:1': {
    targets({ men, enemies, same, add }) {
      for (const x of enemies)
        if (['hit', 'pushed'].includes(men[x].d))
          for (const y of enemies) if (y !== x && same(x, y)) add([x, y], [y])
    },
    resolve({ caster, y, push, force }) {
      push(y, 2)
      force(caster, 1)
    },
  },
  'XP-B:2': {
    targets({ enemies, pos, add }) {
      for (const x of enemies)
        for (const y of enemies) if (pos(y) === pos(x) + 1) add([x, y], [x, y])
    },
    resolve({ caster, x, y, pos, multi, force }) {
      const reward = pos(y) + 2 >= 5
      multi((k) => (k === x ? 1 : 2))
      if (reward) force(caster, 1)
    },
  },
  'XP-B:3': {
    targets({ men, foe, enemies, pos, add, rows }) {
      if (foe.some((x) => pos(x) === 5 && (men[x].fallen ?? men[x].r >= 0)))
        rows(enemies, (row) => add(row, row))
    },
    resolve({ revision, hits, multi }) {
      multi(aftershockSteps(hits.length, revision))
    },
  },
  'XP-B:4': {
    targets({ caster, enemies, pos, add }) {
      if (pos(caster) === 4 && [1, 2, 3].every((n) => enemies.some((x) => pos(x) === n))) {
        const r = enemies.filter((x) => pos(x) > 0 && pos(x) < 4)
        add(r, r)
      }
    },
    resolve({ caster, pos, move, multi }) {
      move(caster, 0)
      multi((k) => 5 - pos(k))
    },
  },
} satisfies SkillTable
