import { COMBO_REVISION, type SkillTable, type SkillRule } from './types.ts'
import { other, pairs, pushAllTwo, revealTarget, showSupportLaw } from './shared.ts'
import { supportSame } from '../xungPhong.ts'
const allyOnOtherRow: SkillRule['targets'] = ({ caster, allies, same, one }) => {
  one(allies.filter((x) => !same(caster, x)))
}

export const deckLT = {
  // Vua Gương
  'LT-V:0': {
    targets({ friendly, enemies, out, paired, add }) {
      if (friendly.some((j) => out(j) && paired(j, friendly)))
        pairs(enemies, (x, y) => add([x, y], [x, y]))
    },
    resolve({ multi }) {
      multi(1)
    },
  },
  'LT-V:1': {
    targets({ caster, enemies, same, push }) {
      push(enemies.filter((j) => same(j, caster)))
    },
    resolve({ x, expose, push }) {
      expose(x)
      push(x, 1)
    },
  },
  'LT-V:2': {
    targets({ caster, enemies, same, add }) {
      for (const x of enemies)
        if (same(x, caster)) for (const y of enemies) if (x !== y) add([x, y], [x, y])
    },
    resolve({ x, multi }) {
      multi((k) => (k === x ? 2 : 1))
    },
  },
  'LT-V:3': {
    targets({ actor, enemies, beside, add }) {
      if (actor.p && beside.length) pairs(enemies, (x, y) => add([x, y], [x, y]))
    },
    resolve: pushAllTwo,
  },
  'LT-V:4': {
    targets({ caster, advanced, same, add }) {
      const row = advanced.filter((j) => same(caster, j))
      if (row.length >= 2) add(row, row)
    },
    resolve({ row, expose, move, multi }) {
      const allies = row()
      multi(3, (k) => expose(k))
      for (const k of allies) move(k, 0)
    },
  },

  // Người vẽ cầu
  'LT-C:0': {
    targets({ friendly, pos, one }) {
      one(friendly.filter((x) => pos(x) !== 2))
    },
    resolve({ caster, x, move, force }) {
      move(x, 2)
      force(caster, 1)
    },
  },
  'LT-C:0L': {
    targets({ enemies, pos, one }) {
      one(enemies.filter((x) => pos(x) !== 2))
    },
    resolve({ x, move }) {
      move(x, 2)
    },
  },
  'LT-C:1': {
    targets({ friendly, enemies, pos, push }) {
      if (friendly.some((j) => pos(j) === 2)) push(enemies.filter((x) => pos(x) === 2))
    },
    resolve({ x, push }) {
      push(x, 1)
    },
  },
  'LT-C:2': {
    targets({ allies, pos, low, one }) {
      one(allies.filter((x) => pos(x) !== 2 || low(x)))
    },
    resolve({ x, move, force }) {
      move(x, 2)
      force(x, 1)
    },
  },
  'LT-C:3': {
    targets({ enemies, pos, add, one }) {
      const moved = enemies.filter((x) => pos(x) !== 2)
      one(moved)
      pairs(moved, (x, y) => add([x, y]))
    },
    resolve({ list, expose, move }) {
      for (const k of list) {
        move(k, 2)
        expose(k)
      }
    },
  },

  // Họa sư
  'LT-H:0': {
    targets: allyOnOtherRow,
    resolve({ caster, x, pos, move, force }) {
      move(x, pos(caster))
      force(x, 1)
    },
  },
  'LT-H:1': {
    targets({ actor, beside, on, hidden, one }) {
      if (actor.p) one(beside.map(other).filter((j) => on(j) && hidden(j)))
    },
    resolve: revealTarget,
  },
  'LT-H:2': {
    targets: allyOnOtherRow,
    resolve({ caster, x, pos, move, force }) {
      move(caster, pos(x))
      force(x, 2)
    },
  },
  'LT-H:3': {
    targets({ state, friendly, low, add }) {
      pairs(friendly, (x, y) => {
        if (supportSame(state, x, y) && (low(x) || low(y))) add([x, y])
      })
    },
    resolve(c) {
      const { state, x, y, force } = c
      if (!supportSame(state, x, y)) return
      showSupportLaw(c, x, y)
      force(x, 2)
      force(y, 2)
    },
  },

  // Phán quan
  'LT-P:0': {
    targets({ revision, caster, enemies, pos, low, hidden, same, paired, one, add }) {
      if (revision >= COMBO_REVISION) {
        one(enemies.filter((x) => paired(x, enemies) && (hidden(x) || low(caster))))
        return
      }
      for (const x of enemies)
        for (const y of enemies)
          if (x !== y && same(x, y) && (hidden(x) || pos(y) < 4 || low(caster))) add([x, y])
    },
    resolve({ revision, caster, x, y, pos, expose, move, force }) {
      expose(x)
      if (revision < COMBO_REVISION) move(y, Math.min(4, pos(y) + 1))
      force(caster, 1)
    },
  },
  'LT-P:1': {
    targets({ men, enemies, add, rows }) {
      rows(enemies, (row) => {
        if (row.some((x) => men[x].n)) add(row)
      })
    },
    resolve({ list, force }) {
      for (const k of list) force(k, -1)
    },
  },
  'LT-P:2': {
    targets({ enemies, same, add }) {
      pairs(enemies, (x, y) => {
        if (same(x, y)) add([x, y], [x, y])
      })
    },
    resolve({ list, pos, expose, multi }) {
      multi(1)
      for (const k of list) if (pos(k) < 5) expose(k)
    },
  },
  'LT-P:3': {
    targets({ enemies, add, rows }) {
      rows(enemies, (row) => add(row, row))
    },
    resolve: pushAllTwo,
  },
} satisfies SkillTable
