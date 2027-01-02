// @vitest-environment happy-dom
import type { Battle } from '../../src/features/pvp/protocol'
import type { Online } from '../../src/features/pvp/useRoom'
import { replayArena } from '../../src/core/replay'
import { TU_SAC_REVISION } from '../../src/core/skills/types'
import { createApp, ref, shallowRef, nextTick, type App, type ShallowRef } from 'vue'
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import { E, specificCaption, type Frame, type Match } from '../../src/features/duel/match'
import { restoreMatch } from '../../src/features/duel/useMatch'
import { beatDuration } from '../../src/features/duel/effects'
import { framesFrom, perform, recordAction, trimRecording } from '../../src/features/duel/recording'
import {
  playerDecision,
  rivalDecision,
  forecastMove,
  commandText,
  responses,
  passLabel,
} from '../../src/features/duel/prompts'
import { roleBadges } from '../../src/features/duel/targeting'
import { initial, scenario, type Preset } from '../../studio/scenarios'
import { prefix } from '../../src/domain/storage'
import road from '../fixtures/v47-van-ma.json'
import Arena from '../../src/features/duel/Arena.vue'
let app: App | undefined
function game(id: Preset): Match {
  return {
    s: scenario(id),
    me: id === 'block' ? 1 : 0,
    bot: id === 'block' ? 'XP' : 'LT',
    history: [],
    difficulty: 'normal',
  }
}
async function mount(m: Match) {
  app = createApp(Arena, { match: m })
  app.mount('#app')
  await nextTick()
}
const get = (s: string) => document.querySelector<HTMLElement>(s)
const text = (s: string) => get(s)?.textContent
async function tap(s: string) {
  const el = get(s)
  expect(el, s).toBeTruthy()
  el!.click()
  await nextTick()
}
async function useSkill(selector: string) {
  await tap(selector)
  await tap('.skill-preview-use')
}
beforeEach(() => {
  document.body.innerHTML = '<main><div id="app"></div></main>'
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
})
afterEach(() => {
  app?.unmount()
  app = undefined
  document.body.replaceChildren()
  vi.useRealTimers()
})
it('Phân biệt chuyển quyền, cú chính, lượt sau và cho qua theo bước thật của luật', () => {
  const s = game('XP-B').s
  for (const phase of ['pre', 'post'] as const)
    for (const pass of [false, true]) {
      const before = { ...s, pass, phase }
      const result = E.step(before, { kind: 'pass' })
      expect(passLabel(before)).toBe(
        result.turn > s.turn ? 'Sang lượt' : result.phase === 'move' ? 'Đẩy chính' : 'Nhường quyền',
      )
    }
  expect(passLabel(game('block').s)).toBe('Cho qua')
})
it('Bơi né gắn hoạt ảnh và huy hiệu vào đúng ô, giữ huy hiệu khi tải lại nhịp đã xử lý', async () => {
  const m = game('lh-flood')
  const order = E.legal(m.s).find((a) => a.code === 'LH-V:0')!
  m.s = E.step(E.step(m.s, order), { kind: 'allow' })
  const pass = { kind: 'pass' } as const
  m.s = E.step(E.step(m.s, pass), pass)
  const attack = E.legal(m.s).find((a) => a.code === 'LT-V:1' && a.a[0] === 2)!
  m.s = E.step(m.s, attack)
  await mount(m)

  const cell = '[data-lane="2"] .dv-here'
  expect(get('.swim-mark')).toBeNull()
  await tap('.reply-swim')
  expect(get(cell + ' .swim-wake')).toBeTruthy()
  expect(get(cell + ' .swim-mark.arriving')).toBeTruthy()
  expect(document.querySelectorAll('.swim-mark')).toHaveLength(1)

  await vi.advanceTimersByTimeAsync(2500)
  expect(get('.swim-wake')).toBeNull()
  expect(get(cell + ' .swim-mark')).toBeTruthy()
  expect(get('[data-lane="2"] .dv-road')?.getAttribute('aria-label')).toContain('Vừa Bơi né')
  const saved = restoreMatch()!
  expect(saved.s.men[2]).toMatchObject({ p: 2, swam: true, f: false })
  app!.unmount()
  await mount(saved)
  expect(get(cell + ' .swim-mark:not(.arriving)')).toBeTruthy()
  expect(get('.swim-wake')).toBeNull()
})
it('Giữ dấu lệnh ngay cả khi mở bảng chiêu và nêu đúng đích của Chọc thủng', async () => {
  const m = game('XP-B')
  m.s.turn = 19
  m.s.cmd = 2
  m.s.men.forEach((u, i) => {
    if (i >= 4) u.p = 4
  })
  await mount(m)
  expect(text('.turn-seal')).toContain('Lượt 19')
  expect(text('.turn-seal')).toContain('Bạn · Ra chiêu')
  expect(text('.turn-command')).toContain('P · Xanh dương · Giáo úy')
  await tap('[data-lane="0"] .dv-here')
  expect(text('.fixed-command .dv-color')).toContain('P · Xanh dương')
  expect(get('.field-pop.skill-menu .piece-skills')).toBeTruthy()
  expect(text('.quick-rune:nth-child(2) .rune-lock')).toContain('ô 1–3')
  await tap('.quick-rune:nth-child(2)')
  expect(text('dialog')).toContain('Chọc thủng')
  expect(text('.skill-preview-lock')).toContain('ô 1–3')
  expect(get('.skill-preview-use:disabled')).toBeTruthy()
  expect(get('dialog .rune-row')).toBeNull()
})
it.each([0, 1] as const)('Thanh tên báo quyền mở màn Q trong Đấu máy ở ghế %s', async (me) => {
  const m = game('open')
  m.me = me
  await mount(m)
  expect(get('.dv-bank[data-phe="0"] .bank-turn')).toBeNull()
  expect(get('.dv-bank[data-phe="1"] .dv-bankhead')?.dataset.turn).toBe(me === 1 ? 'you' : 'active')
  expect(text('.dv-bank[data-phe="1"] .bank-turn-full')).toBe(
    me === 1 ? 'Đến lượt bạn' : 'Đến quyền',
  )
  expect(text('.dv-bank[data-phe="1"] .bank-turn-short')).toBe(me === 1 ? 'Lượt mình' : 'Lượt địch')
})
it('Đếm lượt hồi trong thẻ Gọi Bão và Dựng Phong Kỳ trên sân', async () => {
  const m = game('pb-recall')
  const pass = { kind: 'pass' } as const
  m.s = E.step(E.step(m.s, pass), pass)
  m.s = E.step(E.step(m.s, { kind: 'reset', i: 0 }), pass)
  m.s.men[1].n = 0
  await mount(m)

  expect(get('.battle-crown .world-badge')?.getAttribute('aria-label')).toBe('Thế giới')
  for (const [lane, tier, skill] of [
    [0, 1, 'Gọi Bão'],
    [1, 4, 'Dựng Phong Kỳ'],
  ] as const) {
    await tap('[data-lane="' + lane + '"] .dv-here')
    const rune = '.quick-rune:nth-child(' + tier + ')'
    expect(text(rune)).toContain(skill)
    expect(text(rune + ' .rune-lock')).toBe('Còn 2 lượt hồi')
    await tap(rune)
    expect(text('dialog .ability')).toContain(skill)
    expect(text('dialog .skill-preview-lock')).toContain('Còn 2 lượt hồi')
    await tap('dialog .modal-close')
  }
})
it('Dự kiến rơi không suy ra quân ẩn hoặc áp lệnh lên cầu không hợp lệ', () => {
  const { s } = game('seal')
  const a = E.legal(s)[0]
  if (a.kind !== 'move') throw Error()
  const before = forecastMove(s, 0, a)
  expect(before.next).toBe('Chọn màu phe P')
  expect(before.detail).toBe('')
  expect(commandText(s, 0)).not.toContain('Vua Gương')
  s.men[4].id = 'LT-P'
  expect(forecastMove(s, 0, a)).toEqual(before)
  const fallback = game('missing').s
  expect(commandText(fallback, 0)).toContain('Chọn màu phe Q')
  fallback.men[1].p = 0
  expect(commandText(fallback, 0)).toContain('Kỵ binh')
})
it.each([
  [1, 1, 5, 'P · Xanh nhạt', 'Q'],
  [2, 6, 6, 'Q · Xanh dương', 'P'],
] as const)(
  'Dự báo +%i mở cầu phe đối diện khi quân nhận lệnh vắng',
  (n, i, position, missing, side) => {
    const s = initial()
    Object.assign(s, { phase: 'move', at: 0, who: 0, cmd: 0 })
    s.men[i].p = position
    const a = E.legal(s).find((a) => a.kind === 'move' && a.i === 0 && a.n === n)
    if (a?.kind !== 'move') throw Error('Thiếu cú chính')
    const next = 'Chọn màu phe ' + side
    expect(forecastMove(s, 0, a)).toMatchObject({ detail: missing + ' vắng quân', next })
    expect(commandText(E.step(s, a), 0)).toBe('Lệnh kế · ' + next)
  },
)
it('Xem +1 và +2 đổi cả ô đáp lẫn lệnh tại vị trí xác nhận', async () => {
  const m = game('seal')
  m.s.men[4].p = 2
  await mount(m)
  await tap('[data-lane="4"] .dv-step:nth-child(4)')
  expect(text('.preview-row')).toContain('Ô 3 · Hồng')
  expect(text('.preview-row')).toContain('P · Hồng')
  await tap('[data-lane="4"] .dv-step:nth-child(5)')
  expect(text('.preview-row')).toContain('Ô 4 · Vàng')
  expect(text('.preview-row')).toContain('Q · Vàng')
  expect(m.playing).toBeUndefined()
})
it('Đích tự chọn không bị xóa khi chạm lại, bấm lùi hoặc mở hồ sơ', async () => {
  const m = game('XP-B')
  await mount(m)
  await tap('[data-lane="2"] .dv-road')
  await useSkill('.quick-rune.usable')
  expect(text('[data-lane="6"] .lane-role')).toContain('Đã chọn')
  await tap('[data-lane="6"] .dv-road')
  await tap('.tray-back')
  expect(get('.tray-commit')).toBeTruthy()
  expect(m.playing).toBeUndefined()
  await tap('.tray-commit')
  expect(m.playing).toMatchObject({ kind: 'cast', a: [6] })
})
it('Vai trò trên cầu đi theo thứ tự chọn của Tách trận', async () => {
  const m = game('XP-B')
  Object.assign(m.s.men[0], { form: 'XP-B', known: true, f: true })
  await mount(m)
  await tap('[data-lane="0"] .dv-road')
  await useSkill('.quick-rune.usable')
  expect(text('[data-lane="4"] .lane-role')).toContain('1 · Lùi')
  await tap('[data-lane="4"] .dv-road')
  expect(text('[data-lane="5"] .lane-role')).toContain('2 · Đẩy')
  await tap('[data-lane="5"] .dv-road')
  expect(get('.tray-commit')).toBeTruthy()
  await tap('.tray-back')
  expect(get('.tray-commit')).toBeNull()
  expect(get('.action-dock')).toBeTruthy()
  expect(roleBadges(undefined, [], [], false).size).toBe(0)
})
it('Chiêu đang tới đi kèm đích, tất cả cách đáp hợp lệ và báo Ấn cuối trước khi tiêu', async () => {
  const m = game('block')
  m.s.seals[1] = 1
  m.s.men[5].n = 3
  await mount(m)
  expect(text('.turn-seal')).toContain('Phá thế')
  expect(text('.response-bar')).toContain('Nhân Vương')
  const guards = responses(E.legal(m.s))
  expect(guards.length).toBeGreaterThan(1)
  expect(document.querySelectorAll('.reply-guard')).toHaveLength(guards.length)
  await useSkill('.reply-guard')
  expect(get('.tray-commit')).toBeTruthy()
  await tap('.tray-close')
  await tap('.response-bar .tray-stop')
  expect(text('.last-seal')).toContain('Ấn cuối')
  expect(text('.last-seal')).toContain('Vua rơi sẽ thua')
  await tap('.tray-close')
  expect(m.s.seals[1]).toBe(1)
  expect(m.playing).toBeUndefined()
})
it('Tắt tiếng từ sân, nhịp quan trọng có thời gian đọc ở tốc độ cao', async () => {
  await mount(game('XP-B'))
  await tap('.quick-sound')
  expect(get('[aria-label="Bật âm"]')).toBeTruthy()
  expect(localStorage.getItem(prefix + 'duel-silent')).toBe('true')
  for (const fx of ['cast', 'demote', 'seal', 'order']) {
    expect(beatDuration({ fx, text: 'Lượt sau chọn màu phe P' }, 2.5)).toBeGreaterThanOrEqual(1000)
  }
  expect(beatDuration({ fx: 'travel', text: '' }, 2.5)).toBeLessThan(500)
})
it('Đọc lại từ lượt trước tới nước rơi sau khi mở lại ván. Không tiêu lại Ấn, không thấy trước quân ẩn', async () => {
  const m = game('seal')
  m.s.turn = 18
  await mount(m)
  await tap('.edge-drop')
  await tap('.tray-commit')
  for (let j = 0; j < 12 && m.playing; j++) await tap('.beat-next')
  const saved = restoreMatch()!
  expect(saved.recording?.length).toBe(1)
  expect(saved.history[0].beat).toBe(0)
  expect(saved.s.seals[1]).toBe(0)
  app!.unmount()
  app = undefined
  document.body.innerHTML = '<main><div id="app"></div></main>'
  await mount(saved)
  const before = JSON.stringify(saved)
  await tap('[aria-label="Diễn biến"]')
  await tap('.turn-strip button')
  expect(text('.turn-seal')).toContain('Lượt 18')
  expect(text('[data-lane="4"] .dv-unit')).toContain('Quân ẩn')
  expect(get('.beat-prev')?.hasAttribute('disabled')).toBe(true)
  await tap('.beat-next')
  await tap('.beat-prev')
  await tap('.exit-review')
  expect(JSON.stringify(saved)).toBe(before)
  expect(JSON.stringify(restoreMatch())).toBe(before)
})
it('Có thể nhảy từ đầu một lượt qua lượt kế, đến đúng nước, và cắt lượt cũ an toàn', () => {
  const m = game('XP-B')
  m.s.turn = 18
  for (let j = 0; j < 10; j++) {
    const action = E.legal(m.s).find((a) => a.kind === (m.s.phase === 'move' ? 'move' : 'pass'))!
    const beat = recordAction(m, action)
    if (action.kind === 'move') m.history.push({ t: m.s.at, turn: m.s.turn, beat, text: 'Đẩy' })
    m.s = E.step(m.s, action)
  }
  expect(framesFrom(m, 18)[0].fx).toBe('pass')
  expect(framesFrom(m, 18).at(-1)?.state.turn).toBe(19)
  expect(framesFrom(m, 19, 2)[0].fx).toBe('order')
  m.history.shift()
  trimRecording(m)
  expect(framesFrom(m, 18)).toHaveLength(0)
  expect(framesFrom(m, 19)[0].fx).toBe('pass')
})

it('Phát lại 153 thao tác và cả hai lần Vạn mã khớp với từng nhịp khi đấu', () => {
  const p = ['XP-V', 'XP-T', 'LT-H', 'TC-S'],
    q = ['XP-V', 'XP-T', 'XP-G', 'XP-K']
  const m = { ...game('XP-B'), s: E.init([p, q], [...p, ...q]) }
  delete m.s.xpRules
  const expected: string[] = []
  let start15 = -1
  for (const event of road) {
    const a = E.legal(m.s).find((t) => JSON.stringify(t) === JSON.stringify(event))!
    if (m.s.turn === 15 && start15 === -1) start15 = expected.length
    recordAction(m, a)
    m.s = E.step(m.s, a, [], (s, text, fx) => expected.push([s.turn, fx, text].join('/')))
  }
  const saved = JSON.parse(JSON.stringify(m)) as Match
  const from = (n: number) =>
    framesFrom(saved, n).map((f) => [f.state.turn, f.fx, f.text].join('/'))
  expect(from(1)).toEqual(expected)
  expect(start15).toBeGreaterThan(0)
  expect(from(15)).toEqual(expected.slice(start15))
  expect(saved).toEqual(JSON.parse(JSON.stringify(m)))
})

for (const own of [false, true])
  it(own ? 'Tự tiễn Vua phải xác nhận' : 'Tiễn Vua địch chỉ khi chắc chắn hết đường', async () => {
    const m = game('seal'),
      i = own ? 0 : 4
    m.s.cmd = i
    m.s.seals[i >> 2] = 0
    m.s.men[i].p = 4
    await mount(m)
    expect(text('dialog.farewell .last-send')?.trim()).toBe(
      own ? 'Tự tiễn Vua' : 'Tiễn Vua đối thủ',
    )
    expect(text('dialog.farewell')).toContain(own ? 'bạn sẽ thua' : 'bạn sẽ thắng')
    expect(text('dialog.farewell')).not.toContain('Vua Gương')
    await tap('.last-back')
    expect(get('dialog.farewell')).toBeNull()
    expect(text('.edge-drop')).toContain('Tiễn Vua')
    expect(get('.edge-drop.last-drop .rift-mark')).toBeTruthy()
    expect(m.playing).toBeUndefined()
    await tap('.edge-drop')
    await tap('.last-send')
    expect(get('dialog.farewell')).toBeNull()
    expect(m.playing).toMatchObject({ kind: 'move', i, n: 1 })
    await vi.advanceTimersByTimeAsync(11000)
    expect(m.s.won).toBe(own ? 1 : 0)
    expect(m.s.men[i].p).toBe(6)
    expect(m.history).toHaveLength(1)
    expect(get('.final-banner')?.dataset.result).toBe(own ? 'loss' : 'win')
    expect(framesFrom(m, m.s.turn).filter((f) => f.farewell)).toHaveLength(1)
  })
it('Vua sát mép còn Ấn dùng nút Rơi thường', async () => {
  await mount(game('seal'))
  expect(get('.farewell')).toBeNull()
  expect(text('.edge-drop')).toContain('Rơi')
})
it('Máy xem máy không bị hộp Tiễn Vua giữ lại', async () => {
  const m = game('seal')
  m.nearBot = { bot: 'XP', difficulty: 'normal' }
  m.s.seals[1] = 0
  await mount(m)
  expect(get('.farewell')).toBeNull()
})

for (const [watching, actor] of [
  [false, 1],
  [true, 0],
  [true, 1],
] as const)
  for (const own of [true, false]) {
    it(`${watching ? 'Máy đấu máy' : 'Đấu máy'} · máy ${actor ? 'Q' : 'P'} ${own ? 'tự tiễn Vua' : 'tiễn Vua đối thủ'} rồi tự kết trận`, async () => {
      const m = game('seal'),
        i = 4 * (own ? actor : 1 - actor)
      m.s.at = m.s.who = actor
      m.s.cmd = i
      m.s.seals = [0, 0]
      m.s.men[i].p = 4
      if (watching) m.nearBot = { bot: 'XP', difficulty: 'normal' }
      await mount(m)
      await vi.advanceTimersByTimeAsync(200)
      expect(get('dialog.farewell')).toBeNull()
      expect(text('.auto-farewell h2')?.trim()).toBe(own ? 'Tự tiễn Vua' : 'Tiễn Vua')
      expect(get('.auto-farewell')!.classList.contains('own')).toBe(own)
      expect(get('.auto-farewell button')).toBeNull()
      expect(text('.auto-outcome')).toContain(watching ? 'Máy ' + (actor ? 'Q' : 'P') : 'Máy')
      await vi.advanceTimersByTimeAsync(2200)
      expect(get('.auto-farewell')).toBeNull()
      expect(get(own ? '.last-dusk' : '.last-dawn')).toBeTruthy()
      await vi.advanceTimersByTimeAsync(12000)
      expect(m.s.won).toBe(1 - (i >> 2))
      expect(m.history).toHaveLength(1)
      expect(get('.final-banner')).toBeTruthy()
      if (watching && actor === 0 && own) {
        const final = JSON.stringify(m)
        await tap('.final-replay')
        await tap('.play-turn')
        await vi.advanceTimersByTimeAsync(5000)
        expect(text('.auto-farewell .auto-outcome')).toContain('Máy P')
        await tap('.beat-next')
        expect(get('.last-dusk')).toBeTruthy()
        await tap('.beat-prev')
        expect(get('.auto-farewell.own')).toBeTruthy()
        await tap('.exit-review')
        expect(get('.auto-farewell')).toBeNull()
        expect(JSON.stringify(m)).toEqual(final)
      }
    })
  }

it('PvP ưu tiên câu hỏi đang chờ trước giai đoạn của lượt', () => {
  const s = game('block').s
  expect(rivalDecision(s).title).toBe('Đáp chiêu')
  expect(rivalDecision({ ...s, ask: 'fork' }).detail).toContain('quân chịu đẩy')
  expect(rivalDecision({ ...s, ask: 'gift' }).detail).toContain('nhận 1 Lực')
  s.ask = ''
  expect(rivalDecision({ ...s, phase: 'open' }).detail).toContain('màu mở màn')
  expect(rivalDecision({ ...s, phase: 'move' }).detail).toContain('đẩy chính')
  expect(rivalDecision({ ...s, phase: 'pre', at: 1, who: 0, pass: false }).detail).toContain(
    'chen chiêu',
  )
  expect(rivalDecision({ ...s, phase: 'post', pass: true }).detail).toContain('kết thúc đợt')
})
it.each(['block', 'move'] as const)(
  'PvP báo đúng bước %s, vẫn ưu tiên trạng thái mạng và tạm dừng',
  async (phase) => {
    const match = game('block')
    match.me = 0
    if (phase === 'move') {
      match.s = game('XP-B').s
      match.s.phase = 'move'
      match.s.at = match.s.who = 1
    }
    const status = await mountOnline(match)
    expect(text('.turn-meta strong')).toBe(
      phase === 'block' ? 'Đối thủ · Đáp chiêu' : 'Đối thủ · Cú chính',
    )
    if (phase === 'block') {
      expect(text('.incoming-spell')).toContain('Phá thế')
      expect(text('.waiting-cue')).toBe('Chờ đáp chiêu')
      expect(get('.reply-choices')).toBeNull()
    } else {
      expect(text('.dv-caption')).toContain('tính cú đẩy chính')
      const before = JSON.stringify(match.s)
      await tap('.turn-banner[data-kind="wait"]')
      expect(text('.turn-report')).toContain('Đối thủ · Cú chính')
      await tap('.report-return')
      expect(JSON.stringify(match.s)).toBe(before)
    }
    status.value = 'Đối thủ mất kết nối'
    await nextTick()
    expect(text('.turn-meta strong')).toBe(status.value)
    expect(get('.waiting-cue')).toBeNull()
    status.value = ''
    await nextTick()
    await tap('[aria-label="Tùy chọn trận"]')
    await tap('.opt-exit .opt-hold')
    expect(text('.turn-meta strong')).toBe('Tạm dừng')
    expect(get('[data-waiting]')).toBeNull()
  },
)

async function mountOnline(
  match: Match,
  play?: Frame[],
  onBattle?: (battle: ShallowRef<Battle>) => void,
) {
  const status = ref('')
  const cell = shallowRef<Battle>({
    s: match.s,
    choices: match.s.at === match.me ? E.legal(match.s) : [],
    events: [],
    history: [],
    continuing: false,
    farewell: false,
  })
  const online = {
    battle: cell,
    room: shallowRef({
      seat: match.me,
      first: 0,
      round: 1,
      seats: ['Minh', 'Hạ'],
      again: [false, false],
    }),
    social: shallowRef({ now: 0, events: [], count: 0 }),
    status,
    muted: ref(false),
    offline: ref(false),
    busy: ref(false),
    peer: ref(true),
    cooled: ref(true),
  } as unknown as Online
  app = createApp(Arena, { match, online })
  app.mount('#app')
  await nextTick()

  if (play) {
    cell.value = { ...cell.value, events: [{ id: 1, frames: play }] }
    await nextTick()
  }
  onBattle?.(cell)
  return status
}
it('PvP chuyển dấu sang bên đáp chiêu và giữ thời gian kết quả sau khi dừng', async () => {
  vi.useRealTimers()
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] })
  vi.setSystemTime(100_000)
  const m = game('XP-B')
  m.online = true
  let remote!: ShallowRef<Battle>
  await mountOnline(m, undefined, (battle) => {
    remote = battle
  })
  remote.value = { ...remote.value, elapsedMs: 12_400 }
  await nextTick()
  expect(get('.dv-bank[data-phe="0"] .dv-bankhead')?.dataset.turn).toBe('you')
  expect(get('.bank-turn [data-mark="turn"]')).toBeTruthy()
  expect(get('.turn-command .match-clock [data-mark="clock"]')).toBeTruthy()
  expect(text('.match-clock')).toBe('00:12')
  await vi.advanceTimersByTimeAsync(1_000)
  expect(text('.match-clock')).toBe('00:13')

  const defender = game('block').s
  expect(defender.who).toBe(0)
  expect(defender.at).toBe(1)
  const frames: Frame[] = []
  const source = scenario('block').pending!
  const before = { ...defender, ask: '' as const, pending: null, at: 0 as const }
  perform(before, source, frames)
  remote.value = {
    ...remote.value,
    s: defender,
    choices: [],
    elapsedMs: 13_400,
    events: [{ id: 1, frames }],
  }
  await nextTick()
  await vi.advanceTimersByTimeAsync(8_000)
  expect(get('.dv-bank[data-phe="0"] .bank-turn')).toBeNull()
  expect(text('.dv-bank[data-phe="1"] .bank-turn-full')).toBe('Đến quyền')
  expect(text('.dv-bank[data-phe="1"] .bank-turn-short')).toBe('Lượt địch')

  remote.value = {
    ...remote.value,
    s: { ...defender, won: 1 },
    elapsedMs: 26_950,
    events: [],
    outcome: 'Phe P đã nhận thua.',
  }
  await nextTick()
  expect(get('.bank-turn')).toBeNull()
  expect(text('.final-banner .match-clock b')).toBe('00:26')
  expect(get('.final-banner .match-clock [data-mark="clock"]')).toBeTruthy()
  await vi.advanceTimersByTimeAsync(3_000)
  expect(text('.turn-command .match-clock')).toBe('00:26')
  expect(text('.final-banner .match-clock b')).toBe('00:26')
  app!.unmount()
  app = undefined
  expect(vi.getTimerCount()).toBe(0)
})
it('Lời nhắc theo quyền thật, không mời Kháng Chỉ khi hết Ấn', () => {
  const s = game('block').s
  expect(playerDecision(s, E.legal(s)).detail).toContain('Kháng Chỉ')
  s.seals[s.at] = 0
  expect(playerDecision(s, E.legal(s)).detail).not.toContain('Kháng Chỉ')
  expect(playerDecision({ ...s, ask: 'gift' }, []).title).toBe('Trao Lực')
  expect(playerDecision({ ...s, ask: 'fork' }, []).detail).toContain('chịu đẩy')
  expect(playerDecision(initial(), []).title).toBe('Chọn màu')
  const m = game('XP-B').s
  expect(playerDecision(m, E.legal(m)).detail).toContain('nhường quyền')
  for (const phase of ['pre', 'post'] as const) {
    const decision = playerDecision({ ...m, phase, pass: true, who: 1, at: 0 }, E.legal(m))
    expect(decision.title).toBe('Chen chiêu')
    expect(decision.detail).toContain(phase === 'pre' ? 'đẩy chính' : 'sang lượt')
  }
})
it.each(['block', 'move'] as const)('Đấu máy phân biệt lúc máy chọn %s', async (phase) => {
  const m = game('block')
  m.me = 0
  if (phase === 'move') {
    m.s = game('XP-B').s
    m.s.phase = 'move'
    m.s.at = m.s.who = 1
  }
  await mount(m)
  expect(text('.turn-meta strong')).toBe(phase === 'block' ? 'Máy · Đáp chiêu' : 'Máy · Cú chính')
  if (phase === 'block') {
    expect(text('.waiting-cue')).toBe('Chờ đáp chiêu')
    expect(text('.spell-origin')).toContain('Phá thế')
    expect(get('.reply-choices')).toBeNull()
  } else {
    expect(text('.dv-caption')).toContain('Máy đang tính cú đẩy chính')
    await tap('.turn-banner[data-kind="wait"]')
    expect(text('.turn-report')).toContain('Máy · Cú chính')
    await tap('.report-return')
  }
})
it.each([0, 1] as const)('Chấm son giữ kín quân ẩn và đổi lời nhắc cho ghế %s', async (me) => {
  const m = game('block')
  m.me = me
  const s = initial('LT', 'XP')
  s.phase = 'pre'
  s.at = 0
  s.cmd = 0
  const i = s.men.findIndex((u) => u.id === 'LT-H')
  s.men[i].p = 2
  const action = E.legal(s).find((a) => a.kind === 'cast' && a.code === 'LT-H:0' && a.a[0] === 3)!
  m.s = E.step(s, action)
  await mountOnline(m)
  expect(text('.turn-meta strong')).toBe(me ? 'Bạn · Đáp chiêu' : 'Đối thủ · Đáp chiêu')
  expect(text('.spell-origin')).toContain('Họa sư')
  expect(text('.spell-effect')).toContain('Cùng hàng với Họa sư · +1 Lực')
  expect(text('.spell-target')).toContain(me ? 'Quân ẩn' : 'Phán quan')
  if (!me) return
  expect(text('.incoming-spell')).not.toContain('Phán quan')
  await tap('.incoming-spell')
  expect(text('dialog')).toContain('Chọn 1 đồng minh khác hàng')
  expect(text('.turn-report')).toContain('Quân ẩn')
  expect(text('.turn-report')).not.toContain('Phán quan')
  await tap('dialog .modal-close')
  await tap('.reply-choices .tray-stop')
  expect(text('.turn-meta strong')).toBe('Bạn · Xác nhận')
  await tap('.tray-close')
  expect(text('.turn-meta strong')).toBe('Bạn · Đáp chiêu')
})

it('Không làm mất số bước hoặc vai trò từng đích trên thanh chiêu', () => {
  const s = game('XP-B').s
  const cast = { kind: 'cast', i: 0, b: 0, code: 'TC-V:0', distance: 2, a: [1], hits: [] } as const
  expect(specificCaption(s, { ...cast, a: [1], hits: [] })).toContain('Lùi 2 bước')
  expect(
    specificCaption(s, { ...cast, code: 'XP-B:0', distance: undefined, a: [1, 5], hits: [5] }),
  ).toMatch(/Lùi P .*Đẩy Q /)
})

it.each(['Đấu máy', 'PvP'])(
  '%s · Vương Uy hiện thẻ ngay cả khi không mở lượt đáp',
  async (mode) => {
    const m = game('ult')
    const a = E.legal(m.s).find((a) => a.code === 'XP-V:4')!
    if (mode === 'Đấu máy') {
      m.playing = a
      await mount(m)
    } else {
      const frames: Frame[] = []
      perform(m.s, a, frames)
      await mountOnline(m, frames)
    }
    for (let i = 0; i < 5 && !get('.spell-rank'); i++) await tap('.beat-next')
    expect(text('.spell-rank')?.trim()).toBe('VU')
    expect(text('.spell-origin')).toContain('Vạn mã')
    expect(text('.spell-effect')).toContain('3 bước')
    expect(document.querySelectorAll('.spell-many > span')).toHaveLength(2)
    expect(get('.reply-choices')).toBeNull()
    await tap('.incoming-spell')
    expect(text('dialog')).toContain('Vạn mã')
  },
)
it('Chiêu đáp hiển thị người chặn, không nhầm với chiêu đang chờ', async () => {
  const m = game('block')
  const a = E.legal(m.s).find((a) => a.code === 'TC-L:0')!
  expect(a).toBeTruthy()
  m.playing = a
  await mount(m)
  for (let i = 0; i < 5 && !get('.spell-rank'); i++) await tap('.beat-next')
  expect(text('.spell-origin')).toContain('Dựng khiên')
  expect(text('.spell-effect')).toContain('Lính gác')
  expect(text('.spell-target')).toContain('Nhân Vương')
  expect(get('.reply-choices')).toBeNull()
})

for (const mode of ['Đấu máy', 'PvP']) {
  const render = mode === 'PvP' ? mountOnline : mount
  it(mode + ' · thẻ Chấm son chờ chọn đúng đích, xem chiêu và hủy không ra lệnh', async () => {
    const m = game('XP-B')
    m.s = initial('LT', 'XP')
    m.s.phase = 'pre'
    m.s.at = 0
    m.s.cmd = 0
    const i = m.s.men.findIndex((u) => u.id === 'LT-H')
    m.s.men[i].p = 2
    const before = JSON.stringify(m.s)
    await render(m)
    await tap('[data-lane="' + i + '"] .dv-road')
    await tap('.quick-rune.usable')
    expect(text('dialog .ability')).toContain('Chấm son')
    expect(text('dialog .ability')).toContain('Hiệu ứng')
    expect(get('.spell-preview')).toBeNull()
    expect(JSON.stringify(m.s)).toEqual(before)
    await tap('.skill-preview-actions button:first-child')
    expect(get('dialog')).toBeNull()
    expect(get('.field-pop .quick-rune.usable')).toBeTruthy()
    await useSkill('.quick-rune.usable')
    expect(text('.spell-preview .spell-origin')).toContain('Chấm son')
    expect(text('.spell-preview .spell-price')).toContain('Lộ khi khai')
    expect(get('.spell-target')).toBeNull()
    expect(get('.tray-commit')).toBeNull()
    await tap('[data-lane="3"] .dv-road')
    expect(text('.spell-target')).toContain('Phán quan')
    expect(text('.spell-target')).toContain('P · Hồng')
    expect(get('.tray-commit')).toBeTruthy()
    await tap('.spell-preview')
    expect(text('dialog')).toContain('Chấm son')
    expect(text('.turn-report')).toContain('Phán quan')
    await tap('dialog .modal-close')
    expect(text('.spell-target')).toContain('Phán quan')
    await tap('.tray-close')
    expect(get('.spell-preview')).toBeNull()
    expect(JSON.stringify(m.s)).toEqual(before)
  })
  it(mode + ' · xem trước Tách trận theo từng lần chạm và lùi đích', async () => {
    const m = game('XP-B')
    Object.assign(m.s.men[0], { form: 'XP-B', known: true, f: true })
    await render(m)
    await tap('[data-lane="0"] .dv-road')
    await useSkill('.quick-rune.usable')
    expect(text('.spell-preview')).toContain('Chọn quân sẽ lùi')
    expect(text('.spell-preview')).not.toContain('Q · Vàng')
    await tap('[data-lane="4"] .dv-road')
    expect(text('.spell-target')).toContain('Quân ẩn')
    expect(text('.spell-preview')).toContain('Chọn quân sẽ bị đẩy')
    expect(text('.spell-preview')).not.toContain('Q · Xanh nhạt')
    await tap('[data-lane="5"] .dv-road')
    expect(text('.spell-summary')).toContain('Lùi Q · Vàng · Đẩy Q · Xanh nhạt')
    expect(get('.tray-commit')).toBeTruthy()
    await tap('.tray-back')
    expect(get('.tray-commit')).toBeNull()
    expect(text('.spell-preview')).not.toContain('Q · Xanh nhạt')
  })
  it(mode + ' · thẻ chiêu đáp thay cho thẻ của đối thủ cho tới khi hủy', async () => {
    const m = game('block')
    m.s.men[5].n = 3
    await render(m)
    await useSkill('.reply-guard')
    expect(text('.spell-preview')).toContain('Dựng khiên')
    expect(text('.spell-preview')).toContain('Nhân Vương')
    await tap('.tray-close')
    expect(text('.response-bar')).toContain('Phá thế')
  })
}

it.each(['Đấu máy', 'PvP'])('%s · Rút quân chỉ hiện số bước sau khi chọn cự ly', async (mode) => {
  const m = game('XP-B')
  m.s = initial('TC', 'XP')
  m.s.phase = 'pre'
  m.s.at = 0
  m.s.cmd = 0
  m.s.men[1].p = 3
  m.s.men[2].p = 2
  if (mode === 'PvP') await mountOnline(m)
  else await mount(m)
  await tap('[data-lane="0"] .dv-road')
  await useSkill('.quick-rune.usable')
  await tap('[data-lane="2"] .dv-road')
  expect(text('.spell-target')).toContain('Cung thủ')
  expect(text('.spell-effect')).toContain('Chọn số bước')
  expect(get('.tray-commit')).toBeNull()
  await tap('.distance + .distance')
  expect(text('.spell-effect')).toContain('Lùi 2 bước')
  expect(get('.tray-commit')).toBeTruthy()
  await tap('.tray-back')
  expect(get('.tray-commit')).toBeNull()
  expect(text('.spell-effect')).not.toContain('Lùi 2 bước')
})

it.each(['Đấu máy', 'PvP'])('%s · Dệt lối chọn riêng ô tiến và ô lùi', async (mode) => {
  const m = game('open')
  m.s = initial('TS', 'XP')
  Object.assign(m.s, { phase: 'pre', at: 0, cmd: 0 })
  m.s.men[0].p = 1
  m.s.men[1].n = 2
  m.s.men[2].p = 1
  if (mode === 'PvP') await mountOnline(m)
  else await mount(m)
  await tap('[data-lane="1"] .dv-road')
  await useSkill('.quick-rune:nth-child(3)')
  await tap('[data-lane="0"] .dv-road')
  expect(text('.spell-effect')).toContain('Chọn tiến hay lùi')
  expect(get('.tray-commit')).toBeNull()
  await tap('.distance[aria-label="Tiến 1 bước"]')
  expect(text('.spell-effect')).toContain('Ô 2 Xanh dương')
  expect(get('.distance[aria-pressed="true"]')?.getAttribute('aria-label')).toBe('Tiến 1 bước')
  await tap('.distance[aria-label="Lùi 1 bước"]')
  expect(text('.spell-effect')).toContain('Ô 0 Vàng')
  expect(get('.distance[aria-pressed="true"]')?.getAttribute('aria-label')).toBe('Lùi 1 bước')
  expect(get('.tray-commit')).toBeTruthy()
  await tap('.tray-close')
  expect(m.s.men[0].p).toBe(1)
})

it('Tải trong hoạt ảnh Xử án đã chọn theo luật 86 vẫn chờ đáp với hai đích', async () => {
  const m = game('open')
  m.s = initial('LT', 'XP')
  Object.assign(m.s, { phase: 'pre', at: 0, cmd: 0 })
  Object.assign(m.s.men[3], { f: true, known: true, l: true })
  m.s.men[4].p = m.s.men[5].p = 2
  m.playing = replayArena(E, TU_SAC_REVISION)
    .legal(m.s)
    .find((a) => a.code === 'LT-P:0' && a.a?.join() === '4,5')!
  await mount(m)
  expect(m.playingRevision).toBe(TU_SAC_REVISION)
  for (let beat = 0; beat < 5 && m.playing; beat++) await tap('.beat-next')
  expect(m.s.ask).toBe('block')
  expect(m.s.pending?.a).toEqual([4, 5])
  expect(m.recording![0].revisions).toEqual([{ from: 0, revision: TU_SAC_REVISION }])
})

for (const mode of ['Đấu máy', 'PvP']) {
  const render = mode === 'PvP' ? mountOnline : mount
  it(mode + ' · Cú chính hiện thẻ ngay khi chọn cầu, đổi +1 và +2 chỉ đổi dự báo', async () => {
    const m = game('seal')
    m.s.men[4].p = 2
    const original = JSON.stringify(m.s)
    await render(m)
    await tap('[data-lane="4"] .dv-road')
    expect(get('.action-dock .dock-summary')).toBeNull()
    expect(text('.spell-preview .spell-origin')).toContain('Cú chính')
    expect(text('.spell-preview .spell-origin')).toContain('Chọn số bước')
    expect(text('.spell-preview .spell-target')).toContain('Q · Vàng')
    expect(text('.spell-preview .spell-target')).toContain('Quân ẩn')
    expect(text('.spell-preview .step-outcomes')).toContain('Ô 3 · Hồng')
    expect(text('.spell-preview .step-outcomes')).toContain('Ô 4 · Vàng')
    expect(get('.tray-commit')).toBeNull()
    expect(get('.move-option[aria-pressed=true]')).toBeNull()
    await tap('.move-option')
    expect(text('.spell-rank')).toContain('+1')
    expect(text('.preview-row')).toContain('P · Hồng')
    await tap('.move-option + .move-option')
    expect(text('.spell-rank')).toContain('+2')
    expect(text('.preview-row')).toContain('Q · Vàng')
    expect(text('.tray-commit')).toContain('Đẩy 2 bước')
    await tap('.spell-preview')
    expect(text('dialog')).toContain('Cách chơi')
    expect(text('.report-route.marked')).toContain('+2')
    expect(text('.turn-report')).toContain('Quân ẩn')
    await tap('dialog .modal-close')
    expect(text('.spell-rank')).toContain('+2')
    await tap('.tray-close')
    expect(get('.spell-preview')).toBeNull()
    expect(JSON.stringify(m.s)).toEqual(original)
    expect(m.playing).toBeUndefined()
  })
  it(mode + ' · Nút Rơi và lựa chọn số bước dùng chung dự báo, vẫn chờ xác nhận', async () => {
    const m = game('seal')
    m.s.men[4].p = 3
    const saved = JSON.stringify(m.s)
    await render(m)
    const drop = 'button.edge-drop[data-drop="4"]'
    expect(get(drop + ' .rift-mark')?.getAttribute('aria-hidden')).toBe('true')
    expect(text(drop + ' .rift-word')).toBe('+2 Rơi')
    expect(get(drop)?.getAttribute('aria-label')).toContain('+2 Rơi xuống Vực')
    expect(get(drop)?.getAttribute('aria-pressed')).toBe('false')
    await tap(drop)
    expect(get(drop)?.getAttribute('aria-pressed')).toBe('true')
    expect(text('.move-preview')).toContain('Rơi xuống Vực')
    expect(text('.move-option.fall-step[aria-pressed=true]')?.trim()).toBe('+2')
    expect(get('.fall-step')?.getAttribute('aria-label')).toContain('Rơi xuống Vực')
    await tap('.move-option')
    expect(get(drop)?.getAttribute('aria-pressed')).toBe('false')
    expect(text('.move-preview')).toContain('Ô 4')
    await tap('.tray-close')
    expect(JSON.stringify(m.s)).toBe(saved)
    expect(m.playing).toBeUndefined()
  })
  it(mode + ' · Mép 4 chỉ hiện bước hợp lệ và báo Hộ Giá trước khi chốt', async () => {
    const m = game('seal')
    m.s.men[4].known = true
    await render(m)
    await tap('[data-lane="4"] .dv-road')
    expect(get('.move-option')).toBeNull()
    expect(text('.move-preview')).toContain('Rơi xuống Vực')
    expect(text('.preview-row .move-field:first-child b')).toBe('Ô đáp')
    expect(text('.preview-row .move-field:last-child b')).toBe('Lệnh kế')
    expect(get('.preview-row + .move-cost svg')).toBeTruthy()
    expect(text('.move-cost')).toContain('Ấn cuối')
    expect(text('.move-cost')).toContain('Hộ Giá')
    expect(text('.tray-commit')).toContain('Đẩy 1 bước')
    expect(m.s.seals[1]).toBe(1)
  })
  it(mode + ' · Kháng Chỉ hiện tên chiêu bị chặn thay cho thanh lệnh cũ', async () => {
    const m = game('block')
    m.s.seals[1] = 1
    await render(m)
    await tap('.tray-stop')
    expect(text('.order-preview .spell-origin')).toContain('Kháng Chỉ')
    expect(text('.order-preview .spell-summary')).toContain('Phá thế')
    expect(text('.spell-preview')).toContain('Ấn cuối')
    await tap('.tray-close')
    expect(m.s.seals[1]).toBe(1)
  })
  it(mode + ' · Mở màn cập nhật màu đã chọn mà không tiết lộ thân phận', async () => {
    const m = game('block')
    m.s = initial('XP', 'LT')
    await render(m)
    await tap('[data-lane="1"] .dv-road')
    expect(text('.order-preview')).toContain('Mở màn')
    expect(text('.spell-target')).toContain('P · Xanh nhạt')
    expect(text('.spell-target')).toContain('Quân ẩn')
    await tap('[data-lane="3"] .dv-road')
    expect(text('.spell-target')).toContain('P · Hồng')
    expect(m.s.phase).toBe('open')
  })
}
