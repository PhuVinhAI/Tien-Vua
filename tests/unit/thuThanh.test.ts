// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import catalog from '../../src/data/catalog.json'
import { branches } from '../../src/core/promotion.ts'
import { slotsOf } from '../../src/core/skills/slots.ts'
import { tcForms, markedGate, sealThreeGatesText } from '../../src/core/thuThanh.ts'
import { engine as E, initial, wallScenario } from '../../studio/scenarios.ts'
import type { Action, State } from '../../src/core/model.ts'
import { nextCommand } from '../../src/core/orders.ts'
import { raiseField } from '../../src/core/fieldEffects.ts'
import {
  captureBoard,
  decodeReplays,
  displayBoard,
  encodeReplays,
  replayLineup,
} from '../../src/features/replay/format.ts'
import { aimOptions, landings } from '../../src/features/duel/targeting.ts'
import { apply, create, present, rules } from '../../server/game.ts'
import { createStrategists } from '../../src/core/ai.ts'

function pick(s: State, code: string, targets?: number[]) {
  const a = E.legal(s).find(
    (a) =>
      (a.code === code || a.kind === code || (a.kind === 'promote' && a.form === code)) &&
      (!targets || a.a?.join() === targets.join()),
  )
  if (!a) throw Error('Thiếu ' + code + ' ' + (targets?.join() ?? ''))
  return a
}
const play = (s: State, code: string, targets?: number[]) => E.step(s, pick(s, code, targets))
const letPlay = (s: State, code: string, targets?: number[]) =>
  play(play(s, code, targets), 'allow')
const positions = (s: State) => s.men.map((m) => m.p).join('')
const force = (s: State) => s.men.map((m) => m.n).join('')

type Position = {
  code: string
  board: string
  targets: number[]
  moves?: string
  stock?: string
  mark?: number[]
  pending?: number[]
  pushed?: number
  announce?: boolean
}
const cases: Position[] = [
  { code: 'TC-V:0', board: '22000000', targets: [1], moves: '21000000', announce: true },
  { code: 'TC-V:1', board: '21000000', targets: [1], mark: [1], stock: '13200000' },
  { code: 'TC-V:2', board: '34000000', targets: [0], moves: '24000000', stock: '12200000' },
  {
    code: 'TC-V:3',
    board: '21000000',
    targets: [0],
    pending: [0],
    moves: '11000000',
    stock: '12200000',
  },
  { code: 'TC-V:4', board: '34300000', targets: [1, 2], moves: '32200000', stock: '03300000' },
  {
    code: 'TC-L:0',
    board: '22000000',
    targets: [1],
    moves: '23000000',
    stock: '21200000',
    announce: true,
  },
  { code: 'TC-L:0L', board: '22000000', targets: [0], moves: '12000000' },
  { code: 'TC-L:1', board: '12000000', targets: [0], pending: [0] },
  { code: 'TC-L:2', board: '22000000', targets: [0], moves: '12000000', pushed: 0 },
  { code: 'TC-L:3', board: '12000000', targets: [0], pending: [0, 2], stock: '31200000' },
  { code: 'TC-C:0', board: '21100300', targets: [1], moves: '21100400', mark: [1], announce: true },
  { code: 'TC-C:1', board: '21100300', targets: [1], mark: [1] },
  { code: 'TC-C:2', board: '21100300', targets: [1], moves: '21100500', mark: [1] },
  { code: 'TC-C:3', board: '21100300', targets: [1], moves: '21100500' },
  {
    code: 'TC-S:0',
    board: '21000000',
    targets: [0, 1],
    moves: '12000000',
    stock: '22210000',
    announce: true,
  },
  { code: 'TC-S:1', board: '21100300', targets: [1, 2], mark: [1], stock: '22300000' },
  { code: 'TC-S:2', board: '21000000', targets: [0, 1], moves: '12000000', stock: '23210000' },
  { code: 'TC-S:3', board: '21000300', targets: [1, 0], mark: [1], stock: '33210000' },
  { code: 'TC-A:0', board: '22000000', targets: [1], moves: '21000000', stock: '12200000' },
  { code: 'TC-A:1', board: '21000000', targets: [1], mark: [1], stock: '13200000' },
  { code: 'TC-A:2', board: '34000000', targets: [1], moves: '32000000', stock: '13200000' },
  { code: 'TC-A:3', board: '32000000', targets: [1], pending: [1, 2], moves: '31000000' },
  { code: 'TC-A:4', board: '34000000', targets: [0, 1], moves: '22000000', stock: '03200000' },
  { code: 'TC-B:0', board: '33300000', targets: [1, 2], moves: '32200000', stock: '12200000' },
  { code: 'TC-B:1', board: '32200000', targets: [2, 1], mark: [1, 2], stock: '13300000' },
  { code: 'TC-B:2', board: '34400000', targets: [1, 2], moves: '32200000', stock: '13300000' },
  { code: 'TC-B:3', board: '32200000', targets: [1, 2], pending: [1, 2, 3], moves: '31100000' },
  { code: 'TC-B:4', board: '33440000', targets: [1, 2, 3], moves: '32220000', stock: '13320000' },
  { code: 'TC-L-VS:0', board: '22000000', targets: [0], moves: '12000000' },
  { code: 'TC-L-VS:1', board: '21000000', targets: [0], pending: [0] },
  {
    code: 'TC-L-VS:2',
    board: '22000000',
    targets: [0],
    moves: '12000000',
    pushed: 0,
    stock: '31200000',
  },
  { code: 'TC-L-VS:3', board: '21000000', targets: [0], pending: [0, 2], stock: '31200000' },
  {
    code: 'TC-L-VS:4',
    board: '32000000',
    targets: [0],
    pending: [0],
    moves: '22000000',
    stock: '20200000',
  },
  { code: 'TC-C-VS:0', board: '21100300', targets: [1], mark: [1] },
  { code: 'TC-C-VS:1', board: '21100300', targets: [1], moves: '21100400', mark: [1] },
  { code: 'TC-C-VS:2', board: '21100300', targets: [1], moves: '21100500', mark: [1] },
  { code: 'TC-C-VS:3', board: '21110230', targets: [1, 2], moves: '21110440', mark: [1, 2] },
  { code: 'TC-C-VS:4', board: '21100200', targets: [1], moves: '21100500', mark: [1] },
  { code: 'TC-S-VS:0', board: '21010003', targets: [0], mark: [3], stock: '32200000' },
  { code: 'TC-S-VS:1', board: '21100000', targets: [1, 2], mark: [1], stock: '22300000' },
  { code: 'TC-S-VS:2', board: '21003000', targets: [0, 1], moves: '12003000', stock: '33210000' },
  { code: 'TC-S-VS:3', board: '21110330', targets: [1, 2], mark: [1, 2], stock: '23310000' },
  { code: 'TC-S-VS:4', board: '21000000', targets: [0, 1], moves: '12000000', stock: '33200000' },
]

it('Thủ Thành có một ca luật cho mỗi mã kể cả 0L và Thiên Mệnh', () => {
  const members = [
    ...catalog.find((c) => c.id === 'TC')!.members,
    ...branches.filter((f) => f.set === 'TC'),
  ]
  expect(
    members
      .flatMap(slotsOf)
      .map((s) => s.code)
      .sort(),
  ).toEqual([...cases.map((c) => c.code), 'TC-V-TD:0'].sort())
})

it.each(cases)('$code · chọn đích, trả phí, giải quyết và đối sách', (c) => {
  const s = initial('TC', 'LT')
  Object.assign(s, { phase: 'pre', cmd: 2, at: 0, who: 0 })
  const [id, slot] = c.code.split(':')
  const form = branches.find((entry) => entry.id === id)
  const from = s.men.findIndex((m) => m.id === (form?.base ?? id))
  const skill = slotsOf(form ?? E.cards[id]).find((part) => part.code === c.code)!.skill
  s.men.forEach((m, i) => {
    m.p = +c.board[i]
    m.n = i < 3 ? 2 : 0
  })
  if (form) Object.assign(s.men[from], { form: id, f: true, known: true })
  if (slot === '0L') Object.assign(s.men[from], { f: true, known: true, l: true })
  if (c.code === 'TC-C-VS:4') Object.assign(s.men[5], { f: true, known: true })
  if (c.code === 'TC-L:0') s.men[from].n = 0
  if (c.code === 'TC-C:0') s.men[2].n = 0
  if (c.code === 'TC-A:0' || c.code === 'TC-B:0') s.men[0].n = 0
  for (const j of c.mark ?? []) s.men[j].tcRetreat = true
  if (c.pushed !== undefined) s.men[c.pushed].tcPushed = true
  if (c.pending) {
    Object.assign(s, {
      who: 1,
      ask: 'block',
      pending: {
        kind: 'cast',
        i: 7,
        b: 1,
        code: 'LT-P:1',
        a: [...c.pending],
        hits: [...c.pending],
      },
    })
  }
  if (c.code === 'TC-C:3')
    Object.assign(s, { phase: 'post', who: 1, main: 5, steps: 2, ltMain: { to: 3 } })
  if (slot !== '0L' && +slot > 0) s.men[from].n = +slot === 4 ? 3 : +slot
  if (c.code === 'TC-B:4') s.men[3].n = 0
  const a = pick(s, c.code, c.targets)
  const path: number[] = []
  for (const target of c.targets) {
    expect(aimOptions(E.legal(s), a, path).next).toContain(target)
    path.push(target)
  }
  expect(aimOptions(E.legal(s), a, path).exact).toContainEqual(a)
  landings(s, a, 0)
  const reduced = structuredClone(s)
  if (slot === '0L') reduced.men[from].l = false
  else if (+slot > 0) reduced.men[from].n--
  else if ('AS'.includes(skill.type)) reduced.men[from].f = true
  else if (skill.type === 'I') reduced.orders[0] = true
  else reduced.men[from].used = 1
  expect(E.legal(reduced).some((act) => act.code === c.code)).toBe(false)
  const called = E.step(s, a)
  const result = !c.pending && called.ask === 'block' ? play(called, 'allow') : called
  if (!c.pending && called.ask === 'block') {
    const blocked = play(called, 'decree')
    expect(positions(blocked)).toBe(positions(s))
    expect(blocked.men[from].n).toBe(s.men[from].n - skill.cost)
  }
  if (c.moves) expect(positions(result)).toBe(c.moves)
  if (c.stock) expect(force(result)).toBe(c.stock)
  if (c.code === 'TC-C:1' || c.code === 'TC-C-VS:0') expect(result.men[5].f).toBe(true)
  expect(result.cmd).toBe(s.cmd)
  if (skill.type === 'I') expect(result.men[from].f).toBe(false)
  else expect(result.men[from].f).toBe(true)
})

it.each([0, 1] as const)('Phe %s · Lộ sau chặn, Hộ Giá và Hậu Tuyến', (side) => {
  const i = 4 * side
  const foe = 4 * (1 - side)
  const source = wallScenario('tc-counter', side)
  const failure = play(play(source, 'TC-L:0', [i + 1]), 'decree')
  expect(failure.men[i + 1]).toMatchObject({ p: 2, n: 0, l: true, f: true })
  const opening = play(letPlay(failure, 'TC-L:0L', [i + 3]), 'pass')
  expect(markedGate(opening, i + 3)).toBe(true)
  const holy = play(play(opening, tcForms.holy), 'pass')
  const supply = letPlay(holy, 'TC-A:0', [i + 1])
  expect(supply.men[i]).toMatchObject({ form: tcForms.holy, n: 1 })
  expect(supply.tcSupply).toBe(1 << side)
  const stance = play(letPlay(source, 'TC-L:0', [i + 1]), 'pass')
  const opened = play(letPlay(stance, 'TC-V:0', [i + 3]), 'pass')
  expect(E.visible(opened, side === 0 ? 1 : 0).men[i].id).toBeNull()
  expect(opened.men[i + 3].tcRetreat).toBe(true)
  const shot = play(letPlay(opened, 'TC-C:0', [i + 3]), 'pass')
  const loaded = play(letPlay(shot, 'TC-S:1', [i + 3, i + 2]), 'pass')
  loaded.seals[1 - side] = 1
  Object.assign(loaded.men[foe + 3], { form: 'LT-V-SV' })
  loaded.ult[1 - side] = true
  const target = play(loaded, 'TC-C:2', [i + 3])
  const saved = JSON.parse(JSON.stringify(target)) as State
  const result = play(saved, 'allow')
  expect(result.men[foe + 3]).toMatchObject({ p: 0, n: 1, f: true })
  expect(result.men[foe + 3].form).toBeUndefined()
  expect(result.ult[1 - side]).toBe(true)
  expect(result.seals[1 - side]).toBe(0)
  expect(result.won).toBe(-1)
  expect(result.cmd).toBe(source.cmd)
})

it.each([0, 1] as const)(
  'Phe %s · Thần Luật, mốc giữ liên tục và Thiên Mệnh ghi kết quả',
  (side) => {
    const s = wallScenario('tc-hold', side)
    const i = 4 * side
    const foe = 4 * (1 - side)
    expect(s.tcSiege).toEqual({ lane: i, turn: 10 })
    const breakable = structuredClone(s)
    breakable.cmd = i
    const move = play(play(breakable, 'pass'), 'pass')
    expect(E.legal(move)).toEqual([
      { kind: 'move', i, n: 1 },
      ...[i + 1, i + 2, i + 3].map((j) => ({ kind: 'move', i: j, n: 2 })),
    ])
    const switched = E.step(move, { kind: 'move', i: i + 1, n: 2 })
    expect(switched.cmd).toBe(nextCommand(1 - side, i + 1, 2, 4))
    expect(switched.tcSiege?.lost).toBe(true)
    const restored = structuredClone(switched)
    restored.men[i + 1].p = 2
    const tooLate = play(play(restored, 'pass'), 'pass')
    expect(E.legal(tooLate).some((a) => a.kind === 'promote' && a.form === tcForms.emperor)).toBe(
      false,
    )
    const quiet = play(play(s, 'pass'), 'pass')
    const main = E.step(quiet, { kind: 'move', i: foe, n: 1 })
    const ready = play(play(main, 'pass'), 'pass')
    const notes: string[] = []
    const win = E.step(ready, pick(ready, tcForms.emperor), notes)
    expect(win.won).toBe(side)
    expect(win.winReason).toBe('sealThreeGates')
    expect(notes).toContain(sealThreeGatesText)
    expect(positions(win)).toBe(positions(ready))
    expect(win.seals).toEqual(ready.seals)
    const names = replayLineup(win)
    const replay = displayBoard(captureBoard(win), {
      ...names,
      rulesRevision: win.rulesRevision,
    } as Parameters<typeof displayBoard>[1])
    expect(replay.winReason).toBe(win.winReason)
    expect(positions(replay)).toBe(positions(win))
  },
)

it('Bơi né giữ đích và không cấp Lực cho Cung thủ', () => {
  const s = wallScenario('tc-counter')
  raiseField(s, 'flood', 1, 'own', 2)
  const opened = play(letPlay(s, 'TC-V:0', [3]), 'pass')
  const attack = play(opened, 'TC-C:0', [3])
  const swim = E.legal(attack).find((a) => a.kind === 'swim') as Action
  expect(swim).toEqual({ kind: 'swim', i: 7 })
  const after = E.step(attack, swim)
  expect(after.men[7].p).toBe(3)
  expect(after.men[2].n).toBe(0)
})

it('Trấn Gác mở đúng cửa đáp Uy, trả phí hai bên và giữ dấu Tuyệt Kỹ', () => {
  const s = initial('XP', 'TC')
  Object.assign(s, { phase: 'pre', at: 0, cmd: 0 })
  s.men[0].p = 1
  s.men[0].n = 3
  s.men[1].p = 2
  const king = s.men[4]
  const guard = s.men[5]
  s.men[4] = guard
  s.men[5] = king
  Object.assign(guard, { p: 2, n: 3, form: tcForms.guard, f: true, known: true })
  king.p = 3
  const pending = play(s, 'XP-V94:4')
  expect(pending.ask).toBe('block')
  expect(E.legal(pending).map((a) => a.code ?? a.kind)).toEqual(['allow', 'TC-L-VS:4'])
  const guarded = play(pending, 'TC-L-VS:4', [5])
  expect(guarded.seals).toEqual(s.seals)
  expect(guarded.ult).toEqual([true, false])
  expect(guarded.men[4]).toMatchObject({ usedUltimate: true, n: 0 })
  expect(guarded.men[5]).toMatchObject({ p: 2, tcRetreat: true })
  const passed = play(pending, 'allow')
  expect(passed.seals[1]).toBe(2)
  expect(E.legal({ ...pending, men: guarded.men }).map((a) => a.code)).not.toContain('TC-L-VS:4')
})

it('Bước gương được xét trên Vua rồi từng hậu vệ chịu đẩy thay', () => {
  const s = wallScenario('tc-hold')
  Object.assign(s, { cmd: 0, phase: 'move' })
  Object.assign(s.men[7], { form: 'LT-V-TV', f: true, known: true })
  s.men[4].p = 3
  expect(E.legal(s)).toEqual([{ kind: 'move', i: 0, n: 1 }])
  s.men[4].p = 1
  s.men[5].p = 2
  expect(E.legal(s)).toEqual([
    { kind: 'move', i: 0, n: 1 },
    { kind: 'move', i: 2, n: 2 },
    { kind: 'move', i: 3, n: 2 },
  ])
  expect(() => E.step(s, { kind: 'move', i: 1, n: 2 })).toThrow('Cú chính không hợp lệ')
  expect(() => E.step(s, { kind: 'move', i: 0, n: 2 })).toThrow('Cú chính không hợp lệ')
})

it.each([2, 3])('Tên Sát Mép từ %s Lực chỉ hồi khi đèn thứ hai tắt rồi sáng', (stock) => {
  const s = wallScenario('tc-counter')
  const open = play(letPlay(s, 'TC-V:0', [3]), 'pass')
  Object.assign(open.men[2], { n: stock })
  open.men[7].p = 2
  const shot = play(letPlay(open, 'TC-C:2', [3]), 'pass')
  expect(shot.men[2].n).toBe(stock - 1)
  const loaded = play(letPlay(shot, 'TC-S:1', [3, 2]), 'pass')
  expect(loaded.men[2].n).toBe(stock)
  expect(E.legal(loaded).some((a) => a.code === 'TC-C:2')).toBe(stock === 2)
})

it('Hai ghế và khán giả giữ mốc công khai, kết quả Tam Môn và replay giữ đủ Ấn', () => {
  const room = create('P')
  room.seats.push({ name: 'Q' })
  room.first = 0
  room.game = wallScenario('tc-hold')
  const act = (a: Action) => apply(room, room.game!.at, { op: 'play', key: rules.actionKey(a) })
  const wait = present(room, -1, 'TEST', 1, 0)
  expect(wait.battle?.s.tcSiege).toEqual({ lane: 0, turn: 10 })
  expect(wait.battle?.s.men[4].id).toBe('')
  // The server auto-advances only singleton pass/allow/gift actions.
  for (let n = 0; n < 9 && room.game!.who === 1; n++) {
    const state = room.game!
    act(state.phase === 'move' ? { kind: 'move', i: 4, n: 1 } : pick(state, 'pass'))
  }
  const ready = room.game!
  const chosen = pick(ready, tcForms.emperor)
  const ai = createStrategists(rules)
  for (const profile of ['TC', 'custom'] as const)
    expect(ai.think(rules.visible(ready, 0), profile, 0.45, 'normal').action).toEqual(chosen)
  act(chosen)
  for (const viewer of [0, 1, -1] as const) {
    const view = present(room, viewer, 'TEST', 2, 0)
    expect(view.battle?.s).toMatchObject({ won: 0, winReason: 'sealThreeGates', seals: [2, 3] })
    expect(
      view.battle?.events
        .flatMap((event) => event.frames)
        .some((frame) => frame.text === sealThreeGatesText),
    ).toBe(true)
    if (viewer === -1) {
      expect(view.battle?.replay).toBeUndefined()
      expect(view.battle?.s.men[4].id).toBe('')
    } else {
      const packed = decodeReplays(encodeReplays([view.battle!.replay!]))[0]
      expect(packed.beats.at(-1)?.board).toEqual(captureBoard(room.game!))
    }
  }
})
