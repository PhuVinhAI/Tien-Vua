import { canRigTide, diverRetreat, rigTide, stillAtMainLanding, tideLine } from '../hoiTrieu.ts'
import { canRescue, sideOf } from '../model.ts'
import { giveOneForce, other } from './shared.ts'
import type { EffectContext, SkillRule, SkillTable, TargetContext } from './types.ts'

export const onRows = (p: number, first: number, last: number) => p >= first && p <= last
export const ownTide = ({ state, team }: TargetContext) => tideLine(state, team)

type RigOptions = {
  anchorFrom: number
  anchorTo?: number
  self?: true
  rescue?: true
  retreatFrom?: number
  notch?: true
  charge?: true
  ruler?: readonly [number, number]
}

export function buildTide(options: RigOptions): SkillRule {
  const { anchorFrom, anchorTo = 3, self, rescue, retreatFrom, notch, charge, ruler } = options
  return {
    targets(c) {
      if (!canRigTide(c.state, c.team) || (ruler && !onRows(c.actor.p, ...ruler))) return
      const anchors = self ? [c.caster] : c.allies
      for (const anchor of anchors) {
        if (!onRows(c.pos(anchor), anchorFrom, anchorTo)) continue
        for (const returning of c.home) {
          if (returning === c.caster || returning === anchor) continue
          if (
            !(rescue && canRescue(c.men[returning])) &&
            !(retreatFrom && onRows(c.pos(returning), retreatFrom, 4))
          )
            continue
          const enemy = other(returning)
          if (notch && !onRows(c.pos(enemy), 2, 3)) continue
          c.add(self ? [returning] : [anchor, returning], notch ? [enemy] : [])
        }
      }
    },
    affected(a) {
      return self ? [a.i, ...a.a, ...a.hits] : [...a.a, ...a.hits]
    },
    resolve(c) {
      const anchor = self ? c.caster : c.x
      const returning = self ? c.x : c.y
      const canPull = rescue && canRescue(c.men[returning])
      if (!canRigTide(c.state, sideOf(anchor)) || !onRows(c.pos(anchor), anchorFrom, anchorTo))
        return
      if (!canPull && !(retreatFrom && onRows(c.pos(returning), retreatFrom, 4))) return
      c.move(anchor, 4)
      if (canPull) c.rescue(returning)
      else c.move(returning, 2)
      if (c.pos(anchor) !== 4 || c.pos(returning) !== 2) return
      const mode = canPull ? 'rescue' : 'withdraw'
      rigTide(c.state, { anchor, returning, mode })
      c.log?.(
        canPull ? 'Dây triều · Kéo từ Vực' : 'Dây triều · Rút khỏi mép',
        'spell',
        [anchor, returning],
        c.caster,
      )
      if (charge) c.force(returning, 1)
      if (notch) c.push(other(returning), 1)
    },
  }
}

export function coverTide(ends: 'returning' | 'both', source: 'anchor' | 'ruler'): SkillRule {
  return {
    targets(c) {
      const line = ownTide(c)
      if (!line || !c.pending || c.pending.hits.length !== 1) return
      if (source === 'anchor' && line.anchor !== c.caster) return
      const [target] = c.pending.hits
      if (target === line.returning || (ends === 'both' && target === line.anchor)) c.add([target])
    },
    resolve(c) {
      const line = tideLine(c.state, sideOf(c.caster))
      if (line) c.move(line.anchor, 3)
    },
  }
}

export function feedTide(ends: 'returning' | 'both'): SkillRule {
  return {
    targets(c) {
      const line = ownTide(c)
      if (!line) return
      const choices = ends === 'both' ? [line.anchor, line.returning] : [line.returning]
      c.one(choices.filter((i) => i !== c.caster && c.low(i)))
    },
    resolve: giveOneForce,
  }
}

export function crestTide(
  first: number,
  steps: number,
  options: { pair?: true; ruler?: true } = {},
): SkillRule {
  return {
    spendsTide: true,
    targets(c) {
      const line = ownTide(c)
      if (!line || (options.ruler && !onRows(c.actor.p, 1, 3))) return
      const enemy = other(line.returning)
      const acrossAnchor = other(line.anchor)
      if (!onRows(c.pos(enemy), first, 4) || (options.pair && !onRows(c.pos(acrossAnchor), 2, 4)))
        return
      c.add([line.returning], options.pair ? [acrossAnchor, enemy] : [enemy])
    },
    resolve(c) {
      const line = c.action.tide
      if (!line) return
      c.move(line.anchor, 3)
      if (options.pair) c.multi((i) => (i === other(line.anchor) ? 1 : steps))
      else c.push(other(line.returning), steps)
    },
  }
}

export function takeBreath(afterRescue = false): SkillRule {
  return {
    targets(c) {
      if (
        c.low(c.caster) &&
        (stillAtMainLanding(c.state, c.caster) || (afterRescue && c.actor.rescue === 'fresh'))
      )
        c.add()
    },
    resolve: ({ caster, force }) => force(caster, 1),
  }
}

export function diverStrike(edge: number, ultimate = false): SkillRule {
  return {
    spendsTide: true,
    targets(c) {
      const line = ownTide(c)
      if (line?.returning === c.caster && onRows(c.pos(c.across), edge, 4)) c.push([c.across])
      else if (diverRetreat(c.state, c.caster) && onRows(c.pos(c.across), ultimate ? 3 : 4, 4))
        c.push([c.across])
    },
    resolve(c) {
      const line = c.action.tide
      if (!ultimate) {
        c.push(c.x, line ? 2 : 1)
        return
      }
      if (line) c.move(line.anchor, 3)
      else c.move(c.caster, 1)
      c.push(c.x, line ? 3 : 2)
    },
  }
}

export function signalDepth(last: number): SkillRule {
  return {
    targets(c) {
      if (onRows(c.pos(c.across), 2, last)) c.push([c.across])
    },
    resolve: ({ x, push }) => push(x, 1),
  }
}

export function lowerTide(charge = false): SkillRule {
  return {
    targets(c) {
      if (c.friendly.some((i) => c.pos(i) === 2)) c.one(c.allies.filter((i) => c.pos(i) === 4))
    },
    resolve(c) {
      c.move(c.x, 3)
      if (charge) c.force(c.x, 1)
    },
  }
}

export function pilotSupply(pair = false): SkillRule {
  return {
    targets(c) {
      const line = ownTide(c)
      if (line) {
        const allies = [line.anchor, line.returning].filter((i) => i !== c.caster)
        if (pair) {
          if (allies.length === 2 && allies.some(c.low)) c.add(allies)
        } else c.one(allies.filter(c.low))
      } else if (canRigTide(c.state, c.team)) {
        c.one(c.allies.filter((i) => onRows(c.pos(i), 2, 3) && c.men[i].htRetreat && c.low(i)))
      }
    },
    resolve(c) {
      for (const i of c.list) c.force(i, 1)
    },
  }
}

export const aimBoot: SkillRule['targets'] = (c) => c.one(c.allies.filter((i) => c.pos(i) <= 1))
export const launchPilot = (c: EffectContext, to: number) => {
  c.move(c.x, to)
  c.force(c.x, 1)
}

export const deckHT = {
  'HT-V:0': {
    targets(c) {
      c.one(c.friendly.filter((i) => c.pos(i) !== 2))
    },
    resolve(c) {
      const p = c.pos(c.x)
      c.move(c.x, p <= 1 ? p + 1 : 2)
      c.force(c.x, 1)
    },
  },
  'HT-V:1': feedTide('returning'),
  'HT-V:2': buildTide({ anchorFrom: 2, retreatFrom: 3 }),
  'HT-V:3': buildTide({ anchorFrom: 3, self: true, rescue: true }),
  'HT-V:4': crestTide(2, 3, { ruler: true }),
  'HT-N:0': {
    targets(c) {
      if (c.actor.p <= 1) c.add()
    },
    resolve(c) {
      c.move(c.caster, c.pos(c.caster) + 1)
      c.force(c.caster, 1)
    },
  },
  'HT-N:0L': {
    targets(c) {
      if (onRows(c.actor.p, 1, 2) && c.low(c.caster)) c.add()
    },
    resolve: (c) => c.force(c.caster, 1),
  },
  'HT-N:1': buildTide({ anchorFrom: 2, self: true, rescue: true }),
  'HT-N:2': coverTide('returning', 'anchor'),
  'HT-N:3': buildTide({ anchorFrom: 3, self: true, rescue: true, retreatFrom: 4, notch: true }),
  'HT-L:0': {
    targets(c) {
      if (onRows(c.actor.p, 1, 3)) c.add()
    },
    resolve(c) {
      c.move(c.caster, c.pos(c.caster) + 1)
      c.force(c.caster, 1)
    },
  },
  'HT-L:0L': {
    targets(c) {
      if (onRows(c.actor.p, 3, 4)) c.add()
    },
    resolve: (c) => c.move(c.caster, c.pos(c.caster) - 1),
  },
  'HT-L:1': takeBreath(),
  'HT-L:2': diverStrike(3),
  'HT-L:3': signalDepth(3),
  'HT-H:0': {
    targets(c) {
      const { main } = c.state
      if (
        c.state.steps === 2 &&
        c.allies.includes(main) &&
        stillAtMainLanding(c.state, main) &&
        c.low(main)
      )
        c.add([main])
    },
    resolve: giveOneForce,
  },
  'HT-H:0L': { targets: aimBoot, resolve: (c) => c.move(c.x, c.pos(c.x) + 1) },
  'HT-H:1': lowerTide(),
  'HT-H:2': pilotSupply(),
  'HT-H:3': { targets: aimBoot, resolve: (c) => launchPilot(c, c.pos(c.x) + 2) },
} satisfies SkillTable
