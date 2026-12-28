// @vitest-environment happy-dom
import { expect, it, beforeEach } from 'vitest'
import { createApp, nextTick } from 'vue'
import { engine as E, initial, scenario } from '../../studio/scenarios'
import type { State } from '../../src/core/engine.ts'
import { CHOOSE_P, CHOOSE_Q, canPush, resolveCommand } from '../../src/core/orders.ts'
import { createStrategists } from '../../src/core/ai.ts'
import { profiles } from '../../src/core/strategies.ts'
import { desk, restore } from '../../src/domain/desk'
import { store } from '../../src/domain/storage'
import { restoreMatch } from '../../src/features/duel/useMatch'
import { caption } from '../../src/features/duel/match'
import { manual, newGame, lanes } from '../../src/features/manual/manual'
import RecordBoard from '../../src/features/manual/RecordBoard.vue'
const pass = (s: State) => E.step(s, { kind: 'pass' })
const close = (s: State) => pass(pass(s))
const moves = (s: State) => [
  ...new Set(
    E.legal(s)
      .filter((a) => a.kind === 'move')
      .map((a) => a.i),
  ),
]
const board = () => {
  newGame()
  return desk.G!
}
beforeEach(() => {
  localStorage.clear()
  Object.assign(desk, restore({}))
})

it('32 cú rơi theo phe quân, không phụ thuộc chủ lượt, màu, 1 hay 2 bước', () => {
  for (const who of [0, 1] as const)
    for (const i of lanes)
      for (const n of [1, 2] as const) {
        const s = initial()
        s.phase = 'move'
        s.at = s.who = who
        s.cmd = i
        s.men[i].p = 5 - n
        const a = E.legal(s).find((x) => x.n === n)!
        expect(caption(s, who, a)).toContain(i < 4 ? 'phe Q' : 'phe P')
        const after = E.step(s, a)
        expect(after.cmd).toBe(i < 4 ? CHOOSE_Q : CHOOSE_P)
        const next = close(close(after))
        expect(next.who).toBe(1 - who)
        expect(moves(next)).toEqual(i < 4 ? [4, 5, 6, 7] : [0, 1, 2, 3])
        if (i % 4 === 0) expect(after.men[i].p).toBe(0)
      }
})
it.each([5, 6])('Lệnh màu còn nguyên khi vị trí là %i, QN kịp thì trở lại đúng màu', (p) => {
  const s = scenario('missing')
  s.men[1].p = p
  s.men[6].p = 6
  s.men[7].p = 4
  const skipped = close(s)
  expect(skipped.cmd).toBe(1)
  expect(moves(skipped)).toEqual([4, 5, 7])
  expect(E.legal(skipped).filter((a) => a.i === 7)).toHaveLength(1)
  expect(() => E.step(skipped, { kind: 'move', i: 2, n: 1 })).toThrow()
  expect(() => E.step(skipped, { kind: 'move', i: 7, n: 2 })).toThrow()
  const qn = E.legal(s).find((a) => a.kind === 'reset' && a.i === 1)!
  const back = close(E.step(s, qn))
  expect(moves(back)).toEqual([1])
})
it('QN sau khi rơi do cú chính không tạo ô đáp mới', () => {
  const s = scenario('seal')
  s.cmd = 1
  s.men[1].p = 4
  const after = E.step(s, { kind: 'move', i: 1, n: 1 })
  const qn = E.legal(after).find((a) => a.kind === 'reset' && a.i === 1)!
  const back = E.step(after, qn)
  expect(back.men[1].p).toBe(0)
  expect(moves(close(close(back)))).toEqual([4, 5, 6, 7])
})
it('Xé hàng làm quân rơi chỉ ảnh hưởng đến khả năng đẩy, không đổi lệnh', () => {
  for (const cmd of [1, 5, CHOOSE_Q]) {
    const s = E.step(initial(), { kind: 'open', i: 1 })
    s.cmd = cmd
    s.men[5].p = 4
    const spell = E.legal(s).find((a) => a.code === 'XP-V:0' && a.a?.[0] === 5)!
    const after = E.step(E.step(s, spell), { kind: 'allow' })
    expect(after.men[5].p).toBe(5)
    expect(after.cmd).toBe(cmd)
    expect(moves(close(after))).toEqual(cmd === 1 ? [1] : cmd === 5 ? [0, 1, 2, 3] : [4, 6, 7])
  }
})
it('Kiểm tra theo điều kiện đẩy. Không mở hai phe khi thiếu dữ liệu', () => {
  const eligible = (i: number) => ![2, 4, 5].includes(i)
  expect(resolveCommand(2, eligible)).toBe(CHOOSE_Q)
  expect(lanes.filter((i) => canPush(2, i, eligible))).toEqual([6, 7])
  for (const cmd of [-1, 8]) expect(lanes.some((i) => canPush(cmd, i, eligible))).toBe(false)
})
it.each(profiles)(
  '%s · cả ba cấp máy chỉ đẩy phe hợp lệ ngay cả khi phải đẩy quân nhà',
  (profile) => {
    const ai = createStrategists(E)
    for (const level of ['easy', 'normal', 'hard'] as const)
      for (const target of [1, 5, CHOOSE_Q, CHOOSE_P]) {
        const s = initial(profile, profile)
        s.phase = 'move'
        s.cmd = target
        s.at = s.who = 1
        s.men[1].p = 5
        s.men[5].p = 6
        const { action } = ai.think(E.visible(s, 1), profile, 0.05, level)
        expect([1, CHOOSE_Q].includes(target) ? [4, 6, 7] : [0, 2, 3]).toContain(action.i)
        expect(E.legal(s).map(E.actionKey)).toContain(E.actionKey(action))
      }
  },
)
it('Bàn ghi chỉ hiện nút phe đối diện, tự trả lại màu khi QN và hoàn tác được', async () => {
  const g = board(),
    m = manual(g)
  m.order(1)
  m.flip(1, 2, 0, false, 5)
  const div = document.createElement('div'),
    app = createApp(RecordBoard, { game: g })
  app.mount(div)
  try {
    const counts = () =>
      Array.from(div.querySelectorAll('.game .side')).map(
        (side) => side.querySelectorAll('.mainact').length,
      )
    expect(counts()).toEqual([0, 4])
    expect(div.textContent).toContain('Chọn màu phe Q')
    m.mainMove(0, 1)
    expect(g.after).toBe(false)
    expect(m.quyNguyen(1)).toBe(true)
    await nextTick()
    expect(counts()).toEqual([1, 0])
    expect(div.textContent).toContain('Đẩy chính · P · Xanh nhạt')
    m.undo()
    expect(lanes.filter(manual(desk.G!).canMain)).toEqual([4, 5, 6, 7])
  } finally {
    app.unmount()
  }
})
it('Bàn ghi xét lại lệnh trước khi lật số, giữ phe sau Hộ Giá và khôi phục ván cũ', () => {
  const g = board(),
    m = manual(g)
  m.order(0)
  g.p[0] = 4
  g.hp[0] = 1
  m.mainMove(0, 1)
  expect(m.dialog.value?.main).toBe(true)
  g.q = 1
  m.flip(0, 1, 1, true, 5)
  expect(g.show[0]).toBe(0)
  g.q = 0
  m.flip(0, 1, 1, true, 5)
  expect([g.hp[0], g.p[0], g.q]).toEqual([0, 0, CHOOSE_Q])
  const legacy = JSON.stringify({ ...g, q: 8 })
  m.next()
  expect(lanes.filter(m.canMain)).toEqual([4, 5, 6, 7])
  const saved = restore({ G: { ...g, q: 8 }, past: [legacy] })
  expect(saved.G?.q).toBe(CHOOSE_Q)
  const unknown = restore({ G: { ...g, q: 8 }, past: [] }).G!
  expect(lanes.filter(manual(unknown).canMain)).toEqual([])
  manual(unknown).resumeFall(1)
  expect(unknown.q).toBe(CHOOSE_P)
})
it('Đấu máy v26 dùng cú chính gần nhất, không suy đoán qua quân đã về gốc', () => {
  const s = E.step(scenario('seal'), { kind: 'move', i: 4, n: 1 })
  s.cmd = -1
  const m = { bot: 'LT', me: 0, s, history: [] }
  store('duel.v1', m)
  expect(restoreMatch()?.s.cmd).toBe(CHOOSE_P)
  delete s.recent
  store('duel.v1', { ...m, history: [{ turn: 1, t: 0, text: 'P đẩy chính Q Vàng 1 bước' }] })
  expect(restoreMatch()?.s.cmd).toBe(CHOOSE_P)
  store('duel.v1', m)
  expect(restoreMatch()?.s.cmd).toBe(-1)
})
