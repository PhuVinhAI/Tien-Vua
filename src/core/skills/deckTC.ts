import { COMBO_REVISION, type SkillTable, type SkillRule } from './types.ts'
import {
  blockOnly,
  distinctRows,
  giveOneForce,
  other,
  pairs,
  pushAllTwo,
  pushTwo,
  revealTarget,
  strikeAndCharge,
} from './shared.ts'
const singlePushResponse: SkillRule['targets'] = ({ tier, pending, on, add }) => {
  if (pending?.hits.length === 1)
    add([pending.hits[0]], tier === 3 && pending.i >= 0 && on(pending.i) ? [pending.i] : [])
}

export const deckTC = {
  // Nhân Vương
  'TC-V:0': {
    targets({ friendly, pos, out, add }) {
      for (const x of friendly.filter(out)) {
        add([x], [], 1)
        if (pos(x) >= 2) add([x], [], 2)
      }
    },
    resolve({ action, x, pos, move }) {
      move(x, pos(x) - (action.distance ?? 1))
    },
  },
  'TC-V:1': {
    targets({ revision, caster, back, allies, pos, low, one }) {
      const returned = back.filter((x) => x !== caster && pos(x) === 0)
      if (returned.length)
        one((revision >= COMBO_REVISION ? allies : returned).filter((x) => pos(x) === 0 && low(x)))
    },
    resolve: giveOneForce,
  },
  'TC-V:2': {
    targets({ allies, pos, one }) {
      one(allies.filter((x) => pos(x) >= 3))
    },
    resolve({ x, move, force }) {
      move(x, 0)
      force(x, 2)
    },
  },
  'TC-V:3': {
    targets({ friendly, out, add }) {
      pairs(friendly.filter(out), (x, y) => add([x, y]))
    },
    resolve({ list, pos, move, force }) {
      for (const k of list) {
        move(k, pos(k) - 2)
        force(k, 1)
      }
    },
  },
  'TC-V:4': {
    targets({ actor, enemies, allies, pos, add }) {
      if (!actor.p && allies.filter((x) => pos(x) === 4).length >= 2) add(enemies, enemies)
    },
    resolve({ caster, own, move, multi }) {
      for (const k of own(caster)) move(k, 0)
      multi(2)
    },
  },

  // Lính gác
  'TC-L:0': {
    targets: singlePushResponse,
    resolve({ caster, force }) {
      force(caster, 1)
    },
  },
  'TC-L:1': {
    targets({ caster, pending, pos, add }) {
      if (pending?.hits.length === 1 && pending.hits[0] !== caster && pos(pending.hits[0]) >= 3)
        add(pending.hits)
    },
    resolve: blockOnly,
  },
  'TC-L:2': {
    targets: singlePushResponse,
    resolve({ x, force }) {
      force(x, 1)
    },
  },
  'TC-L:3': {
    targets: singlePushResponse,
    resolve({ blocked, pos, push }) {
      if (blocked && blocked.i >= 0 && pos(blocked.i) < 5) push(blocked.i, 2)
    },
  },

  // Cung thủ
  'TC-C:0': {
    targets({ back, advanced, push }) {
      if (back.length) push(advanced)
    },
    resolve: strikeAndCharge,
  },
  'TC-C:1': {
    targets({ back, on, hidden, one }) {
      one(back.map(other).filter((j) => on(j) && hidden(j)))
    },
    resolve: revealTarget,
  },
  'TC-C:2': {
    targets({ actor, enemies, pos, push }) {
      push(enemies.filter((j) => pos(j) > actor.p))
    },
    resolve: pushTwo,
  },
  'TC-C:3': {
    targets({ friendly, back, advanced, pos, paired, add }) {
      if (advanced.length && back.some((j) => !pos(j) && paired(j, friendly)))
        add(advanced, advanced)
    },
    resolve: pushAllTwo,
  },

  // Sứ thần
  'TC-S:0': {
    targets: distinctRows,
    resolve({ caster, x, y, swap, force }) {
      swap(x, y)
      force(caster, 1)
    },
  },
  'TC-S:1': {
    targets({ men, allies, low, one }) {
      one(allies.filter((j) => men[j].d === 'swap' && low(j)))
    },
    resolve: giveOneForce,
  },
  'TC-S:2': {
    targets({ actor, allies, pos, one }) {
      one(allies.filter((j) => pos(j) > actor.p))
    },
    resolve({ caster, x, pos, move, swap }) {
      swap(caster, x)
      move(caster, pos(caster) - 2)
    },
  },
  'TC-S:3': {
    targets: distinctRows,
    resolve({ x, y, move, swap }) {
      const front = swap(x, y)
      move(front === x ? y : x, 0)
    },
  },
} satisfies SkillTable
