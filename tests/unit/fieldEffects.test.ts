import { expect, it } from 'vitest'
import { engine as E, floodScenario } from '../../studio/scenarios.ts'
import {
  activeFields,
  coversSide,
  fieldKey,
  raiseField,
  spendSwim,
  terrainOf,
} from '../../src/core/fieldEffects.ts'
import { opposite, type Action, type CastAction, type State } from '../../src/core/model.ts'

function cast(s: State, code: string, targets: number[] = []) {
  const action = E.legal(s).find(
    (a): a is CastAction => a.kind === 'cast' && a.code === code && a.a.join() === targets.join(),
  )
  if (!action) throw Error('Thiếu nước ' + code + ' · ' + targets.join())
  return E.step(s, action)
}

function advance(s: State) {
  if (s.phase === 'pre') {
    s = E.step(E.step(s, { kind: 'pass' }), { kind: 'pass' })
    s = E.step(s, E.legal(s).find((a) => a.kind === 'move')!)
  }
  return E.step(E.step(s, { kind: 'pass' }), { kind: 'pass' })
}

const order = 'LH-V:0'
const allow: Action = { kind: 'allow' }
const swimmers = (s: State) => E.legal(s).flatMap((a) => (a.kind === 'swim' ? [a.i] : []))

it.each([0, 1] as const)('Vương Lệnh của phe %i che màu Vua và nước chỉ phủ phe khai', (owner) => {
  const opposed = opposite(owner),
    king = owner * 4 + 2,
    start = floodScenario(owner),
    declared = cast(start, order)
  expect(declared.pending).toMatchObject({ i: -1, a: [], hits: [] })
  expect(declared.orders[owner]).toBe(true)
  expect(activeFields(declared)).toEqual([])
  expect(E.visible(declared, opposed).men[king].id).toBeNull()
  expect(swimmers(declared)).toEqual([])
  const blocked = E.step(declared, { kind: 'decree' })
  expect(blocked.orders[owner]).toBe(true)
  expect(activeFields(blocked)).toEqual([])

  const history: string[] = []
  const allowed = E.step(declared, allow, history)
  const [effect] = activeFields(allowed)
  expect(effect).toEqual({ id: 'flood', owner, scope: 'own', expires: start.turn + 2, spent: 0 })
  expect(coversSide(effect, owner)).toBe(true)
  expect(coversSide(effect, opposed)).toBe(false)
  expect(terrainOf(allowed, owner)).toBe('water')
  expect(terrainOf(allowed, opposed)).toBe('clouds')
  expect(E.visible(allowed, opposed).fields).toEqual(allowed.fields)
  expect(E.visible(allowed, opposed).men[king].id).toBeNull()
  expect(history.join()).not.toMatch(/Vàng|Xanh|Hồng/)
})

it.each([0, 1] as const)(
  'Quân phe %i bơi né chiêu soi và đẩy, giữ ô, Lực, Ẩn và quyền',
  (owner) => {
    const initial = floodScenario(owner),
      defender = owner * 4 + 2,
      attacker = opposite(owner) * 4
    initial.ult = [true, false]
    const raised = E.step(cast(initial, order), allow)
    const pending = cast(advance(raised), 'LT-V:1', [defender])
    expect(swimmers(pending)).toEqual([defender])
    expect(() => E.step(pending, { kind: 'swim', i: attacker })).toThrow(/bơi né/)
    const notes: string[] = []
    const response = { kind: 'swim', i: defender } as const
    const next = E.step(pending, response, notes)
    const allowed = E.step(pending, allow)
    expect(allowed.men[defender]).toMatchObject({ f: true, known: true, p: 3 })
    expect(next.men[defender]).toEqual({ ...pending.men[defender], swam: true })
    expect(next.men[attacker]).toEqual(allowed.men[attacker])
    expect(next.ult).toEqual(initial.ult)
    expect(next.seals).toEqual(pending.seals)
    expect(next).toMatchObject({
      at: owner,
      who: opposite(owner),
      ask: '',
      pending: null,
      cmd: pending.cmd,
    })
    expect(notes.join()).toContain('bơi né Soi bóng')
    expect(E.step(JSON.parse(JSON.stringify(pending)), response)).toEqual(next)

    const movedLater = advance({ ...next, cmd: defender })
    expect(movedLater.men[defender].p).toBe(3)
    expect(activeFields(movedLater)).toEqual([])
    expect(terrainOf(movedLater, owner)).toBe('clouds')
    expect(E.legal(movedLater).some((a) => a.code === order)).toBe(true)
    const alreadyRevealed = advance({ ...allowed, cmd: defender })
    expect(E.legal(alreadyRevealed).some((a) => a.code === order)).toBe(false)
  },
)

it('Bơi né một đích trong chiêu nhiều đích và không cấp lại trong cùng đợt nước', () => {
  const start = floodScenario()
  start.men[4].n = 3
  let s = advance(E.step(cast(start, order), allow))
  s = cast(s, 'LT-V:1', [2])
  s = E.step(s, { kind: 'swim', i: 2 })
  s = E.step(s, { kind: 'pass' })
  const pending = cast(s, 'LT-V:2', [2, 1])
  expect(swimmers(pending)).toEqual([1])
  const next = E.step(pending, { kind: 'swim', i: 1 })
  expect(next.men[1].p).toBe(2)
  expect(next.men[2].p).toBe(4)
  expect(pending.fields?.[0].spent).toBe(1 << 2)
  expect(next.fields?.[0].spent).toBe((1 << 2) | (1 << 1))
})

it('Phe không có nước thiếu quyền bơi, Vương Uy vẫn chạy ngay và không bị bơi né', () => {
  const start = floodScenario()
  start.men[1].p = 1
  start.men[1].n = 2
  let s = E.step(cast(start, order), allow)
  s = E.step(s, { kind: 'pass' })
  const targetingQ = cast(s, 'LH-T2:2', [5])
  expect(swimmers(targetingQ)).toEqual([])
  expect(() => E.step(targetingQ, { kind: 'swim', i: 5 })).toThrow(/bơi né/)
  s = advance(E.step(targetingQ, { kind: 'decree' }))
  s.men[4].n = 3
  s.men[1].p = 2
  const ult = cast(s, 'LT-V:4', [1, 2])
  expect(ult.ask).toBe('')
  expect(ult.ult[1]).toBe(true)
  expect(ult.men[2]).toMatchObject({ p: 0, f: true })
  expect(ult.seals[0]).toBe(2)
  expect(ult.fields?.[0].spent).toBe(0)
})

it('Ba phạm vi phân biệt phe tạo, vùng phủ và thế lặp', () => {
  const s = floodScenario()
  const scopes = ['own', 'opponent', 'both'] as const
  const hits = scopes.map((scope) => {
    raiseField(s, 'flood', 1, scope, 2)
    return ([0, 1] as const).filter((side) => terrainOf(s, side) === 'water')
  })
  expect(hits).toEqual([[1], [0], [0, 1]])
  const bothKey = fieldKey(s)
  raiseField(s, 'flood', 1, 'own', 2)
  raiseField(s, 'flood', 0, 'own', 1)
  expect(fieldKey(s)).not.toBe(bothKey)
  expect(activeFields(s).map(({ owner }) => owner)).toEqual([1, 0])
  expect(activeFields(advance(s)).map(({ owner }) => owner)).toEqual([1])
})

it('Quy Nguyên hồi Vương Lệnh trong lượt và lần gọi lại giữ quyền bơi đã dùng', () => {
  let s = E.step(cast(floodScenario(), order), allow)
  spendSwim(s, 2)
  s = E.step(s, { kind: 'pass' })
  s = E.step(s, { kind: 'reset', i: 2 })
  expect(s.seals[0]).toBe(2)
  s = E.step(s, { kind: 'pass' })
  s = E.step(cast(s, order), allow)
  expect(s.fields).toEqual([{ id: 'flood', owner: 0, scope: 'own', expires: 3, spent: 1 << 2 }])
})
