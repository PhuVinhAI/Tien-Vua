// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import { createStrategists } from '../../src/core/ai'
import { raiseField } from '../../src/core/fieldEffects'
import type { CastAction, Side, State } from '../../src/core/model'
import { CHOOSE_Q, tileColor } from '../../src/core/orders'
import { branches } from '../../src/core/promotion'
import { slotsOf } from '../../src/core/skills/slots'
import { closePaletteCode, relayMark, setRelay, tsForms } from '../../src/core/tuSac'
import { ltForms } from '../../src/core/lienTran'
import { tcForms } from '../../src/core/thuThanh'
import { caption, E, list, skillOf } from '../../src/features/duel/match'
import { aimOptions, landings, route } from '../../src/features/duel/targeting'
import { victoryText } from '../../src/core/victory'
import { scenario, signalScenario, type Preset } from '../../studio/scenarios'
import { signalBoard, signalCases, signalFixture, signalLane, signalPositions } from '../tuSacCases'

function choice(s: State, code: string, targets?: number[], cells?: number[]) {
  const action = E.legal(s).find(
    (a) =>
      (a.code === code || a.kind === code || (a.kind === 'promote' && a.form === code)) &&
      (!targets || (a.kind === 'cast' ? a.a.join() === targets.join() : a.i === targets[0])) &&
      (!cells || (a.kind === 'cast' && a.cells?.join() === cells.join())),
  )
  if (!action) throw Error('Thiếu nước ' + [code, targets, cells].join(' · '))
  return action
}
const play = (s: State, code: string, targets?: number[], cells?: number[]) =>
  E.step(s, choice(s, code, targets, cells))
const has = (s: State, code: string) =>
  E.legal(s).some((a) => a.code === code || (a.kind === 'promote' && a.form === code))
const cast = (s: State, code: string, targets?: number[], cells?: number[]) => {
  const next = play(s, code, targets, cells)
  return next.ask === 'block' ? play(next, 'allow') : next
}
const ready = (s: State, code: string, targets?: number[], cells?: number[]) =>
  play(cast(s, code, targets, cells), 'pass')
const close = (s: State) => play(s.pass ? s : play(s, 'pass'), 'pass')
const move = (s: State, i: number, n: 1 | 2) => {
  const a = E.legal(s).find((action) => action.kind === 'move' && action.i === i && action.n === n)
  if (!a) throw Error('Thiếu Cú chính ' + [i, n].join(' · '))
  return E.step(s, a)
}
const reveal = (s: State, lane: number, form?: string) =>
  Object.assign(s.men[lane], { f: true, known: true, ...(form ? { form } : {}) })

it('Mỗi mã Tứ Sắc xuất hiện đúng một lần trong bộ ca xác định', () => {
  expect(list('TS')).toEqual(['TS-V', 'TS-D', 'TS-X', 'TS-H'])
  const codes = [...list('TS').map((id) => E.cards[id]), ...branches.filter((f) => f.set === 'TS')]
    .flatMap(slotsOf)
    .map((slot) => slot.code)
  expect(codes).toHaveLength(44)
  expect([...signalCases.map(([code]) => code), closePaletteCode].sort()).toEqual(codes.sort())
})

for (const side of [0, 1] as const) {
  const lane = (i: number) => signalLane(side, i)
  const targets = (...i: number[]) => i.map(lane)
  const foe = (1 - side) as Side

  it.each(signalCases.map((entry) => ({ code: entry[0], entry })))(
    '$code · vị trí, cửa đáp và dự báo ở phe ' + side,
    ({ entry }) => {
      const [code, before, , after] = entry
      const { s, i, matches } = signalFixture(entry, side)
      const available = E.legal(s)
      const action = available.find(matches)!
      expect(action, code).toBeDefined()
      expect(caption(s, side, action)).not.toContain('undefined')
      if (action.relay || code === 'TS-X:0') {
        expect(has({ ...s, tsMarks: undefined }, code)).toBe(false)
      }
      for (const target of action.a) {
        const lost = structuredClone(s)
        lost.men[target].p = 6
        expect(E.legal(lost).some(matches)).toBe(false)
      }

      const path = route(action)
      for (const [index, target] of path.entries())
        expect(aimOptions(available, action, path.slice(0, index)).next).toContain(target)
      expect(aimOptions(available, action, path).exact).toContain(action)
      landings(s, action, side)

      const events: string[] = []
      const next = E.step(s, action, events, () => {})
      expect(next).toEqual(E.step(s, action))
      expect(events).not.toHaveLength(0)
      expect(signalPositions(s, side)).toBe(before)
      const skill = skillOf(action)
      if (s.ask || action.b === 4) {
        expect(next.ask).toBe('')
        expect(next.at).toBe(foe)
        if (action.b === 4)
          expect(skill.type === 'B' ? next.ult[side] : next.men[i].usedUltimate).toBe(true)
      } else {
        expect(next.ask).toBe('block')
        expect(next.at).toBe(foe)
        if (action.i >= 0) expect(next.men[i].n).toBe(s.men[i].n - skill.cost)
        const denied = play(next, 'decree')
        expect(signalPositions(denied, side)).toBe(before)
        expect(denied.seals[foe]).toBe(s.seals[foe] - 1)
        expect(denied.men[i].f).toBe(action.i >= 0)
        expect(denied.men[i].n).toBe(s.men[i].n - skill.cost)
        if (action.relay) {
          expect(relayMark(denied, side)).toBeUndefined()
          expect(denied.tsRelayed).toBe(1 << side)
        }
        const resolved = play(next, 'allow')
        expect(signalPositions(resolved, side)).toBe(after)
        return
      }
      expect(signalPositions(next, side)).toBe(after)
    },
  )

  it('Chuyền cờ ép Ấn · đẩy khác cầu cùng màu, giữ phí và Lực Hộ Giá ở phe ' + side, () => {
    let s = signalScenario('ts-relay', side)
    s = ready(s, 'TS-V:0', targets(0))
    expect(s.men[lane(0)]).toMatchObject({ p: 2, n: 1, f: false })
    s = ready(s, 'TS-D:0', targets(2), [1])
    expect(s.men[lane(2)]).toMatchObject({ p: 1, n: 2 })
    s = move(close(s), lane(4), 1)
    expect(relayMark(s, side)).toEqual({ lane: lane(4), position: 3 })
    expect(
      E.legal(s)
        .filter((a) => a.code === 'TS-X:2')
        .map((a) => a.a),
    ).toEqual([targets(5), targets(7)])
    expect(has(s, tsForms.archer)).toBe(true)
    s.ult[foe] = true
    reveal(s, lane(7), 'HT-A')
    s = ready(s, 'TS-X:2', targets(7))
    expect(s.men[lane(7)]).toMatchObject({ id: 'HT-V', p: 0, n: 1, f: true })
    expect(s.men[lane(7)].form).toBeUndefined()
    expect(s.men[lane(2)].n).toBe(0)
    expect(s.ult[foe]).toBe(true)
    expect(s.seals[foe]).toBe(1)
    expect(s.tsRelayed).toBe(1 << side)
    expect(relayMark(s, side)).toBeUndefined()
    s = close(s)
    expect(s).toMatchObject({ turn: 6, who: foe, cmd: lane(3) })
    expect(s.tsRelayed).toBeUndefined()
  })

  it('Sân bị Kháng Chỉ vẫn mở Khâu Mối, Tiếp Kỳ chỉ nạp quân giữ màu ở phe ' + side, () => {
    let s = signalScenario('ts-recover', side)
    s = play(play(s, 'TS-D:0', targets(2), [1]), 'decree')
    expect(s.men[lane(1)]).toMatchObject({ f: true, l: true, n: 0 })
    expect(s.seals[foe]).toBe(1)
    expect(has(s, 'TS-D:0')).toBe(false)
    s = ready(s, 'TS-D:0L', targets(3), [3])
    expect(s.men[lane(1)]).toMatchObject({ f: true, l: false, n: 1 })
    expect(s.men[lane(3)]).toMatchObject({ p: 3, n: 0 })
    s = move(close(s), lane(4), 1)
    const a = choice(s, 'TS-V:2', targets(3, 6)) as CastAction
    expect(a.hits).toEqual(targets(6))
    expect(aimOptions(E.legal(s), a, []).next).toEqual(targets(3))
    expect(aimOptions(E.legal(s), a, targets(3)).next).toEqual(targets(6))
    expect([...landings(s, a, side)]).toEqual([[lane(6), 5]])
    s = ready(s, 'TS-V:2', targets(3, 6))
    expect(s.men[lane(6)]).toMatchObject({ p: 5, fallen: true })
    expect(s.men[lane(3)].n).toBe(1)
    expect(s.men[lane(0)].n).toBe(1)
    s = close(s)
    expect(s).toMatchObject({ turn: 8, who: foe, cmd: lane(2) })
  })

  it('Khép Phổ thắng tại chỗ sau hai lần Nối trúng hai màu ở phe ' + side, () => {
    let s = signalScenario('ts-mandate', side)
    s = ready(s, 'TS-X-VS:1', targets(5))
    expect(relayMark(s, side)).toEqual({ lane: lane(5), position: 4 })
    s = ready(s, 'TS-X-VS:2', targets(4))
    expect(s.tsMandate).toEqual({ lane: lane(0), pre: 1 })
    expect(s.men[lane(0)].n).toBe(3)
    expect(s.tsSupply).toBe(1 << side)
    s = move(close(s), lane(7), 2)
    expect(s).toMatchObject({ cmd: lane(2), phase: 'post' })
    expect(relayMark(s, side)).toEqual({ lane: lane(7), position: 3 })
    s = ready(s, 'TS-B:2', targets(1, 6))
    expect(s.men[lane(6)].p).toBe(5)
    expect(s.men[lane(0)].n).toBe(2)
    expect(s.tsMandate).toEqual({ lane: lane(0), pre: 1, post: 2 })
    s = ready(s, 'TS-B:0', targets(2))
    expect(s.men[lane(0)].n).toBe(3)
    expect(has({ ...s, tsMandate: { lane: lane(0), pre: 2, post: 2 } }, tsForms.emperor)).toBe(
      false,
    )
    expect(has({ ...s, tsMandate: { lane: lane(0), post: 2 } }, tsForms.emperor)).toBe(false)
    const events: string[] = []
    const t = E.step(s, choice(s, tsForms.emperor), events)
    expect(t).toMatchObject({
      won: side,
      winReason: 'closePalette',
      cmd: s.cmd,
      seals: s.seals,
      at: side,
    })
    expect(t.men[lane(0)]).toMatchObject({ form: tsForms.emperor, n: 0, f: true })
    expect(signalPositions(t, side)).toBe(signalPositions(s, side))
    expect(events.at(-1)).toContain('Khép Phổ')
    expect(victoryText(t.winReason)).toContain('Khép Phổ')
    expect(E.legal(t)).toEqual([])
  })

  it.each(Object.values(tsForms).filter((form) => form !== tsForms.emperor))(
    '%s · lên đúng dạng, hết Lực và bàn quyền ở phe ' + side,
    (form) => {
      const preset = scenario(form as Preset)
      const board = signalBoard(signalPositions(preset, 0), side)
      board.men = board.men.map((_, i) => ({ ...preset.men[lane(i)] }))
      if (preset.tsMarks?.[0]) {
        const mark = preset.tsMarks[0]
        setRelay(board, side, { lane: lane(mark.lane), position: mark.position })
      }
      const a = choice(board, form)
      if (a.kind !== 'promote') throw Error(form)
      const result = E.step(board, a)
      expect(result.at).toBe(foe)
      expect(result.men[a.i]).toMatchObject({ form, n: 0, f: true, p: board.men[a.i].p })
      expect(result.seals).toEqual(board.seals)
      expect(relayMark(result, side)).toEqual(relayMark(board, side))
      const low = structuredClone(board)
      low.men[a.i].n = 1
      expect(has(low, form)).toBe(false)
    },
  )
}

it('Phất Hiệu giữ kín màu Vua kể cả khi Vua là đích', () => {
  const a = signalBoard('00000000')
  const b = structuredClone(a)
  ;[b.men[0], b.men[3]] = [b.men[3], b.men[0]]
  const options = (s: State) =>
    E.legal(s)
      .filter((act) => act.code === 'TS-V:0')
      .map(E.actionKey)
  expect(options(a)).toEqual(options(b))
  expect(E.visible(cast(a, 'TS-V:0', [0]), 1)).toEqual(E.visible(cast(b, 'TS-V:0', [0]), 1))
})

it('Lịch sử chống lặp của Máy giấu dấu cũ với phe chưa được thấy', () => {
  const s = signalBoard('22002100')
  s.men[1].n = 2
  const action = choice(s, 'TS-D:2', [0], [1]) as CastAction
  setRelay(s, 0, { lane: 4, position: 2 })
  const key = E.castSignature(s, action)
  expect(key).toContain('"position":2')
  const s2 = E.step(s, action)
  expect(E.visible(s2, 0).recentCasts).toEqual([key])
  expect(E.visible(s2, 1).recentCasts).toBeUndefined()
  reveal(s, 1)
  const publicKey = E.castSignature(s, action)
  expect(E.visible(E.step(s, action), 1).recentCasts).toEqual([publicKey])
})

it('Đẩy đơn thay dấu, thay đổi ô A, Quy Nguyên và mất người giữ cuối xóa dấu', () => {
  const s = signalBoard('22001100')
  s.men[1].n = 2
  const main = move(close(s), 4, 1)
  expect(relayMark(main, 0)).toEqual({ lane: 4, position: 2 })
  const replaced = ready(main, 'TS-V:1', [5])
  expect(relayMark(replaced, 0)).toEqual({ lane: 5, position: 2 })
  const relocated = ready(main, 'TS-D:2', [0], [1])
  expect(relayMark(relocated, 0)).toBeUndefined()
  const returned = ready(relocated, 'TS-V:0', [0])
  expect(relayMark(returned, 0)).toBeUndefined()
  const reset = play({ ...main, who: 1, at: 1 }, 'reset', [4])
  expect(relayMark(reset, 0)).toBeUndefined()
  const closed = close(main)
  expect(relayMark(closed, 0)).toBeUndefined()
})

it('Bơi né B giữ cả hai đích của Liên Tiễn, mất lượt Nối và không nạp Tiếng Cờ', () => {
  const fixture = signalCases.find(([code]) => code === 'TS-X:3')!
  const { s, matches } = signalFixture(fixture, 0)
  reveal(s, 0, tsForms.divine)
  s.tsMandate = { lane: 0 }
  raiseField(s, 'flood', 1, 'own', 2)
  const pending = E.step(s, E.legal(s).find(matches)!)
  const dodged = play(pending, 'swim', [5])
  expect(dodged.men[5].swam).toBe(true)
  expect(signalPositions(dodged, 0)).toBe(fixture[1])
  expect(dodged.tsMandate).toEqual({ lane: 0 })
  expect(dodged.men[0].n).toBe(s.men[0].n)
  expect(dodged.tsSupply).toBeUndefined()
  expect(dodged.tsRelayed).toBe(1)
  expect(relayMark(dodged, 0)).toBeUndefined()
  const secondDodged = play(pending, 'swim', [6])
  expect(secondDodged.men[5].p).toBe(3)
  expect(secondDodged.men[6].p).toBe(2)
  expect(secondDodged.men[0].n).toBe(2)
  expect(secondDodged.tsMandate).toEqual({ lane: 0, pre: 3 })
})

it('Bơi né đòn đẩy đơn giữ dấu cũ và ô đáp trống xóa dấu khi đòn trúng', () => {
  const s = signalBoard('23002210')
  setRelay(s, 0, { lane: 4, position: 2 })
  raiseField(s, 'flood', 1, 'own', 2)
  const incoming = play(s, 'TS-V:1', [4])
  expect(relayMark(play(incoming, 'swim', [4]), 0)).toEqual({ lane: 4, position: 2 })
  expect(relayMark(play(incoming, 'allow'), 0)).toBeUndefined()
})

it('Che Cờ chặn Nối Trận, giữ vị trí hai bên và tiêu lần Nối của phe khai', () => {
  const s = signalBoard('21002103')
  s.teams[1] = list('TS')
  s.teams[1].forEach((id, i) => (s.men[4 + i].id = id))
  reveal(s, 0, tsForms.holy)
  s.men[0].n = 2
  setRelay(s, 0, { lane: 4, position: 2 })
  const next = play(s, 'TS-A:2', [1, 5])
  const stopped = play(next, 'TS-H:0', [5])
  expect(stopped.at).toBe(0)
  expect(stopped.men[7].f).toBe(true)
  expect(stopped.men[0].n).toBe(1)
  expect(stopped.men[1].n).toBe(1)
  expect(stopped.tsRelayed).toBe(1)
  expect(stopped.tsSupply).toBeUndefined()
  expect(signalPositions(stopped, 0)).toBe('21002103')
  expect(has(stopped, 'TS-A:2')).toBe(false)
})

it('Hộ Sắc chuyên chặn Tứ Kỳ Khai Trận và đỡ được cả hai đích', () => {
  const s = signalBoard('22224201')
  s.teams[1] = list('TS')
  s.teams[1].forEach((id, i) => (s.men[4 + i].id = id))
  s.men[0].n = s.men[7].n = 3
  reveal(s, 7, tsForms.guard)
  const incoming = play(s, 'TS-V:4', [4, 5])
  expect(incoming.ask).toBe('block')
  expect(E.legal(incoming).map((a) => a.code ?? a.kind)).toEqual(['allow', 'TS-H-VS:4'])
  const after = play(incoming, 'TS-H-VS:4', [4])
  expect(after).toMatchObject({ ult: [true, false], seals: [3, 3], at: 0, ask: '' })
  expect(after.men[7]).toMatchObject({ usedUltimate: true, n: 0 })
  expect(after.men[4]).toMatchObject({ p: 3, n: 2 })
  expect(after.men[5].p).toBe(2)
})

it('Tiếng Cờ giữ lần cấp khi Vua đầy Lực và nạp lại ở đợt sau', () => {
  let s = signalScenario('ts-mandate')
  s.men[0].n = 3
  s = ready(s, 'TS-X-VS:1', [5])
  s = ready(s, 'TS-X-VS:2', [4])
  expect(s.tsSupply).toBeUndefined()
  expect(s.tsMandate?.pre).toBe(1)
  s = move(close(s), 7, 2)
  s = ready(s, 'TS-B:2', [1, 6])
  expect(s.men[0].n).toBe(3)
  expect(s.tsSupply).toBe(1)
  expect(has(s, tsForms.emperor)).toBe(true)
})

it('Luật Hồi Kỳ xét sau Bước gương và lấy ô đáp thực tế sau Luật Chuyển Ca', () => {
  const make = (away: string, cells: string) => {
    const s = E.init([list('TS'), list(away)], [...list('TS'), ...list(away)])
    Object.assign(s, { phase: 'move', at: 0, cmd: 4 })
    s.men.forEach((m, i) => {
      m.p = Number(cells[i])
    })
    reveal(s, 0, tsForms.divine)
    return s
  }
  const mirrors = make('LT', '22402200')
  reveal(mirrors, 4, ltForms.divine)
  expect(E.legal(mirrors)).toEqual([{ kind: 'move', i: 4, n: 1 }])
  expect(move(mirrors, 4, 1).cmd).toBe(3)

  const shift = make('TC', '22003220')
  reveal(shift, 4, tcForms.divine)
  expect(E.legal(shift)).toEqual([
    { kind: 'move', i: 4, n: 1 },
    { kind: 'move', i: 5, n: 2 },
    { kind: 'move', i: 6, n: 2 },
  ])
  const turns = move(shift, 5, 2)
  expect(relayMark(turns, 0)).toBeUndefined()
  expect(turns.cmd).toBe(5)
  shift.men[3].p = 2
  const guarded = move(shift, 5, 2)
  expect(relayMark(guarded, 0)).toEqual({ lane: 5, position: 4 })
  expect(guarded.cmd).toBe(1)
})

it('Hộ Giá giữ dấu Uy và xóa mốc Thiên Mệnh, Quy Nguyên cấp lại quyền gốc', () => {
  const s = signalBoard('42220000')
  reveal(s, 0, tsForms.divine)
  s.men[0].n = 3
  s.ult = [true, true]
  s.seals[0] = 2
  s.tsMandate = { lane: 0, pre: 1 }
  Object.assign(s, { at: 1, who: 1, phase: 'move', cmd: 0 })
  const saved = move(s, 0, 1)
  expect(saved).toMatchObject({ cmd: CHOOSE_Q, ult: [true, true], seals: [1, 3] })
  expect(saved.men[0]).toMatchObject({ p: 0, n: 3, f: true })
  expect(saved.men[0].form).toBeUndefined()
  expect(saved.tsMandate).toBeUndefined()
  const reset = play({ ...saved, at: 0, who: 0 }, 'reset', [0])
  expect(reset).toMatchObject({ cmd: CHOOSE_Q, ult: [false, true], seals: [0, 3] })
  expect(reset.men[0]).toMatchObject({ p: 0, n: 0, f: false })
})

it('Máy dùng Xuyên Sắc chốt Vua đã lộ khi có dấu và chọn nước mới nếu địch phá màu', () => {
  const s = signalScenario('ts-relay')
  for (const [i, p] of [2, 2, 1, 2, 3, 2, 0, 4].entries()) {
    s.men[i].p = p
    s.men[i].n = i === 2 ? 2 : 0
    reveal(s, i)
  }
  s.seals[1] = 0
  s.phase = 'post'
  setRelay(s, 0, { lane: 4, position: 3 })
  const ai = createStrategists(E)
  const pick = (state: State) => ai.think(E.visible(state, 0), 'TS', 0.4, 'normal').action
  const a = pick(s)
  expect(a).toMatchObject({ code: 'TS-X:2', a: [7] })
  expect(play(E.step(s, a), 'allow').won).toBe(0)
  s.men[7].p = 3
  const reconsidered = pick(s)
  expect(E.legal(s).map(E.actionKey)).toContain(E.actionKey(reconsidered))
  expect(reconsidered.code).not.toBe('TS-X:2')
})

it('Màu ô tại mép nối với màu gốc và Vực nằm ngoài quân giữ', () => {
  expect(tileColor(1, 4)).toBe(tileColor(5, 0))
  const s = signalBoard('65003000')
  setRelay(s, 0, { lane: 4, position: 3 })
  expect(has(s, 'TS-X:2')).toBe(false)
})
