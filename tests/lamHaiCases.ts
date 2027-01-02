import { raiseField, spendSwim } from '../src/core/fieldEffects.ts'
import { leaveWake } from '../src/core/lamHai.ts'
import type { Action, Side } from '../src/core/model.ts'
import { formById } from '../src/core/promotion.ts'
import { engine, initial } from '../studio/scenarios.ts'

type Case = {
  code: string
  before: string
  targets: number[]
  after: string
  wakes?: number[]
  used?: number[]
  dry?: boolean
  swim?: boolean
  main?: number
  incoming?: boolean
  gain?: number[]
  loss?: number
  supply?: boolean
  newWakes?: number[]
  exposed?: number
}

export const lamHaiCases: Case[] = [
  { code: 'LH-V:0', before: '00000000', targets: [], after: '00000000', dry: true },
  { code: 'LH-V:1', before: '00000000', targets: [2], after: '00100000', gain: [2], dry: true },
  {
    code: 'LH-V:2',
    before: '00200020',
    targets: [2],
    after: '00200040',
    wakes: [2],
    swim: true,
    used: [2],
  },
  { code: 'LH-V:3', before: '02000200', targets: [1], after: '01000400', dry: true },
  { code: 'LH-V:4', before: '02200200', targets: [1], after: '02200500', wakes: [1], used: [1] },
  {
    code: 'LH-T1:0',
    before: '01000000',
    targets: [1],
    after: '01000000',
    main: 1,
    gain: [1],
    dry: true,
  },
  { code: 'LH-T1:0L', before: '00010000', targets: [3], after: '00020000', newWakes: [3] },
  { code: 'LH-T1:1', before: '00200000', targets: [2], after: '00100000', gain: [2], dry: true },
  {
    code: 'LH-T1:2',
    before: '00300000',
    targets: [2],
    after: '00200000',
    wakes: [2],
    used: [2],
    gain: [2],
  },
  { code: 'LH-T1:3', before: '00310000', targets: [2, 3], after: '00120000', gain: [3], dry: true },
  {
    code: 'LH-T2:0',
    before: '02000000',
    targets: [1, 1],
    after: '02000000',
    wakes: [1],
    gain: [1],
  },
  { code: 'LH-T2:0L', before: '00100030', targets: [6], after: '00100030', exposed: 6 },
  { code: 'LH-T2:1', before: '02000400', targets: [1], after: '02000500', wakes: [1], used: [1] },
  { code: 'LH-T2:2', before: '00100020', targets: [6], after: '00100040' },
  { code: 'LH-T2:3', before: '02200200', targets: [1], after: '02100500', wakes: [1], used: [1] },
  { code: 'LH-T3:0', before: '00100000', targets: [], after: '00110000', gain: [3], dry: true },
  { code: 'LH-T3:0L', before: '40000000', targets: [0], after: '30000000', dry: true },
  { code: 'LH-T3:1', before: '00010000', targets: [3], after: '00020000', newWakes: [3] },
  { code: 'LH-T3:2', before: '04000000', targets: [1], after: '02000000', main: 1 },
  { code: 'LH-T3:3', before: '00220034', targets: [2], after: '00210055', wakes: [2], used: [2] },
  { code: 'LH-F1:0', before: '21000000', targets: [], after: '21000000', dry: true },
  {
    code: 'LH-F1:1',
    before: '22000000',
    targets: [1],
    after: '12000000',
    wakes: [1],
    used: [1],
    gain: [1],
  },
  {
    code: 'LH-F1:2',
    before: '21000000',
    targets: [1],
    after: '22000000',
    gain: [1, 0],
    supply: true,
    newWakes: [1],
  },
  {
    code: 'LH-F1:3',
    before: '02200230',
    targets: [1, 2],
    after: '02200450',
    wakes: [1, 2],
    used: [1, 2],
  },
  {
    code: 'LH-F1:4',
    before: '03300330',
    targets: [1, 2],
    after: '02300550',
    wakes: [1],
    used: [1],
  },
  {
    code: 'LH-F2:0',
    before: '21000000',
    targets: [1],
    after: '22000000',
    dry: true,
    gain: [0],
    supply: true,
    newWakes: [1],
  },
  { code: 'LH-F2:1', before: '21000200', targets: [1], after: '21000400', wakes: [1], used: [1] },
  {
    code: 'LH-F2:2',
    before: '22000200',
    targets: [1],
    after: '22000500',
    wakes: [1],
    used: [1],
    main: 5,
  },
  {
    code: 'LH-F2:3',
    before: '22202220',
    targets: [1, 2],
    after: '22202550',
    wakes: [1, 2],
    used: [1, 2],
  },
  {
    code: 'LH-F2:4',
    before: '22022222',
    targets: [1, 0],
    after: '12020522',
    wakes: [1],
    used: [1],
  },
  { code: 'LH-T1-VS:0', before: '00200000', targets: [2], after: '00300000', newWakes: [2] },
  { code: 'LH-T1-VS:1', before: '00400000', targets: [2], after: '00300000', gain: [2], dry: true },
  {
    code: 'LH-T1-VS:2',
    before: '00400000',
    targets: [2, 1],
    after: '00300000',
    wakes: [2],
    used: [2],
    gain: [2, 1],
  },
  {
    code: 'LH-T1-VS:3',
    before: '00420000',
    targets: [2, 3],
    after: '00230000',
    gain: [3],
    newWakes: [3],
  },
  {
    code: 'LH-T1-VS:4',
    before: '10200000',
    targets: [0, 2],
    after: '20300000',
    gain: [0, 2],
    newWakes: [0, 2],
  },
  {
    code: 'LH-T2-VS:0',
    before: '02000000',
    targets: [1],
    after: '02000000',
    wakes: [1],
    gain: [2],
  },
  {
    code: 'LH-T2-VS:1',
    before: '02000300',
    targets: [1],
    after: '02000500',
    wakes: [1],
    used: [1],
  },
  { code: 'LH-T2-VS:2', before: '00110002', targets: [7], after: '00110004' },
  {
    code: 'LH-T2-VS:3',
    before: '02200200',
    targets: [1],
    after: '02200500',
    wakes: [1],
    used: [1],
    loss: 5,
  },
  {
    code: 'LH-T2-VS:4',
    before: '00200024',
    targets: [2, 7],
    after: '00200055',
    wakes: [2],
    used: [2],
  },
  { code: 'LH-T3-VS:0', before: '00040000', targets: [3], after: '00030000', dry: true },
  { code: 'LH-T3-VS:1', before: '00030003', targets: [7], after: '00030005' },
  {
    code: 'LH-T3-VS:2',
    before: '00040004',
    targets: [3],
    after: '00030004',
    wakes: [3],
    incoming: true,
  },
  {
    code: 'LH-T3-VS:3',
    before: '00230034',
    targets: [2],
    after: '00120055',
    wakes: [2],
    used: [2],
  },
  { code: 'LH-T3-VS:4', before: '00040004', targets: [3], after: '00030004', incoming: true },
]

export function lamHaiFixture(entry: Case, side: Side) {
  let s = side ? initial('LT', 'LH') : initial('LH', 'LT')
  const lane = (i: number) => i ^ (side * 4)
  Object.assign(s, {
    who: side,
    at: side,
    phase: entry.main === undefined ? 'pre' : 'post',
    cmd: lane(3),
    turn: side + 3,
  })
  for (const [i, p] of Array.from(entry.before, Number).entries()) s.men[lane(i)].p = p
  const [id, slot] = entry.code.split(':')
  const tier = parseInt(slot, 10)
  const form = formById(id)
  const source = s.men.findIndex((man) => man.id === (form?.base ?? id))
  const caster = s.men[source]
  caster.n = Math.min(tier, 3)
  if (form) Object.assign(caster, { form: id, f: true, known: true })
  if (slot === '0L') Object.assign(caster, { f: true, known: true, l: true })
  if (!entry.dry) raiseField(s, 'flood', side, 'own', 1)
  for (const i of entry.wakes ?? []) {
    spendSwim(s, lane(i))
    leaveWake(s, lane(i), entry.swim ? 'swim' : 'glide')
  }
  if (entry.main !== undefined) {
    s.main = lane(entry.main)
    s.ltMain = { to: s.men[s.main].p }
    s.steps = 1
  }
  if (entry.loss !== undefined) s.men[lane(entry.loss)].n = 2
  if (entry.incoming) {
    s.at = s.who = (1 - side) as Side
    s.men[lane(7)].n = 1
    const incoming = engine.legal(s).find((a) => a.code === 'LT-P:1' && a.a[0] === lane(3))
    if (!incoming) throw Error('Thiếu Án phí')
    s = engine.step(s, incoming)
  }
  const matches = (a: Action) =>
    a.kind === 'cast' && a.code === entry.code && a.a.join() === entry.targets.map(lane).join()
  return { s, matches, lane, source, tier }
}
