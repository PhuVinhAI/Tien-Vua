import { sideOf } from '../model.ts'
import { subsets } from '../promotion.ts'
import { inWatchRange, markedGate, watchEnemy, watchPair, watchPairs } from '../thuThanh.ts'
import { blockOnly, giveOneForce, other } from './shared.ts'
import type { EffectContext, SkillRule, SkillTable, TargetContext } from './types.ts'

const workingRow = (row: number) => row === 2 || row === 3
const advanced = (c: TargetContext) => c.friendly.filter((j) => c.pos(j) >= 3)
const sharedRow = (c: TargetContext) => c.beside.filter((j) => workingRow(c.pos(j)))

export function watchChoices(c: TargetContext, pool: number[], limit: number, ordered = false) {
  if (!ordered) {
    for (const list of subsets(pool)) if (list.length <= limit) c.add(list)
    return
  }
  function extend(path: number[], remaining: number[]) {
    if (path.length) c.add(path)
    if (path.length < limit)
      for (const j of remaining)
        extend(
          [...path, j],
          remaining.filter((k) => k !== j),
        )
  }
  extend([], pool)
}

export const chooseDuties = (c: TargetContext, limit: number) =>
  watchChoices(c, sharedRow(c), limit, true)
export const chooseRecall = (c: TargetContext, limit: number) =>
  watchChoices(c, advanced(c), limit, true)
export const pullOne = ({ x, pos, move }: EffectContext) => {
  move(x, pos(x) - 1)
}
export const pullWatch = ({ list, pos, move }: EffectContext) => {
  for (const j of list) move(j, pos(j) - 1)
}

export function pullCovered({ list, pos, move }: EffectContext) {
  for (const j of list) if (workingRow(pos(j))) move(j, pos(j) - 1)
}

export function recall(c: EffectContext, award: number, fromEdgeOnly = false) {
  const eligible: number[] = []
  for (const j of c.list) {
    const row = c.pos(j)
    c.move(j, 2)
    if (row !== c.pos(j) && (!fromEdgeOnly || row === 4) && !c.cards[c.men[j].id].king)
      eligible.push(j)
  }
  if (award) for (const j of eligible) c.force(j, award)
}

export const rulerRear = (c: TargetContext) =>
  c.allies.filter((j) => c.men[j].tcRetreat && c.low(j) && watchPair(c.state, j, c.caster))

export const guardedLanes = (c: TargetContext, max: number, covers: (j: number) => boolean) => {
  if (!c.pending?.hits.length || c.pending.hits.length > max) return []
  return c.pending.hits.filter((j) => sideOf(j) === c.team && covers(j))
}

export const kingCover = (c: TargetContext, j: number, bothEnds = false) =>
  j === c.caster || watchPair(c.state, j, c.caster) || (bothEnds && watchPair(c.state, c.caster, j))

export const guardCover = (c: TargetContext, j: number, bothEnds = false) =>
  watchPair(c.state, j, c.caster) || (bothEnds && watchPair(c.state, c.caster, j))

export const finishLowering = (c: TargetContext) =>
  c.one(sharedRow(c).filter((j) => c.men[j].tcPushed))

export function bowGates(c: TargetContext, onlyHidden?: boolean) {
  return c.friendly.filter(
    (rear) =>
      markedGate(c.state, rear) &&
      inWatchRange(c.state, c.caster, rear) &&
      (onlyHidden === undefined || c.hidden(other(rear)) === onlyHidden),
  )
}

export const bowShot = (c: TargetContext, revealed = false) => {
  for (const rear of bowGates(c, revealed ? false : undefined)) c.add([rear], [other(rear)])
}
export const bowReveal: SkillRule = {
  targets(c) {
    c.one(bowGates(c, true))
  },
  affected(a) {
    return [other(a.a[0])]
  },
  resolve({ x, expose }) {
    expose(other(x))
  },
}
export const bowTwo: SkillRule = {
  targets: bowShot,
  resolve({ x, push }) {
    push(other(x), 2)
  },
}

export const watchSwap = (c: TargetContext) => {
  for (const { front, rear } of watchPairs(c.state, c.team)) c.add([front, rear])
}

export const transferWatch = (c: TargetContext, includeEmpty = false) => {
  for (const rear of c.friendly) {
    if (!markedGate(c.state, rear, includeEmpty)) continue
    for (const j of c.allies) if (c.low(j) && inWatchRange(c.state, j, rear)) c.add([rear, j])
  }
}

export const deckTC = {
  'TC-V:0': {
    targets(c) {
      for (const j of c.friendly)
        if (workingRow(c.pos(j)) && c.paired(j, c.friendly)) c.add([j], [], 1)
    },
    resolve: pullOne,
  },
  'TC-V:1': {
    targets(c) {
      c.one(c.allies.filter((j) => c.low(j) && markedGate(c.state, j, true)))
    },
    resolve: giveOneForce,
  },
  'TC-V:2': {
    targets(c) {
      c.one(advanced(c))
    },
    resolve(c) {
      recall(c, 0)
    },
  },
  'TC-V:3': {
    targets(c) {
      c.one(guardedLanes(c, 1, (j) => kingCover(c, j, true)))
    },
    resolve: pullCovered,
  },
  'TC-V:4': {
    targets(c) {
      chooseRecall(c, 2)
    },
    resolve(c) {
      recall(c, 1)
    },
  },
  'TC-L:0': {
    targets(c) {
      if (c.actor.p <= 2 && c.beside.length) c.one([c.caster])
    },
    resolve({ caster, pos, move, force }) {
      const row = pos(caster)
      move(caster, row + 1)
      if (pos(caster) !== row) force(caster, 1)
    },
  },
  'TC-L:0L': {
    targets(c) {
      c.one(sharedRow(c))
    },
    resolve: pullOne,
  },
  'TC-L:1': {
    targets(c) {
      c.one(guardedLanes(c, 1, (j) => guardCover(c, j)))
    },
    resolve: blockOnly,
  },
  'TC-L:2': { targets: finishLowering, resolve: pullOne },
  'TC-L:3': {
    targets(c) {
      c.one(guardedLanes(c, 2, (j) => guardCover(c, j)))
    },
    resolve: giveOneForce,
  },
  'TC-C:0': {
    targets: bowShot,
    resolve({ caster, x, pos, push, force }) {
      const enemy = other(x)
      const row = pos(enemy)
      const dropped = push(enemy, 1)
      if (dropped || pos(enemy) !== row) force(caster, 1)
    },
  },
  'TC-C:1': bowReveal,
  'TC-C:2': bowTwo,
  'TC-C:3': {
    targets(c) {
      const { phase, who, main, steps, ltMain } = c.state
      if (
        phase !== 'post' ||
        who === c.team ||
        main < 0 ||
        sideOf(main) !== who ||
        steps !== 2 ||
        c.pos(main) !== ltMain?.to ||
        c.pos(main) < 3
      )
        return
      const rear = other(main)
      if (
        inWatchRange(c.state, c.caster, rear) &&
        c.friendly.some((front) => watchPair(c.state, rear, front))
      )
        c.add([rear], [main])
    },
    resolve: bowTwo.resolve,
  },
  'TC-S:0': {
    targets: watchSwap,
    resolve({ caster, x, y, swap, force }) {
      swap(x, y)
      force(caster, 1)
    },
  },
  'TC-S:1': {
    targets: transferWatch,
    affected(a) {
      return [a.a[1]]
    },
    resolve({ y, force }) {
      force(y, 1)
    },
  },
  'TC-S:2': {
    targets: watchSwap,
    resolve({ caster, x, y, swap, force }) {
      swap(x, y)
      if (y !== caster) force(y, 1)
    },
  },
  'TC-S:3': {
    targets(c) {
      for (const { rear, front } of watchPairs(c.state, c.team))
        if (
          c.men[rear].tcRetreat &&
          watchEnemy(c.state, rear) &&
          [rear, front].some((j) => j !== c.caster && c.low(j))
        )
          c.add([rear, front])
    },
    resolve({ caster, list, force }) {
      for (const j of list) if (j !== caster) force(j, 1)
    },
  },
} satisfies SkillTable
