// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { create, apply, present, rules } from '../../server/game'
import { createStrategists } from '../../src/core/ai'
import { closeFormationText, closingFormation, ltForms } from '../../src/core/lienTran'
import type { Action, CastAction, State } from '../../src/core/model'
import { formById } from '../../src/core/promotion'

import { E, list, skillOf, specificCaption } from '../../src/features/duel/match'
import { aimOptions, landings } from '../../src/features/duel/targeting'
import {
  captureBoard,
  displayBoard,
  decodeReplays,
  encodeReplays,
} from '../../src/features/replay/format'
import { scenario } from '../../studio/scenarios'

const base = (cells: string, other = 'HT') => {
  const teams = [list('LT'), list(other)]
  const s = E.init(teams, teams.flat())
  Object.assign(s, { turn: 5, phase: 'pre', at: 0, cmd: 1 })
  Array.from(cells, Number).forEach((p, i) => (s.men[i].p = p))
  return s
}
const shape = (s: State) => s.men.map((u) => u.p).join('')
const show = (s: State, i: number) => (s.men[i].f = s.men[i].known = true)
const take = (s: State, predicate: (a: Action) => boolean) => {
  const a = E.legal(s).find(predicate)
  if (!a) throw Error('Không có nước hợp lệ ở ' + shape(s) + ' · ' + s.at)
  return a
}
const act = (s: State, kind: Action['kind']) =>
  E.step(
    s,
    take(s, (a) => a.kind === kind),
  )
const cast = (s: State, code: string, targets: number[]) =>
  take(s, (a) => a.code === code && a.a?.join() === targets.join()) as CastAction
const promote = (s: State, form: string) => take(s, (a) => a.kind === 'promote' && a.form === form)
const play = (s: State, a: Action) => {
  const next = E.step(s, a)
  return next.ask === 'block' ? act(next, 'allow') : next
}
const right = (s: State) => (s.at === s.who ? s : act(s, 'pass'))
const main = (s: State, lane: number, n: 1 | 2) =>
  E.step(
    s,
    take(s, (a) => a.kind === 'move' && a.i === lane && a.n === n),
  )
const spend = (s: State, i: number, force: number) => (s.men[i].n = force)
const fallen = (s: State, i: number) =>
  Object.assign(s.men[i], { fallen: true, r: 3, f: true, known: true })
const alter = (s: State, positions: string) =>
  Array.from(positions, Number).forEach((p, i) => (s.men[i].p = p))

type Trial = [
  code: string,
  start: string,
  targets: number[],
  end: string,
  setup?: (s: State) => void,
  check?: (s: State) => void,
]
const cards: Trial[] = [
  ['LT-V:0', '12003300', [0, 1], '33003300', undefined, (s) => expect(s.men[0].f).toBe(false)],
  ['LT-V:1', '10002000', [0], '20002000'],
  ['LT-V:2', '13003100', [0, 1], '31003100'],
  ['LT-V:3', '31003300', [0, 1, 2], '33303300'],
  ['LT-V:4', '22002200', [1, 0], '33003300', undefined, (s) => expect(s.men[1].n).toBe(1)],
  ['LT-C:0', '10002000', [0], '20002000', (s) => spend(s, 1, 0), (s) => expect(s.men[1].n).toBe(1)],
  [
    'LT-C:0L',
    '10003000',
    [4],
    '10001000',
    (s) => {
      show(s, 1)
      s.men[1].l = true
    },
  ],
  [
    'LT-C:1',
    '00002400',
    [5],
    '03002300',
    (s) => {
      alter(s, '03002300')
      const after = main({ ...s, phase: 'move', cmd: 5 }, 5, 1)
      Object.assign(s, after)
    },
    (s) => expect(s.cmd).toBe(1),
  ],
  ['LT-C:2', '40004000', [0], '30003000'],
  [
    'LT-C:3',
    '00500000',
    [2],
    '00200000',
    (s) => {
      fallen(s, 2)
      s.men[2].n = 2
      s.men[2].form = ltForms.painter
      s.men[2].usedUltimate = true
    },
    (s) =>
      expect(s.men[2]).toMatchObject({
        rescue: 'fresh',
        n: 2,
        usedUltimate: true,
        form: ltForms.painter,
      }),
  ],
  [
    'LT-H:0',
    '20202020',
    [0],
    '20202020',
    (s) => spend(s, 2, 0),
    (s) => expect([s.men[0].n, s.men[2].n]).toEqual([1, 1]),
  ],
  [
    'LT-H:1',
    '10002000',
    [0],
    '20002000',
    (s) => Object.assign(s, main({ ...s, phase: 'move', cmd: 0 }, 0, 1)),
    (s) => expect(s.men[0].n).toBe(1),
  ],
  ['LT-H:2', '20202020', [0], '20102020', undefined, (s) => expect(s.men[0].n).toBe(2)],
  [
    'LT-H:3',
    '22502200',
    [0, 1],
    '22502200',
    (s) => fallen(s, 2),
    (s) => expect(s.men[0].n).toBe(1),
  ],
  [
    'LT-P:0',
    '20002000',
    [4],
    '20002000',
    (s) => {
      show(s, 3)
      s.men[3].l = true
      spend(s, 3, 0)
    },
    (s) => expect([s.men[4].f, s.men[3].n]).toEqual([true, 1]),
  ],
  ['LT-P:1', '30003000', [4], '30004000', (s) => spend(s, 4, 1), (s) => expect(s.men[4].n).toBe(0)],
  ['LT-P:2', '33003300', [4, 5], '33000400', undefined, (s) => expect(s.seals[1]).toBe(2)],
  ['LT-P:3', '20002000', [4], '00000000', (s) => show(s, 4)],
  ['LT-V-SV:0', '10002000', [0], '20002000', (s) => spend(s, 0, 0)],
  ['LT-V-SV:1', '22002200', [4], '22002200', undefined, (s) => expect(s.men[4].f).toBe(true)],
  ['LT-V-SV:2', '13001100', [1, 0], '31001100', undefined, (s) => expect(s.men[1].n).toBe(1)],
  ['LT-V-SV:4', '22202220', [1, 0, 2], '33303330', undefined, (s) => expect(s.men[1].n).toBe(1)],
  ['LT-V-TV:0', '30003000', [0], '10003000'],
  ['LT-V-TV:1', '10003000', [0], '20002000'],
  [
    'LT-V-TV:2',
    '13001000',
    [1, 0],
    '31001300',
    (s) => {
      s.men[5].p = 3
    },
  ],
  ['LT-V-TV:3', '23002300', [0, 1], '22002200'],
  ['LT-V-TV:4', '21022410', [0, 1], '23222322'],
  ['LT-C-VS:0', '30004000', [0], '40004000', (s) => spend(s, 1, 0)],
  [
    'LT-C-VS:1',
    '22002200',
    [1],
    '22002200',
    (s) => Object.assign(s, main({ ...s, phase: 'move', cmd: 1 }, 1, 2)),
    (s) => expect(s.men[1].n).toBe(3),
  ],
  ['LT-C-VS:2', '43004300', [0, 1], '32003200'],
  [
    'LT-C-VS:3',
    '00500030',
    [2],
    '00200020',
    (s) => {
      fallen(s, 2)
      s.who = 1
    },
  ],
  ['LT-C-VS:4', '20002010', [0, 2], '20202020', undefined, (s) => expect(s.men[2].n).toBe(1)],
  [
    'LT-H-VS:0',
    '20002000',
    [0],
    '20002000',
    (s) => spend(s, 2, 0),
    (s) => expect(s.men[0].n).toBe(1),
  ],
  [
    'LT-H-VS:1',
    '20002000',
    [0],
    '20002000',
    (s) => {
      s.men[0].d = 'hit'
    },
    (s) => expect(s.men[0].n).toBe(1),
  ],
  [
    'LT-H-VS:2',
    '22202220',
    [0, 1],
    '22102220',
    undefined,
    (s) => expect([s.men[0].n, s.men[1].n]).toEqual([1, 1]),
  ],
  [
    'LT-H-VS:3',
    '22502200',
    [0, 1],
    '22502200',
    (s) => fallen(s, 2),
    (s) => expect(s.men[0].n).toBe(2),
  ],
  [
    'LT-H-VS:4',
    '22222222',
    [0, 1, 3],
    '22222222',
    undefined,
    (s) => expect([s.men[0].n, s.men[1].n, s.men[3].n]).toEqual([2, 2, 2]),
  ],
  [
    'LT-P-VS:0',
    '00020002',
    [7],
    '00020003',
    (s) => spend(s, 3, 0),
    (s) => expect(s.men[7].f).toBe(true),
  ],
  [
    'LT-P-VS:1',
    '30033003',
    [4],
    '30030003',
    (s) => spend(s, 4, 2),
    (s) => expect(s.men[4].n).toBe(1),
  ],
  ['LT-P-VS:2', '40024002', [7, 4], '40020004'],
  ['LT-P-VS:3', '20002000', [4], '10000000', (s) => show(s, 4)],
  [
    'LT-P-VS:4',
    '22022202',
    [4, 5, 7],
    '11010505',
    undefined,
    (s) => expect(s.men[3].usedUltimate).toBe(true),
  ],
]

describe('Mỗi ô chiêu Liên Trận', () => {
  it.each(cards)('%s · %s → %j', (code, start, targets, end, setup, check) => {
    const [id] = code.split(':')
    const form = formById(id)
    const s = base(start)
    const i = s.men.findIndex((m) => m.id === (form?.base ?? id))
    s.men[i].n = 3
    if (form) {
      s.men[i].form = id
      show(s, i)
    }
    setup?.(s)
    const a = cast(s, code, targets)
    const skill = skillOf(a)
    const paid = E.step(s, a)
    if (paid.ask === 'block') expect(paid.men[i].n).toBe(s.men[i].n - skill.cost)
    const next = play(s, a)
    expect(shape(next)).toBe(end)
    expect(next.cmd).toBe(s.cmd)
    check?.(next)
  })

  it('Trả hàng dự báo đúng chuyển động, chặn và nạp Tướng', () => {
    const s = base('22002200', 'LT')
    s.men[0].form = ltForms.holy
    show(s, 0)
    s.men[0].n = 3
    s.men[7].n = 1
    s.who = s.at = 1
    const pending = E.step(s, cast(s, 'LT-P:1', [1]))
    const counter = E.step(pending, cast(pending, 'LT-V-SV:3', [1]))
    expect(counter.men[1]).toMatchObject({ p: 2, n: 1 })
    expect(counter.men[0].n).toBe(2)
    expect(counter.at).toBe(1)
    expect(
      E.legal({ ...pending, men: pending.men.map((u, i) => (i === 0 ? { ...u, n: 2 } : u)) }).some(
        (a) => a.code === 'LT-V-SV:3',
      ),
    ).toBe(false)
  })
})

it('Dàn hàng → Chấm son → Đồng án ở cả P và Q, có phí, đích có thứ tự và Hộ Giá', () => {
  for (const side of [0, 1] as const) {
    const sample = scenario('lt-judgment')
    const i = (lane: number) => lane ^ (side << 2)
    const s =
      side === 0
        ? sample
        : {
            ...sample,
            men: [...sample.men.slice(4), ...sample.men.slice(0, 4)],
            teams: sample.teams.slice().reverse(),
            who: side,
            at: side,
            cmd: i(1),
          }
    const order = cast(s, 'LT-V:0', [i(0), i(1)])
    expect(order.i).toBe(-1)
    const arranged = right(play(s, order))
    expect(arranged.men[i(0)]).toMatchObject({ f: false, p: 3 })
    const fed = right(play(arranged, cast(arranged, 'LT-H:0', [i(3)])))
    expect(fed.men[i(3)].n).toBe(2)
    const attack = cast(fed, 'LT-P:2', [i(4), i(5)])
    expect(aimOptions(E.legal(fed), attack, [i(5), i(4)]).exact[0]).not.toEqual(attack)
    expect(specificCaption(fed, attack)).toContain('Hộ Giá −1 Ấn')
    expect(landings(fed, attack, side).get(i(4))).toBe(5)
    const pending = E.step(fed, attack)
    const denied = act(pending, 'decree')
    expect(shape(denied)).toBe(shape(fed))
    expect(denied.men[i(3)].n).toBe(1)
    const after = act(pending, 'allow')
    expect(after.men[i(4)]).toMatchObject({ p: 0, n: 1, f: true })
    expect(after.men[i(5)].p).toBe(4)
    expect(after.seals[1 - side]).toBe(2)
    expect(after.cmd).toBe(i(1))
  }
})

it('Kháng Chỉ Kẻ vạch vẫn mở Lộ, rồi lên Thánh Vương và nạp Tướng từ Cú chính', () => {
  let s = scenario('lt-judgment')
  s = act(E.step(s, cast(s, 'LT-C:0', [0])), 'decree')
  expect(s.men[1]).toMatchObject({ n: 0, f: true, l: true })
  s = right(play(s, cast(s, 'LT-C:0L', [4])))
  s = right(E.step(s, promote(s, ltForms.holy)))
  expect(s.men[0]).toMatchObject({ n: 0, f: true, form: ltForms.holy })
  s = right(play(s, cast(s, 'LT-H:0', [0])))
  s = act(s, 'pass')
  const a = take(s, (a) => a.kind === 'move' && a.n === 1)
  const log: string[] = []
  const after = E.step(s, a, log)
  expect(log.join(' ')).toContain('Dư âm')
  expect([after.men[0].n, after.men[1].n, after.cmd]).toEqual([1, 1, 0])
})

it('Bước gương chặn +2 ở cả hai phe, kể cả đổi màu lệnh. Chêm trụ giữ nguyên lệnh', () => {
  const s = scenario('lt-hold')
  const before = act(act(s, 'pass'), 'pass')
  expect(E.legal(before)).toEqual([{ kind: 'move', i: 5, n: 1 }])
  expect(() => E.step(before, { kind: 'move', i: 5, n: 2 })).toThrow(/không hợp lệ/)
  const choice = { ...before, cmd: 10 }
  expect(E.legal(choice).every((a) => a.n === 1)).toBe(true)
  const shifted = structuredClone(before)
  shifted.men[1].p = 2
  expect(E.legal(shifted)).toHaveLength(2)
  const cut = act(main(before, 5, 1), 'pass')
  const reply = E.step(cut, cast(cut, 'LT-C:1', [5]))
  const ready = act(act(act(reply, 'allow'), 'pass'), 'pass')
  expect(ready).toMatchObject({ cmd: 5, turn: 13, who: 0, ltMandate: 14 })
  const denied = act(reply, 'decree')
  const next = act(act(denied, 'pass'), 'pass')
  expect(next.ltMandate).toBeUndefined()
  expect(E.legal(next).some((a) => a.kind === 'promote' && a.form === ltForms.emperor)).toBe(false)
})

it('Chiêu chêm đòi đã rời một cặp và giữ đúng mốc của Cú chính', () => {
  const s = { ...base('02000000'), phase: 'move' as const, cmd: 5 }
  s.men[1].n = 2
  const landing = main(s, 5, 1)
  landing.men[1].p = 0
  expect(E.legal(landing).some((a) => a.code === 'LT-C:1')).toBe(false)
  const paired = { ...base('02000200'), phase: 'move' as const, cmd: 5 }
  paired.men[1].n = 2
  const step = main(paired, 5, 1)
  expect(E.legal(step).some((a) => a.code === 'LT-C:1')).toBe(true)
  const restored = right(play(step, cast(step, 'LT-C:1', [5])))
  expect(restored.ltMain).toBeUndefined()
  expect(restored.men[5].p).toBe(2)
})

it('Khép Trận tự khai, thắng ngay và giữ tám quân, Ấn và quân ẩn', () => {
  const s = scenario(ltForms.emperor)
  const trace: string[] = []
  const a = promote(s, ltForms.emperor)
  const end = E.step(s, a, trace)
  expect(end).toMatchObject({ won: 0, winReason: 'closeFormation', at: 0, ask: '', pending: null })
  expect(end.men[0]).toMatchObject({ form: ltForms.emperor, n: 0 })
  expect(end.seals).toEqual(s.seals)
  expect(end.men.map((m) => [m.p, m.f])).toEqual(s.men.map((m) => [m.p, m.f]))
  expect(trace).toEqual(expect.arrayContaining(['Khép Trận', closeFormationText]))
  expect(E.legal(end)).toHaveLength(0)
  for (const mutate of [
    (t: State) => {
      delete t.ltMandate
    },
    (t: State) => {
      t.men[0].n = 2
    },
    (t: State) => {
      t.men[5].p--
    },
    (t: State) => {
      t.men[5].p = 5
    },
    (t: State) => {
      delete t.men[3].form
    },
    (t: State) => alter(t, '22322232'),
    (t: State) => alter(t, '34333433'),
  ]) {
    const blocked = structuredClone(s)
    mutate(blocked)
    expect(E.legal(blocked).some((p) => p.kind === 'promote' && p.form === ltForms.emperor)).toBe(
      false,
    )
    expect(() => E.step(blocked, a)).toThrow()
  }
  const mixed = structuredClone(s)
  Object.assign(mixed.men[3], { id: 'XP-G', form: 'XP-GVS' })
  mixed.teams[0][3] = 'XP-G'
  expect(closingFormation(mixed.men, 0)).toBe(14)
  expect(E.step(mixed, promote(mixed, ltForms.emperor)).won).toBe(0)
})

it('Hai ghế, khán giả và replay giữ cùng kết quả Khép Trận, khán giả vẫn che ID ẩn', () => {
  const s = scenario(ltForms.emperor)
  const room = create('P')
  room.seats.push({ name: 'Q' })
  room.first = 0
  room.game = s
  apply(room, 0, { op: 'play', key: rules.actionKey(promote(s, ltForms.emperor)) })
  expect(room.outcome).toBe(closeFormationText)
  for (const side of [0, 1] as const) {
    const view = present(room, side, 'TEST', 1, 0)
    expect(view.battle?.s).toMatchObject({ won: 0, winReason: 'closeFormation' })
    const replay = view.battle?.replay
    expect(replay).toBeDefined()
    const packed = decodeReplays(encodeReplays([replay!]))[0]
    expect(packed.beats.at(-1)?.board).toEqual(captureBoard(room.game!))
    const board = displayBoard(packed.beats.at(-1)!.board, packed)
    expect(shape(board)).toBe(shape(s))
  }
  const watcher = present(room, -1, 'TEST', 1, 0)
  expect(watcher.battle?.s.men[4].id).toBe('')
  expect(watcher.battle?.replay).toBeUndefined()
})

it('AI chính thức và đội ghép chọn được Khép Trận từ góc nhìn được che', () => {
  const s = scenario(ltForms.emperor)
  const a = promote(s, ltForms.emperor)
  const masked = E.visible(s, 0)
  expect(masked.men[4].id).toBeNull()
  const ai = createStrategists(E)
  for (const profile of ['LT', 'custom'] as const)
    expect(ai.think(masked, profile, 0.45, 'normal').action).toEqual(a)
})

it.each([2, 3])('Đổi tuyến rồi Chấm son xét đúng đèn khi Vua có %i Lực', (stock) => {
  const s = base('13203120')
  s.men[0].n = stock
  const exchanged = right(play(s, cast(s, 'LT-V:2', [0, 1])))
  expect(exchanged.men[0].n).toBe(stock - 1)
  expect(exchanged.men[0].used & 4).toBe(4)
  const supplied = play(exchanged, cast(exchanged, 'LT-H:0', [0]))
  expect(supplied.men[0].n).toBe(stock)
  expect(supplied.men[0].used & 4).toBe(stock === 2 ? 0 : 4)
})

it.each([false, true])('Hộ Giá giữ Lực và chuyển dấu Uy của Liên Trận · %s', (spent) => {
  const s = base('40004000', 'LT')
  s.at = s.who = 1
  s.seals[0] = 1
  s.ult[0] = spent
  Object.assign(s.men[0], { form: ltForms.holy, f: true, known: true, n: 3 })
  s.men[7].n = 1
  const attack = cast(s, 'LT-P:1', [0])
  const next = play(s, attack)
  expect(next.won).toBe(-1)
  expect(next.seals[0]).toBe(0)
  expect(next.men[0]).toMatchObject({ p: 0, n: 2, f: true })
  expect(next.men[0].form).toBeUndefined()
  expect(next.ult[0]).toBe(spent)
  s.seals[0] = 0
  expect(play(s, attack)).toMatchObject({ won: 1 })
})
