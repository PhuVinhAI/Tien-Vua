import { rigTide } from '../src/core/hoiTrieu.ts'
import type { Action, CastAction, Side } from '../src/core/model.ts'
import { formById } from '../src/core/promotion.ts'
import { engine, initial } from '../studio/scenarios.ts'

type TideCase = readonly [code: string, before: string, targets: number[], after: string]

// Rows use the same order for both seats: Vua, Mỏ neo, Thợ lặn, Hoa tiêu, then four enemies.
export const tideCases: TideCase[] = [
  ['HT-V:0', '11000000', [1], '12000000'],
  ['HT-V:1', '14200000', [2], '14200000'],
  ['HT-V:2', '12300000', [1, 2], '14200000'],
  ['HT-V:3', '31500000', [2], '41200000'],
  ['HT-V:4', '14200020', [2], '13200050'],
  ['HT-N:0', '00000000', [], '01000000'],
  ['HT-N:0L', '01000000', [], '01000000'],
  ['HT-N:1', '12500000', [2], '14200000'],
  ['HT-N:2', '14200000', [2], '13200000'],
  ['HT-N:3', '13500020', [2], '14200030'],
  ['HT-L:0', '10200000', [], '10300000'],
  ['HT-L:0L', '10300000', [], '10200000'],
  ['HT-L:1', '10200000', [], '10200000'],
  ['HT-L:2', '14200030', [6], '14200050'],
  ['HT-L:3', '10500020', [6], '10500030'],
  ['HT-H:0', '10200000', [2], '10200000'],
  ['HT-H:0L', '11000000', [1], '12000000'],
  ['HT-H:1', '14200000', [1], '13200000'],
  ['HT-H:2', '14200000', [2], '14200000'],
  ['HT-H:3', '11000000', [1], '13000000'],
  ['HT-A:0', '13500000', [1, 2], '14200000'],
  ['HT-A:1', '14200000', [1], '14200000'],
  ['HT-A:2', '11300000', [1, 2], '14200000'],
  ['HT-A:3', '14200000', [1], '13200000'],
  ['HT-A:4', '12500000', [1, 2], '14200000'],
  ['HT-B:0', '13400000', [1, 2], '14200000'],
  ['HT-B:1', '14200000', [2], '14200000'],
  ['HT-B:2', '11300000', [1, 2], '14200000'],
  ['HT-B:3', '14200030', [2], '13200050'],
  ['HT-B:4', '14200420', [2], '13200550'],
  ['HT-N-VS:0', '13000000', [], '12000000'],
  ['HT-N-VS:1', '11500000', [2], '14200000'],
  ['HT-N-VS:2', '14200000', [1], '13200000'],
  ['HT-N-VS:3', '12400030', [2], '14200040'],
  ['HT-N-VS:4', '14200000', [2], '13200000'],
  ['HT-L-VS:0', '14200000', [], '14200000'],
  ['HT-L-VS:1', '10200000', [], '10200000'],
  ['HT-L-VS:2', '14200020', [6], '14200040'],
  ['HT-L-VS:3', '10500040', [6], '10500050'],
  ['HT-L-VS:4', '14200010', [6], '13200040'],
  ['HT-H-VS:0', '11010000', [1], '12010000'],
  ['HT-H-VS:1', '14210000', [1], '13210000'],
  ['HT-H-VS:2', '14210000', [1, 2], '14210000'],
  ['HT-H-VS:3', '12010000', [1], '13010000'],
  ['HT-H-VS:4', '14210000', [1, 2], '12210000'],
]

const existing = new Set([
  'HT-V:1',
  'HT-V:4',
  'HT-N:2',
  'HT-L:2',
  'HT-H:2',
  'HT-A:1',
  'HT-A:3',
  'HT-B:1',
  'HT-B:3',
  'HT-B:4',
  'HT-N-VS:2',
  'HT-N-VS:4',
  'HT-L-VS:0',
  'HT-L-VS:2',
  'HT-L-VS:4',
  'HT-H-VS:2',
  'HT-H-VS:4',
])
const force = new Map([
  ['HT-L:1', 1],
  ['HT-L-VS:0', 0],
  ['HT-L-VS:1', 1],
  ['HT-N:0L', 1],
  ['HT-N-VS:0', 0],
])

export function tideFixture([code, before, targets]: TideCase, side: Side) {
  const s = side ? initial('TC', 'HT') : initial('HT', 'TC')
  const lane = (i: number) => i ^ (4 * side)
  const [id, slot] = code.split(':')
  const form = formById(id)
  const i = s.men.findIndex((m, j) => m.id === (form?.base ?? id) && j >> 2 === side)
  for (const [j, digit] of Array.from(before).entries()) {
    const m = s.men[lane(j)]
    const p = Number(digit)
    Object.assign(m, { p, n: 1, ...(p === 5 ? { f: true, known: true, fallen: true, r: 3 } : {}) })
  }
  Object.assign(s, { at: side, who: side, phase: 'pre', cmd: lane(0), turn: 4 })
  const source = s.men[i]
  source.n = force.get(code) ?? (slot === '0' ? 0 : 3)
  if (form) Object.assign(source, { form: id, f: true, known: true })
  if (slot === '0L') Object.assign(source, { f: true, known: true, l: true })
  if (existing.has(code)) rigTide(s, { anchor: lane(1), returning: lane(2), mode: 'withdraw' })
  if (code === 'HT-L:1' || code === 'HT-H:0') {
    s.phase = 'post'
    s.main = lane(2)
    s.steps = 2
    s.ltMain = { to: 2 }
  }
  if (code === 'HT-L-VS:1') source.rescue = 'fresh'
  const skill = (form?.skills ?? engine.cards[s.men[i].id].skills)[Number(slot)]
  if (skill?.type === 'C' || skill?.type === 'K') {
    const royal = skill.type === 'K'
    const target = lane(targets[0])
    s.who = (1 - side) as Side
    s.ask = 'block'
    s.pending = {
      kind: 'cast',
      i: lane(4),
      b: royal ? 4 : 2,
      code: royal ? 'TC-V:4' : 'TC-C:2',
      a: [target],
      hits: [target],
    }
  }
  const matches = (a: Action): a is CastAction =>
    a.kind === 'cast' && a.code === code && a.a.join() === targets.map(lane).join()
  return { s, lane, i, matches }
}
