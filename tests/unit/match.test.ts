// @vitest-environment happy-dom
import { createApp, defineComponent, nextTick, ref } from 'vue'
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import { useMatch, restoreMatch } from '../../src/features/duel/useMatch'
import { E, start, type Match } from '../../src/features/duel/match'
import { scenario, signalScenario } from '../../studio/scenarios'
import type { Side } from '../../src/core/engine.ts'
import { relayMark } from '../../src/core/tuSac'

import { profiles } from '../../src/core/strategies'
import { read, store } from '../../src/domain/storage'
import { toast } from '../../src/domain/navigation'
import { RULES_REVISION, stoppedRulesText } from '../../src/core/skills/types'
import { spectatorKey } from '../../src/features/duel/watch'
import { trialSaveKey } from '../../src/features/trials/progress'
import Arena from '../../src/features/duel/Arena.vue'

import { desk } from '../../src/domain/desk'
import { inks } from '../../src/domain/catalog'
import arenaCss from '../../src/css/arena.css?raw'
import depthCss from '../../src/css/depth.css?raw'
import mobileCss from '../../src/css/mobile.css?raw'
import battleCss from '../../src/css/battle.css?raw'
let release = () => {}
function mount(m: Match) {
  let game!: ReturnType<typeof useMatch>
  const app = createApp(
    defineComponent({
      setup() {
        game = useMatch(m, ref<HTMLElement>())
        return () => null
      },
    }),
  )
  app.mount(document.createElement('div'))
  release = () => app.unmount()
  return game
}
beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
})
afterEach(() => {
  release()
  release = () => {}
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it.each([
  ['duel.v1', undefined, false, undefined, true],
  ['duel.v1', RULES_REVISION - 1, false, undefined, false],
  [spectatorKey, RULES_REVISION - 1, true, undefined, true],
  [trialSaveKey('don-may'), undefined, false, 'don-may', false],
] as const)(
  'Dừng ván lưu %s ở mốc %s kể cả giữa quyền đáp hay hoạt ảnh',
  (key, revision, watching, trial, playing) => {
    const s = scenario('block')
    const { rulesRevision, ...data } = s
    expect(rulesRevision).toBe(RULES_REVISION)
    toast.value = ''
    store('learn-setting', 'kept')
    store(key, {
      difficulty: 'normal',
      me: 1,
      bot: 'XP',
      trial,
      s: { ...data, ...(revision === undefined ? {} : { rulesRevision: revision }) },
      history: [],
      ...(playing ? { playing: { kind: 'allow' } } : {}),
    })
    expect(s.ask).toBe('block')
    expect(restoreMatch(watching, trial)).toBeNull()
    expect(read(key, null)).toBeNull()
    expect(read('learn-setting', '')).toBe('kept')
    expect(toast.value).toBe(stoppedRulesText)
    const stale = { ...s, rulesRevision: revision ?? 0 }
    expect(E.legal(stale)).toEqual([])
    expect(() => E.step(stale, { kind: 'allow' })).toThrow(stoppedRulesText)
  },
)

it('Giữ thời gian Đấu máy khi tải lại giữa nước kết liễu và xem lại', () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(1_500)
  try {
    const s = scenario('seal')
    s.seals[1] = 0
    const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s, history: [] }
    const game = mount(m)
    expect(game.matchTime.value).toEqual({ elapsedMs: 0, running: true })
    expect(m.timing?.startedAt).toBe(1_500)
    now.mockReturnValue(14_500)
    game.play(game.choices.value[0])
    expect(m.playing?.kind).toBe('move')
    expect(game.matchTime.value).toEqual({ elapsedMs: 13_000, running: false })
    release()

    now.mockReturnValue(40_000)
    const resumed = restoreMatch()!
    const board = mount(resumed)
    expect(resumed.playing?.kind).toBe('move')
    for (let i = 0; i < 12 && resumed.playing; i++) board.nextBeat()
    expect(resumed.s.won).toBe(0)
    expect(board.matchTime.value).toEqual({ elapsedMs: 13_000, running: false })
    board.review(s.turn)
    expect(board.replaying.value).toBe(true)
    expect(board.matchTime.value).toEqual({ elapsedMs: 13_000, running: false })
  } finally {
    now.mockRestore()
  }
})
it('Đóng giữa lúc rơi, mở lại, đi từng bước và phát lại không trừ Ấn lần hai', async () => {
  const m: Match = { difficulty: 'hard', me: 0, bot: 'LT', s: scenario('seal'), history: [] }
  const one = mount(m)
  one.play(one.choices.value[0])
  expect(one.frame.value?.fx).toBe('order')
  one.nextBeat()
  expect(one.frame.value?.fx).toBe('fall')
  release()
  const resumed = restoreMatch()!
  expect(resumed.playing?.kind).toBe('move')
  const two = mount(resumed)
  expect(two.frame.value?.fx).toBe('order')
  two.freeze()
  await vi.advanceTimersByTimeAsync(13000)
  expect(two.frame.value?.fx).toBe('order')
  for (let n = 0; n < 5; n++) two.nextBeat()
  expect(two.frame.value?.text).toContain('chọn màu phe P')
  two.nextBeat()
  expect(resumed.s.seals[1]).toBe(0)
  expect(resumed.history.length).toBe(1)
  expect(resumed.s.won).toBe(-1)
  const stable = JSON.stringify(resumed)
  two.replay()
  for (let n = 0; n < 5; n++) two.nextBeat()
  expect(two.frame.value?.text).toContain('chọn màu phe P')
  two.nextBeat()
  expect(JSON.stringify(restoreMatch())).toBe(stable)
  expect(resumed.playing).toBeUndefined()
})
it('Khôi phục đúng nhịp bão từ một lần nhường đang phát và lưu vào nhật ký', () => {
  const s = E.step(scenario('pb-edge'), { kind: 'pass' })
  const m: Match = { difficulty: 'normal', me: 1, bot: 'LT', s, history: [] }
  const one = mount(m)
  one.play(one.choices.value.find((a) => a.kind === 'pass')!)
  one.nextBeat()
  expect(one.frame.value?.fx).toBe('storm')
  release()
  const saved = restoreMatch()!
  expect(saved.playing?.kind).toBe('pass')
  const two = mount(saved)
  for (let i = 0; i < 28 && saved.playing; i++) two.nextBeat()
  expect(saved.s).toMatchObject({ won: 2, stormDraw: true })
  expect(saved.history.at(-1)?.text).toContain('Hai Vua cùng bị Bão Biển')
  const snapshot = JSON.stringify(saved)
  two.review(s.turn)
  two.nextBeat()
  expect(two.frame.value?.fx).toBe('storm')
  expect(JSON.stringify(restoreMatch())).toBe(snapshot)
})
it('Phản ứng Kháng Chỉ ở giao diện dọc không bỏ qua bước chọn Ấn', async () => {
  const m: Match = { difficulty: 'hard', me: 1, bot: 'XP', s: scenario('block'), history: [] }
  const div = document.createElement('div')
  document.body.append(div)
  const mq = vi
    .spyOn(window, 'matchMedia')
    .mockImplementation((q) => ({ matches: q.includes('max-width') }) as MediaQueryList)
  const app = createApp(Arena, { match: m })
  app.mount(div)
  release = () => {
    app.unmount()
    div.remove()
    mq.mockRestore()
  }
  const click = async (selector: string) => {
    const button = document.querySelector<HTMLButtonElement>(selector)
    expect(button).toBeTruthy()
    button!.click()
    await nextTick()
  }
  await click('.incoming-spell')
  expect(document.querySelector('dialog .ability')).toBeTruthy()
  await click('dialog .modal-close')
  await click('.tray-stop')
  expect(m.playing).toBeUndefined()
  expect(document.querySelector('.tray-commit')?.textContent).toContain('1 Ấn')
  await click('.tray-commit')
  expect(m.playing?.kind).toBe('decree')
})
it('Tải lại giữa Tiếp Kỳ giữ dấu trong chiêu, phí, hai đích và quyền chặn', () => {
  const setup = signalScenario('ts-recover')
  setup.phase = 'move'
  setup.men[3].p = 3
  const s = E.step(setup, E.legal(setup).find((a) => a.kind === 'move' && a.n === 1)!)
  const m: Match = { difficulty: 'normal', me: 0, bot: 'HT', s, history: [] }
  const game = mount(m)
  game.play(game.choices.value.find((a) => a.code === 'TS-V:2')!)
  expect(m.playing?.code).toBe('TS-V:2')
  release()

  const resumed = restoreMatch()!
  expect(resumed.playing).toMatchObject({ code: 'TS-V:2', relay: { lane: 4, position: 2 } })
  const resumedGame = mount(resumed)
  for (let i = 0; i < 12 && resumed.playing; i++) resumedGame.nextBeat()
  expect(resumed.playing).toBeUndefined()
  release()
  const saved = restoreMatch()!.s
  expect(saved.ask).toBe('block')
  expect(saved.at).toBe(1)
  expect(saved.pending).toMatchObject({
    code: 'TS-V:2',
    a: [3, 6],
    hits: [6],
    relay: { lane: 4, position: 2 },
  })
  expect(saved.men[0].n).toBe(1)
  expect(saved.men[6].known).toBe(false)
  expect(saved.tsRelayed).toBe(1)
  expect(relayMark(saved, 0)).toBeUndefined()
  const allow = E.legal(saved).find((a) => a.kind === 'allow')!
  const done = E.step(saved, allow)
  expect(done.men[0].n).toBe(1)
  expect(done.men[3].n).toBe(1)
  expect(done.men[6]).toMatchObject({ p: 5, known: true })
  expect(done.ult).toEqual(s.ult)
})
for (const me of [0, 1] as Side[])
  for (const bot of [...profiles, 'custom'] as const) {
    it(
      'Hoàn tất trận đội ghép với ' + bot + ' khi ngồi phe ' + me,
      async () => {
        const before = JSON.stringify(desk)
        vi.spyOn(Math, 'random').mockReturnValue(0.55)
        const m = start({
          me,
          bot,
          opponent:
            bot === 'custom'
              ? { name: 'Đổi bến', ids: ['TC-C', 'TC-V', 'LH-T1', 'XP-T'] }
              : undefined,
          origin: 'custom',
          ids: ['LT-V', 'LT-C', 'PB-T1', 'LH-T1'],
          hues: [1, 3, 0, 2],
          // Full Hard games for Tứ Sắc also run in the seeded league.
          difficulty: bot === 'TS' ? 'normal' : 'hard',
        })
        if (bot === 'custom') m.s = E.init(m.s.teams, m.s.teams.flat())
        const game = mount(m)
        // The fallback search yields every 5 ms. Count transitions independently
        // of CPU load, with a separate limit if a single action stops progressing.
        let rounds = 0,
          waiting = 0
        while (m.s.won === -1 && rounds < 1500) {
          const beforeStep = m.s
          if (m.s.drawWindow) {
            game.decideDraw(true)
          } else if (game.canAct.value) {
            const usable = game.choices.value.filter((a) => !['reset', 'decree'].includes(a.kind))
            const choice =
              usable.find((a) => a.kind === 'cast') ||
              usable.find((a) => a.kind === 'move' && a.i! >> 2 !== me) ||
              usable[0] ||
              game.choices.value[0]
            game.play(choice)
          } else {
            if (game.pause.value) throw Error('Máy không ra được nước')
            await vi.advanceTimersToNextTimerAsync()
          }
          if (m.s !== beforeStep) {
            rounds++
            waiting = 0
          } else if (++waiting >= 1500) throw Error('Quá lâu không có nước đi ở lượt ' + m.s.turn)
        }
        expect(m.s.won, `Sau ${rounds} nước, đang ở lượt ${m.s.turn}`).not.toBe(-1)
        expect(JSON.stringify(desk)).toBe(before)
        expect(restoreMatch()!.s).toEqual(m.s)
      },
      60000,
    )
  }

it('Màn hình dọc mở nhánh TV, xem trước đủ năm chiêu rồi mới xác nhận', async () => {
  const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('XP-THANH'), history: [] }
  const div = document.createElement('div')
  document.body.append(div)
  const mq = vi
    .spyOn(window, 'matchMedia')
    .mockImplementation((q) => ({ matches: q.includes('max-width') }) as MediaQueryList)
  const app = createApp(Arena, { match: m })
  app.mount(div)
  release = () => {
    app.unmount()
    div.remove()
    mq.mockRestore()
  }
  await nextTick()
  const click = async (selector: string) => {
    const btn = document.querySelector<HTMLButtonElement>(selector)
    expect(btn).toBeTruthy()
    btn!.click()
    await nextTick()
  }
  await click('[data-lane="0"]')
  await click('.piece-tv.available')
  expect(
    document.querySelector('.sky-window [data-form="XP-THANH"]')?.getAttribute('aria-pressed'),
  ).toBe('true')
  expect(document.querySelector('dialog .tv-tree')?.textContent).toContain('Vượt Quan')
  expect(m.s.men[0].form).toBeUndefined()
  await click('dialog .tv-info .primary')
  expect(m.playing).toMatchObject({ kind: 'promote', form: 'XP-THANH' })
})
it('Hoạt ảnh TV có thể khôi phục, phát lại và giữ bộ kỹ năng mới', () => {
  const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('LT-V-SV'), history: [] }
  const one = mount(m)
  one.play(one.choices.value.find((a) => a.kind === 'promote' && a.form === 'LT-V-SV')!)
  expect(restoreMatch()?.playing?.kind).toBe('promote')
  release()
  const resumed = restoreMatch()!
  const game = mount(resumed)
  const seen: string[] = []
  for (let k = 0; k < 12 && resumed.playing; k++) {
    if (game.frame.value) seen.push(game.frame.value.fx)
    game.nextBeat()
  }
  expect(seen).toContain('promote')
  expect(resumed.s.men[0]).toMatchObject({ form: 'LT-V-SV', f: true, n: 0 })
  const stable = JSON.stringify(resumed)
  game.replay()
  for (let k = 0; k < 12 && game.frame.value; k++) game.nextBeat()
  expect(JSON.stringify(restoreMatch())).toBe(stable)
})
function onBoard(m: Match) {
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp(Arena, { match: m })
  app.mount(host)
  release = () => {
    app.unmount()
    host.remove()
  }
  return async (selector: string) => {
    const surface = document.querySelector('dialog[open]') ?? host
    const el = surface.querySelector<HTMLElement>(selector)
    expect(el, selector).toBeTruthy()
    el!.click()
    await nextTick()
  }
}
async function closeInfo() {
  const close = document.querySelector<HTMLButtonElement>('dialog[open] .modal-close')
  expect(close).toBeTruthy()
  close!.click()
  await nextTick()
}
it('Chạm bảng tên quân sáng xem hồ sơ, chạm quân mở lệnh. Đóng hồ sơ vẫn giữ bảng lệnh trước đó', async () => {
  const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('XP-THANH'), history: [] }
  const tap = onBoard(m)
  await nextTick()
  await tap('[data-lane="0"].dv-ready .dv-unit strong')
  expect(document.querySelector('dialog .codex-title h2')?.textContent).toBe('Bá Vương')
  expect(document.querySelector('dialog .branch-tabs')).toBeTruthy()
  expect(document.querySelector('.field-pop')).toBeNull()
  await closeInfo()
  await tap('[data-lane="0"] .dv-here')
  expect(document.querySelector('.field-pop .piece-name')?.textContent).toContain('Bá Vương')
  await tap('[data-lane="1"] .dv-unit')
  expect(document.querySelector('dialog .codex-title h2')?.textContent).toBe('Thiết Kỵ')
  await closeInfo()
  expect(document.querySelector('.field-pop .piece-name')?.textContent).toContain('Bá Vương')
  expect(m.playing).toBeUndefined()
})
it('Tra hồ sơ giữa hai đích của Đồng án không thêm, xóa hay đổi thứ tự đích', async () => {
  const m: Match = {
    difficulty: 'normal',
    me: 0,
    bot: 'LT',
    s: scenario('lt-judgment'),
    history: [],
  }
  Object.assign(m.s.men[6], { known: true, f: true })
  for (const i of [2, 3, 6, 7]) m.s.men[i].p = 3
  m.s.men[3].n = 2
  m.s.men[4].f = m.s.men[4].known = false
  const tap = onBoard(m)
  await nextTick()
  await tap('[data-lane="3"] .dv-road')
  await tap('.quick-rune:nth-child(3)')
  await tap('.skill-preview-use')
  await tap('[data-lane="6"] .dv-road')
  await tap('[data-lane="6"] .dv-unit')
  expect(document.querySelector('dialog .tv-tree')).toBeTruthy()
  await closeInfo()
  expect(document.querySelector('[data-lane="6"] .lane-role')?.textContent).toContain('1 · Đẩy 2')
  await tap('[data-lane="7"] .dv-unit')
  expect(document.querySelector('dialog .tv-tree')).toBeNull()
  expect(document.querySelector('dialog .mt')?.textContent).toContain('Đội hình')
  const roster = document.querySelector('.arena-roster')!
  expect(roster.getAttribute('data-team')).toBe('Q')
  expect(roster.querySelectorAll('.insignia')).toHaveLength(4)
  expect(roster.querySelectorAll('.unseen-lane')).toHaveLength(3)
  expect(roster.querySelectorAll('.roster-gem')).toHaveLength(1)
  expect(roster.querySelector('.seen-lane')?.textContent).toContain('Xanh dương')
  await closeInfo()
  expect(document.querySelector('.tray-commit')).toBeNull()
  await tap('[data-lane="7"] .dv-road')
  await tap('[data-lane="0"] .dv-unit')
  await closeInfo()
  expect(m.s.ult[0]).toBeFalsy()
  expect(m.playing).toBeUndefined()
  await tap('.tray-commit')
  expect(m.playing).toMatchObject({ kind: 'cast', b: 2, a: [6, 7] })
})
it('Xem Vua đang nhận lệnh trước và sau khi chọn +2 Rơi đều giữ nguyên dự báo', async () => {
  const m: Match = {
    difficulty: 'normal',
    me: 0,
    bot: 'LT',
    s: scenario('seal', 'TC', 'LT'),
    history: [],
  }

  Object.assign(m.s.men[0], { p: 3, form: 'TC-A', known: true, f: true })
  m.s.cmd = 0
  const tap = onBoard(m)
  await nextTick()
  await tap('[data-lane="0"] .dv-unit')
  expect(document.querySelector('dialog .sky-map')?.textContent).toContain('Trấn Vương')
  await closeInfo()
  expect(document.querySelector('.field-confirm')).toBeNull()
  await tap('.dv-chasm [data-drop="0"]')
  await tap('[data-lane="0"] .dv-unit')
  await closeInfo()
  expect(document.querySelector('.tray-outcome')?.textContent).toContain('Thoái Vị')
  expect(m.playing).toBeUndefined()
  await tap('.tray-commit')
  expect(m.playing).toMatchObject({ kind: 'move', i: 0, n: 2 })
})
it('Đọc hồ sơ khi chờ Kháng Chỉ không cho qua, không tốn Ấn và không rời quyền đáp', async () => {
  const m: Match = { difficulty: 'hard', me: 1, bot: 'XP', s: scenario('block'), history: [] }
  const tap = onBoard(m)
  await nextTick()
  const before = JSON.stringify(m.s)
  await tap('.dv-local [data-lane="4"] .dv-unit')
  expect(document.querySelector('dialog .codex-title h2')?.textContent).toBe('Nhân Vương')
  await closeInfo()
  expect(JSON.stringify(m.s)).toBe(before)
  expect(m.playing).toBeUndefined()
  expect(document.querySelector('.tray-stop')).toBeTruthy()
})
it('Dùng Vương Lệnh từ cầu, sửa đích và xác nhận đúng một lần', async () => {
  const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('XP-THANH'), history: [] }
  const select = onBoard(m)
  await nextTick()
  await select('[data-lane="0"]')
  await select('.quick-rune.usable')
  await select('.skill-preview-use')
  await select('[data-lane="1"]')
  expect(document.querySelector('[data-lane="1"] .ghost-step')).toBeTruthy()
  await select('.tray-back')
  expect(document.querySelector('.ghost-step')).toBeNull()
  expect(m.s.orders[0]).toBeFalsy()
  await select('[data-lane="2"]')
  expect(m.playing).toBeUndefined()
  await select('.tray-commit')
  expect(m.playing).toMatchObject({ kind: 'cast', code: 'XP-V94:0', i: -1, a: [2] })
})
it('Chạm đúng ô hoặc mép Vực chỉ dự báo đến khi chốt', async () => {
  const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('seal'), history: [] }
  m.s.men[4].p = 3
  const select = onBoard(m)
  await nextTick()
  expect(document.querySelector('[data-lane="4"] .edge-drop')).toBeNull()
  expect(
    document.querySelector('[data-lane="4"] .dv-step:nth-child(5) .step-mark')?.textContent,
  ).toBe('+1')
  expect(document.querySelector('.dv-chasm [data-drop="4"]')?.textContent).toContain('+2 Rơi')
  await select('[data-lane="4"] .has-step')
  expect(document.querySelector('.tray-commit')?.textContent).toContain('1 bước')
  await select('.dv-chasm [data-drop="4"]')
  expect(document.querySelector('.tray-outcome')?.textContent).toContain('phe P')
  expect(m.playing).toBeUndefined()
  await select('.tray-commit')
  expect(m.playing).toMatchObject({ kind: 'move', i: 4, n: 2 })
})
it('Dự báo thoái vị ngay khi chọn +2 Rơi cho Vua TV1 còn Ấn', async () => {
  const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('seal'), history: [] }
  Object.assign(m.s.men[4], { form: 'LT-V-SV', f: true, known: true, p: 3, n: 3 })
  const select = onBoard(m)
  await nextTick()
  await select('.dv-chasm [data-drop="4"]')
  expect(document.querySelector('.tray-outcome')?.textContent).toContain('Thoái Vị')
  expect(document.querySelector('.tray-outcome')?.textContent).toContain('Giữ 3 Lực')
  expect(m.s.men[4]).toMatchObject({ form: 'LT-V-SV', n: 3 })
  expect(m.s.seals[1]).toBe(1)
})
it('Đổi hiệu ứng nhẹ giữ nguyên nước đang chọn và nhớ chế độ khi mở lại', async () => {
  const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('seal'), history: [] }
  store('duel-lite', false)
  const select = onBoard(m)
  await nextTick()
  await select('.dv-chasm [data-drop="4"]')
  await select('.battle-tools .lite-toggle')
  expect(document.querySelector('.dv-arena.dv-lite')).toBeTruthy()
  expect(document.querySelector('.tray-commit')).toBeTruthy()
  expect(m.playing).toBeUndefined()
  release()
  onBoard(m)
  await nextTick()
  expect(document.querySelector('.battle-tools .lite-toggle')?.getAttribute('aria-pressed')).toBe(
    'true',
  )
})
it.each([false, true])(
  'Giữ màu từng ô lúc dự báo và khi quân đáp xuống (giao diện nhẹ %s)',
  async (lite) => {
    const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('seal'), history: [] }
    m.s.men[4].p = 2
    const select = onBoard(m)
    await nextTick()
    const sheet = document.createElement('style')
    sheet.textContent = [arenaCss, depthCss, mobileCss, battleCss].join('\n')
    document.head.append(sheet)
    try {
      const board = document.querySelector<HTMLElement>('.dv-arena')!
      board.classList.toggle('dv-lite', lite)
      const floors = () =>
        Array.from(board.querySelectorAll<HTMLElement>('[data-lane="4"] .dv-step'), (el) => {
          const css = getComputedStyle(el)
          return [el.style.getPropertyValue('--tile'), css.backgroundColor, css.backgroundImage]
        })
      const initial = floors()
      expect(initial.map(([tile]) => tile)).toEqual([...inks, inks[0]])
      await select('[data-lane="4"] .has-step')
      expect(floors()).toEqual(initial)
      await select('.tray-commit')
      await select('.battle-tools .beat-next')
      expect(floors()).toEqual(initial)
    } finally {
      sheet.remove()
    }
  },
)

it('Di chuyển dùng lại quân trên cầu và bỏ dự báo khi chạy hoạt ảnh', async () => {
  const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('seal'), history: [] }
  m.s.men[4].p = 2
  const select = onBoard(m)
  await nextTick()
  const lane = '[data-lane="4"]'
  const piece = document.querySelector(lane + ' .dv-man')
  expect(piece).toBeTruthy()
  await select(lane + ' .has-step')
  expect(document.querySelector(lane + ' .ghost-step')).toBeTruthy()
  await select('.tray-commit')
  await select('.battle-tools .beat-next')
  expect(document.querySelector(lane + ' .dv-step:nth-child(4) .dv-man') === piece).toBe(true)
  expect(document.querySelector(lane + ' .ghost-step')).toBeNull()
  expect(document.querySelector(lane + ' .has-step')).toBeNull()
})

it('Đổi góc nhìn sang Q thì nút rơi nằm ở đầu cầu bên phải và chỉ cho +1 từ mép', async () => {
  const m: Match = { difficulty: 'normal', me: 1, bot: 'XP', s: scenario('seal'), history: [] }
  m.s.at = m.s.who = 1
  const select = onBoard(m)
  await nextTick()
  const drop = '.dv-chasm .drop-slot:last-child [data-drop="4"]'
  expect(document.querySelector(drop)?.textContent).toContain('+1 Rơi')
  expect(document.querySelector('[data-lane="4"] .has-step')).toBeNull()
  await select(drop)
  expect(document.querySelector(drop)?.getAttribute('aria-pressed')).toBe('true')
  expect(m.playing).toBeUndefined()
  await select('.tray-commit')
  expect(m.playing).toMatchObject({ kind: 'move', i: 4, n: 1 })
})
it('Chạm Vua rồi Thăng Vị ngay tại quân, có thể hủy và đổi nhánh trước khi chốt', async () => {
  const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('XP-THANH'), history: [] }
  const tap = onBoard(m)
  await nextTick()
  expect(document.querySelector('.dv-sidebar,.dd-actions,.field-pop')).toBeNull()
  await tap('[data-lane="0"] .dv-here')
  await tap('.piece-tv')
  await tap('[data-form="XP-THANH"]')
  expect(document.querySelector('dialog .codex-title h2')?.textContent).toContain('Phá Quan Vương')
  expect(document.querySelector('dialog .sky-map [data-form="XP-THANH"]')?.textContent).not.toMatch(
    /Thánh Vương|TV1/,
  )
  expect(document.querySelector('dialog .codex-title small')?.textContent).toContain('Thánh Vương')
  expect(document.querySelector('.sky-commit')?.textContent).toContain('3 Lực')
  await tap('[data-form="XP-THAN"]')
  expect(document.querySelector('.sky-commit button:disabled')).toBeTruthy()
  expect(document.querySelector('.sky-condition')?.textContent).toContain('hai Tướng')
  await tap('.sky-window .modal-close')
  expect(m.playing).toBeUndefined()
  expect(m.s.men[0].n).toBe(3)
  await tap('.piece-tv')
  await tap('[data-form="XP-THANH"]')
  await tap('.sky-commit button')
  expect(document.querySelector('dialog')).toBeNull()
  expect(m.playing).toMatchObject({ kind: 'promote', form: 'XP-THANH' })
})
it('Chạm cầu trục xuất để Quy Nguyên ngay trên sân, không tiêu Ấn khi hủy', async () => {
  const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('qn'), history: [] }
  const tap = onBoard(m)
  await nextTick()
  const seals = m.s.seals[0]
  expect(document.querySelector('[data-lane="1"].in-exile .dv-out .zone-mark')).toBeTruthy()
  await tap('[data-lane="1"] .dv-out')
  await tap('.piece-rites button')
  expect(document.querySelector('.tray-commit')?.textContent).toContain('QN')
  expect(document.querySelector('[data-lane="1"] .dv-out')).toBeNull()
  expect(document.querySelector('[data-lane="1"] .ghost-step')).toBeTruthy()
  await tap('.pop-close')
  expect(document.querySelector('[data-lane="1"].in-exile .dv-out')).toBeTruthy()
  expect(m.s.seals[0]).toBe(seals)
  await tap('[data-lane="1"] .dv-out')
  await tap('.piece-rites button')
  await tap('.tray-commit')
  expect(m.playing).toMatchObject({ kind: 'reset', i: 1 })
})
it('Từ Vực chọn Tiễn tướng. Nhường vẫn nằm ngay trong Vực sau khi đóng', async () => {
  const m: Match = { difficulty: 'normal', me: 0, bot: 'LT', s: scenario('missing'), history: [] }
  const tap = onBoard(m)
  await nextTick()
  expect(document.querySelector('[data-lane="1"].at-rift .dv-out .zone-mark')).toBeTruthy()
  expect(document.querySelector('[data-lane="1"] .dv-out')?.textContent).toContain('Vực')
  await tap('[data-lane="1"] .dv-out')
  expect(document.querySelector('.piece-rites')?.textContent).toContain('Tiễn tướng')
  await tap('.pop-close')
  await tap('.dv-chasm .tray-pass')
  expect(m.playing).toMatchObject({ kind: 'pass' })
})
it('Chọn Đồng án, chọn hai đích và xác nhận trên bàn, không cần mở danh sách', async () => {
  const m: Match = {
    difficulty: 'normal',
    me: 0,
    bot: 'LT',
    s: scenario('lt-judgment'),
    history: [],
  }
  for (const i of [2, 3, 6, 7]) m.s.men[i].p = 3
  m.s.men[3].n = 2
  m.s.men[4].f = m.s.men[4].known = false
  const tap = onBoard(m)
  await nextTick()
  await tap('[data-lane="3"]')
  await tap('.quick-rune:nth-child(3)')
  await tap('.skill-preview-use')
  await tap('[data-lane="6"]')
  expect(document.querySelector('.tray-commit')).toBeNull()
  await tap('[data-lane="7"]')
  expect(document.querySelectorAll('.drop-preview')).toHaveLength(1)
  expect(document.querySelector('dialog')).toBeNull()
  await tap('.tray-commit')
  expect(m.playing).toMatchObject({ kind: 'cast', b: 2, a: [6, 7] })
})

it('Máy Q giữ bản xếp riêng khi đội trong kho bị sửa, chạy được trên luồng chính', async () => {
  const ids = ['TC-C', 'XP-T', 'LT-V', 'LH-T1']
  const opponent = { name: 'Đội Q', ids: ids.slice() }
  const setup = {
    bot: 'custom',
    me: 0,
    opponent,
    ids: ['TC-V', 'TC-S', 'LT-C', 'XP-G'],
    hues: [0, 1, 2, 3],
    difficulty: 'easy',
    origin: 'custom',
  } as const
  const m = start({ ...setup, ids: [...setup.ids], hues: [...setup.hues] })
  opponent.ids[1] = 'XP-K'
  expect(m.s.teams[1]).toEqual(ids)
  expect(
    m.s.men
      .slice(4)
      .map((u) => u.id)
      .sort(),
  ).toEqual(ids.slice().sort())
  const game = mount(m)
  await vi.advanceTimersByTimeAsync(150)
  expect(game.frame.value?.action?.kind).toBe('open')
  expect(restoreMatch()?.botName).toBe('Đội Q')
  expect(restoreMatch()?.s.teams[1]).toEqual(ids)
  expect(() =>
    start({
      ...setup,
      opponent: { ...opponent, ids: ['TC-C', 'XP-T', 'LT-V', 'bad'] },
      ids: [...setup.ids],
      hues: [...setup.hues],
    }),
  ).toThrow(/hiệu ứng/)
})
