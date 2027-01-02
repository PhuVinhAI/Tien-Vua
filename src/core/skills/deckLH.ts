import { activeFields, swimAvailable, terrainOf } from '../fieldEffects.ts'
import { stillAtMainLanding } from '../hoiTrieu.ts'
import { adjacentBridges, inRows, wakeAt } from '../lamHai.ts'
import { opposite, sideOf, type CastAction } from '../model.ts'
import { giveOneForce, other, pushAllTwo, pushTwo } from './shared.ts'
import type { EffectContext, SkillRule, SkillTable, TargetContext } from './types.ts'

export function floodHome(c: EffectContext) {
  const side = c.caster < 0 ? opposite(c.state.at) : sideOf(c.caster)
  const current = activeFields(c.state).find(
    (field) => field.id === 'flood' && field.owner === side,
  )
  c.raiseField('flood', 'own', Math.max(2, (current?.expires ?? c.state.turn) - c.state.turn))
}

export const flooded = ({ state, team }: TargetContext) => terrainOf(state, team) === 'water'
export const gliders = (c: TargetContext, last: number) =>
  c.allies.filter((i) => c.pos(i) <= last && swimAvailable(c.state, i))
export const wakes = (c: TargetContext, first = 1, last = 4) =>
  c.friendly.filter((i) => inRows(c.pos(i), first, last) && wakeAt(c.state, i))
export const markedTargets = (c: TargetContext, first = 2, enemy = 2) =>
  wakes(c, first).filter((i) => inRows(c.pos(other(i)), enemy, 4))
export const firstWake = (action: CastAction) => [action.a[0]]
export const pushAcross = (distance: number) => (c: EffectContext) => c.push(other(c.x), distance)

export const glideAlly = (last: number): SkillRule => ({
  targets(c) {
    c.one(gliders(c, last))
  },
  resolve(c) {
    c.glide(c.x)
  },
})

export function retreatAndCharge(last: number): SkillRule {
  return {
    targets(c) {
      c.one(c.allies.filter((i) => inRows(c.pos(i), 1, last) && c.low(i)))
    },
    resolve(c) {
      c.move(c.x, c.pos(c.x) - 1)
      c.force(c.x, 1)
    },
  }
}

export function wakeStrike(distance: number, first = 1, enemy = 1): SkillRule {
  return {
    targets(c) {
      for (const i of markedTargets(c, first, enemy)) c.add([i], [other(i)])
    },
    wakeCosts: firstWake,
    resolve: pushAcross(distance),
  }
}

export function shellLine(c: TargetContext, wide = false) {
  const water = flooded(c)
  if (c.actor.p < (water ? 1 : 2)) return
  const targets = c.enemies.filter(
    (i) =>
      c.pos(i) > 0 &&
      (i === c.across ||
        (wide && water && adjacentBridges(c.caster, i) && inRows(c.pos(other(i)), 1, 4))),
  )
  c.push(targets)
}

export function shellWake(c: TargetContext) {
  if (c.actor.p < 2) return
  for (const i of markedTargets(c)) if (i !== c.caster) c.add([i], [other(i)])
}

export const retreatEdge: SkillRule['resolve'] = ({ x, move }) => {
  move(x, 3)
}

export function pole(advanced = false): SkillRule {
  return {
    targets(c) {
      if (c.actor.p === 0) return
      if (inRows(c.pos(c.across), 1, 4)) c.push([c.across])
      if (c.actor.p <= 3 && swimAvailable(c.state, c.caster)) c.one([c.caster])
    },
    resolve(c) {
      if (c.x === c.caster) c.glide(c.x)
      else {
        const stronger =
          advanced &&
          terrainOf(c.state, sideOf(c.caster)) === 'water' &&
          inRows(c.pos(c.caster), 2, 3) &&
          inRows(c.pos(c.x), 3, 4)
        c.push(c.x, stronger ? 2 : 1)
      }
    },
  }
}

export function guardPair(c: TargetContext, adjacent = false) {
  const enemy = other(c.caster)
  if (c.actor.p < 2 || !inRows(c.pos(enemy), 3, 4)) return
  for (const i of markedTargets(c, 2, 3)) {
    if (i === c.caster || !(adjacent ? adjacentBridges(c.caster, i) : c.same(c.caster, i))) continue
    c.add([i], [enemy, other(i)])
  }
}

export const deckLH = {
  'LH-V:0': {
    targets({ add }) {
      add()
    },
    resolve: floodHome,
  },
  'LH-V:1': {
    targets(c) {
      c.one(c.allies.filter((i) => c.pos(i) <= 1 && c.low(i)))
    },
    resolve(c) {
      c.move(c.x, c.pos(c.x) + 1)
      c.force(c.x, 1)
    },
  },
  'LH-V:2': {
    targets(c) {
      for (const i of markedTargets(c, 1, 1))
        if (wakeAt(c.state, i)?.mode === 'swim') c.add([i], [other(i)])
    },
    wakeCosts: firstWake,
    resolve: pushAcross(2),
  },
  'LH-V:3': {
    targets(c) {
      for (const i of c.allies)
        if (c.pos(i) >= 2 && inRows(c.pos(other(i)), 2, 4)) c.add([i], [other(i)])
    },
    resolve(c) {
      c.move(c.x, c.pos(c.x) - 1)
      c.push(other(c.x), 2)
    },
  },
  'LH-V:4': wakeStrike(3, 2, 2),
  'LH-T1:0': {
    targets(c) {
      const { main, steps } = c.state
      if (steps === 1 && c.friendly.includes(main) && c.pos(main) === 1 && c.low(main))
        c.one([main])
    },
    resolve: giveOneForce,
  },
  'LH-T1:0L': glideAlly(1),
  'LH-T1:1': retreatAndCharge(3),
  'LH-T1:2': {
    targets(c) {
      c.one(wakes(c, 2).filter((i) => i !== c.caster && c.low(i)))
    },
    wakeCosts: firstWake,
    resolve: retreatAndCharge(4).resolve,
  },
  'LH-T1:3': {
    targets(c) {
      for (const front of c.allies.filter((i) => c.pos(i) >= 3))
        for (const back of c.allies.filter((i) => c.pos(i) <= 1 && c.low(i))) c.add([front, back])
    },
    resolve(c) {
      c.move(c.x, c.pos(c.x) - 2)
      c.move(c.y, c.pos(c.y) + 1)
      c.force(c.y, 1)
    },
  },
  'LH-T2:0': {
    targets(c) {
      for (const i of wakes(c)) {
        if (c.low(i)) c.add([i, i])
        if (i !== c.caster && c.low(c.caster)) c.add([i, c.caster])
      }
    },
    affected: ({ a }) => [a[1]],
    resolve(c) {
      c.force(c.y, 1)
    },
  },
  'LH-T2:0L': {
    targets(c) {
      if (c.actor.p > 0 && flooded(c) && inRows(c.pos(c.across), 2, 3) && c.hidden(c.across))
        c.one([c.across])
    },
    resolve(c) {
      c.expose(c.x)
    },
  },
  'LH-T2:1': wakeStrike(1),
  'LH-T2:2': { targets: shellLine, resolve: pushTwo },
  'LH-T2:3': {
    targets: shellWake,
    wakeCosts: firstWake,
    resolve(c) {
      c.push(other(c.x), 3)
      c.move(c.caster, c.pos(c.caster) - 1)
    },
  },
  'LH-T3:0': {
    targets(c) {
      if (c.actor.p === 0 && c.allies.some((i) => inRows(c.pos(i), 1, 3))) c.add()
    },
    resolve(c) {
      c.move(c.caster, 1)
      c.force(c.caster, 1)
    },
  },
  'LH-T3:0L': {
    targets(c) {
      c.one(c.allies.filter((i) => c.pos(i) === 4))
    },
    resolve: retreatEdge,
  },
  'LH-T3:1': pole(),
  'LH-T3:2': {
    targets(c) {
      c.one(
        c.friendly.filter(
          (i) => c.pos(i) === 4 && (stillAtMainLanding(c.state, i) || wakeAt(c.state, i)),
        ),
      )
    },
    resolve(c) {
      c.move(c.x, terrainOf(c.state, sideOf(c.caster)) === 'water' ? 2 : 3)
    },
  },
  'LH-T3:3': {
    targets: guardPair,
    wakeCosts: firstWake,
    resolve(c) {
      pushAllTwo(c)
      c.move(c.caster, c.pos(c.caster) - 1)
    },
  },
} satisfies SkillTable
