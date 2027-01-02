import type { Action, CastAction, Side, State } from '../src/core/model.ts'
import { setRelay } from '../src/core/tuSac.ts'
import { initial } from '../studio/scenarios.ts'

export type SignalCase = readonly [
  code: string,
  before: string,
  targets: number[],
  after: string,
  cells?: number[],
  mark?: number,
]

// Positions and targets are in home/away order for both seats.
export const signalCases: SignalCase[] = [
  ['TS-V:0', '00000000', [2], '00100000'],
  ['TS-V:1', '11201000', [4], '11202000'],
  ['TS-V:2', '21002100', [1, 5], '21002300', undefined, 4],
  ['TS-V:3', '22202200', [4, 5], '22203300'],
  ['TS-V:4', '22222200', [4, 5], '22224400'],
  ['TS-D:0', '12002200', [2], '12102200', [1]],
  ['TS-D:0L', '12041240', [3], '12031240', [3]],
  ['TS-D:1', '02040000', [3], '02030000'],
  ['TS-D:2', '12040000', [3], '12030000', [3]],
  ['TS-D:3', '43240000', [0, 3], '33230000'],
  ['TS-X:0', '02003000', [], '02103000', undefined, 4],
  ['TS-X:1', '21110200', [5], '21110300'],
  ['TS-X:2', '02103200', [5], '02103400', undefined, 4],
  ['TS-X:3', '02103220', [5, 6], '02103340', undefined, 4],
  ['TS-H:0', '40010000', [0], '40010000'],
  ['TS-H:1', '10010000', [0], '10020000'],
  ['TS-H:2', '30030000', [0], '30040000', [4]],
  ['TS-H:3', '40010000', [0], '30010000'],
  ['TS-A:0', '21000000', [1], '21000000'],
  ['TS-A:1', '11201000', [4], '11202000'],
  ['TS-A:2', '22002100', [1, 5], '22002300', undefined, 4],
  ['TS-A:3', '22202200', [4, 5], '22204400'],
  ['TS-A:4', '21242200', [4, 5], '21240300'],
  ['TS-B:0', '22220000', [1], '22220000'],
  ['TS-B:1', '22000200', [5], '22000300'],
  ['TS-B:2', '20012100', [3, 5], '20012300', undefined, 4],
  ['TS-B:3', '22222220', [4, 5, 6], '22224440'],
  ['TS-B:4', '22222220', [5, 6], '22222550'],
  ['TS-D-VS:0', '12002200', [2], '12102200', [1]],
  ['TS-D-VS:1', '02040000', [3], '02030000'],
  ['TS-D-VS:2', '01000000', [0, 3], '11010000', [1, 1]],
  ['TS-D-VS:3', '32340000', [0, 2], '22240000'],
  ['TS-D-VS:4', '21321000', [1, 2], '23121000'],
  ['TS-X-VS:0', '02000000', [2], '02100000', [1]],
  ['TS-X-VS:1', '22210200', [5], '22210300'],
  ['TS-X-VS:2', '02103200', [5], '02103500', undefined, 4],
  ['TS-X-VS:3', '02103220', [5, 6], '02103350', undefined, 4],
  ['TS-X-VS:4', '02203220', [5, 6], '02203540', undefined, 4],
  ['TS-H-VS:0', '10030000', [0], '10020000', [2]],
  ['TS-H-VS:1', '10030000', [0], '10020000', [2]],
  ['TS-H-VS:2', '30030000', [0], '30040000', [4]],
  ['TS-H-VS:3', '40010000', [0], '20010000', [2]],
  ['TS-H-VS:4', '40010000', [0], '30010000'],
]

export const signalLane = (side: Side, lane: number) => lane ^ (4 * side)

export function signalBoard(cells: string, side: Side = 0) {
  const s = side ? initial('XP', 'TS') : initial('TS', 'XP')
  Object.assign(s, { at: side, who: side, phase: 'pre', cmd: signalLane(side, 4), turn: 3 })
  for (const [i, digit] of Array.from(cells).entries()) {
    Object.assign(s.men[signalLane(side, i)], { p: Number(digit), n: 1 })
    if (Number(digit) >= 5) {
      Object.assign(s.men[signalLane(side, i)], { f: true, known: true, n: 0 })
    }
  }
  return s
}

export function signalPositions(s: State, side: Side) {
  return s.men.map((_, i) => s.men[signalLane(side, i)].p).join('')
}

export function signalFixture([code, before, targets, , cells, mark]: SignalCase, side: Side) {
  const s = signalBoard(before, side)
  const lane = (i: number) => signalLane(side, i)
  const [id, tier] = code.split(':')
  const parts = id.split('-')
  const isKing = parts.length === 2 && ['V', 'A', 'B'].includes(parts[1])
  const i = lane(isKing ? 0 : parts[1] === 'D' ? 1 : parts[1] === 'X' ? 2 : 3)
  const unit = s.men[i]
  unit.n = code === 'TS-A:0' || code === 'TS-B:0' ? 2 : 3
  if (id !== unit.id) Object.assign(unit, { form: id, f: true, known: true })
  if (tier === '0L') Object.assign(unit, { f: true, known: true, l: true })
  if (mark !== undefined) setRelay(s, side, { lane: lane(mark), position: s.men[lane(mark)].p })
  if (['TS-H:3', 'TS-H-VS:3'].includes(code)) s.men[lane(0)].tsShoved = true
  if (['TS-H:0', 'TS-H:2', 'TS-H-VS:2', 'TS-H-VS:4'].includes(code)) {
    const royal = tier === '4'
    const hits = (id === 'TS-H' ? [0] : [0, 1]).map(lane)
    const pending: CastAction = {
      kind: 'cast',
      i: lane(4),
      b: royal ? 4 : 3,
      code: royal ? 'XP-V94:4' : 'XP-V94:3',
      a: hits,
      hits,
    }
    Object.assign(s, { ask: 'block', who: side ^ 1, pending })
  }
  const matches = (a: Action): a is CastAction =>
    a.kind === 'cast' &&
    a.code === code &&
    a.a.join() === targets.map(lane).join() &&
    a.cells?.join() === cells?.join()
  return { s, i, matches }
}
