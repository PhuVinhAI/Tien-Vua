import { expect, it } from 'vitest'
import { engine as E, floodScenario, initial, scenario } from '../../studio/scenarios.ts'
import { activeFields, raiseField, spendSwim } from '../../src/core/fieldEffects.ts'
import {
  castSkill,
  opposite,
  type Action,
  type CastAction,
  type State,
} from '../../src/core/model.ts'
import { formsOf } from '../../src/core/promotion.ts'
import { createStrategists } from '../../src/core/ai.ts'
import { replayArena } from '../../src/core/replay.ts'
import { DAN_TRIEU_REVISION, LAM_HAI_REVISION } from '../../src/core/skills/types.ts'

type Setup = {
  code: string
  before: string
  targets: number[]
  after: string
  charge?: number
  swimmer?: number
  main?: number
  water?: boolean
  lasts?: number
}

const cases: Setup[] = [
  { code: 'LH-V:0', before: '00000000', targets: [], after: '00000000', lasts: 2 },
  { code: 'LH-V:1', before: '00000000', targets: [2], after: '00100000', charge: 2 },
  { code: 'LH-V:2', before: '00100020', targets: [6], after: '00100040', swimmer: 2 },
  { code: 'LH-V:3', before: '02000200', targets: [1], after: '01000400' },
  { code: 'LH-V:4', before: '02200220', targets: [1, 2], after: '02200440' },
  { code: 'LH-T1:0', before: '00100000', targets: [2], after: '00100000', charge: 2, main: 2 },
  { code: 'LH-T1:1', before: '00200000', targets: [2], after: '00100000', charge: 2 },
  { code: 'LH-T1:2', before: '00300000', targets: [2], after: '00100000', charge: 2, swimmer: 2 },
  { code: 'LH-T1:3', before: '00310000', targets: [2, 3], after: '00120000', charge: 3 },
  { code: 'LH-T2:0', before: '02000000', targets: [], after: '02000000', charge: 2, swimmer: 1 },
  { code: 'LH-T2:1', before: '02000000', targets: [1], after: '03000000', swimmer: 1 },
  { code: 'LH-T2:2', before: '00100020', targets: [6], after: '00100040', water: true },
  { code: 'LH-T2:3', before: '02000200', targets: [1], after: '01000500', swimmer: 1 },
  { code: 'LH-T3:0', before: '00100000', targets: [], after: '00110000', charge: 3 },
  { code: 'LH-T3:1', before: '00020003', targets: [7], after: '00020004' },
  { code: 'LH-T3:2', before: '04000000', targets: [1], after: '02000000', main: 1, water: true },
  { code: 'LH-T3:3', before: '00220022', targets: [2], after: '00220044' },
  { code: 'LH-F1:0', before: '02000000', targets: [], after: '02000000', lasts: 1 },
  { code: 'LH-F1:1', before: '12000000', targets: [1], after: '02000000', charge: 1, swimmer: 1 },
  {
    code: 'LH-F1:2',
    before: '02000000',
    targets: [1],
    after: '02000000',
    charge: 1,
    water: true,
    lasts: 2,
  },
  { code: 'LH-F1:3', before: '02200220', targets: [1, 2], after: '02200440', water: true },
  { code: 'LH-F1:4', before: '03300330', targets: [1, 2], after: '01100550', water: true },
  { code: 'LH-F2:0', before: '22000000', targets: [], after: '32000000', charge: 0 },
  { code: 'LH-F2:1', before: '20002000', targets: [4], after: '20004000' },
  { code: 'LH-F2:2', before: '01000200', targets: [5], after: '01000400', main: 5 },
  { code: 'LH-F2:3', before: '22002200', targets: [1], after: '12004500' },
  { code: 'LH-F2:4', before: '30003300', targets: [5], after: '10000500' },
]

function findCast(s: State, code: string, targets: number[] = []) {
  const action = E.legal(s).find(
    (a): a is CastAction => a.kind === 'cast' && a.code === code && a.a.join() === targets.join(),
  )
  expect(action, code + ' → ' + targets.join()).toBeDefined()
  return action!
}

function play(s: State, action: Action) {
  expect(E.legal(s).map(E.actionKey)).toContain(E.actionKey(action))
  return E.step(s, action)
}

it('Danh sách ca thử phủ đúng 27 chiêu Lam Hải trong danh mục và nhánh', () => {
  const units = Object.values(E.cards).filter((unit) => unit.id.startsWith('LH-'))
  const codes = [...units, ...formsOf('LH-V')].flatMap((unit) =>
    unit.skills.map((_, i) => unit.id + ':' + i),
  )
  expect(codes).toHaveLength(27)
  expect(cases.map(({ code }) => code).sort()).toEqual(codes.sort())
})

it.each(cases)('$code khớp đích, phí, cửa đáp và kết quả ở hai phe', (spec) => {
  for (const side of [0, 1] as const) {
    const s = side === 0 ? initial('LH', 'LT') : initial('LT', 'LH')
    const lane = (i: number) => i ^ (side * 4)
    const [unitId, slot] = spec.code.split(':')
    const tier = Number(slot)
    const branch = unitId.startsWith('LH-F')
    const source = branch ? lane(0) : s.men.findIndex((m) => m.id === unitId)
    Object.assign(s, { phase: 'post', at: side, who: side, cmd: lane(5) })
    for (let i = 0; i < 8; i++) s.men[lane(i)].p = Number(spec.before[i])
    const positions = (state: State) =>
      Array.from({ length: 8 }, (_, i) => state.men[lane(i)].p).join('')
    s.men[source].n = Math.min(tier, 3)
    if (branch) Object.assign(s.men[source], { form: unitId, f: true, known: true })
    if (spec.main !== undefined) Object.assign(s, { main: lane(spec.main), steps: 1 })
    if (spec.water || spec.swimmer !== undefined) raiseField(s, 'flood', side, 'own', 1)
    if (spec.swimmer !== undefined) {
      spendSwim(s, lane(spec.swimmer))
      s.men[lane(spec.swimmer)].swam = true
    }
    const action = findCast(s, spec.code, spec.targets.map(lane))
    const cost = castSkill(E.cards, action).cost
    if (tier) {
      const tired = structuredClone(s)
      tired.men[source].n--
      expect(E.legal(tired).some((a) => a.code === spec.code)).toBe(false)
    }
    const cast = play(s, action)
    if (tier < 4) {
      expect(cast).toMatchObject({ ask: 'block', at: opposite(side) })
      const denied = play(cast, { kind: 'decree' })
      expect(positions(denied)).toBe(spec.before)
      expect(denied.fields).toEqual(s.fields)
      expect(denied.men[source].n).toBe(s.men[source].n - cost)
      expect(denied.seals[opposite(side)]).toBe(2)
    }
    const resolved = tier === 4 ? cast : play(cast, { kind: 'allow' })
    expect(positions(resolved)).toBe(spec.after)
    expect(resolved.cmd).toBe(s.cmd)
    expect(resolved.ult[side]).toBe(tier === 4)
    const forces = s.men.map((m) => m.n)
    forces[source] -= cost
    if (spec.charge !== undefined) forces[lane(spec.charge)]++
    expect(resolved.men.map((m) => m.n)).toEqual(forces)
    if (spec.lasts)
      expect(activeFields(resolved)[0]).toMatchObject({ owner: side, expires: s.turn + spec.lasts })
    if (spec.code === 'LH-V:0') expect(resolved.men[source].f).toBe(false)
    else expect(resolved.men[source].f).toBe(true)
  }
})

it('Mở ván bằng Thả Phao, Gọi Nước và Bám Bờ, có đường chơi khi Vương Lệnh bị chặn', () => {
  let s = initial('LH', 'LT')
  s = play(s, { kind: 'open', i: 2 })
  const order = play(s, findCast(s, 'LH-V:0'))
  for (const answer of [{ kind: 'allow' }, { kind: 'decree' }] as const) {
    let next = play(order, answer)
    expect(!!next.fields).toBe(answer.kind === 'allow')
    next = play(play(next, { kind: 'pass' }), { kind: 'pass' })
    next = play(next, { kind: 'move', i: 2, n: 1 })
    next = play(play(next, findCast(next, 'LH-T1:0', [2])), { kind: 'allow' })
    expect(next.men[2].n).toBe(1)
    next = play(next, { kind: 'pass' })
    next = play(play(next, findCast(next, 'LH-T3:0')), { kind: 'allow' })
    expect(next.men[3]).toMatchObject({ p: 1, n: 1 })
  }
})

it('Từ Bơi né thật nối Nghe Sóng và Rẽ Sóng, đổi ô làm mất mốc', () => {
  let s = floodScenario()
  s = play(play(s, findCast(s, 'LH-V:0')), { kind: 'allow' })
  s = play(play(s, { kind: 'pass' }), { kind: 'pass' })
  s = play(s, findCast(s, 'LT-V:1', [2]))
  s = play(s, { kind: 'swim', i: 2 })
  expect(s.men[2]).toMatchObject({ p: 2, swam: true, f: false })
  s = play(play(s, findCast(s, 'LH-T2:0')), { kind: 'allow' })
  s = play(s, { kind: 'pass' })
  s = play(play(s, findCast(s, 'LH-T2:1', [2])), { kind: 'allow' })
  expect(s.men[2].p).toBe(3)
  expect(s.men[2].swam).toBeUndefined()
  expect(activeFields(s)[0].spent).toBe(1 << 2)
})

it.each(['LH-F1', 'LH-F2'] as const)(
  'Lên %s, Hộ Giá thoái vị và Quy Nguyên cấp lại Gọi Nước',
  (form) => {
    const start = scenario(form)
    const active = play(start, { kind: 'promote', i: 0, form })
    expect(active.men[0]).toMatchObject({ id: 'LH-V', form, n: 0, f: true })
    expect(active.ult).toEqual([false, false])
    const dropped = structuredClone(active)
    Object.assign(dropped, { at: 0, phase: 'move', cmd: 0, ult: [true, false] })
    Object.assign(dropped.men[0], { n: 2, p: 4 })
    const saved = play(dropped, { kind: 'move', i: 0, n: 1 })
    expect(saved.men[0]).toMatchObject({ id: 'LH-V', n: 2, p: 0, f: true })
    expect(saved.men[0].form).toBeUndefined()
    expect(saved.ult[0]).toBe(true)
    const reset = play(saved, { kind: 'reset', i: 0 })
    expect(reset.ult[0]).toBe(false)
    expect(reset.seals[0]).toBe(1)
    expect(E.legal(play(reset, { kind: 'pass' })).some((a) => a.code === 'LH-V:0')).toBe(true)
  },
)

it('Kiểm loại sân của đúng phe, và AI chỉ nhận góc nhìn đã che khi bơi', () => {
  const dry = scenario('LH-F1')
  delete dry.fields
  raiseField(dry, 'flood', 1, 'own', 2)
  expect(E.legal(dry).some((a) => a.kind === 'promote' && a.form === 'LH-F1')).toBe(false)
  let s = floodScenario()
  s.seals[0] = 0
  s = play(play(s, findCast(s, 'LH-V:0')), { kind: 'allow' })
  s = play(play(s, { kind: 'pass' }), { kind: 'pass' })
  s = play(s, findCast(s, 'LT-V:1', [2]))
  const view = E.visible(s, 0)
  expect(view.men[5].id).toBeNull()
  expect(createStrategists(E).think(view, 'LH', 0.1, 'normal').action).toEqual({
    kind: 'swim',
    i: 2,
  })
})

it('Phát lại qua mốc Dẫn triều và Lam Hải, kể cả khi Gọi Nước đang chờ đáp', () => {
  const old = replayArena(E, DAN_TRIEU_REVISION)
  const now = replayArena(E, LAM_HAI_REVISION)
  const prior = scenario('ht-order')
  const oldMove = old.legal(prior).find((a) => a.code === 'HT-V:0' && a.a?.[0] === 1)!
  expect(old.step(old.step(prior, oldMove), { kind: 'allow' }).men[5].p).toBe(2)
  const start = floodScenario()
  const action = findCast(start, 'LH-V:0')
  const saved = JSON.parse(JSON.stringify(now.step(start, action))) as State
  expect(saved.pendingRevision).toBe(LAM_HAI_REVISION)
  expect(now.step(saved, { kind: 'allow' })).toEqual(play(play(start, action), { kind: 'allow' }))
})
