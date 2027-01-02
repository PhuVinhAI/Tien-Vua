import { terrainOf } from '../fieldEffects.ts'
import { stillAtMainLanding } from '../hoiTrieu.ts'
import { adjacentBridges, closeHarborText, inRows, wakeAt } from '../lamHai.ts'
import { sideOf } from '../model.ts'
import {
  firstWake,
  flooded,
  floodHome,
  glideAlly,
  gliders,
  guardPair,
  markedTargets,
  pole,
  pushAcross,
  retreatAndCharge,
  retreatEdge,
  shellLine,
  shellWake,
  wakes,
  wakeStrike,
} from './deckLH.ts'
import { other, pairs, pushAllTwo, pushTwo } from './shared.ts'
import type { EffectContext, SkillTable, TargetContext } from './types.ts'

const canOpenWater = (c: TargetContext) => c.allies.some((i) => inRows(c.pos(i), 1, 3))

function twoWakes(c: TargetContext) {
  pairs(markedTargets(c), (x, y) => c.add([x, y], [other(x), other(y)]))
}

function twoBridges(c: TargetContext) {
  for (const x of markedTargets(c))
    for (const y of c.friendly)
      if (adjacentBridges(x, y) && c.pos(y) >= 2 && inRows(c.pos(other(y)), 2, 4))
        c.add([x, y], [other(x), other(y)])
}

function retreatBlock(c: EffectContext) {
  c.move(c.x, c.pos(c.x) - 1)
}

function aimedAlly(c: TargetContext) {
  const target = c.pending?.hits.length === 1 ? c.pending.hits[0] : undefined
  return target !== undefined && sideOf(target) === c.team && inRows(c.pos(target), 3, 4)
    ? target
    : undefined
}

export const promotionLH = {
  'LH-F1:0': {
    targets(c) {
      if (flooded(c)) c.one(gliders(c, 1))
      else if (canOpenWater(c)) c.add()
    },
    resolve(c) {
      if (c.list.length) c.glide(c.x)
      else floodHome(c)
    },
  },
  'LH-F1:1': {
    targets(c) {
      c.one(wakes(c).filter((i) => i !== c.caster && c.low(i)))
    },
    wakeCosts: firstWake,
    resolve(c) {
      c.force(c.x, 1)
      c.move(c.caster, c.pos(c.caster) - 1)
    },
  },
  'LH-F1:2': {
    targets: glideAlly(2).targets,
    resolve(c) {
      if (!c.glide(c.x)) return
      c.force(c.x, 1)
      floodHome(c)
    },
  },
  'LH-F1:3': { targets: twoWakes, wakeCosts: (a) => a.a, resolve: pushAllTwo },
  'LH-F1:4': {
    targets: twoBridges,
    wakeCosts: firstWake,
    resolve(c) {
      c.multi(2)
      c.move(c.x, c.pos(c.x) - 1)
    },
  },
  'LH-F2:0': {
    targets(c) {
      if (flooded(c)) c.one(gliders(c, 2))
      else if (canOpenWater(c)) c.one(c.allies.filter((i) => c.pos(i) <= 2))
    },
    resolve(c) {
      if (terrainOf(c.state, sideOf(c.caster)) !== 'water') floodHome(c)
      c.glide(c.x)
    },
  },
  'LH-F2:1': {
    targets(c) {
      if (c.actor.p > 0) wakeStrike(2).targets(c)
    },
    wakeCosts: firstWake,
    resolve: pushAcross(2),
  },
  'LH-F2:2': {
    targets(c) {
      if (c.state.phase !== 'post') return
      const target = c.state.main
      if (
        target < 0 ||
        sideOf(target) === c.team ||
        !inRows(c.pos(target), 2, 4) ||
        !stillAtMainLanding(c.state, target) ||
        !wakeAt(c.state, other(target))
      )
        return
      c.add([other(target)], [target])
    },
    wakeCosts: firstWake,
    resolve: pushAcross(3),
  },
  'LH-F2:3': {
    targets: twoWakes,
    wakeCosts: (a) => a.a,
    resolve(c) {
      c.multi(3)
    },
  },
  'LH-F2:4': {
    targets(c) {
      if (inRows(c.actor.p, 2, 3)) twoBridges(c)
    },
    wakeCosts: firstWake,
    resolve(c) {
      c.multi(3)
      c.move(c.caster, 1)
    },
  },
  'LH-V-TD:0': {
    targets() {},
    resolve(c) {
      c.state.won = sideOf(c.caster)
      c.state.winReason = 'closeHarbor'
      c.log?.(closeHarborText, 'end', [], c.caster, 'mandate')
    },
  },
  'LH-T1-VS:0': glideAlly(2),
  'LH-T1-VS:1': retreatAndCharge(4),
  'LH-T1-VS:2': {
    targets(c) {
      for (const x of wakes(c, 2)) {
        if (x === c.caster) continue
        for (const y of c.friendly) if (x !== y && c.low(y)) c.add([x, y])
      }
    },
    wakeCosts: firstWake,
    resolve(c) {
      retreatAndCharge(4).resolve(c)
      c.force(c.y, 1)
    },
  },
  'LH-T1-VS:3': {
    targets(c) {
      const tails = gliders(c, 2).filter(c.low)
      for (const front of c.allies.filter((i) => c.pos(i) >= 3))
        for (const tail of tails) c.add([front, tail])
    },
    resolve(c) {
      c.move(c.x, c.pos(c.x) - 2)
      if (c.glide(c.y)) c.force(c.y, 1)
    },
  },
  'LH-T1-VS:4': {
    targets(c) {
      pairs(gliders(c, 2), (x, y) => c.add([x, y]))
    },
    resolve(c) {
      for (const j of c.list) if (c.glide(j)) c.force(j, 1)
    },
  },
  'LH-T2-VS:0': {
    targets(c) {
      if (c.actor.n === 0) c.one(wakes(c))
    },
    affected: ({ i }) => [i],
    resolve(c) {
      c.force(c.caster, 1)
    },
  },
  'LH-T2-VS:1': wakeStrike(2),
  'LH-T2-VS:2': {
    targets(c) {
      shellLine(c, true)
    },
    resolve: pushTwo,
  },
  'LH-T2-VS:3': {
    targets: shellWake,
    wakeCosts: firstWake,
    resolve(c) {
      const target = other(c.x)
      c.force(target, -1)
      c.push(target, 3)
    },
  },
  'LH-T2-VS:4': {
    targets(c) {
      if (c.actor.p < 2) return
      for (const x of markedTargets(c))
        for (const y of c.enemies)
          if (adjacentBridges(x, y) && c.pos(y) === 4) c.add([x, y], [other(x), y])
    },
    wakeCosts: firstWake,
    resolve(c) {
      c.multi((j) => (j === c.y ? 1 : 3))
    },
  },
  'LH-T3-VS:0': {
    targets(c) {
      c.one(c.friendly.filter((i) => c.pos(i) === 4))
    },
    resolve: retreatEdge,
  },
  'LH-T3-VS:1': pole(true),
  'LH-T3-VS:2': {
    targets(c) {
      const j = aimedAlly(c)
      if (j !== undefined && c.pending?.b !== 4 && wakeAt(c.state, j)) c.one([j])
    },
    resolve: retreatBlock,
  },
  'LH-T3-VS:3': {
    targets(c) {
      guardPair(c, true)
    },
    wakeCosts: firstWake,
    resolve(c) {
      pushAllTwo(c)
      c.move(c.caster, c.pos(c.caster) - 1)
      c.move(c.x, c.pos(c.x) - 1)
    },
  },
  'LH-T3-VS:4': {
    targets(c) {
      const j = aimedAlly(c)
      if (
        j !== undefined &&
        c.actor.p >= 2 &&
        flooded(c) &&
        (j === c.caster || adjacentBridges(c.caster, j))
      )
        c.one([j])
    },
    resolve: retreatBlock,
  },
} satisfies SkillTable
