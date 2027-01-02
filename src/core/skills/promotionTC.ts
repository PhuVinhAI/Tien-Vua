import { markedGate, watchEnemy, watchPairs } from '../thuThanh.ts'
import { sealThreeGatesText } from '../thuThanh.ts'
import { sideOf } from '../model.ts'
import { blockOnly, giveOneForce, other } from './shared.ts'
import {
  bowGates,
  bowReveal,
  bowShot,
  bowTwo,
  chooseDuties,
  chooseRecall,
  deckTC,
  finishLowering,
  guardCover,
  guardedLanes,
  kingCover,
  pullCovered,
  pullOne,
  pullWatch,
  recall,
  rulerRear,
  transferWatch,
  watchChoices,
  watchSwap,
} from './deckTC.ts'
import type { SkillTable, TargetContext } from './types.ts'

const oppositeWatch = (c: TargetContext) => {
  const options = new Set<number>()
  for (const { rear, front } of watchPairs(c.state, c.team)) {
    if (!c.men[rear].tcRetreat || !watchEnemy(c.state, rear)) continue
    if (rear === c.caster && c.low(front)) options.add(front)
    if (front === c.caster && c.low(rear)) options.add(rear)
  }
  return [...options]
}

export const promotionTC = {
  'TC-A:0': {
    targets: deckTC['TC-L:0L'].targets,
    resolve: pullOne,
  },
  'TC-A:1': {
    targets(c) {
      c.one(rulerRear(c))
    },
    resolve({ x, force }) {
      force(x, 2)
    },
  },
  'TC-A:2': {
    targets: deckTC['TC-V:2'].targets,
    resolve(c) {
      recall(c, 1, true)
    },
  },
  'TC-A:3': {
    targets(c) {
      c.one(guardedLanes(c, 2, (j) => kingCover(c, j)))
    },
    resolve: pullCovered,
  },
  'TC-A:4': {
    targets(c) {
      chooseRecall(c, 2)
    },
    resolve(c) {
      recall(c, 2)
    },
  },
  'TC-B:0': {
    targets(c) {
      chooseDuties(c, 2)
    },
    resolve: pullWatch,
  },
  'TC-B:1': {
    targets(c) {
      watchChoices(c, rulerRear(c), 2, true)
    },
    resolve({ list, force }) {
      list.forEach((j, i) => force(j, i === 0 ? 2 : 1))
    },
  },
  'TC-B:2': {
    targets(c) {
      chooseRecall(c, 2)
    },
    resolve(c) {
      recall(c, 1, true)
    },
  },
  'TC-B:3': {
    targets(c) {
      watchChoices(
        c,
        guardedLanes(c, 4, (j) => kingCover(c, j)),
        2,
        true,
      )
    },
    resolve: pullCovered,
  },
  'TC-B:4': {
    targets(c) {
      chooseRecall(c, 3)
    },
    resolve(c) {
      recall(c, 2)
    },
  },
  'TC-V-TD:0': {
    targets() {},
    resolve({ state, caster, log }) {
      state.won = sideOf(caster)
      state.winReason = 'sealThreeGates'
      log?.(sealThreeGatesText, 'end', [], caster, 'mandate')
    },
  },
  'TC-L-VS:0': deckTC['TC-L:0L'],
  'TC-L-VS:1': {
    targets(c) {
      c.one(guardedLanes(c, 1, (j) => guardCover(c, j, true)))
    },
    resolve: blockOnly,
  },
  'TC-L-VS:2': {
    targets: finishLowering,
    resolve(c) {
      const row = c.pos(c.x)
      pullOne(c)
      if (c.pos(c.x) !== row) c.force(c.x, 1)
    },
  },
  'TC-L-VS:3': {
    targets(c) {
      c.one(guardedLanes(c, 2, (j) => guardCover(c, j, true)))
    },
    resolve: giveOneForce,
  },
  'TC-L-VS:4': {
    targets(c) {
      c.one(guardedLanes(c, 4, (j) => guardCover(c, j, true)))
    },
    resolve: pullCovered,
  },
  'TC-C-VS:0': bowReveal,
  'TC-C-VS:1': {
    targets: bowShot,
    resolve({ x, push }) {
      push(other(x), 1)
    },
  },
  'TC-C-VS:2': bowTwo,
  'TC-C-VS:3': {
    targets(c) {
      const rears = bowGates(c)
      for (const x of rears)
        for (const y of rears) if (x !== y && c.same(x, y)) c.add([x, y], [other(x), other(y)])
    },
    resolve({ x, multi }) {
      multi((j) => (j === other(x) ? 2 : 1))
    },
  },
  'TC-C-VS:4': {
    targets(c) {
      bowShot(c, true)
    },
    resolve({ x, push }) {
      push(other(x), 3)
    },
  },
  'TC-S-VS:0': {
    targets(c) {
      c.one(oppositeWatch(c))
    },
    resolve: giveOneForce,
  },
  'TC-S-VS:1': {
    ...deckTC['TC-S:1'],
    targets(c) {
      transferWatch(c, true)
    },
  },
  'TC-S-VS:2': {
    targets: watchSwap,
    resolve(c) {
      deckTC['TC-S:2'].resolve(c)
      if (c.x !== c.caster && markedGate(c.state, c.x)) c.force(c.x, 1)
    },
  },
  'TC-S-VS:3': {
    targets(c) {
      const candidates = new Set<number>()
      for (const { rear, front } of watchPairs(c.state, c.team))
        if (c.men[rear].tcRetreat && watchEnemy(c.state, rear))
          for (const j of [rear, front]) if (j !== c.caster && c.low(j)) candidates.add(j)
      watchChoices(c, [...candidates], 2)
    },
    resolve({ list, force }) {
      for (const j of list) force(j, 1)
    },
  },
  'TC-S-VS:4': {
    targets: watchSwap,
    resolve({ caster, x, y, swap, force }) {
      swap(x, y)
      for (const j of [x, y]) if (j !== caster) force(j, 2)
    },
  },
} satisfies SkillTable
