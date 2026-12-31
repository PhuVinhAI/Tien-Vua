import { canRescue } from '../model.ts'
import { giveOneForce, other, pushTwo } from './shared.ts'
import {
  DAN_TRIEU_REVISION,
  HOI_TRIEU_BALANCE_REVISION,
  type SkillRule,
  type SkillTable,
} from './types.ts'

const edgeRescue: SkillRule = {
  targets({ revision, tier, actor, home, men, one }) {
    const first = tier === 1 && revision >= HOI_TRIEU_BALANCE_REVISION ? 2 : 3
    if (actor.p >= first && actor.p <= 3) one(home.filter((x) => canRescue(men[x])))
  },
  resolve({ caster, x, men, move, rescue }) {
    if (!canRescue(men[x])) return
    move(caster, 4)
    rescue(x)
  },
}

export const rescuedOpposite: SkillRule['targets'] = ({ allies, men, pos, on, add }) => {
  for (const x of allies) {
    const y = other(x)
    if (men[x].rescue === 'fresh' && on(y) && pos(y) > 0) add([x], [y])
  }
}

export const deckHT = {
  'HT-V:0': {
    targets({ revision, friendly, men, cards, pos, on, add }) {
      const limit = revision >= HOI_TRIEU_BALANCE_REVISION ? 4 : 2
      for (const x of friendly) {
        const start = pos(x)
        if (start < 1 || start > limit) continue
        const unit = men[x]
        const enemy = other(x)
        // The extra push depends on a general whose identity is already public.
        const pushes =
          revision >= DAN_TRIEU_REVISION &&
          start <= 2 &&
          unit.f &&
          unit.known &&
          !cards[unit.id].king &&
          on(enemy)
        add([x], pushes ? [enemy] : [])
      }
    },
    resolve({ revision, x, pos, move, force, hits, push }) {
      const start = pos(x)
      move(x, revision >= HOI_TRIEU_BALANCE_REVISION && start >= 3 ? 0 : start + 1)
      force(x, 1)
      const [enemy] = hits
      if (revision >= DAN_TRIEU_REVISION && enemy !== undefined) push(enemy, 2)
    },
  },
  'HT-V:1': {
    targets({ allies, men, low, one }) {
      one(allies.filter((x) => men[x].rescue === 'fresh' && low(x)))
    },
    resolve: giveOneForce,
  },
  'HT-V:2': {
    targets({ allies, pos, on, add }) {
      for (const x of allies) {
        const y = other(x)
        if ((pos(x) === 1 || pos(x) === 2) && on(y) && pos(y) > 0) add([x], [y])
      }
    },
    resolve({ x, pos, move, push }) {
      move(x, pos(x) + 1)
      push(other(x), 2)
    },
  },
  'HT-V:3': edgeRescue,
  'HT-V:4': {
    targets: rescuedOpposite,
    resolve({ x, move, push }) {
      move(x, 1)
      push(other(x), 3)
    },
  },

  'HT-N:0': {
    targets({ actor, add }) {
      if (!actor.p) add()
    },
    resolve({ caster, move, force }) {
      move(caster, 1)
      force(caster, 1)
    },
  },
  'HT-N:1': edgeRescue,
  'HT-N:2': {
    targets({ actor, caster, pending, men, add }) {
      if (actor.p !== 4 || pending?.hits.length !== 1) return
      const [x] = pending.hits
      if (x !== caster && x >> 2 === caster >> 2 && men[x].rescue === 'fresh') add([x])
    },
    resolve({ caster, move }) {
      move(caster, 3)
    },
  },
  'HT-N:3': {
    targets({ actor, home, men, pos, add }) {
      if (actor.p !== 3) return
      for (const x of home) {
        const y = other(x)
        if (canRescue(men[x]) && pos(y) >= 2 && pos(y) <= 4) add([x], [y])
      }
    },
    resolve(ctx) {
      if (!canRescue(ctx.men[ctx.x])) return
      edgeRescue.resolve(ctx)
      ctx.push(other(ctx.x), 1)
    },
  },

  'HT-L:0': {
    targets({ actor, add }) {
      if (actor.p >= 1 && actor.p <= 3) add()
    },
    resolve({ caster, pos, move, force }) {
      move(caster, pos(caster) + 1)
      force(caster, 1)
    },
  },
  'HT-L:1': {
    targets({ state, caster, low, add }) {
      if (state.main === caster && low(caster)) add()
    },
    resolve({ caster, force }) {
      force(caster, 1)
    },
  },
  'HT-L:2': {
    targets({ actor, across, pos, push }) {
      if (actor.rescue === 'fresh' && pos(across) >= 3 && pos(across) <= 4) push([across])
    },
    resolve: pushTwo,
  },
  'HT-L:3': {
    targets({ across, pos, push }) {
      if (pos(across) === 2 || pos(across) === 3) push([across])
    },
    resolve({ x, push }) {
      push(x, 1)
    },
  },

  'HT-H:0': {
    targets({ state, allies, men, cards, low, one }) {
      const x = state.main
      if (state.steps === 2 && allies.includes(x) && !cards[men[x].id].king && low(x)) one([x])
    },
    resolve: giveOneForce,
  },
  'HT-H:1': {
    targets({ friendly, allies, men, pos, one }) {
      if (friendly.some((x) => men[x].rescue === 'fresh')) one(allies.filter((x) => pos(x) === 4))
    },
    resolve({ x, move }) {
      move(x, 3)
    },
  },
  'HT-H:2': {
    targets({ allies, pos, add }) {
      for (const x of allies.filter((x) => pos(x) === 4))
        for (const y of allies) if (pos(y) === 1 || pos(y) === 2) add([x, y])
    },
    resolve({ x, y, swap }) {
      swap(x, y)
    },
  },
  'HT-H:3': {
    targets({ allies, pos, one }) {
      one(allies.filter((x) => pos(x) === 1 || pos(x) === 2))
    },
    resolve({ x, move, force }) {
      move(x, 3)
      force(x, 1)
    },
  },
} satisfies SkillTable
