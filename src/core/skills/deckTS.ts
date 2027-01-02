import type { CastAction } from '../model.ts'
import { tileColor } from '../orders.ts'
import { subsets } from '../promotion.ts'
import {
  followingColor,
  guarding,
  guards,
  heldColors,
  markColor,
  onColor,
  oneStepCells,
  relayMark,
  relayTargets,
} from '../tuSac.ts'
import { blockOnly, pushTwo } from './shared.ts'
import type { SkillRule, SkillTable, TargetContext } from './types.ts'

export const pushOne: SkillRule['resolve'] = ({ x, push }) => {
  push(x, 1)
}
export const ownColor = ({ caster, pos }: TargetContext) => tileColor(caster, pos(caster))
export const markOf = ({ state, team }: TargetContext) => relayMark(state, team)
const shadeOf = (c: TargetContext, i: number) => tileColor(i, c.pos(i))

export function hitOnColors(c: TargetContext, counts: number[]) {
  const colors = heldColors(c.pos, c.friendly)
  const enemies = c.advanced.filter((i) => colors.has(shadeOf(c, i)))
  for (const count of counts)
    for (const list of subsets(enemies, count))
      if (heldColors(c.pos, list).size === count) c.add(list, list)
}
export function rainbow(c: TargetContext, minimum: number) {
  return (
    c.friendly.length >= minimum &&
    new Set(c.friendly.map((i) => shadeOf(c, i))).size === c.friendly.length
  )
}
export function kingOpener(c: TargetContext, acrossColor: boolean) {
  if (!guarding(c.actor.p)) return
  const source = ownColor(c)
  const next = followingColor(source)
  const extra = acrossColor && guards(c.pos, c.allies, next)
  c.push(
    c.enemies.filter(
      (i) => c.pos(i) <= 3 && (shadeOf(c, i) === source || (extra && shadeOf(c, i) === next)),
    ),
  )
}
export function archerOpener(c: TargetContext, wide: boolean) {
  if (!guarding(c.actor.p)) return
  const colors = heldColors(c.pos, c.friendly)
  const source = ownColor(c)
  c.push(
    c.enemies.filter(
      (i) =>
        c.pos(i) <= 3 &&
        (wide ? colors.has(shadeOf(c, i)) : shadeOf(c, i) === source) &&
        colors.has(tileColor(i, c.pos(i) + 1)),
    ),
  )
}

export function relaySupply(scope: 'color' | 'next' | 'all'): SkillRule {
  return {
    relayTarget: (a) => a.a[1],
    targets(c) {
      const mark = markOf(c)!
      const color = markColor(mark)
      const allies = c.allies.filter(
        (i) =>
          c.low(i) &&
          guarding(c.pos(i)) &&
          (scope === 'all' ||
            shadeOf(c, i) === color ||
            (scope === 'next' && shadeOf(c, i) === followingColor(color))),
      )
      for (const ally of allies)
        for (const target of relayTargets(c.men, mark)) c.add([ally, target], [target])
    },
    resolve({ x, y, pos, push, force }) {
      const before = pos(y)
      if (push(y, 2) || pos(y) !== before) force(x, 1)
    },
  }
}

const firstTarget = (action: CastAction) => action.a[0]
export function sighted(c: TargetContext, adjacent: boolean) {
  const mark = markOf(c)!
  const color = markColor(mark)
  return guarding(c.actor.p) &&
    (ownColor(c) === color || (adjacent && followingColor(ownColor(c)) === color))
    ? relayTargets(c.men, mark)
    : []
}
export function followArrow(extra: 2 | 3): SkillRule {
  return {
    relayTarget: firstTarget,
    targets(c) {
      const mark = markOf(c)!
      for (const target of sighted(c, true)) {
        if (c.pos(target) === 4) continue
        const landing = tileColor(target, c.pos(target) + 1)
        for (const next of c.advanced)
          if (next !== mark.lane && next !== target && shadeOf(c, next) === landing)
            c.add([target, next], [target, next])
      }
    },
    resolve({ x, y, pos, push }) {
      const landing = pos(x) + 1
      push(x, 1)
      if (pos(x) === landing) push(y, extra)
    },
  }
}

export function tintCells(
  c: TargetContext,
  existing: 'same' | 'blank' | 'either',
  matching = false,
) {
  const color = ownColor(c)
  const colors = heldColors(c.pos, c.friendly)
  for (const i of c.allies) {
    const shade = shadeOf(c, i)
    if (matching && (!guarding(c.pos(i)) || shade !== color)) continue
    if (existing === 'same' && shade === color) continue
    for (const cell of oneStepCells(c.pos(i))) {
      const destination = tileColor(i, cell)
      if (
        (existing !== 'blank' &&
          destination === color &&
          (existing === 'same' || guarding(c.actor.p))) ||
        (existing !== 'same' && !colors.has(destination))
      )
        c.add([i], [], undefined, [cell])
    }
  }
}
export function tintMove(target: 'caster' | 'ally'): SkillRule['resolve'] {
  return ({ action, x, caster, move, force }) => {
    move(x, action.cells![0])
    force(target === 'caster' ? caster : x, 1)
  }
}
export const drawThread: SkillRule['resolve'] = ({ x, pos, move, force }) => {
  move(x, pos(x) - 1)
  force(x, 1)
}
export function gatherRibbons(minimum: number, both: boolean): SkillRule {
  return {
    targets(c) {
      const forward = c.friendly.filter((i) => c.pos(i) >= minimum)
      c.one(forward)
      for (const first of forward)
        for (const second of forward)
          if (shadeOf(c, first) !== shadeOf(c, second)) c.add([first, second])
    },
    resolve({ caster, list, pos, move, force, own }) {
      for (const i of list) move(i, pos(i) - 1)
      for (const i of both ? list : list.slice(0, 1))
        if (!own(caster).some((j) => j !== i && onColor(pos, j, tileColor(i, pos(i))))) force(i, 1)
    },
  }
}
export function guardedHits(c: TargetContext, count: number, royal = false) {
  const hits = c.pending?.hits ?? []
  if ((!royal && c.pending?.b === 4) || hits.length > count) return []
  return hits.filter((i) => c.allies.includes(i))
}
export function guardCells(c: TargetContext, ally: number, hold: boolean) {
  const cells = oneStepCells(c.actor.p)
  if (hold && guarding(c.actor.p)) cells.unshift(c.actor.p)
  return cells.filter((p) => tileColor(c.caster, p) === shadeOf(c, ally))
}
export function coverStep(wide: boolean): SkillRule {
  return {
    targets(c) {
      for (const i of guardedHits(c, wide ? 2 : 1)) {
        if (c.pos(i) < 2 || (!wide && ownColor(c) === shadeOf(c, i))) continue
        for (const cell of guardCells(c, i, wide)) c.add([i], [], undefined, [cell])
      }
    },
    resolve({ caster, action, move }) {
      move(caster, action.cells![0])
    },
  }
}
export const recoveringAllies = (c: TargetContext) =>
  guarding(c.actor.p)
    ? c.allies.filter((i) => c.pos(i) >= 2 && onColor(c.pos, i, ownColor(c)) && c.men[i].tsShoved)
    : []

export const deckTS = {
  'TS-V:0': {
    targets({ friendly, pos, one }) {
      one(
        friendly.filter(
          (i) =>
            pos(i) < 4 &&
            friendly.some((j) => j !== i && tileColor(j, pos(j)) === tileColor(i, pos(i) + 1)),
        ),
      )
    },
    resolve({ x, pos, move, force }) {
      move(x, pos(x) + 1)
      force(x, 1)
    },
  },
  'TS-V:1': { targets: (c) => kingOpener(c, false), resolve: pushOne },
  'TS-V:2': relaySupply('color'),
  'TS-V:3': { targets: (c) => hitOnColors(c, [2]), resolve: ({ multi }) => multi(1) },
  'TS-V:4': {
    targets(c) {
      if (rainbow(c, 3) && c.friendly.filter((i) => guarding(c.pos(i))).length >= 2)
        hitOnColors(c, [c.friendly.length === 4 ? 2 : 1])
    },
    resolve: ({ hits, multi }) => multi(hits.length),
  },
  'TS-D:0': { targets: (c) => tintCells(c, 'same'), resolve: tintMove('ally') },
  'TS-D:0L': { targets: (c) => tintCells(c, 'blank', true), resolve: tintMove('caster') },
  'TS-D:1': {
    targets(c) {
      if (guarding(c.actor.p))
        c.one(c.allies.filter((i) => c.pos(i) >= 2 && onColor(c.pos, i, ownColor(c))))
    },
    resolve: drawThread,
  },
  'TS-D:2': { targets: (c) => tintCells(c, 'blank'), resolve: tintMove('ally') },
  'TS-D:3': gatherRibbons(3, false),
  'TS-X:0': {
    targets(c) {
      const mark = markOf(c)
      const cell = c.actor.p + 1
      if (mark && guarding(cell) && tileColor(c.caster, cell) === markColor(mark)) c.add()
    },
    resolve({ caster, pos, move, force }) {
      move(caster, pos(caster) + 1)
      force(caster, 1)
    },
  },
  'TS-X:1': { targets: (c) => archerOpener(c, false), resolve: pushOne },
  'TS-X:2': {
    relayTarget: firstTarget,
    targets: (c) => c.push(sighted(c, false)),
    resolve: pushTwo,
  },
  'TS-X:3': followArrow(2),
  'TS-H:0': {
    targets(c) {
      if (guarding(c.actor.p))
        c.one(guardedHits(c, 4).filter((i) => onColor(c.pos, i, ownColor(c))))
    },
    resolve: blockOnly,
  },
  'TS-H:1': {
    targets(c) {
      const next = c.actor.p + 1
      if (guarding(next))
        c.one(c.allies.filter((i) => onColor(c.pos, i, tileColor(c.caster, next))))
    },
    resolve({ caster, x, pos, move, force }) {
      move(caster, pos(caster) + 1)
      force(x, 1)
    },
  },
  'TS-H:2': coverStep(false),
  'TS-H:3': { targets: (c) => c.one(recoveringAllies(c)), resolve: drawThread },
} satisfies SkillTable
