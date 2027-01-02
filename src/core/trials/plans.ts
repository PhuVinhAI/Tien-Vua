import { sideOf, type Action, type Side, type State } from '../model.ts'
import { tileColor } from '../orders.ts'
import { lienTranPlan, lienTranShape } from '../lienTranStrategy.ts'
import { inWatchRange, markedGate, watchEnemy } from '../thuThanh.ts'
import type { TrialId } from './encounters.ts'

type PositionScore = (s: State, side: Side) => number
type MoveScore = (s: State, a: Action) => number
type Plan = {
  lesson?: 'push' | 'order' | 'command'
  order: number
  seal: number
  reply: number
  casts?: Readonly<Record<string, number>>
  position?: PositionScore
  move?: MoveScore
}

const lane = (s: State, side: Side, id: string) =>
  s.men.findIndex((m, i) => sideOf(i) === side && m.id === id)
const force = (s: State, side: Side, id: string) => s.men[lane(s, side, id)]?.n ?? 0
const row = (s: State, side: Side, id: string) => s.men[lane(s, side, id)]?.p ?? 6
const onBridge = (p: number) => p < 5
const allies = (s: State, side: Side) => s.men.slice(4 * side, 4 * side + 4)

function colors(s: State, side: Side) {
  const occupied = new Set<number>()
  for (const [i, man] of allies(s, side).entries())
    if (onBridge(man.p)) occupied.add(tileColor(i, man.p))
  return occupied.size
}

function archer(s: State, side: Side) {
  const bow = lane(s, side, 'TC-C')
  if (bow < 0 || !onBridge(s.men[bow].p)) return 0
  let score = s.men[bow].n * 5
  for (let j = side * 4; j < side * 4 + 4; j++)
    if (watchEnemy(s, j) && inWatchRange(s, bow, j)) score += markedGate(s, j) ? 14 : 4
  return score
}
const rescueLine = (s: State, side: Side) => {
  const anchor = row(s, side, 'HT-N')
  const diver = lane(s, side, 'HT-L')
  if (diver < 0 || !onBridge(anchor)) return 0
  const target = s.men[diver ^ 4]
  return (
    (anchor === 2 || anchor === 3 ? 13 + 8 * force(s, side, 'HT-N') : 0) +
    (target.p === 3 || target.p === 4 ? force(s, side, 'HT-L') * 8 : 0) +
    (s.men[diver].rescue === 'fresh' ? 18 : 0)
  )
}

// Each entrance has its own priorities, including same-roster rematches.
// Values for a skill express when to prefer it among actions the rules allow.
export const trialPlans: Record<TrialId, Plan> = {
  'don-may': {
    lesson: 'push',
    order: 0,
    seal: 1,
    reply: 0,
    move: (_s, a) => (a.kind === 'move' && a.n === 1 ? 7 : 0),
  },
  'doc-lenh': {
    lesson: 'order',
    order: 1.15,
    seal: 1.15,
    reply: 0,
    move: (s, a) => (a.kind === 'move' && sideOf(a.i) === s.at ? -2 * s.men[a.i].p : 0),
  },
  'xe-hang': {
    lesson: 'command',
    order: 0.65,
    seal: 1,
    reply: 0,
    casts: { 'XP-V94:0': 8 },
    move: (s, a) =>
      a.kind === 'cast' && a.code === 'XP-V94:0' && s.men[a.a[0]].id === 'XP-K' ? 14 : 0,
  },
  'giu-ben': {
    order: 0.55,
    seal: 1.2,
    reply: 0.12,
    casts: {
      'TC-V:0': 6,
      'TC-L:0': 8,
      'TC-L:0L': 12,
      'TC-S:0': 7,
      'TC-C:0': 15,
      'TC-C:1': 9,
      'TC-C:2': 10,
    },
    position: archer,
  },
  'song-kich': {
    order: 0.5,
    seal: 0.92,
    reply: 0.1,
    casts: { 'LT-V:0': 15, 'LT-C:0': 6, 'LT-C:0L': 8, 'LT-C:2': 8 },
    position: lienTranShape,
    move: (s, a) => lienTranPlan(s, a, s.at),
  },
  'bam-vo': {
    order: 0.73,
    seal: 0.85,
    reply: 0.14,
    casts: {
      'XP-K94:0': 11,
      'XP-K94:0L': 12,
      'XP-K94:1': 9,
      'XP-T94:0': 13,
      'XP-V94:2': 15,
    },
    position: (s, t) => (onBridge(row(s, t, 'XP-K')) ? force(s, t, 'XP-K') * 8 : 0),
  },
  'doc-sac': {
    order: 0.65,
    seal: 0.97,
    reply: 0.17,
    casts: { 'TS-V:0': 8, 'TS-D:0': 9, 'TS-D:2': 6, 'TS-X:0': 8, 'TS-X:2': 11 },
    position: (s, t) => colors(s, t) * 7 + force(s, t, 'TS-X') * 7,
  },
  'keo-trieu': {
    order: 0.4,
    seal: 0.96,
    reply: 0.18,
    casts: { 'HT-N:0': 10, 'HT-N:1': 20, 'HT-L:1': 10, 'HT-L:2': 24, 'HT-H:3': 8 },
    position: rescueLine,
  },
  'doi-trieu': {
    order: 0.65,
    seal: 1.06,
    reply: 0.22,
    casts: { 'HT-V:0': 12, 'HT-V:2': 11, 'HT-H:0': 9, 'HT-H:2': 10 },
    position: (s, t) =>
      allies(s, t).reduce((score, m) => score + (m.f && m.p > 0 && m.p <= 2 ? 12 + 4 * m.n : 0), 0),
  },
  'bon-ky': {
    order: 0.85,
    seal: 1.1,
    reply: 0.28,
    casts: { 'TS-V:0': 11, 'TS-V:2': 8, 'TS-V:4': 25, 'TS-D:2': 8, 'TS-H:1': 9 },
    position: (s, t) => colors(s, t) * (s.ult[t] ? 2 : 16) + force(s, t, 'TS-V') * 10,
  },
  'che-co': {
    order: 0.55,
    seal: 1.29,
    reply: 0.22,
    casts: { 'TS-V:1': 16, 'TS-H:0': 14, 'TS-H:2': 14, 'TS-H:3': 13 },
    position: (s, t) => (onBridge(row(s, t, 'TS-H')) ? 10 * force(s, t, 'TS-H') : 0),
  },
  'song-nguoc': {
    order: 0.53,
    seal: 1.35,
    reply: 0.24,
    casts: { 'HT-N:2': 16, 'HT-N:3': 13, 'HT-L:2': 22, 'HT-L:3': 15, 'HT-V:4': 15 },
    position: (s, t) => rescueLine(s, t) * 0.65 + force(s, t, 'HT-L') * 9,
  },
  'nghenh-tien': {
    order: 0.64,
    seal: 1.16,
    reply: 0.24,
    casts: {
      'HB1-HV:0': 15,
      'TC-C:0': 14,
      'TC-C:2': 9,
      'XP-K94:0': 9,
      'XP-K94:0L': 8,
    },
    position: (s, t) =>
      archer(s, t) +
      (allies(s, t).some((m) => m.p <= 4 && m.p === row(s, t, 'HB1-HV') + 2) ? 13 : 0),
  },
  'tiep-vo': {
    order: 0.85,
    seal: 0.94,
    reply: 0.27,
    casts: {
      'LT-C:2': 11,
      'XP-K94:2': 15,
      'XP-K94:3': 19,
      'HB1-QS:0': 8,
      'HB1-QS:2': 10,
    },
    position: (s, t) => force(s, t, 'XP-K') * 13 + force(s, t, 'LT-C') * 5,
    move: (s, a) =>
      a.kind === 'cast' && a.code === 'LT-C:0' && s.men[a.a[0]].id === 'XP-K' ? 9 : 0,
  },
  'trieu-tien': {
    order: 0.72,
    seal: 1.17,
    reply: 0.34,
    casts: { 'HT-V:0': 8, 'HT-N:1': 12, 'HT-L:2': 17, 'TC-C:2': 18, 'TC-C:3': 11 },
    position: (s, t) => rescueLine(s, t) + archer(s, t) * 1.4,
  },
  'chu-van-mon': {
    order: 0.93,
    seal: 1.1,
    reply: 0.66,
    casts: { 'LT-C:2': 12, 'HB1-HV:1': 6, 'TC-C:2': 15, 'LT-V:4': 34, 'LT-V:3': 13 },
    position: (s, t) => archer(s, t) + lienTranShape(s, t),
    move: (s, a) => {
      if (a.kind !== 'cast') return 0
      const target = s.men[a.a[0]]?.id
      if (a.code === 'HB1-HV:1' && target === 'TC-C') {
        const bow = lane(s, s.at, 'TC-C')
        const shot = allies(s, s.at).some(
          (_, i) => markedGate(s, s.at * 4 + i) && inWatchRange(s, bow, s.at * 4 + i),
        )
        return shot && force(s, s.at, 'TC-C') === 1 ? 24 : shot ? 0 : -17
      }
      return lienTranPlan(s, a, s.at)
    },
  },
  'dong-sac': {
    order: 0.77,
    seal: 1.14,
    reply: 0.36,
    casts: { 'HB1-CK:0': 11, 'HB1-CK:1': 11, 'HB1-CK:2': 14, 'TS-X:2': 12, 'TS-V:4': 24 },
    position: (s, t) => colors(s, t) * (s.ult[t] ? 3 : 13) + force(s, t, 'TS-X') * 8,
  },
  'doi-duong': {
    order: 0.97,
    seal: 1.12,
    reply: 0.35,
    casts: {
      'XP-T94:1': 12,
      'XP-T94:2': 18,
      'HB1-DK:1': 13,
      'HB1-DK:3': 15,
      'TC-C:2': 14,
    },
    position: (s, t) =>
      archer(s, t) + (onBridge(row(s, t, 'HB1-DK')) ? force(s, t, 'HB1-DK') * 10 : 0),
  },
}
