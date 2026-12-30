import { COMBO_REVISION, type SkillTable, type SkillRule } from './types.ts'
import { distinctRows, giveOneForce, other, pairs, pushTwo, strikeAndCharge } from './shared.ts'
const lastPushedEnemy: SkillRule['targets'] = ({ last, push }) => {
  if (last >= 0) push([last])
}

const opposingEnemy: SkillRule['targets'] = ({ across, on, push }) => {
  if (on(across)) push([across])
}

export const deckXP = {
  // Bá Vương
  'XP-V:0': {
    targets({ enemies, push }) {
      push(enemies)
    },
    resolve({ x, push }) {
      push(x, 1)
    },
  },
  'XP-V:1': {
    targets({ advanced, pos, one }) {
      one(advanced.filter((x) => pos(x) < 4))
    },
    resolve({ caster, x, pos, paired, move }) {
      const bonus = paired(x)
      move(x, pos(x) + 1)
      if (bonus) move(caster, pos(caster) - 1)
    },
  },
  'XP-V:2': {
    targets({ enemies, paired, push }) {
      push(enemies.filter((x) => paired(x, enemies)))
    },
    resolve({ x, push, force }) {
      force(x, -1)
      push(x, 2)
    },
  },
  'XP-V:3': {
    targets({ advanced, push }) {
      push(advanced)
    },
    resolve({ x, paired, push }) {
      push(x, paired(x) ? 4 : 3)
    },
  },
  'XP-V:4': {
    targets({ advanced, aligned, add }) {
      pairs(advanced.filter(aligned), (a, b) => add([a, b], [a, b]))
    },
    resolve({ multi }) {
      multi(3)
    },
  },

  // Kỵ binh
  'XP-K:0': {
    targets: lastPushedEnemy,
    resolve: strikeAndCharge,
  },
  'XP-K:1': {
    targets({ actor, last, pos, add }) {
      if (last >= 0 && pos(last) > actor.p) add([last])
    },
    resolve({ revision, caster, x, pos, move, paired, force }) {
      move(caster, pos(x))
      if (revision >= COMBO_REVISION && paired(caster)) force(caster, 1)
    },
  },
  'XP-K:2': {
    targets({ state, last, push }) {
      if (last >= 0 && state.steps === 2) push([last])
    },
    resolve: pushTwo,
  },
  'XP-K:3': {
    targets: lastPushedEnemy,
    resolve({ caster, x, move, push }) {
      push(x, 3)
      move(caster, 0)
    },
  },

  // Giáo úy
  'XP-G:0': {
    targets({ caster, across, on, low, hidden, add }) {
      if (on(across) && (hidden(across) || low(caster))) add([across])
    },
    resolve({ caster, x, expose, force }) {
      expose(x)
      force(caster, 1)
    },
  },
  'XP-G:1': {
    targets: opposingEnemy,
    resolve({ x, push, force }) {
      force(x, -1)
      push(x, 1)
    },
  },
  'XP-G:2': {
    targets: opposingEnemy,
    resolve({ caster, x, pos, move, push }) {
      if (push(x, 2)) move(caster, pos(caster) - 2)
    },
  },
  'XP-G:3': {
    targets: opposingEnemy,
    resolve({ x, push, force }) {
      force(x, -3)
      push(x, 3)
    },
  },

  // Thám mã
  'XP-T:0': {
    targets({ friendly, on, aligned, one }) {
      one(friendly.filter((j) => on(other(j)) && !aligned(j)))
    },
    resolve({ x, force, intoLine }) {
      intoLine(x)
      force(x, 1)
    },
  },
  'XP-T:0L': {
    targets({ allies, low, aligned, one }) {
      one(allies.filter((j) => aligned(j) && low(j)))
    },
    resolve: giveOneForce,
  },
  'XP-T:1': {
    targets({ allies, aligned, out, one }) {
      one(allies.filter((j) => out(j) && aligned(j)))
    },
    resolve({ x, pos, move }) {
      move(x, pos(x) - 1)
    },
  },
  'XP-T:2': {
    targets: distinctRows,
    resolve({ x, y, swap, force }) {
      force(swap(x, y), 1)
    },
  },
  'XP-T:3': {
    targets({ friendly, on, low, aligned, add }) {
      pairs(friendly, (x, y) => {
        for (const chosen of [x, y])
          if (low(x) || low(y) || (on(other(chosen)) && !aligned(chosen)))
            add([chosen, chosen === x ? y : x])
      })
    },
    resolve({ x, y, force, intoLine }) {
      force(x, 1)
      force(y, 1)
      intoLine(x)
    },
  },
} satisfies SkillTable
