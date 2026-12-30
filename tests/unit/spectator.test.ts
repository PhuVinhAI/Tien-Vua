// @vitest-environment happy-dom
import { it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createApp, nextTick, ref, type App } from 'vue'
import { E, type Match, start, list } from '../../src/features/duel/match'
import {
  exhibition,
  pairingOf,
  pilotAt,
  spectatorKey,
  type Pairing,
} from '../../src/features/duel/watch'
import { restoreMatch, useMatch } from '../../src/features/duel/useMatch'
import { createBotHandler, type ThinkRequest } from '../../src/features/duel/bot'
import { framesFrom } from '../../src/features/duel/recording'
import Arena from '../../src/features/duel/Arena.vue'
import WatchSetup from '../../src/features/duel/WatchSetup.vue'
import { desk, restore } from '../../src/domain/desk'
import { prefix } from '../../src/domain/storage'

const trace = vi.hoisted(() => ({ requests: [] as ThinkRequest[] }))
vi.mock('../../src/features/duel/bot.worker.ts?worker', () => ({
  default: class {
    respond = createBotHandler()
    onmessage?: (msg: { data: ReturnType<ReturnType<typeof createBotHandler>> }) => void
    postMessage(req: ThinkRequest) {
      trace.requests.push(req)
      const data = this.respond(req)
      window.setTimeout(() => this.onmessage?.({ data }), 2)
    }
    terminate() {}
  },
}))
const team = () => ({ name: 'Cờ đêm', ids: ['LT-V', 'HB1-CK', 'XP-T', 'TC-L'] })
let app: App | undefined
let pair: Pairing
const all = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s))
async function tap(s: string, k = 0) {
  const b = all(s)[k]
  expect(b, s).toBeTruthy()
  b.click()
  await nextTick()
}
function session(m: Match) {
  let game!: ReturnType<typeof useMatch>
  app = createApp({
    setup() {
      game = useMatch(m, ref())
      return () => null
    },
  })
  app.mount('#app')
  return game
}
beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = '<div id="app"></div>'
  Object.assign(desk, restore({}))
  trace.requests = []
  pair = [
    { bot: 'custom', team: team(), difficulty: 'easy' },
    { bot: 'TC', difficulty: 'normal' },
  ]
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  vi.stubGlobal('Worker', class {})
})
afterEach(() => {
  app?.unmount()
  app = undefined
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.body.replaceChildren()
})
it('Hai máy dùng Kho, đổi phe và mức riêng, chốt bốn ID độc lập với bản sao lưu', async () => {
  desk.pairs = [team()]
  let m!: Match
  app = createApp(WatchSetup, {
    match: null,
    onStart: (p: Pairing) => {
      m = exhibition(p)
    },
  })
  app.mount('#app')
  for (const i of [0, 1]) {
    await tap('.watch-vault', i)
    const use = all('dialog button').find((b) => b.textContent?.includes('Cho máy dùng'))!
    use.click()
    await nextTick()
  }
  await tap('[data-seat=P] .watch-level button', 2)
  await tap('[data-seat=Q] .watch-level button', 0)
  await tap('.watch-foot button')
  await tap('.watch-foot .dv-enter')
  expect(pilotAt(m, 0)).toMatchObject({ bot: 'custom', difficulty: 'easy' })
  expect(pilotAt(m, 1)).toMatchObject({ bot: 'custom', difficulty: 'hard' })
  expect(m.s.teams[0]).not.toBe(m.s.teams[1])
  desk.pairs[0].ids[0] = 'TC-V'
  expect(pairingOf(m).map((x) => x.team)).toEqual([team(), team()])
  expect(exhibition(pairingOf(m)).s.teams).toEqual(m.s.teams)
})
it('Máy Q mở màn, cả hai AI dùng đúng hồ sơ theo quyền và chỉ nhận phần được phép thấy', async () => {
  const m = exhibition(pair)
  const old = start({
    me: 0,
    bot: 'XP',
    ids: list('LT'),
    difficulty: 'easy',
    hues: [0, 1, 2, 3],
    origin: 'LT',
  })
  localStorage.setItem(prefix + 'duel.v1', JSON.stringify(old))
  const g = session(m)
  expect(g.canAct.value).toBe(false)
  await vi.advanceTimersByTimeAsync(24000)
  expect(trace.requests.length).toBeGreaterThan(2)
  expect(trace.requests[0].view.at).toBe(1)
  expect(new Set(trace.requests.map((r) => r.view.at)).size).toBe(2)
  for (const { view, profile, difficulty } of trace.requests) {
    expect(profile).toBe(pair[view.at].bot)
    expect(difficulty).toBe(pair[view.at].difficulty)
    view.men.forEach((man, i) =>
      expect(man.id).toEqual(i >> 2 === view.at || man.known ? m.s.men[i].id : null),
    )
  }
  expect(restoreMatch()!.s.teams).toEqual(old.s.teams)
  expect(restoreMatch(true)?.history).toEqual(m.history)
  expect(m.history.length).toBeGreaterThan(2)
})
it('Khán giả chỉ tra quân, đổi góc nhìn, dừng và bước qua biên hành động rồi xem lại trong khi trận đang phát', async () => {
  const m = exhibition(pair)
  app = createApp(Arena, { match: m })
  app.mount('#app')
  await tap('[aria-label="Tạm dừng"]')
  await tap('[data-lane="0"] .dv-road')
  expect(all('dialog').length).toBeGreaterThan(0)
  expect(all('.field-pop,.tray-pass,.dv-step.dd-valid')).toHaveLength(0)
  app.unmount()
  app = createApp(Arena, { match: m })
  app.mount('#app')
  await tap('[aria-label="Tùy chọn trận"]')
  const toggle = all('dialog button').find((x) => x.textContent?.includes('thông tin công khai'))!
  expect(all('.dv-unit').filter((x) => x.textContent?.includes('Quân ẩn'))).toHaveLength(0)
  toggle.click()
  await nextTick()
  expect(all('.dv-unit').filter((x) => x.textContent?.includes('Quân ẩn'))).toHaveLength(8)
  await tap('[aria-label="Tạm dừng"]')
  for (let i = 0; i < 5; i++) {
    await tap('.beat-next')
    await vi.advanceTimersByTimeAsync(100)
    expect(all('[aria-label="Tiếp tục"]')).toHaveLength(1)
  }
  expect(m.history.length).toBeGreaterThan(0)
  const before = JSON.stringify(m)
  const note = all('.board-note')[0].textContent
  await tap('[aria-label="Diễn biến"]')
  await tap('.turn-strip button')
  await tap('.beat-next')
  await tap('.exit-review')
  expect(all('.board-note')[0].textContent).toBe(note)
  await vi.advanceTimersByTimeAsync(5000)
  expect(JSON.stringify(m)).toBe(before)
  await tap('[aria-label="Tiếp tục"]')
  await vi.advanceTimersByTimeAsync(5000)
  expect(JSON.stringify(m)).not.toBe(before)
})
it.each([3, 4])('Hai máy tự xử lý lặp thế lần %i', async (n) => {
  const m = exhibition(pair)
  m.s = E.step(m.s, E.legal(m.s)[0])
  m.s.drawWindow = n
  session(m)
  await vi.advanceTimersByTimeAsync(140)
  expect(m.s.drawWindow).toBeUndefined()
  expect(m.s.won).toBe(n === 4 ? 2 : -1)
  expect(restoreMatch(true)!.s.won).toBe(m.s.won)
})
it('Phục hồi đúng một lần khi tải lại giữa nhịp và từ chối cấu hình sai', async () => {
  const m = exhibition(pair)
  session(m)
  await vi.advanceTimersByTimeAsync(70)
  const saved = restoreMatch(true)!
  expect(saved.playing?.kind).toBe('open')
  app!.unmount()
  session(saved)
  await vi.advanceTimersByTimeAsync(1800)
  expect(saved.history.filter((x) => x.text.includes('mở màn'))).toHaveLength(1)
  saved.nearBot!.bot = 'XP'
  localStorage.setItem(prefix + spectatorKey, JSON.stringify(saved))
  expect(restoreMatch(true)).toBeNull()
})
it('Khi không có Worker, hai máy tự chơi hết ván, xem lại rồi tái đấu', async () => {
  vi.stubGlobal('Worker', undefined)
  vi.spyOn(Math, 'random').mockReturnValue(0.55)
  const m = exhibition([
    { bot: 'XP', difficulty: 'easy' },
    { bot: 'LT', difficulty: 'easy' },
  ])
  const g = session(m)
  for (let i = 0; i < 160 && m.s.won < 0 && !g.pause.value; i++)
    await vi.advanceTimersByTimeAsync(10000)
  expect(g.pause.value).toBe(false)
  expect(m.s.won).toBeGreaterThanOrEqual(0)
  expect(restoreMatch(true)?.s.won).toBe(m.s.won)
  expect(m.history.some((h) => h.t === 0)).toBe(true)
  expect(m.history.some((h) => h.t === 1)).toBe(true)
  expect(framesFrom(m, m.history[0].turn).length).toBeGreaterThan(5)
  const next = exhibition(pairingOf(m))
  expect(next.s.won).toBe(-1)
  expect(next.history).toHaveLength(0)
  expect(next.s.teams).toEqual(m.s.teams)
})
