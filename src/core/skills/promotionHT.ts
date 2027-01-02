import { canRigTide, closeTideText, diverRetreat } from '../hoiTrieu.ts'
import { sideOf } from '../model.ts'
import {
  aimBoot,
  buildTide,
  coverTide,
  crestTide,
  diverStrike,
  feedTide,
  launchPilot,
  lowerTide,
  onRows,
  ownTide,
  pilotSupply,
  signalDepth,
  takeBreath,
} from './deckHT.ts'
import type { SkillTable } from './types.ts'

export const promotionHT = {
  'HT-A:0': buildTide({ anchorFrom: 3, rescue: true, ruler: [1, 3] }),
  'HT-A:1': feedTide('both'),
  'HT-A:2': buildTide({ anchorFrom: 1, retreatFrom: 3 }),
  'HT-A:3': coverTide('both', 'ruler'),
  'HT-A:4': buildTide({ anchorFrom: 2, rescue: true, charge: true, ruler: [1, 2] }),
  'HT-B:0': buildTide({ anchorFrom: 3, rescue: true, retreatFrom: 4, ruler: [1, 3] }),
  'HT-B:1': feedTide('both'),
  'HT-B:2': buildTide({ anchorFrom: 1, retreatFrom: 3, charge: true }),
  'HT-B:3': crestTide(3, 2),
  'HT-B:4': crestTide(2, 3, { pair: true }),
  'HT-V-TD:0': {
    targets() {
      // Only the promotion step opens the Thiên Mệnh.
    },
    resolve({ state, caster, log }) {
      state.won = sideOf(caster)
      state.winReason = 'closeTide'
      log?.(closeTideText, 'end', [], caster, 'mandate')
    },
  },
  'HT-N-VS:0': {
    targets(c) {
      if (onRows(c.actor.p, 3, 4)) c.add()
    },
    resolve(c) {
      c.move(c.caster, c.pos(c.caster) - 1)
      c.force(c.caster, 1)
    },
  },
  'HT-N-VS:1': buildTide({ anchorFrom: 1, self: true, rescue: true }),
  'HT-N-VS:2': coverTide('both', 'anchor'),
  'HT-N-VS:3': buildTide({ anchorFrom: 2, self: true, rescue: true, retreatFrom: 4, notch: true }),
  'HT-N-VS:4': {
    targets(c) {
      if (c.pending?.b === 4) coverTide('both', 'anchor').targets(c)
    },
    resolve: coverTide('both', 'anchor').resolve,
  },
  'HT-L-VS:0': {
    targets(c) {
      if (
        c.low(c.caster) &&
        (ownTide(c)?.returning === c.caster || diverRetreat(c.state, c.caster))
      )
        c.add()
    },
    resolve: (c) => c.force(c.caster, 1),
  },
  'HT-L-VS:1': takeBreath(true),
  'HT-L-VS:2': diverStrike(2),
  'HT-L-VS:3': signalDepth(4),
  'HT-L-VS:4': diverStrike(1, true),
  'HT-H-VS:0': {
    targets(c) {
      if (onRows(c.actor.p, 1, 3)) aimBoot(c)
    },
    resolve: (c) => launchPilot(c, c.pos(c.x) + 1),
  },
  'HT-H-VS:1': lowerTide(true),
  'HT-H-VS:2': pilotSupply(true),
  'HT-H-VS:3': {
    targets(c) {
      c.one(c.allies.filter((i) => c.pos(i) <= 2))
    },
    resolve: (c) => launchPilot(c, 3),
  },
  'HT-H-VS:4': {
    spendsTide: true,
    targets(c) {
      const line = ownTide(c)
      if (line) {
        if (line.anchor !== c.caster && line.returning !== c.caster)
          c.add([line.anchor, line.returning])
      } else if (canRigTide(c.state, c.team)) {
        for (const anchor of c.allies.filter((i) => c.pos(i) === 4))
          for (const returning of c.allies.filter((i) => c.pos(i) === 2)) c.add([anchor, returning])
      }
    },
    resolve(c) {
      c.move(c.x, 2)
      c.force(c.y, 2)
      if (c.action.tide) c.force(c.x, 1)
    },
  },
} satisfies SkillTable
