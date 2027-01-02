// @vitest-environment happy-dom
import { beforeEach, expect, it } from 'vitest'
import { createApp, nextTick } from 'vue'
import { desk, restore, gameForSeat } from '../legacy/desk'
import { manual, newGame } from '../legacy/manual/manual'
import { E, type Match } from '../../src/features/duel/match'
import { restoreMatch } from '../../src/features/duel/useMatch'
import RecordBoard from '../legacy/manual/RecordBoard.vue'
import Arena from '../../src/features/duel/Arena.vue'
import { rulings } from '../../src/features/learn/rulings'
import { prepare } from '../../src/features/learn/course'
import road from '../fixtures/v47-van-ma.json'
import type { State } from '../../src/core/model'
import { openingKey } from '../../src/core/repetition'
const p = ['XP-V', 'XP-T', 'LT-H', 'TC-S'],
  q = ['XP-V', 'XP-T', 'XP-G', 'XP-K']
const lesson = (id: string) => prepare(rulings.lessons.find((x) => x.id === id)!)
const last = (id: string) => lesson(id).rounds.at(-1)!.after
const board = (team = q) => {
  desk.slots[0] = team
  newGame()
  const g = desk.G!,
    m = manual(g)
  m.order(0)
  return { m, g }
}
beforeEach(() => {
  localStorage.clear()
  Object.assign(desk, restore({}))
})
it('Tái hiện đủ 153 thao tác của v46 và hai Vạn mã ở lượt 15, có và không có hoạt ảnh', () => {
  let s = E.init([p, q], [...p, ...q])
  delete s.xpRules
  let n = 0
  const actions: number[] = []
  for (const [i, a] of road.entries()) {
    const x = E.legal(s).find((t) => JSON.stringify(t) === JSON.stringify(a))
    if (!x) throw Error('Sai thao tác ' + (i + 1))
    if (x.kind === 'reset') expect(E.cards[s.men[x.i].id].king).toBe(false)
    if (x.code === 'XP-V:4') {
      actions.push(i + 1)
      expect(s.turn).toBe(15)
    }
    const result = E.step(s, x, [], () => {
      n++
    })
    expect(result).toEqual(E.step(s, x))
    s = result
    if (i + 1 === 142) {
      expect(s.ult[0]).toBe(false)
      expect(s.men[0]).toMatchObject({ p: 0, n: 0, f: true })
      expect(s.men[0].form).toBeUndefined()
    }
  }
  expect(n).toBeGreaterThan(153)
  expect(actions).toEqual([130, 152])
  expect(s.seals).toEqual([1, 0])
  expect(s.men.map((m) => m.p)).toEqual([4, 6, 4, 4, 0, 5, 3, 5])
  expect(last('van-ma-kep').men.map((m) => [m.id, m.n, m.f, m.p])).toEqual(
    s.men.map((m) => [m.id, m.n, m.f, m.p]),
  )
})
it('Tuyệt lộ xét đoạn lùi ngay lúc khai, chưa xử lý thắng thua', () => {
  const s = lesson('tuyet-lo').rounds.at(-1)!.before
  for (const seals of [0, 1]) {
    s.seals[0] = seals
    const block = E.legal(s).find((a) => a.code === 'XP-A:3')!
    expect(block).toBeTruthy()
    expect(E.step(s, block).men[7].p).toBe(4)
    expect(E.step(s, { kind: 'allow' }).won).toBe(seals ? -1 : 1)
  }
  s.men[7].p = 0
  s.men[7].d = 'back'
  expect(E.legal(s).some((a) => a.code === 'XP-A:3')).toBe(false)
})
it('Không mở Tuyệt lộ khi đoạn lùi có điều kiện không xảy ra', () => {
  const s = E.step(E.init([q, q], [...q, ...q]), { kind: 'open', i: 0 })
  delete s.xpRules
  Object.assign(s.men[2], { n: 2, f: true, known: true, p: 1 })
  Object.assign(s.men[4], { n: 3, f: true, known: true, form: 'XP-A' })
  for (const [pos, expected] of [
    [2, false],
    [3, true],
  ] as const) {
    s.men[6].p = pos
    const pending = E.step(s, E.legal(s).find((a) => a.code === 'XP-G:2')!)
    expect(E.legal(pending).some((a) => a.code === 'XP-A:3')).toBe(expected)
  }
})
it('Đổi chỗ rồi lùi vẫn chặn được dù tới đúng ô cũ hoặc xa hơn', () => {
  const s = lesson('the-vai').rounds[0].before
  for (const n of [2, 3, 4]) {
    s.men[4].p = n
    expect(E.legal(s).some((x) => x.code === 'XP-A:3' && x.a?.[0] === 5)).toBe(true)
  }
})
it('Tự đẩy không tạo mốc đẩy đơn, ghép hàng sau cú đẩy hợp lệ đến lần đi tiếp', () => {
  const s = lesson('tu-day').rounds[1].before
  expect(s.men[5].d).toBe('pushed')
  expect(last('tu-day').men[0].p).toBe(2)
  const r = lesson('dan-chan').rounds
  const can = (s: State) => E.legal(s).some((a) => a.code === 'XP-B:1')
  expect(can(r[0].after)).toBe(false)
  expect(can(r[1].after)).toBe(true)
  expect(r.at(-1)!.after.men[5].p).toBe(3)
  r[1].after.men[6].d = 'up'
  expect(can(r[1].after)).toBe(false)
})
it('QN quân chưa lộ giữ kín dấu hồi lệnh kể cả trong lịch sử đẩy và góc nhìn Worker', () => {
  function project(king: boolean) {
    const ids = q.slice()
    if (!king) [ids[0], ids[1]] = [ids[1], ids[0]]
    let s = E.step(E.init([q, q], [...ids, ...q]), { kind: 'open', i: 0 })
    delete s.xpRules
    s = E.step(s, E.legal(s).find((a) => a.code === 'XP-V:0')!)
    s = E.step(E.step(s, { kind: 'allow' }), { kind: 'pass' })
    s = E.step(s, { kind: 'reset', i: 0 })
    expect(E.visible(s, 0).orders[0]).toBe(!king)
    expect(E.visible(s, 1).orders[0]).toBe(true)
    const snap = E.visible(s, 1)
    s = E.step(s, { kind: 'pass' })
    expect(E.legal(s).some((a) => a.code === 'XP-V:0')).toBe(king)
    s = E.step(s, { kind: 'pass' })
    s = E.step(s, { kind: 'move', i: 0, n: 2 })
    return [snap, E.visible(s, 1)]
  }
  expect(project(true)).toEqual(project(false))
})
it('Đầu lượt thứ năm mở quyền hòa mà không buộc hòa', () => {
  const s = last('lap-the')
  expect(s.turn).toBe(5)
  expect(s.drawWindow).toBe(3)
  expect(E.legal(E.decideDraw(s, true))).toEqual([])
  const next = E.decideDraw(s, false)
  expect(next.pass).toBe(false)
  expect(next.at).toBe(0)
  expect(() => E.decideDraw(next, true)).toThrow()
  expect(s.drawWindow).toBe(3)
  const key = (cmd: number, known: boolean) =>
    openingKey(0, cmd, [3, 3], [false, false], [[0, 0, false, known, undefined]])
  expect(key(0, true)).not.toBe(key(0, false))
  expect(key(0, false)).not.toBe(key(10, false))
})
it.each([3, 4])(
  'Đấu máy chờ quyết định hòa ở lần %s trước cả khi máy đi, lưu kết quả',
  async (n) => {
    const s = last('lap-the')
    s.drawWindow = n
    const match: Match = { me: 1, bot: 'TC', s, history: [], difficulty: 'normal' }
    const root = document.createElement('div'),
      app = createApp(Arena, { match })
    try {
      app.mount(root)
      await nextTick()
      const buttons = root.querySelectorAll<HTMLButtonElement>(
        '[aria-label="Lặp thế đầu lượt"] button',
      )
      expect(buttons.length).toBe(n === 3 ? 2 : 1)
      buttons[buttons.length - 1].click()
      await nextTick()
      expect(root.textContent).toContain('Hòa do lặp thế')
      expect(restoreMatch()?.s.won).toBe(2)
    } finally {
      app.unmount()
    }
  },
)
it('Bàn ghi cố định riêng ID Vua ẩn, giữ qua tải lại và xóa khi hoàn tác', () => {
  const { m, g } = board()
  expect(m.command(0)).toBe(true)
  expect(m.quyNguyen(2, true)).toBe(true)
  expect(g.show[2]).toBe(0)
  expect(m.frozenMark(0, 0, m.matchMarks(0))).toBe(true)
  expect(m.command(0)).toBe(true)
  expect(manual(gameForSeat(g, 1)).fixedNumber(2)).toBe(0)
  const copy = restore(JSON.parse(JSON.stringify(desk))).G!
  const r = manual(copy)
  r.flip(2, 2)
  r.flip(3, 1)
  expect(copy.show.every((x) => !x)).toBe(true)
  expect(copy.exposed[2]).toBe(false)
  m.undo()
  manual(desk.G!).undo()
  expect(manual(desk.G!).fixedNumber(2)).toBe(0)
})
it('Bên ghi đối thủ không cần biết màu Vua khi QN', () => {
  desk.seat = 1
  const { m, g } = board()
  m.command(0)
  expect(m.askKing(0)).toBe(false)
  expect(m.quyNguyen(0, true)).toBe(false)
  expect(m.quyNguyen(0)).toBe(true)
  expect(g.orders[0]).toBe(true)
  expect(m.fixedNumber(0)).toBe(0)
  expect(m.command(0)).toBe(true)
  expect(m.command(0)).toBe(false)
})
it.each([true, false])('Chặn chuyển giai đoạn nếu nợ Lực thưởng, sau cú chính %s', (after) => {
  const { g, m } = board()
  if (after) m.mainMove(0, 1)
  m.flip(1, 2)
  m.selectPosition(1, 5)
  m.banish(1)
  m.mainMove(0, 1)
  m.next()
  expect(g.turn).toBe(1)
  expect(g.after).toBe(after)
  expect(m.draw(true)).toBe(false)
  m.grant(0, 0)
  if (after) {
    m.next()
    expect(g.turn).toBe(2)
  } else {
    m.mainMove(0, 1)
    expect(g.after).toBe(true)
  }
})
it('Kiểm tra Vạn mã, Phá giáp, Kề gót và dấu tiến trước khi trừ phí', () => {
  const { g, m } = board()
  m.flip(0, 1)
  m.adjust('lv', 0, 3)
  expect(m.cast(0, 4)).toBe(false)
  expect(g.ult[0]).toBe(false)
  expect(g.lv[0]).toBe(3)
  m.flip(2, 3)
  m.flip(6, 2)
  m.selectPosition(6, 5)
  m.adjust('lv', 2, 3)
  expect(m.cast(2, 3)).toBe(false)
  g.forms![0] = 'XP-A'
  m.flip(5, 3)
  m.selectPosition(5, 2)
  expect(m.cast(0, 1)).toBe(false)
  m.selectPosition(5, 3, 'pushed')
  expect(m.cast(0, 1)).toBe(true)
})
it('Bàn ghi đếm đúng từ lệnh mở màn, có thể hoàn tác kết quả hòa', () => {
  const { g, m } = board(['TC-V', 'TC-S', 'TC-C', 'TC-L'])
  for (let c = 1; c <= 2; c++) {
    for (const i of [0, 6]) {
      m.mainMove(i, 2)
      m.selectPosition(i, 0)
      m.next()
    }
    expect(g.drawWindow).toBe(c === 1 ? undefined : 3)
  }
  expect(m.draw()).toBe(true)
  expect(g.win).toBe(2)
  m.undo()
  expect(desk.G!.drawWindow).toBe(3)
  const r = manual(desk.G!)
  r.mainMove(0, 1)
  expect(r.draw()).toBe(false)
})
it('Bàn ghi cho nhập hàng muộn với Dẫn chấn đến khi mốc đi tiếp', () => {
  const { m, g } = board(['XP-V', 'HB1-QS', 'XP-G', 'XP-K'])
  m.flip(0, 1)
  g.forms![0] = 'XP-B'
  m.adjust('lv', 0, 1)
  m.selectPosition(6, 1, 'hit')
  expect(m.cast(0, 1)).toBe(false)
  m.selectPosition(5, 1)
  expect(m.reasonOff(0, 1)).toBe('')
  m.selectPosition(6, 2)
  expect(m.cast(0, 1)).toBe(false)
  m.selectPosition(6, 1)
  m.selectPosition(6, 2, 'hit')
  m.selectPosition(5, 2)
  expect(m.cast(0, 1)).toBe(true)
})
it('Bàn ghi giữ VU khi Thoái Vị và cho khai Vạn mã lần hai', () => {
  const { m, g } = board(p)
  g.p = [1, 5, 4, 1, 1, 5, 3, 1]
  g.q = 5
  g.show = [1, 2, 0, 0, 0, 2, 0, 0]
  g.lv = [3, 3, 2, 0, 0, 0, 0, 0]
  expect(m.cast(0, 4)).toBe(true)
  m.startBPResolution()
  m.selectPosition(4, 4, 'pushed')
  m.selectPosition(7, 4, 'pushed')
  m.finishBP()
  m.flip(2, 3, 0, false, -1, true)
  m.selectPosition(0, 4)
  m.adjust('lv', 0, 1)
  expect(m.cast(1, 3)).toBe(true)
  m.adjust('lv', 0, 2)
  m.adjust('lv', 3, 1)
  m.selectPosition(3, 4)
  m.grant(0, 0)
  expect(m.promote(0, 'XP-B')).toBe(true)
  m.mainMove(0, 1)
  expect(g.ult[0]).toBe(false)
  expect(g.lv[0]).toBe(0)
  expect(g.p[0]).toBe(0)
  m.flip(3, 4, 0, false, -1, true)
  m.selectPosition(0, 4, 'swap')
  m.selectPosition(2, 0)
  m.adjust('lv', 3, 2)
  expect(m.cast(3, 1)).toBe(true)
  m.adjust('lv', 0, 1)
  expect(m.cast(2, 2)).toBe(true)
  m.selectPosition(2, 4)
  m.adjust('lv', 0, 3)
  expect(m.cast(0, 4)).toBe(true)
})
it('Góc nhìn Bàn ghi của đối thủ giống nhau sau QN Vua ẩn hoặc tướng ẩn', () => {
  const { g, m } = board()
  m.command(0)
  const copy = JSON.parse(JSON.stringify(g))
  expect(m.quyNguyen(1, true)).toBe(true)
  const other = manual(copy)
  expect(other.quyNguyen(1, false)).toBe(true)
  expect(m.orderOff(0)).toBe('')
  expect(other.orderOff(0)).not.toBe('')
  expect(gameForSeat(g, 1)).toEqual(gameForSeat(copy, 1))
})
it('Hòa theo thỏa thuận cần xác nhận trên Bàn ghi', async () => {
  const { g } = board()
  const root = document.createElement('div'),
    app = createApp(RecordBoard, { game: g })
  try {
    app.mount(root)
    await nextTick()
    const button = (el: HTMLElement, name: string) =>
      Array.from(el.querySelectorAll('button')).find((x) => x.textContent?.trim() === name)!
    button(root, 'Hòa').click()
    await nextTick()
    expect(g.win).toBe(-1)
    button(document.body, 'Hai bên đồng ý hòa').click()
    await nextTick()
    expect(g.win).toBe(2)
    expect(root.textContent).toContain('Hòa ván')
  } finally {
    app.unmount()
  }
})
