import { describe, it, expect } from 'vitest'
import { engine as e, initial, scenario, presets } from '../../studio/scenarios'
import { profiles } from '../../src/core/strategies'
import { createStrategists } from '../../src/core/ai.ts'
import type { Action, State } from '../../src/core/engine.ts'

function use(s: State, kind: string, where: (a: Action) => boolean = () => true) {
  const a = e.legal(s).find((a) => (a.kind === kind || a.code === kind) && where(a))
  if (!a) throw Error('Không có nước ' + kind + ' · ' + s.phase)
  return e.step(s, a)
}

describe('Trình tự lượt và cầu', () => {
  it('Q chỉ màu quân P trước khi P ra lệnh', () => {
    const s = initial()
    expect(s.at).toBe(1)
    expect(e.legal(s).map((x) => x.i)).toEqual([0, 1, 2, 3])
    const opened = use(s, 'open', (a) => a.i === 2)
    expect(opened).toMatchObject({ phase: 'pre', at: 0, who: 0, cmd: 2 })
    expect(use(use(opened, 'pass'), 'pass')).toMatchObject({ phase: 'move', at: 0, cmd: 2 })
  })
  for (const moves of [1, 2]) {
    it('Chuyển đúng phe và màu khi đẩy ' + moves + ' bước', () => {
      for (const who of [0, 1] as const)
        for (let i = 0; i < 8; i++)
          for (let start = 0; start <= 4 - moves; start++) {
            const s = initial()
            s.phase = 'move'
            s.at = s.who = who
            s.cmd = i
            s.men[i].p = start
            const after = use(s, 'move', (a) => a.n === moves)
            const next = moves === 1 ? who : 1 - who
            expect(after.cmd).toBe(4 * next + (((i % 4) + start + moves) % 4))
            expect(after.phase).toBe('post')
            expect(s.men[i].p).toBe(start)
          }
    })
  }
  it('Các ảnh hoạt họa không sửa thế cờ hay ảnh trước', () => {
    const s = scenario('seal'),
      before = structuredClone(s)
    const frames: State[] = [],
      fx: string[] = [],
      notes: string[] = []
    const a = e.legal(s)[0]
    const after = e.step(s, a, notes, (x, _, effect) => {
      frames.push(x)
      fx.push(effect)
    })
    expect(after).toEqual(e.step(s, a))
    expect(s).toEqual(before)
    expect(fx).toEqual(['order', 'fall', 'flip', 'seal', 'return', 'order'])
    expect(frames[0].men[4].p).toBe(4)
    expect(frames.at(-1)?.men[4].p).toBe(0)
    expect(visibleName(frames[0], 4)).toBe(null)
  })
})
function visibleName(s: State, i: number) {
  return e.visible(s, 0).men[i].id
}

describe('Ấn, QN và VU', () => {
  it('Ấn cuối cứu Vua. Lần rơi sau mới thua', () => {
    const s = use(scenario('seal'), 'move')
    expect(s.won).toBe(-1)
    expect(s.seals[1]).toBe(0)
    expect(s.men[4]).toMatchObject({ p: 0, f: true })
    Object.assign(s, { phase: 'move', cmd: 4, at: 0 })
    s.men[4].p = 4
    const end = use(s, 'move')
    expect(end.won).toBe(0)
    expect(e.legal(end)).toEqual([])
  })
  it('Dùng Ấn cuối để Kháng Chỉ và giữ phí đã trả', () => {
    const s = scenario('block')
    s.seals[1] = 1
    const next = use(s, 'decree')
    expect(next.seals).toEqual([3, 0])
    expect(next.men[1].n).toBe(1)
    expect(next.men[4].p).toBe(s.men[4].p)
    expect(next.men[4].f).toBe(false)
    expect(next.at).toBe(0)
  })
  it('QN của Vua đặt lại VU và Lực, giữ lệnh và dấu đã từng lộ', () => {
    const next = use(scenario('qn'), 'reset', (a) => a.i === 0)
    expect(next.men[0]).toMatchObject({ f: false, known: true, n: 0, p: 0, used: 0 })
    expect(next).toMatchObject({ seals: [2, 3], cmd: 3, ult: [false, false] })
  })
  it('QN tướng đã trục xuất không cấp lại VU cho Vua', () => {
    const next = use(scenario('qn'), 'reset', (a) => a.i === 1)
    expect(next.men[1]).toMatchObject({ p: 0, f: false })
    expect(next.ult[0]).toBe(true)
  })
  it('VU chạy thẳng, không mở cửa Kháng Chỉ thường', () => {
    const s = scenario('ult')
    expect(s).not.toHaveProperty('vu')
    expect(e.legal(s).some((a) => a.b === 4)).toBe(true)
    expect(e.legal({ ...s, ult: [true, false] }).some((a) => a.b === 4)).toBe(false)
    const next = use(s, 'XP-V94:4')
    expect(next).toMatchObject({ ask: '', pending: null, ult: [true, false] })
    expect(next.men[0].n).toBe(0)
    expect(next.men[5].p).toBe(5)
  })
})

describe('AI và thông tin bí mật', () => {
  const ai = createStrategists(e)
  for (const profile of profiles) {
    it(profile + ' nhận cùng dữ liệu khi hai quân chưa lộ đổi màu', () => {
      const s = initial(profile, 'LT')
      s.at = 0
      s.phase = 'pre'
      s.cmd = 0
      const first = e.visible(s, 0)
      const swap = s.men[4]
      s.men[4] = s.men[7]
      s.men[7] = swap
      expect(e.visible(s, 0)).toEqual(first)
      expect(ai.worlds(first, 0)).toHaveLength(24)
      s.men[5].known = true
      expect(ai.worlds(e.visible(s, 0), 0)).toHaveLength(6)
      const pick = ai.think(first, profile, 0.1)
      expect(e.legal(s).map(e.actionKey)).toContain(e.actionKey(pick.action))
    })
  }
  it.each(presets)('Thế $id có nước hợp lệ và mã không trùng', ({ id }) => {
    const options = e.legal(scenario(id))
    expect(options.length).toBeGreaterThan(0)
    expect(new Set(options.map(e.actionKey)).size).toBe(options.length)
  })
})

for (const deck of ['XP', 'LT', 'TC'] as const) {
  it(deck + ' · Vương Uy luôn có, trừ 3 Lực, chỉ QN chính Vua cấp lại', () => {
    const s = initial(deck, 'LT')

    s.phase = 'pre'
    s.at = 0
    if (deck === 'XP') {
      s.men[0].p = 1
      s.men[1].p = 2
      s.men[5].p = 3
    } else if (deck === 'TC') {
      s.men[1].p = s.men[2].p = 4
    } else {
      for (const i of [0, 1, 4, 5]) s.men[i].p = 1
    }
    s.men[0].n = 2
    expect(e.legal(s).some((a) => a.b === 4)).toBe(false)
    s.men[0].n = 3
    const fired = use(s, deck === 'XP' ? 'XP-V94:4' : deck + '-V:4')
    expect(fired.men[0]).toMatchObject({ n: 0, f: true })
    expect(fired.ult).toEqual([true, false])
    expect(fired.seals).toEqual([3, 3])
    expect(fired.pending).toBeNull()
    expect(fired.ask).toBe('')
    const returned = use(fired, 'pass')
    expect(use(returned, 'reset', (a) => a.i === 1).ult[0]).toBe(true)
    const qn = use(returned, 'reset', (a) => a.i === 0)
    expect(qn.ult[0]).toBe(false)
    expect(qn.men[0].n).toBe(0)
  })
}
