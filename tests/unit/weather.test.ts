// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import { engine as E, floodScenario, initial, stormRecallScenario } from '../../studio/scenarios.ts'
import { createArena } from '../../src/core/engine.ts'
import books from '../../src/data/catalog.json' with { type: 'json' }
import { terrainOf } from '../../src/core/fieldEffects.ts'
import { ruleFor } from '../../src/core/skills/index.ts'
import {
  defaultWeather,
  canCallStorm,
  isWeatherId,
  weatherOf,
  weatherTypes,
  stormCallWait,
  type WeatherId,
} from '../../src/core/weather.ts'
import {
  captureBeat,
  decodeReplays,
  displayBoard,
  encodeReplays,
  replayLineup,
  type ReplayArchive,
} from '../../src/features/replay/format.ts'
import WeatherAnnouncement from '../../src/features/duel/weather/WeatherAnnouncement.vue'
import Bank from '../../src/features/duel/Bank.vue'

const fixtureId = 'test-breeze'
function testWeather(effects: (typeof weatherTypes)[WeatherId]['effects'] = []) {
  Object.defineProperty(weatherTypes, fixtureId, {
    value: { name: 'Gió thử', effects },
    configurable: true,
  })
  const id: unknown = fixtureId
  if (!isWeatherId(id)) throw Error('Thiếu thời tiết thử')
  return id
}
afterEach(() => {
  Reflect.deleteProperty(weatherTypes, fixtureId)
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it('Ván hiện hành đọc Trời Quang mặc định và giữ quyền, trạng thái cùng loại sân của hai phe', () => {
  const old = floodScenario()
  const clear = { ...old, weather: defaultWeather }
  const order = E.legal(old).find((action) => action.code === 'LH-V:0')!
  expect(weatherOf(old)).toBe('clear')
  expect(weatherTypes.clear.effects).toEqual([])
  expect(E.legal(old)).toEqual(E.legal(clear))
  const flooded = E.step(E.step(old, order), { kind: 'allow' })
  expect(E.step(E.step(clear, order), { kind: 'allow' })).toEqual({
    ...flooded,
    weather: defaultWeather,
  })
  expect(weatherOf(flooded)).toBe('clear')
  expect([terrainOf(flooded, 0), terrainOf(flooded, 1)]).toEqual(['water', 'clouds'])
  expect(captureBeat(clear, '').board.weather).toBeUndefined()
})

it('Hiệu ứng thời tiết chạy đúng một lần đầu mỗi lượt và góp mặt trong thế lặp', () => {
  const weather = testWeather([
    {
      description: 'Quân màu Vàng phe đến lượt nhận 1 Lực.',
      onTurnStart: ({ state, force }) => force(state.who * 4, 1),
    },
  ])
  const s = initial('LH', 'LT')
  s.weather = weather
  let next = E.step(s, E.legal(s)[0])
  expect(next.men[0].n).toBe(1)
  expect(next.men[4].n).toBe(0)
  const pass = { kind: 'pass' } as const
  next = E.step(E.step(next, pass), pass)
  expect(next.men[0].n).toBe(1)
  next = E.step(next, E.legal(next)[0])
  expect(next.recent?.[0]).toContain('weather:' + weather)
  next = E.step(E.step(next, pass), pass)
  expect(next).toMatchObject({ turn: 2, who: 1, at: 1, phase: 'pre', weather })
  expect(next.men[4].n).toBe(1)
  expect(next.men[0].n).toBe(1)
  expect(Object.keys(next.starts ?? {})).toHaveLength(2)
  expect(Object.keys(next.starts ?? {}).every((key) => key.endsWith('/weather:' + weather))).toBe(
    true,
  )
})

it('Hai chiêu gọi bão hồi theo lượt kể cả khi thời tiết khác đang có hiệu lực', () => {
  const weather = testWeather([
    {
      description: 'Quân màu Vàng phe đến lượt nhận 1 Lực.',
      onTurnStart: ({ state, force }) => force(state.who * 4, 1),
    },
  ])
  const pass = { kind: 'pass' } as const
  const end = (s: ReturnType<typeof stormRecallScenario>) =>
    E.step(E.step({ ...s, phase: 'post' }, pass), pass)
  let s = end(stormRecallScenario())
  expect(stormCallWait(s)).toBe(2)
  s = end({ ...s, weather })
  expect(weatherOf(s)).toBe(weather)
  expect(stormCallWait(s)).toBe(1)
  expect(s.men[4].n).toBe(1)
  s = end(s)
  expect(weatherOf(s)).toBe(weather)
  expect(stormCallWait(s)).toBe(0)
  expect(s.men[0].n).toBe(1)
  expect(canCallStorm(s)).toBe(false)
  expect(canCallStorm({ ...s, weather: defaultWeather })).toBe(true)
})

it('Chiêu đổi thời tiết khi giải quyết và chiêu khác dùng trạng thái đó để chọn đích', () => {
  const weather = testWeather()
  const order = ruleFor('LH-V:0')
  const resolve = order.resolve
  vi.spyOn(order, 'resolve').mockImplementation((ctx) => {
    resolve(ctx)
    ctx.setWeather(weather)
    ctx.setWeather(weather)
  })
  const follow = ruleFor('LH-T3:0')
  const targets = follow.targets
  vi.spyOn(follow, 'targets').mockImplementation((ctx) => {
    if (weatherOf(ctx.state) === weather) targets(ctx)
  })
  vi.spyOn(follow, 'resolve').mockImplementation(({ setWeather }) => setWeather(defaultWeather))

  const { legal, step, visible } = createArena(books)
  const s = floodScenario()
  const opening = legal(s)
  expect(opening.some((a) => a.code === 'LH-T3:0')).toBe(false)
  const command = opening.find((a) => a.code === 'LH-V:0')!
  const pending = step(s, command)
  expect(weatherOf(pending)).toBe('clear')
  expect(weatherOf(step(pending, { kind: 'decree' }))).toBe('clear')
  const history: string[] = []
  const allow = { kind: 'allow' } as const
  const raised = step(pending, allow, history)
  expect(step(JSON.parse(JSON.stringify(pending)), allow)).toEqual(raised)
  expect(history.filter((line) => line === 'Thời tiết chuyển sang Gió thử')).toHaveLength(1)
  expect(raised).toMatchObject({ weather, at: 1, ult: s.ult, seals: s.seals })
  expect(weatherOf(visible(raised, 0))).toBe(weather)
  expect(weatherOf(visible(raised, 1))).toBe(weather)

  const passed = step(raised, { kind: 'pass' })
  const cast = legal(passed).find((a) => a.code === 'LH-T3:0')!
  const clear = step(step(passed, cast), allow)
  expect(clear.weather).toBeUndefined()
  expect(weatherOf(clear)).toBe('clear')
  expect(terrainOf(clear, 0)).toBe('water')
})

it('Replay giữ thời tiết theo nhịp và dùng Trời Quang mặc định', () => {
  const weather = testWeather()
  const s = floodScenario()
  const replay: ReplayArchive = {
    id: 'c'.repeat(32),
    rulesRevision: s.rulesRevision,
    mode: 'bot',
    names: ['P', 'Q'],
    endedAt: null,
    ...replayLineup(s),
    beats: [
      captureBeat(s, 'Mở màn'),
      captureBeat({ ...s, weather }, 'Đổi thời tiết'),
      captureBeat({ ...s, weather, won: 0 }, 'Kết trận', 'end'),
    ],
  }
  const [decoded] = decodeReplays(encodeReplays([replay]))
  expect(decoded).toEqual(replay)
  expect(decoded.beats.map(({ board }) => weatherOf(displayBoard(board, decoded)))).toEqual([
    'clear',
    weather,
    weather,
  ])
  const malformed = JSON.parse(encodeReplays([replay]))
  malformed.replays[0].beats[1].board.weather = 'toString'
  expect(() => decodeReplays(JSON.stringify(malformed))).toThrow()
})

it('Bảng thời tiết báo lúc vào sân, thay bảng khi trời đổi và dọn hẹn giờ khi rời sân', async () => {
  vi.useFakeTimers()
  const breeze = testWeather()
  const current = ref<WeatherId>(defaultWeather)
  const still = ref(false)
  const root = document.createElement('div')
  const app = createApp({
    render: () => h(WeatherAnnouncement, { weather: current.value, still: still.value }),
  })
  app.mount(root)
  const cards = () => root.querySelectorAll('.weather-notice')
  try {
    expect(cards()).toHaveLength(1)
    expect(cards()[0].textContent).toBe('Thời tiếtTrời Quang')
    await vi.advanceTimersByTimeAsync(1000)

    current.value = breeze
    await nextTick()
    expect(cards()).toHaveLength(1)
    expect(cards()[0].textContent).toBe('Thời tiết thay đổiGió thử')
    await vi.advanceTimersByTimeAsync(1600)
    expect(cards()).toHaveLength(1)
    still.value = true
    await nextTick()
    expect(cards()[0].classList.contains('still')).toBe(true)
    await vi.advanceTimersByTimeAsync(1000)
    expect(cards()).toHaveLength(0)

    current.value = defaultWeather
    await nextTick()
    expect(cards()[0].textContent).toBe('Thời tiết thay đổiTrời Quang')
  } finally {
    app.unmount()
  }
  expect(vi.getTimerCount()).toBe(0)
})

it('Vệt gió đổi theo quân chịu bão cả khi vị trí ở mép giữ nguyên trong nhịp rơi', async () => {
  const s = initial('PB', 'LT')
  s.men[1].p = 4
  const gusting = ref<number[]>([2, 3])
  const root = document.createElement('div')
  const app = createApp({
    render: () =>
      h(Bank, {
        t: 0,
        match: { me: 0, difficulty: 'normal', bot: 'LT', s, history: [] },
        s,
        ready: [],
        targets: [],
        picks: [],
        badges: new Map(),
        landings: new Map(),
        steps: [],
        hit: [],
        gusting: gusting.value,
      }),
  })
  const wakes = () =>
    [...root.querySelectorAll('.storm-wake')].map((wake) =>
      wake.closest('[data-lane]')?.getAttribute('data-lane'),
    )
  app.mount(root)
  try {
    expect(wakes()).toEqual(['2', '3'])
    gusting.value = [1]
    await nextTick()
    expect(wakes()).toEqual(['1'])
    gusting.value = []
    await nextTick()
    expect(wakes()).toEqual([])
  } finally {
    app.unmount()
  }
})
