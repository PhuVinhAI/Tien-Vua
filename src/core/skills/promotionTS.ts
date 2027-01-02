import { tileColor } from '../orders.ts'
import {
  closePaletteText,
  followingColor,
  guarding,
  guards,
  heldColors,
  markColor,
  newColorCells,
  onColor,
  oneStepCells,
  relayTargets,
} from '../tuSac.ts'
import {
  archerOpener,
  coverStep,
  drawThread,
  followArrow,
  gatherRibbons,
  guardCells,
  guardedHits,
  hitOnColors,
  kingOpener,
  markOf,
  ownColor,
  pushOne,
  rainbow,
  recoveringAllies,
  relaySupply,
  sighted,
  tintCells,
  tintMove,
} from './deckTS.ts'
import { pairs, pushAllTwo } from './shared.ts'
import type { SkillTable } from './types.ts'

export const promotionTS = {
  'TS-A:0': {
    targets(c) {
      if (guarding(c.actor.p))
        c.one(
          c.allies.filter((i) => onColor(c.pos, i, ownColor(c)) && (c.low(i) || c.low(c.caster))),
        )
    },
    resolve({ caster, x, force }) {
      force(caster, 1)
      force(x, 1)
    },
  },
  'TS-A:1': { targets: (c) => kingOpener(c, false), resolve: pushOne },
  'TS-A:2': relaySupply('next'),
  'TS-A:3': { targets: (c) => hitOnColors(c, [2]), resolve: pushAllTwo },
  'TS-A:4': {
    targets(c) {
      if (!guarding(c.actor.p)) return
      const color = ownColor(c)
      const next = followingColor(color)
      if (
        !c.allies.some((i) => !c.cards[c.men[i].id].king && onColor(c.pos, i, color)) ||
        !guards(c.pos, c.friendly, next)
      )
        return
      for (const first of c.advanced.filter((i) => onColor(c.pos, i, color)))
        for (const second of c.advanced.filter((i) => onColor(c.pos, i, next)))
          c.add([first, second], [first, second])
    },
    resolve({ x, y, push }) {
      push(x, 3)
      push(y, 1)
    },
  },
  'TS-B:0': {
    targets(c) {
      if (!guarding(c.actor.p)) return
      const count = heldColors(c.pos, c.friendly).size
      if (count < 3) return
      if (c.low(c.caster)) c.add()
      if (count === 4) c.one(c.allies.filter((i) => guarding(c.pos(i)) && c.low(i)))
    },
    resolve({ caster, x, force }) {
      force(caster, 1)
      if (x !== undefined) force(x, 1)
    },
  },
  'TS-B:1': { targets: (c) => kingOpener(c, true), resolve: pushOne },
  'TS-B:2': relaySupply('all'),
  'TS-B:3': { targets: (c) => hitOnColors(c, [2, 3]), resolve: pushAllTwo },
  'TS-B:4': {
    targets(c) {
      if (rainbow(c, 4) && c.friendly.filter((i) => guarding(c.pos(i))).length >= 3)
        hitOnColors(c, [2])
    },
    resolve: ({ multi }) => multi(3),
  },
  'TS-V-TD:4': {
    targets() {
      // Automatically resolved by the promotion step.
    },
    resolve({ state, caster, log }) {
      state.won = (caster >> 2) as 0 | 1
      state.winReason = 'closePalette'
      log?.(closePaletteText, 'end', [], caster, 'mandate')
    },
  },
  'TS-D-VS:0': { targets: (c) => tintCells(c, 'either'), resolve: tintMove('caster') },
  'TS-D-VS:1': {
    targets(c) {
      const mark = markOf(c)
      c.one(
        c.allies.filter(
          (i) =>
            c.pos(i) >= 2 &&
            ((guarding(c.actor.p) && onColor(c.pos, i, ownColor(c))) ||
              (mark && onColor(c.pos, i, markColor(mark)))),
        ),
      )
    },
    resolve: drawThread,
  },
  'TS-D-VS:2': {
    targets(c) {
      const colors = heldColors(c.pos, c.friendly)
      const routes = c.allies.flatMap((i) =>
        newColorCells(c.pos, i, colors).map((cell) => ({ i, cell })),
      )
      for (const first of routes)
        for (const second of routes)
          if (
            first.i !== second.i &&
            tileColor(first.i, first.cell) !== tileColor(second.i, second.cell)
          )
            c.add([first.i, second.i], [], undefined, [first.cell, second.cell])
    },
    resolve({ action, list, move, force }) {
      for (const [k, i] of list.entries()) move(i, action.cells![k])
      for (const i of list) force(i, 1)
    },
  },
  'TS-D-VS:3': gatherRibbons(2, true),
  'TS-D-VS:4': {
    targets(c) {
      const officers = c.friendly.filter((i) => guarding(c.pos(i)) && !c.cards[c.men[i].id].king)
      pairs(officers, (x, y) => {
        const after = (i: number) => c.pos(i === x ? y : i === y ? x : i)
        if (c.pos(x) !== c.pos(y) && heldColors(after, c.friendly).size >= 3) c.add([x, y])
      })
    },
    resolve({ x, y, caster, swap, force }) {
      swap(x, y)
      if (x !== caster) force(x, 1)
      if (y !== caster) force(y, 1)
    },
  },
  'TS-X-VS:0': {
    targets(c) {
      const mark = markOf(c)
      const cells = oneStepCells(c.actor.p)
      if (guarding(c.actor.p) && c.low(c.caster)) cells.unshift(c.actor.p)
      for (const cell of cells) {
        const color = tileColor(c.caster, cell)
        if (guards(c.pos, c.allies, color) || (mark && color === markColor(mark)))
          c.add([c.caster], [], undefined, [cell])
      }
    },
    resolve({ caster, action, move, force }) {
      move(caster, action.cells![0])
      force(caster, 1)
    },
  },
  'TS-X-VS:1': { targets: (c) => archerOpener(c, true), resolve: pushOne },
  'TS-X-VS:2': {
    relayTarget: (a) => a.a[0],
    targets: (c) => c.push(sighted(c, true)),
    resolve: ({ x, push }) => {
      push(x, 3)
    },
  },
  'TS-X-VS:3': followArrow(3),
  'TS-X-VS:4': {
    relayTarget: (a) => a.a[0],
    targets(c) {
      if (!guarding(c.actor.p)) return
      const mark = markOf(c)!
      const colors = heldColors(c.pos, c.friendly)
      for (const x of relayTargets(c.men, mark))
        for (const y of c.advanced) {
          const color = tileColor(y, c.pos(y))
          if (color !== markColor(mark) && colors.has(color)) c.add([x, y], [x, y])
        }
    },
    resolve({ x, multi }) {
      multi((i) => (i === x ? 3 : 2))
    },
  },
  'TS-H-VS:0': {
    targets(c) {
      for (const i of c.allies.filter((j) => guarding(c.pos(j))))
        for (const cell of guardCells(c, i, c.low(c.caster))) c.add([i], [], undefined, [cell])
    },
    resolve({ caster, action, move, force }) {
      move(caster, action.cells![0])
      force(caster, 1)
    },
  },
  'TS-H-VS:1': {
    targets(c) {
      for (const i of c.allies.filter((j) => guarding(c.pos(j)) && c.low(j)))
        for (const cell of guardCells(c, i, false)) c.add([i], [], undefined, [cell])
    },
    resolve({ caster, x, action, move, force }) {
      move(caster, action.cells![0])
      force(x, 1)
    },
  },
  'TS-H-VS:2': coverStep(true),
  'TS-H-VS:3': {
    targets(c) {
      const colors = heldColors(c.pos, c.friendly)
      for (const i of recoveringAllies(c))
        for (const amount of [1, 2]) {
          const cell = c.pos(i) - amount
          if (guarding(cell) && !colors.has(tileColor(i, cell))) c.add([i], [], undefined, [cell])
        }
    },
    resolve: tintMove('ally'),
  },
  'TS-H-VS:4': {
    targets(c) {
      if (guarding(c.actor.p))
        c.one(
          guardedHits(c, 2, true).filter((i) => c.pos(i) >= 3 && onColor(c.pos, i, ownColor(c))),
        )
    },
    resolve: drawThread,
  },
} satisfies SkillTable
