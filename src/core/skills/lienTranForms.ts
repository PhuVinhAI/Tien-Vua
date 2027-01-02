import { closeFormationText, isInverse, isMirror, mirrorAt, mirrorRow, onRow } from '../lienTran.ts'
import { sideOf } from '../model.ts'
import { giveOneForce, other, pairs, revealTarget } from './shared.ts'
import {
  byColour,
  chargePair,
  exposedVerdict,
  fallCharge,
  liftPairs,
  matchAcross,
  mirrorLanes,
  paintCharge,
  paintTargets,
  pairedJudgment,
  placeAcross,
  placePair,
  pushJudgment,
  raiseRow,
  rescueTargets,
  restoreMain,
  returnMain,
} from './deckLT.ts'
import type { EffectContext, SkillTable, TargetContext } from './types.ts'

function swapForGeneral(c: TargetContext, inverse: boolean) {
  const { cards, men, friendly, pos, add } = c
  for (const x of friendly) {
    if (cards[men[x].id].king) continue
    const foe = pos(other(x))
    for (const y of friendly) {
      const row = pos(y)
      if (pos(x) !== row && (isMirror(row, foe) || (inverse && isInverse(row, foe)))) add([x, y])
    }
  }
}
function chargeSwap({ x, y, swap, force }: EffectContext) {
  swap(x, y)
  force(x, 1)
}

export const lienTranForms = {
  'LT-V-SV:0': { targets: (c) => matchAcross(c), resolve: placeAcross },
  'LT-V-SV:1': {
    targets(c) {
      c.one(c.enemies.filter((i) => c.hidden(i) && mirrorRow(c.men, i)))
    },
    resolve: revealTarget,
  },
  'LT-V-SV:2': { targets: (c) => swapForGeneral(c, false), resolve: chargeSwap },
  'LT-V-SV:3': {
    targets(c) {
      const anchors = c.friendly.filter((i) => mirrorRow(c.men, i))
      if (!c.pending || !anchors.length) return
      const moved = c.previewMoves()
      c.one(anchors.filter((i) => moved.has(i)))
    },
    resolve({ cards, men, x, force }) {
      if (!cards[men[x].id].king) force(x, 1)
    },
  },
  'LT-V-SV:4': { targets: (c) => raiseRow(c, true), resolve: liftPairs },
  'LT-V-TV:0': {
    targets({ friendly, pos, one }) {
      one(friendly.filter((i) => onRow(pos(other(i)), 1, 3) && pos(i) !== 4 - pos(other(i))))
    },
    resolve({ x, pos, move }) {
      move(x, 4 - pos(other(x)))
    },
  },
  'LT-V-TV:1': {
    targets({ friendly, pos, one }) {
      one(friendly.filter((i) => isInverse(pos(i), pos(other(i)))))
    },
    resolve(c) {
      placePair(c, c.x, 2)
    },
  },
  'LT-V-TV:2': { targets: (c) => swapForGeneral(c, true), resolve: chargeSwap },
  'LT-V-TV:3': {
    targets(c) {
      const mirrors = mirrorLanes(c, c.friendly)
      for (const x of mirrors)
        if (onRow(c.pos(x), 2, 3)) for (const y of mirrors) if (!c.same(x, y)) c.add([x, y])
    },
    resolve(c) {
      placePair(c, c.y, c.pos(c.x))
    },
  },
  'LT-V-TV:4': {
    targets(c) {
      if (c.friendly.length !== 4 || c.enemies.length !== 4) return
      for (const x of mirrorLanes(c, c.friendly)) {
        const row = c.pos(x)
        if (!onRow(row, 2, 3)) continue
        for (const y of c.friendly) {
          if (x === y) continue
          if (
            c.friendly.some((i) => {
              const to = i === y ? row + 1 : row
              return c.pos(i) !== to || c.pos(other(i)) !== to
            })
          )
            c.add([x, y])
        }
      }
    },
    resolve(c) {
      const row = c.pos(c.x)
      for (const lane of c.own(c.x))
        if (lane !== c.x) placePair(c, lane, lane === c.y ? row + 1 : row)
    },
  },
  'LT-V-TD:0': {
    // The engine invokes this as part of the promotion. There is no separate action.
    targets() {},
    resolve({ caster, state, log }) {
      state.won = sideOf(caster)
      state.winReason = 'closeFormation'
      log?.(closeFormationText, 'end', [], caster)
    },
  },
  'LT-C-VS:0': { targets: (c) => matchAcross(c, 4), resolve: placeAcross },
  'LT-C-VS:1': { targets: (c) => returnMain(c, 2), resolve: restoreMain },
  'LT-C-VS:2': {
    targets(c) {
      const row = mirrorLanes(c, c.friendly).filter((i) => c.pos(i) >= 2)
      c.one(row)
      pairs(row, (x, y) => c.add([x, y]))
    },
    resolve(c) {
      for (const lane of byColour(c.list)) placePair(c, lane, c.pos(lane) - 1)
    },
  },
  'LT-C-VS:3': {
    targets: rescueTargets,
    resolve({ x, pos, move, rescue }) {
      rescue(x)
      const opposite = other(x)
      if (pos(x) === 2 && (pos(opposite) === 1 || pos(opposite) === 3)) move(opposite, 2)
    },
  },
  'LT-C-VS:4': {
    targets(c) {
      for (const x of mirrorLanes(c, c.friendly)) {
        const row = c.pos(x)
        if (!onRow(row, 2, 3)) continue
        for (const y of c.friendly) {
          const across = other(y)
          if (x !== y && c.on(across) && (c.pos(y) !== row || c.pos(across) !== row)) c.add([x, y])
        }
      }
    },
    resolve(c) {
      placePair(c, c.y, c.pos(c.x))
      c.force(c.y, 1)
    },
  },
  'LT-H-VS:0': { targets: chargePair, resolve: giveOneForce },
  'LT-H-VS:1': {
    targets(c) {
      c.one(
        mirrorLanes(c, c.allies).filter((i) => c.low(i) && ['pushed', 'hit'].includes(c.men[i].d)),
      )
    },
    resolve: giveOneForce,
  },
  'LT-H-VS:2': { targets: (c) => paintTargets(c, true), resolve: paintCharge },
  'LT-H-VS:3': {
    targets: fallCharge,
    resolve({ list, force }) {
      for (const lane of list) force(lane, 2)
    },
  },
  'LT-H-VS:4': {
    targets(c) {
      c.rows(mirrorLanes(c, c.allies).filter(c.low), (row) => {
        pairs(row, (x, y) => c.add([x, y]))
        if (row.length === 3) c.add(row)
      })
    },
    resolve({ list, force }) {
      for (const lane of list) force(lane, 2)
    },
  },
  'LT-P-VS:0': {
    targets(c) {
      if (mirrorAt(c.men, c.caster)) c.push([c.across])
    },
    resolve({ x, expose, push }) {
      expose(x)
      push(x, 1)
    },
  },
  'LT-P-VS:1': {
    targets(c) {
      c.push(mirrorLanes(c, c.enemies))
    },
    resolve({ caster, x, pos, force, push }) {
      force(x, -1)
      push(x, pos(x) === pos(caster) ? 2 : 1)
    },
  },
  'LT-P-VS:2': { targets: (c) => pairedJudgment(c, true), resolve: pushJudgment },
  'LT-P-VS:3': {
    targets: exposedVerdict,
    resolve({ x, pos, move, push }) {
      move(other(x), pos(x) - 1)
      push(x, 5 - pos(x))
    },
  },
  'LT-P-VS:4': {
    targets(c) {
      if (c.actor.p < 2 || !mirrorAt(c.men, c.caster)) return
      const row = mirrorLanes(c, c.enemies).filter((i) => i !== c.across && c.same(i, c.caster))
      for (const i of row) {
        const chosen = byColour([c.across, i])
        c.add(chosen, chosen)
      }
      pairs(row, (x, y) => {
        const chosen = byColour([c.across, x, y])
        c.add(chosen, chosen)
      })
    },
    resolve({ list, pos, move, multi }) {
      for (const lane of list.map(other)) move(lane, pos(lane) - 1)
      multi(3)
    },
  },
} satisfies SkillTable
