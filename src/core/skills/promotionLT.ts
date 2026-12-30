import type { SkillTable, SkillRule } from './types.ts'
import { other, pairs, uniq } from './shared.ts'
import { subsets } from '../promotion.ts'
const mirrorGroups: SkillRule['targets'] = ({ tier, friendly, aligned, out, add }) => {
  for (const row of subsets(
    friendly.filter((x) => out(x) && aligned(x)),
    tier === 3 ? 2 : 3,
  ))
    add(row, row.map(other))
}

const collapseMirrors: SkillRule['resolve'] = ({ action, list, x, y, pos, move, multi }) => {
  const left = pos(x),
    right = pos(y),
    high = Math.max(...list.map(pos))
  for (const k of list) move(k, 0)
  multi((k) => (action.b === 4 ? high + 1 : other(k) === x ? right : left))
}

export const promotionLT = {
  // Đồng Kính Vương
  'LT-A:0': {
    targets({ friendly, pos, aligned, one }) {
      one(friendly.filter((x) => aligned(x) && pos(x) < 4))
    },
    resolve({ caster, x, pos, move, force }) {
      move(x, pos(x) + 1)
      move(other(x), pos(other(x)) + 1)
      force(caster, 1)
      if (x !== caster) force(x, 1)
    },
  },
  'LT-A:1': {
    targets({ friendly, pos, same, add }) {
      pairs(friendly, (x, y) => {
        if (!same(x, y) && (pos(x) === pos(other(y)) || pos(y) === pos(other(x)))) add([x, y])
      })
    },
    resolve({ list, x, y, pos, expose, swap, force }) {
      swap(x, y)
      for (const k of list)
        if (pos(k) === pos(other(k))) {
          expose(other(k))
          force(k, 1)
        }
    },
  },
  'LT-A:2': {
    targets({ pending, aligned, add }) {
      const saved = pending?.hits.filter(aligned) ?? []
      if (saved.length) add(saved, saved.map(other))
    },
    resolve({ multi }) {
      multi(2)
    },
  },
  'LT-A:3': {
    targets: mirrorGroups,
    resolve: collapseMirrors,
  },
  'LT-A:4': {
    targets: mirrorGroups,
    resolve: collapseMirrors,
  },

  // Nghịch Kính Vương
  'LT-B:0': {
    targets({ men, enemies, pos, on, one }) {
      one(
        enemies.filter(
          (x) =>
            men[x].d !== '' && men[x].d !== 'back' && on(other(x)) && pos(x) + pos(other(x)) !== 4,
        ),
      )
    },
    resolve({ caster, x, pos, move, force }) {
      const dest = 4 - pos(x),
        bonus = pos(other(x)) - dest >= 2
      move(other(x), dest)
      force(caster, bonus ? 2 : 1)
    },
  },
  'LT-B:1': {
    targets({ friendly, pos, out, add }) {
      for (const x of friendly)
        if (pos(x) + pos(other(x)) === 4 && out(x)) {
          add([x], [], 1)
          if (pos(x) > 1) add([x], [], 2)
        }
    },
    resolve({ action, x, pos, move, steal }) {
      move(x, pos(x) - action.distance!)
      move(other(x), pos(other(x)) + action.distance!)
      if (!pos(x)) steal(other(x), 1)
    },
  },
  'LT-B:2': {
    targets({ enemies, pos, one }) {
      one(enemies.filter((x) => pos(x) < 2))
    },
    resolve({ caster, x, pos, expose, move, force }) {
      expose(x)
      move(x, 4 - pos(x))
      if (pos(x) + pos(other(x)) === 4) force(caster, 1)
    },
  },
  'LT-B:3': {
    targets({ friendly, pos, add }) {
      for (const x of friendly) if (pos(x) + pos(other(x)) === 4) add([x], [other(x)])
    },
    resolve({ x, pos, move, push, force }) {
      force(other(x), -3)
      if (push(other(x), pos(x) + 1)) move(x, 0)
    },
  },
  'LT-B:4': {
    targets({ friendly, enemies, pos, add }) {
      if (uniq(friendly.filter((x) => pos(x) + pos(other(x)) === 4).map(pos)).length >= 3)
        add(enemies, enemies)
    },
    resolve({ hits, pos, move, multi }) {
      for (const k of hits) move(k, 4 - pos(k))
      multi(2)
    },
  },
} satisfies SkillTable
