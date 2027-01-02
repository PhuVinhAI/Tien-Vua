import { COMBO_REVISION, type SkillTable } from './types.ts'
import {
  other,
  pairs,
  pushAllTwo,
  revealTarget,
  showSupportLaw,
  supportAllies,
  supportOneForce,
} from './shared.ts'
import { supportSame } from '../xungPhong.ts'
import { tileColor, flagSquare } from '../orders.ts'

export const packHB1 = {
  // Quân sư
  'HB1-QS:0': {
    targets({ enemies, pos, add }) {
      pairs(enemies, (x, y) => {
        if (Math.abs(pos(x) - pos(y)) === 1) add(pos(x) < pos(y) ? [x, y] : [y, x])
      })
    },
    resolve({ caster, x, y, pos, move, force }) {
      move(x, pos(y))
      force(caster, 1)
    },
  },
  'HB1-QS:0L': {
    targets({ enemies, advanced, hidden, paired, one }) {
      one(advanced.filter((x) => hidden(x) && paired(x, enemies)))
    },
    resolve: revealTarget,
  },
  'HB1-QS:1': {
    targets({ men, enemies, advanced, hidden, paired, one }) {
      one(advanced.filter((x) => !hidden(x) && paired(x, enemies) && men[x].n > 0))
    },
    resolve({ x, force }) {
      force(x, -1)
    },
  },
  'HB1-QS:2': {
    targets({ men, enemies, pos, add }) {
      for (const x of enemies)
        if (men[x].d === 'hit')
          for (const y of enemies) if ([1, 2].includes(pos(x) - pos(y))) add([x, y])
    },
    resolve({ x, y, pos, move }) {
      move(y, pos(x))
    },
  },
  'HB1-QS:3': {
    chooseVictim: true,
    targets({ advanced, same, add }) {
      pairs(advanced, (x, y) => {
        if (same(x, y)) add([x, y])
      })
    },
    resolve({ x, y, push, force }) {
      push(x, 3)
      force(y, -1)
    },
  },

  // Hộ vệ
  'HB1-HV:0': {
    targets({ actor, allies, pos, one }) {
      one(allies.filter((x) => pos(x) === actor.p + 2))
    },
    resolve({ caster, x, pos, move, force }) {
      move(x, pos(x) - 1)
      move(caster, pos(caster) + 1)
      force(caster, 1)
    },
  },
  'HB1-HV:1': {
    targets(c) {
      if (c.actor.p) c.one(supportAllies(c).filter(c.low))
    },
    resolve: supportOneForce,
  },
  'HB1-HV:2': {
    targets(c) {
      if (
        c.pending?.hits.includes(c.caster) &&
        supportAllies(c).some((i) => c.pending?.hits.includes(i))
      )
        c.add(c.pending.hits)
    },
    resolve(c) {
      const allies = c.list.filter((i) => i !== c.caster && supportSame(c.state, c.caster, i))
      if (allies.length && allies.every((i) => c.pos(i) !== c.pos(c.caster)))
        showSupportLaw(c, c.caster, allies[0])
    },
  },
  'HB1-HV:3': {
    targets(c) {
      if (c.actor.p) c.one(supportAllies(c))
    },
    resolve(c) {
      const { caster, x, pos, row, move, force } = c
      if (!supportSame(c.state, caster, x)) return
      showSupportLaw(c, caster, x)
      for (const k of row()) if (k !== caster) move(k, 0)
      force(x, 1)
      move(caster, pos(caster) + 1, 'pushed')
    },
  },

  // Du kích
  'HB1-DK:0': {
    targets({ state, allies, last, out, one }) {
      if (last >= 0 && state.steps === 2) one(allies.filter(out))
    },
    resolve({ revision, caster, x, pos, move, force }) {
      move(x, pos(x) - 1)
      if (revision >= COMBO_REVISION && pos(x) === 0) force(caster, 1)
    },
  },
  'HB1-DK:1': {
    targets({ state, caster, allies, last, same, one }) {
      if (last >= 0 && state.steps === 1) one(allies.filter((x) => !same(x, caster)))
    },
    resolve({ caster, x, swap }) {
      swap(caster, x)
    },
  },
  'HB1-DK:2': {
    targets({ men, caster, back, on, low, one }) {
      one(back.filter((x) => x !== caster && low(x) && on(other(x)) && men[other(x)].n))
    },
    resolve({ x, force }) {
      force(other(x), -1)
      force(x, 1)
    },
  },
  'HB1-DK:3': {
    targets({ caster, back, last, on, add }) {
      if (last >= 0)
        for (const x of back)
          if (x !== caster && on(other(x)) && other(x) !== last) add([x], [last, other(x)])
    },
    resolve: pushAllTwo,
  },

  // Chưởng kỳ
  'HB1-CK:0': {
    targets({ caster, actor, allies, pos, one }) {
      one(allies.filter((x) => tileColor(x, pos(x)) !== tileColor(caster, actor.p)))
    },
    resolve({ caster, x, pos, move, force }) {
      move(caster, flagSquare(caster, tileColor(x, pos(x))))
      force(caster, 1)
    },
  },
  'HB1-CK:1': {
    targets({ caster, actor, allies, pos, low, one }) {
      if (actor.p)
        one(allies.filter((x) => low(x) && tileColor(x, pos(x)) === tileColor(caster, actor.p)))
    },
    resolve({ caster, x, pos, move, force }) {
      force(x, 1)
      move(caster, pos(caster) - 1)
    },
  },
  'HB1-CK:2': {
    targets({ men, caster, actor, enemies, pos, push }) {
      push(
        enemies.filter((x) => men[x].n > 0 && tileColor(x, pos(x)) === tileColor(caster, actor.p)),
      )
    },
    resolve({ x, push, steal }) {
      steal(x, 1)
      push(x, 1)
    },
  },
  'HB1-CK:3': {
    targets({ caster, actor, across, allies, pos, on, add }) {
      if (on(across)) {
        const linked = allies.filter(
          (x) => on(other(x)) && tileColor(x, pos(x)) === tileColor(caster, actor.p),
        )
        pairs(linked, (x, y) => add([x, y], [across, other(x), other(y)]))
      }
    },
    resolve: pushAllTwo,
  },
} satisfies SkillTable
