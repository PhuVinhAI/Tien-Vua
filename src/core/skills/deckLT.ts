import { isMirror, mirrorAt, mirrorRow, onRow } from '../lienTran.ts'
import { canRescue } from '../model.ts'
import { giveOneForce, other, pairs } from './shared.ts'
import type { EffectContext, SkillTable, TargetContext } from './types.ts'

export const byColour = (lanes: number[]) => lanes.slice().sort((a, b) => (a % 4) - (b % 4))
export const mirrorLanes = ({ men }: TargetContext, lanes: number[]) =>
  lanes.filter((i) => mirrorAt(men, i))

export function matchAcross({ friendly, pos, one }: TargetContext, last = 3) {
  one(friendly.filter((i) => pos(i) !== pos(other(i)) && onRow(pos(other(i)), 1, last)))
}
export const placeAcross = ({ x, pos, move }: EffectContext) => {
  move(x, pos(other(x)))
}
export function placePair({ move }: EffectContext, lane: number, row: number) {
  move(lane, row)
  move(other(lane), row)
}

export function returnMain({ state, pos, one }: TargetContext, max: number) {
  const main = state.ltMain
  if (!main?.paired || state.main < 0 || state.steps > max) return
  const lane = state.main
  const from = main.to - state.steps
  if (onRow(from, 1, 3) && pos(lane) === main.to && pos(other(lane)) === from) one([lane])
}
export const restoreMain = ({ x, state, move }: EffectContext) => {
  if (state.ltMain) move(x, state.ltMain.to - state.steps)
}

export const rescueTargets = ({ home, men, cards, one }: TargetContext) =>
  one(home.filter((i) => canRescue(men[i]) && !cards[men[i].id].king))

export const chargePair = (c: TargetContext) => c.one(mirrorLanes(c, c.allies).filter(c.low))
export function paintTargets(c: TargetContext, split: boolean) {
  if (!mirrorRow(c.men, c.caster)) return
  const allies = mirrorLanes(c, c.beside).filter(c.low)
  c.one(allies)
  if (split) pairs(allies, (x, y) => c.add([x, y]))
}
export function paintCharge({ caster, list, pos, move, force }: EffectContext) {
  move(caster, pos(caster) - 1)
  for (const lane of list) force(lane, list.length === 1 ? 2 : 1)
}
export const fallCharge = (c: TargetContext) => {
  c.rows(mirrorLanes(c, c.friendly), (row) =>
    pairs(row, (x, y) => {
      if (c.low(x) || c.low(y)) c.add([x, y])
    }),
  )
}

export function raiseRow(c: TargetContext, third: boolean) {
  const { cards, men, pos, same, add } = c
  const options = mirrorLanes(c, c.friendly).filter((i) => pos(i) < 4)
  for (const x of options) {
    if (cards[men[x].id].king) continue
    const row = options.filter((i) => i !== x && same(i, x))
    for (const y of row) add([x, y])
    if (third) pairs(row, (y, z) => add([x, y, z]))
  }
}
export function liftPairs(c: EffectContext) {
  for (const lane of byColour(c.list)) placePair(c, lane, c.pos(lane) + 1)
  c.force(c.x, 1)
}

export function pairedJudgment(c: TargetContext, across = false) {
  const options = mirrorLanes(c, c.enemies)
  for (const x of options)
    for (const y of options)
      if (x !== y && (c.same(x, y) || (across && [x, y].includes(c.across)))) c.add([x, y], [x, y])
}
export const pushJudgment = ({ x, multi }: EffectContext) => multi((i) => (i === x ? 2 : 1))
export const exposedVerdict = (c: TargetContext) =>
  c.push(mirrorLanes(c, c.enemies).filter((i) => c.pos(i) >= 2 && !c.hidden(i)))

export const deckLT = {
  'LT-V:0': {
    targets({ friendly, pos, add }) {
      pairs(friendly, (x, y) => {
        const row = pos(other(x))
        if (row === pos(other(y)) && onRow(row, 1, 3) && (pos(x) !== row || pos(y) !== row))
          add([x, y])
      })
    },
    resolve({ list, move, pos }) {
      for (const lane of list) move(lane, pos(other(lane)))
    },
  },
  'LT-V:1': { targets: (c) => matchAcross(c), resolve: placeAcross },
  'LT-V:2': {
    targets({ friendly, pos, add }) {
      pairs(friendly, (x, y) => {
        if (
          pos(x) !== pos(y) &&
          (isMirror(pos(y), pos(other(x))) || isMirror(pos(x), pos(other(y))))
        )
          add([x, y])
      })
    },
    resolve({ x, y, swap }) {
      swap(x, y)
    },
  },
  'LT-V:3': {
    targets({ friendly, pos, add }) {
      for (const anchor of friendly) {
        const row = pos(anchor)
        if (!onRow(row, 1, 3)) continue
        pairs(
          friendly.filter((i) => pos(i) !== row),
          (x, y) => {
            if (pos(other(x)) === row || pos(other(y)) === row) add([anchor, x, y])
          },
        )
      }
    },
    resolve({ x, list, pos, move }) {
      for (const lane of list.slice(1)) move(lane, pos(x))
    },
  },
  'LT-V:4': { targets: (c) => raiseRow(c, false), resolve: liftPairs },
  'LT-C:0': {
    targets: (c) => matchAcross(c),
    resolve(c) {
      placeAcross(c)
      c.force(c.caster, 1)
    },
  },
  'LT-C:0L': {
    targets({ enemies, pos, one }) {
      one(enemies.filter((i) => pos(i) !== pos(other(i)) && onRow(pos(other(i)), 1, 3)))
    },
    resolve: placeAcross,
  },
  'LT-C:1': { targets: (c) => returnMain(c, 1), resolve: restoreMain },
  'LT-C:2': {
    targets(c) {
      c.one(mirrorLanes(c, c.friendly).filter((i) => c.pos(i) >= 2))
    },
    resolve(c) {
      placePair(c, c.x, c.pos(c.x) - 1)
    },
  },
  'LT-C:3': {
    targets: rescueTargets,
    resolve({ x, rescue }) {
      rescue(x)
    },
  },
  'LT-H:0': {
    targets: chargePair,
    resolve(c) {
      giveOneForce(c)
      if (c.pos(c.x) === c.pos(c.caster) && mirrorAt(c.men, c.caster)) c.force(c.caster, 1)
    },
  },
  'LT-H:1': {
    targets(c) {
      const { main, ltMain } = c.state
      if (
        ltMain &&
        c.allies.includes(main) &&
        c.pos(main) === ltMain.to &&
        mirrorAt(c.men, main) &&
        c.low(main)
      )
        c.one([main])
    },
    resolve: giveOneForce,
  },
  'LT-H:2': { targets: (c) => paintTargets(c, false), resolve: paintCharge },
  'LT-H:3': {
    targets: fallCharge,
    resolve({ list, force }) {
      for (const lane of list) force(lane, 1)
    },
  },
  'LT-P:0': {
    targets(c) {
      c.one(mirrorLanes(c, c.enemies).filter(c.hidden))
    },
    resolve({ caster, x, expose, force }) {
      expose(x)
      force(caster, 1)
    },
  },
  'LT-P:1': {
    targets(c) {
      c.push(mirrorLanes(c, c.enemies))
    },
    resolve({ x, force, push }) {
      force(x, -1)
      push(x, 1)
    },
  },
  'LT-P:2': { targets: (c) => pairedJudgment(c), resolve: pushJudgment },
  'LT-P:3': {
    targets: exposedVerdict,
    resolve({ x, move, push }) {
      move(other(x), 0)
      push(x, 3)
    },
  },
} satisfies SkillTable
