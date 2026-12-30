// @vitest-environment happy-dom
import { it, expect, vi } from 'vitest'
import { effectScope, ref, shallowRef, nextTick } from 'vue'
import { create, apply, present } from '../../server/game'
import { assisted, explain, recommend, useAdvisor } from '../../src/features/duel/advisor'
import { list, E } from '../../src/features/duel/match'
import type { Action, State } from '../../src/core/model'
function plan(s: State, choices: Action[]) {
  const task = recommend(E.visible(s, s.at), choices)
  let result = task.next()
  while (!result.done) result = task.next()
  return result.value
}
const xp = list('XP'),
  lt = list('LT')
it('Đổi màu ẩn không ảnh hưởng lời Quân sư, kể cả khi đối phương có đội phối', () => {
  const mixed = [xp[0], lt[1], xp[2], lt[3]]
  const s = E.init([mixed, lt], [...mixed, ...lt])
  const other = E.init([mixed, lt], [...mixed.slice().reverse(), ...lt])
  const tip = plan(s, E.legal(s))!
  expect(tip).toEqual(plan(other, E.legal(other)))
  expect(explain(s, 1, tip)).toEqual(explain(other, 1, tip))
  expect(explain(s, 1, tip).title).not.toMatch(/Vương|Vua/)
  expect(plan(s, [])).toBeUndefined()
  const one = E.legal(s)
    .filter((a) => a.i !== tip.i)
    .slice(0, 1)
  expect(plan(s, one)).toBe(one[0])
})
it('Hai ghế PvP chỉ nhận gợi ý thuộc đúng danh sách trọng tài cho phép', () => {
  const r = create('P')
  r.seats.push({ name: 'Q' })
  apply(r, 0, { op: 'team', ids: [xp[0], lt[1], xp[2], lt[3]] })
  apply(r, 1, { op: 'team', ids: list('TC') })
  for (const t of [0, 1] as const) apply(r, t, { op: 'ready', hues: [2, 0, 3, 1] })
  const seats = new Set<number>()
  const phases = new Set<string>()
  for (let i = 0; i < 60 && r.game!.won < 0 && !r.game!.drawWindow; i++) {
    const seat = r.first === r.game!.at ? 0 : 1
    seats.add(seat)
    const menu = present(r, seat, 'ABCDEF', 1, r.seq).battle!
    const other = present(r, seat ? 0 : 1, 'ABCDEF', 1, r.seq).battle!
    expect(other.choices).toHaveLength(0)
    expect(present(r, -1, 'ABCDEF', 1, r.seq).battle!.choices).toHaveLength(0)
    const before = JSON.stringify(menu)
    const a = plan(menu.s, menu.choices)!
    expect(menu.choices.includes(a)).toBe(true)
    const words = explain(menu.s, menu.s.at, a)
    expect(words.title + words.why).not.toMatch(/undefined|NaN/)
    expect(JSON.stringify(menu)).toEqual(before)
    phases.add(menu.s.phase)
    apply(r, seat, { op: 'play', key: E.actionKey(a) })
  }
  expect(seats.size).toBe(2)
  expect(phases).toContain('open')
  expect(phases).toContain('move')
})
it('Hủy lượt tính khi tạm dừng, mất quyền hoặc rời sân', async () => {
  vi.useFakeTimers()
  const scope = effectScope()
  try {
    const state = shallowRef(E.init([xp, lt], [...xp, ...lt]))
    const moves = shallowRef(E.legal(state.value)),
      ready = ref(true)
    assisted.value = true
    const tip = scope.run(() => useAdvisor(1, state, moves, ready))!
    ready.value = false
    await nextTick()
    vi.runAllTimers()
    expect(tip.value).toBeUndefined()
    ready.value = true
    await nextTick()
    vi.runAllTimers()
    expect(moves.value).toContain(tip.value)
    state.value = { ...state.value, at: 0 }
    await nextTick()
    vi.runAllTimers()
    expect(tip.value).toBeUndefined()
    state.value = { ...state.value, at: 1 }
    await nextTick()
    scope.stop()
    vi.runAllTimers()
    expect(tip.value).toBeUndefined()
  } finally {
    assisted.value = false
    scope.stop()
    vi.useRealTimers()
  }
})

import {
  createBotHandler,
  type ThinkRequest,
  type ThinkResponse,
} from '../../src/features/duel/bot'
const queue = vi.hoisted(() => ({
  requests: [] as ThinkRequest[],
  replies: [] as (() => void)[],
  stopped: 0,
  fail: false,
}))
vi.mock('../../src/features/duel/bot.worker.ts?worker', () => ({
  default: class {
    handle = createBotHandler()
    onmessage?: (msg: { data: ThinkResponse }) => void
    postMessage(r: ThinkRequest) {
      if (queue.fail) throw new Error('offline')
      queue.requests.push(r)
      const data = this.handle(structuredClone(r))
      queue.replies.push(() => this.onmessage?.({ data }))
    }
    terminate() {
      queue.stopped++
    }
  },
}))
it('Quân sư chạy nền với thế cờ đã che, bỏ kết quả cũ và giữ đúng nước từ danh sách của ghế', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('Worker', class {})
  const scope = effectScope()
  try {
    const state = shallowRef(E.init([xp, lt], [...xp, ...lt]))
    const moves = shallowRef(E.legal(state.value))
    const ready = ref(true)
    assisted.value = true
    const tip = scope.run(() => useAdvisor(1, state, moves, ready))!
    const first = queue.requests[0]
    expect(first.difficulty).toBe('easy')
    expect(first.rankMoves).toBe(true)
    expect(first.view.men.slice(0, 4).every((m) => m.id === null)).toBe(true)
    moves.value = structuredClone(moves.value)
    await nextTick()
    expect(queue.requests[1].sets).toBeUndefined()
    queue.replies[0]()
    expect(tip.value).toBeUndefined()
    queue.replies[1]()
    expect(tip.value).toBe(plan(state.value, moves.value))
    assisted.value = false
    await nextTick()
    expect(queue.stopped).toBe(1)
    expect(tip.value).toBeUndefined()
    queue.fail = true
    assisted.value = true
    await nextTick()
    vi.runAllTimers()
    expect(tip.value).toBe(plan(state.value, moves.value))
  } finally {
    assisted.value = false
    scope.stop()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  }
})
