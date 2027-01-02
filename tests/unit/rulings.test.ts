// @vitest-environment happy-dom
import { beforeEach, expect, it } from 'vitest'
import { createApp, nextTick } from 'vue'

import { E, list, type Match } from '../../src/features/duel/match'
import { restoreMatch } from '../../src/features/duel/useMatch'

import Arena from '../../src/features/duel/Arena.vue'

import { openingKey } from '../../src/core/repetition'
const q = ['XP-V', 'XP-T', 'XP-G', 'XP-K']
function repetitionPosition() {
  const team = list('TC')
  let s = E.init([team, team], [...team, 'TC-C', 'TC-S', 'TC-V', 'TC-L'])
  s = E.step(s, { kind: 'open', i: 0 })
  const key = Object.keys(s.starts!)[0]
  s.starts = { [key]: 2 }
  Object.assign(s, { phase: 'post', who: 1, at: 0, pass: true, turn: 4 })
  return E.step(s, { kind: 'pass' })
}
beforeEach(() => localStorage.clear())
it('QN quân chưa lộ giữ kín dấu hồi lệnh kể cả trong lịch sử đẩy và góc nhìn Worker', () => {
  function project(king: boolean) {
    const ids = q.slice()
    if (!king) [ids[0], ids[1]] = [ids[1], ids[0]]
    let s = E.step(E.init([q, q], [...ids, ...q]), { kind: 'open', i: 0 })

    s = E.step(s, E.legal(s).find((a) => a.code === 'XP-V94:0')!)
    s = E.step(E.step(s, { kind: 'allow' }), { kind: 'pass' })
    s = E.step(s, { kind: 'reset', i: 0 })
    expect(E.visible(s, 0).orders[0]).toBe(!king)
    expect(E.visible(s, 1).orders[0]).toBe(true)
    const snap = E.visible(s, 1)
    s = E.step(s, { kind: 'pass' })
    expect(E.legal(s).some((a) => a.code === 'XP-V94:0')).toBe(king)
    s = E.step(s, { kind: 'pass' })
    s = E.step(s, { kind: 'move', i: 0, n: 2 })
    return [snap, E.visible(s, 1)]
  }
  expect(project(true)).toEqual(project(false))
})
it('Đầu lượt thứ năm mở quyền hòa mà không buộc hòa', () => {
  const s = repetitionPosition()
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
    const s = repetitionPosition()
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
