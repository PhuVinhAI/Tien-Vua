import type { CastAction } from '../model.ts'
import {
  attackRoads,
  isVoSong,
  kingIn,
  lawSource,
  mandateTarget,
  supportSame,
} from '../xungPhong.ts'
import { other, pairs } from './shared.ts'
import type { EffectContext, SkillRule, SkillTable, TargetContext } from './types.ts'

const roads = ({ state, cards, caster }: TargetContext) => attackRoads(state, cards, caster)
const support = (c: TargetContext) => c.allies.filter((i) => supportSame(c.state, c.caster, i))

function mentionRoad({ men, caster, log }: EffectContext, leads: number[]) {
  if (leads.some((i) => men[i].p - men[caster].p === 2))
    log?.('Dẫn Lối', 'spell', leads, caster, 'passive')
}

function mentionLaw({ state, caster, pos, log }: EffectContext, targets: number[]) {
  const king = lawSource(state, caster)
  if (king !== undefined && targets.some((i) => pos(i) !== pos(caster)))
    log?.('Lệch Hàng', 'spell', targets, king, 'law')
}

function openingTargets(c: TargetContext, least: number, leadMin = 0) {
  return roads(c).filter((i) => c.pos(i) >= leadMin && c.pos(other(i)) >= least)
}

function pushOne(c: EffectContext) {
  mentionRoad(c, [c.x])
  c.push(other(c.x), 1)
}

const chargeKing: SkillRule = {
  targets(c) {
    if (c.actor.n === 1 && c.state.phase === 'post') {
      const [lead] = roads(c)
      if (lead !== undefined) c.add([lead])
    }
  },
  resolve(c) {
    mentionRoad(c, [c.x])
    c.force(c.caster, 1)
  },
}

const pushKing: SkillRule = {
  targets(c) {
    for (const lead of roads(c)) c.add([lead, other(lead)], [other(lead)])
  },
  resolve: pushOne,
}

function kingRush(second: boolean): SkillRule {
  return {
    targets(c) {
      for (const lead of roads(c)) {
        const enemy = other(lead)
        c.add([lead, enemy], [enemy])
        c.add([lead, enemy], [enemy], 1)
        if (second)
          for (const wing of roads(c))
            if (wing !== lead && c.pos(other(wing)) <= 3)
              c.add([lead, enemy, wing, other(wing)], [enemy, other(wing)])
      }
    },
    resolve(c) {
      const { action, caster, pos, move, push, list, x, y } = c
      mentionRoad(c, list.length > 2 ? [x, list[2]] : [x])
      if (action.distance) move(caster, pos(caster) + 1)
      push(y, action.distance ? 3 : 2)
      if (list.length > 2) push(list[3], 1)
    },
  }
}

function kingUy(form: 'base' | 'holy' | 'divine'): SkillRule {
  return {
    targets(c) {
      for (const lead of openingTargets(c, form === 'base' ? 3 : 2, form === 'base' ? 2 : 0)) {
        const enemy = other(lead)
        c.add([lead, enemy], [enemy])
        if (form === 'holy') c.add([lead, enemy], [enemy], 1)
        if (form === 'divine')
          for (const wing of roads(c))
            if (wing !== lead && c.pos(other(wing)) <= 3)
              c.add([lead, enemy, wing, other(wing)], [enemy, other(wing)])
      }
    },
    resolve(c) {
      const { list, pos, push, move, caster, action, x, y } = c
      mentionRoad(c, list.length > 2 ? [x, list[2]] : [x])
      push(y, 5 - pos(y))
      if (form === 'base' || action.distance) move(caster, pos(caster) + 1)
      if (list.length > 2) push(list[3], 1)
    },
  }
}

const kingGather: SkillRule = {
  targets(c) {
    if (
      c.low(c.caster) &&
      (attackRoads(c.state, c.cards, c.caster, false).length ||
        (c.state.phase === 'post' && c.actor.n === 0 && c.allies.some(c.out)))
    )
      c.add()
  },
  resolve({ caster, force }) {
    force(caster, 1)
  },
}

const horseCharge: SkillRule = {
  targets({ on, across, actor, allies, pos, low, caster, add }) {
    if (
      on(across) &&
      (low(caster) || pos(across) === 0) &&
      allies.some((i) => pos(i) === actor.p - 1)
    )
      add([across], pos(across) === 0 ? [across] : [])
  },
  resolve({ caster, x, pos, push, force }) {
    if (pos(x) === 0) push(x, 1)
    if (pos(x) > 0 && pos(x) < 5) force(caster, 1)
  },
}
const changeLead: SkillRule = {
  targets({ actor, beside, one }) {
    if (actor.p < 4) one(beside)
  },
  resolve({ x, pos, move }) {
    move(x, pos(x) + 1)
  },
}
const horseRush: SkillRule = {
  targets({ actor, across, pos, add }) {
    if (pos(across) >= 4) return
    add([across], [across])
    if (actor.p < 4) add([across], [across], 1)
  },
  resolve({ x, caster, pos, expose, push, move, action }) {
    expose(x)
    push(x, 1)
    if (action.distance) move(caster, pos(caster) + 1)
  },
}

const scoutCharge: SkillRule = {
  targets(c) {
    if (
      c.state.phase === 'post' &&
      (c.actor.n === 0 || (c.actor.n === 1 && c.actor.p > 0 && c.beside.length))
    )
      c.add()
  },
  resolve({ caster, force }) {
    force(caster, 1)
  },
}
function giveForce(multiple: boolean): SkillRule {
  return {
    targets(c) {
      const choices = support(c).filter(c.low)
      c.one(choices)
      if (multiple) pairs(choices, (a, b) => c.add([a, b]))
    },
    resolve(c) {
      const targets = c.list.filter((i) => supportSame(c.state, c.caster, i))
      mentionLaw(c, targets)
      for (const i of targets) c.force(i, 1)
    },
  }
}

function ordinaryPush(pending: CastAction | null) {
  return pending && pending.i >= 0 && pending.b <= 3 ? pending.hits : []
}
const guardRetreat: SkillRule = {
  targets({ actor, allies, men, one }) {
    one(
      allies.filter((i) => {
        const ally = men[i]
        return (
          (ally.d === 'pushed' || ally.d === 'hit') &&
          ally.p >= 2 &&
          [0, 1].includes(ally.p - actor.p)
        )
      }),
    )
  },
  resolve({ x, pos, move }) {
    move(x, pos(x) - 1)
  },
}
function guardBlock(vosong: boolean): SkillRule {
  return {
    targets(c) {
      const hits = ordinaryPush(c.pending)
      if (hits.length !== 1 || !support(c).includes(hits[0])) return
      c.add([hits[0]])
      if (vosong && c.pos(hits[0]) > 0) c.add([hits[0]], [], -1)
    },
    resolve(c) {
      mentionLaw(c, [c.x])
      if (c.action.distance) c.move(c.x, c.pos(c.x) - 1)
    },
  }
}
const guardSwap: SkillRule = {
  targets({ actor, pos, allies, one }) {
    one(allies.filter((i) => [1, 2].includes(pos(i) - actor.p)))
  },
  resolve({ caster, x, swap }) {
    swap(caster, x)
  },
}

export const xungPhong = {
  'XP-V94:0': {
    targets({ friendly, pos, one }) {
      one(friendly.filter((i) => pos(i) <= 2))
    },
    resolve({ x, pos, move }) {
      move(x, pos(x) + 1)
    },
  },
  'XP-V94:1': chargeKing,
  'XP-V94:2': pushKing,
  'XP-V94:3': kingRush(false),
  'XP-V94:4': kingUy('base'),
  'XP-THANH:0': kingGather,
  'XP-THANH:1': chargeKing,
  'XP-THANH:2': pushKing,
  'XP-THANH:3': kingRush(false),
  'XP-THANH:4': kingUy('holy'),
  'XP-THAN:0': kingGather,
  'XP-THAN:1': chargeKing,
  'XP-THAN:2': pushKing,
  'XP-THAN:3': kingRush(true),
  'XP-THAN:4': kingUy('divine'),
  'XP-DE:0': {
    targets(c) {
      const target = mandateTarget(c.state, c.cards, c.caster)
      if (target !== undefined) {
        const wings = c.allies.filter((i) => c.pos(i) === 4 && isVoSong(c.men[i].form))
        c.add([other(target), wings.find((i) => i !== other(target))!, target], [target])
      }
    },
    resolve({ hits, defeatKing }) {
      defeatKing(hits[0])
    },
  },
  'XP-K94:0': {
    targets({ actor, across, pos, add }) {
      if (actor.p === 0) add([], pos(across) === 0 ? [across] : [])
    },
    resolve({ caster, hits, move, push }) {
      move(caster, 1)
      if (hits.length) push(hits[0], 1)
    },
  },
  'XP-K94:0L': {
    targets({ actor, add }) {
      if (actor.p === 0 || actor.n < 3) add()
    },
    resolve({ caster, pos, move, force }) {
      if (!pos(caster)) move(caster, 1)
      force(caster, 1)
    },
  },
  'XP-K94:1': horseCharge,
  'XP-K94:2': changeLead,
  'XP-K94:3': horseRush,
  'XP-KVS:0': {
    targets({ friendly, pos, one }) {
      one(friendly.filter((i) => pos(i) < 4))
    },
    resolve({ state, cards, caster, x, pos, move, force }) {
      move(x, pos(x) + 1)
      const king = kingIn(state, cards, caster)
      if (king !== undefined && attackRoads(state, cards, king, false).includes(x)) force(caster, 1)
    },
  },
  'XP-KVS:1': horseCharge,
  'XP-KVS:2': changeLead,
  'XP-KVS:3': horseRush,
  'XP-KVS:4': {
    targets(c) {
      const king = kingIn(c.state, c.cards, c.caster)
      if (king === undefined || c.pos(king) >= 4) return
      for (const lead of attackRoads(c.state, c.cards, king)) {
        if (c.pos(other(lead)) > 3) continue
        for (const wing of c.friendly)
          if (wing !== king && c.pos(wing) === c.pos(king) && c.pos(other(wing)) <= 3)
            c.add([lead, wing], [other(lead), other(wing)])
      }
    },
    resolve({ y, pos, move, multi }) {
      move(y, pos(y) + 1)
      multi(1)
    },
  },
  'XP-T94:0': {
    targets(c) {
      c.one(
        c.allies.filter(
          (i) =>
            (c.low(i) || c.low(c.caster)) &&
            c.friendly.some(
              (j) =>
                !c.cards[c.men[j].id].king &&
                c.pos(j) === c.pos(i) + 1 &&
                c.on(other(j)) &&
                c.out(other(j)),
            ),
        ),
      )
    },
    resolve({ caster, x, force }) {
      force(x, 1)
      force(caster, 1)
    },
  },
  'XP-T94:1': scoutCharge,
  'XP-T94:2': giveForce(false),
  'XP-T94:3': giveForce(true),
  'XP-TVS:0': {
    targets({ actor, caster, state, cards, allies, friendly, pos, low, one }) {
      one(
        allies.filter((i) => {
          const target = pos(i)
          const canSupply =
            state.turn > (actor.promotedTurn ?? 0) &&
            low(i) &&
            friendly.some(
              (j) =>
                !cards[state.men[j].id].king && Math.abs(pos(j) - target) === 1 && j !== caster,
            )
          return Math.abs(target - actor.p) <= 1 && (target !== actor.p || low(caster) || canSupply)
        }),
      )
    },
    resolve({ state, cards, caster, x, own, pos, move, force, men }) {
      move(caster, pos(x))
      force(caster, 1)
      if (
        state.turn > (men[caster].promotedTurn ?? 0) &&
        own(caster).some(
          (i) => pos(i) < 5 && !cards[men[i].id].king && Math.abs(pos(i) - pos(x)) === 1,
        )
      )
        force(x, 1)
    },
  },
  'XP-TVS:1': scoutCharge,
  'XP-TVS:2': giveForce(false),
  'XP-TVS:3': giveForce(true),
  'XP-TVS:4': {
    targets(c) {
      const king = kingIn(c.state, c.cards, c.caster)
      if (king !== undefined && c.low(king) && attackRoads(c.state, c.cards, king).length)
        c.add([king])
    },
    resolve({ x, men, force }) {
      force(x, 3 - men[x].n)
    },
  },
  'XP-G94:0': {
    targets(c) {
      const hits = ordinaryPush(c.pending)
      if (hits.length === 1 && c.allies.includes(hits[0]) && c.pos(hits[0]) === c.actor.p + 1)
        c.add([hits[0]])
    },
    resolve({ caster, x, swap, force }) {
      swap(caster, x)
      force(caster, 1)
    },
  },
  'XP-G94:1': guardRetreat,
  'XP-G94:2': guardBlock(false),
  'XP-G94:3': guardSwap,
  'XP-GVS:0': {
    targets(c) {
      const king = kingIn(c.state, c.cards, c.caster)
      if (king === undefined) return
      const rank = c.pos(king)
      for (const to of [rank, rank - 1]) {
        if (to < 0 || Math.abs(to - c.actor.p) > 1) continue
        if (to !== c.actor.p || c.low(c.caster))
          c.add([king], [], (to - c.actor.p || undefined) as -1 | 1 | undefined)
      }
    },
    resolve({ caster, action, pos, move, force }) {
      if (action.distance) move(caster, pos(caster) + action.distance)
      force(caster, 1)
    },
  },
  'XP-GVS:1': guardRetreat,
  'XP-GVS:2': guardBlock(true),
  'XP-GVS:3': guardSwap,
  'XP-GVS:4': {
    targets(c) {
      const hits = ordinaryPush(c.pending).filter((i) => c.friendly.includes(i))
      if (hits.length < 2) return
      c.add()
      c.one(hits.filter((i) => [1, 2].includes(c.pos(i) - c.actor.p)))
    },
    resolve({ list, caster, x, swap }) {
      if (list.length) swap(caster, x)
    },
  },
} satisfies SkillTable
