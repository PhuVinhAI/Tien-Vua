import type { SkillTable } from './types.ts'
import { other } from './shared.ts'
import { subsets } from '../promotion.ts'
import { sideOf as side } from '../model.ts'

export const promotionTC = {
  // Trấn Vương
  'TC-A:0': {
    targets({ team, caster, pending, pos, on, one }) {
      one(pending?.hits.filter((x) => side(x) === team && on(x) && pos(x) > pos(caster)) ?? [])
    },
    resolve({ caster, x, pos, move, force }) {
      move(x, 0)
      move(caster, pos(caster) + 1, 'pushed')
      force(caster, 2)
    },
  },
  'TC-A:1': {
    targets({ caster, allies, pos, one }) {
      one(allies.filter((x) => pos(x) > pos(caster)))
    },
    resolve({ caster, x, pos, swap, force }) {
      const delta = pos(x) - pos(caster)
      swap(caster, x)
      force(x, Math.min(2, delta))
    },
  },
  'TC-A:2': {
    targets({ caster, across, back, pos, on, add }) {
      for (const x of back)
        if (pos(x) < pos(caster)) for (const y of [across, other(x)]) if (on(y)) add([x, y], [y])
    },
    resolve({ caster, x, y, pos, move, push }) {
      const delta = pos(caster) - pos(x)
      move(caster, pos(x))
      push(y, delta)
    },
  },
  'TC-A:3': {
    targets({ caster, allies, pos, on, add }) {
      for (const row of subsets(allies.filter((x) => pos(x) < pos(caster) && on(other(x)))))
        add(row, row.map(other))
    },
    resolve({ caster, pos, multi }) {
      multi((k) => pos(caster) - pos(other(k)))
    },
  },
  'TC-A:4': {
    targets({ caster, enemies, allies, pos, add }) {
      if (pos(caster) === 4 && allies.filter((x) => !pos(x)).length >= 2)
        for (const x of enemies) add([x], enemies)
    },
    resolve({ caster, x, pos, own, move, multi, force }) {
      move(caster, 0)
      multi((k) => (k === x ? 5 - pos(k) : 2))
      for (const k of own(caster)) if (k !== caster && !pos(k)) force(k, 1)
    },
  },

  // Cô Vương
  'TC-B:0': {
    targets({ actor, friendly, add }) {
      if (!actor.n && friendly.length < 4) add()
    },
    resolve({ caster, empty, move, force }) {
      const n = empty()
      move(caster, n)
      force(caster, n)
    },
  },
  'TC-B:1': {
    targets({ men, caster, enemies, on, out, one }) {
      if (out(caster))
        one(enemies.filter((x) => !on(other(x)) && men[x].d !== '' && men[x].d !== 'back'))
    },
    resolve({ caster, x, pos, own, move, force }) {
      move(caster, own(caster).filter((k) => pos(k) === 6).length >= 2 ? 0 : pos(caster) - 1)
      force(x, -1)
    },
  },
  'TC-B:2': {
    targets({ home, enemies, pos, add }) {
      for (const x of home) if (pos(x) === 5) for (const y of enemies) add([x, y], [y])
    },
    resolve({ state, men, x, y, push, banish }) {
      push(y, men[x].n + 1)
      if (state.won < 0) banish(x)
    },
  },
  'TC-B:3': {
    targets({ friendly, enemies, push }) {
      if (friendly.length < 4) push(enemies)
    },
    resolve({ x, pos, empty, push, force }) {
      const bonus = pos(other(x)) >= 5
      if (bonus) force(x, -3)
      push(x, empty() + Number(bonus))
    },
  },
  'TC-B:4': {
    targets({ state, team, home, friendly, enemies, pos, add }) {
      if (
        !state.seals[team] &&
        friendly.length === 1 &&
        home.filter((x) => pos(x) === 6).length >= 2
      )
        add(enemies, enemies)
    },
    resolve({ state, caster, hits, pos, move, multi, log, seats }) {
      const fall = hits.some((k) => pos(k) >= 2)
      move(caster, 0)
      multi(3)
      if (fall && state.won < 0) {
        state.seals[side(caster)] = 1
        if (log)
          log(
            'Độc vương thiên hạ · Phe ' + seats[side(caster)] + ' hồi 1 Ấn',
            'seal',
            [caster],
            -1,
            'restore',
          )
      }
    },
  },
} satisfies SkillTable
