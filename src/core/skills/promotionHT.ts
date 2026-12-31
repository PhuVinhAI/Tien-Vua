import { canRescue } from '../model.ts'
import { rescuedOpposite } from './deckHT.ts'
import { giveOneForce, other } from './shared.ts'
import type { SkillTable } from './types.ts'

export const promotionHT = {
  'HT-A:0': {
    targets({ allies, home, pos, men, add }) {
      const fallen = home.filter((x) => canRescue(men[x]))
      for (const x of allies) if (pos(x) === 3) for (const y of fallen) add([x, y])
    },
    resolve({ x, y, men, move, rescue }) {
      if (!canRescue(men[y])) return
      move(x, 4)
      rescue(y)
    },
  },
  'HT-A:1': {
    targets({ allies, home, pos, men, one }) {
      if (home.some((x) => canRescue(men[x]) || men[x].rescue === 'fresh'))
        one(allies.filter((x) => pos(x) === 4))
    },
    resolve({ x, move }) {
      move(x, 3)
    },
  },
  'HT-A:2': {
    targets({ allies, pos, men, low, add }) {
      const rescued = allies.filter((x) => men[x].rescue === 'fresh' && low(x))
      for (const x of allies) if (pos(x) === 4) for (const y of rescued) add([x, y])
    },
    resolve({ x, y, move, force }) {
      move(x, 3)
      force(y, 1)
    },
  },
  'HT-A:3': {
    targets({ pending, allies, pos, add }) {
      if (pending?.hits.length !== 1) return
      const [x] = pending.hits
      if (allies.includes(x) && pos(x) === 4) add([x])
    },
    resolve: giveOneForce,
  },
  'HT-A:4': {
    targets({ actor, home, men, one }) {
      if (actor.p === 1 || actor.p === 2) one(home.filter((x) => canRescue(men[x])))
    },
    resolve({ caster, x, men, pos, move, rescue, force }) {
      if (!canRescue(men[x])) return
      move(caster, pos(caster) + 1)
      rescue(x)
      force(x, 1)
    },
  },

  'HT-B:0': {
    targets({ allies, pos, add }) {
      for (const x of allies) {
        const y = other(x)
        if (pos(x) === 3 && (pos(y) === 2 || pos(y) === 3)) add([x], [y])
      }
    },
    resolve({ x, move, push }) {
      move(x, 4)
      push(other(x), 1)
    },
  },
  'HT-B:1': {
    targets: rescuedOpposite,
    resolve({ x, push }) {
      push(other(x), 1)
    },
  },
  'HT-B:2': {
    targets({ allies, pos, on, add }) {
      for (const x of allies) {
        const y = other(x)
        if (pos(x) === 4 && on(y) && pos(y) > 0) add([x], [y])
      }
    },
    resolve({ x, move, push }) {
      move(x, 3)
      push(other(x), 2)
    },
  },
  'HT-B:3': {
    targets({ home, men, pos, add }) {
      for (const x of home) {
        const y = other(x)
        if (canRescue(men[x]) && pos(y) >= 3 && pos(y) <= 4) add([x], [y])
      }
    },
    resolve({ x, push }) {
      push(other(x), 2)
    },
  },
  'HT-B:4': {
    targets: rescuedOpposite,
    resolve({ x, push, force }) {
      push(other(x), 3)
      force(x, 1)
    },
  },
} satisfies SkillTable
