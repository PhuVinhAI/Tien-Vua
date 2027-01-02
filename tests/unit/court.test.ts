// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, type App } from 'vue'
import { scenario } from '../../studio/scenarios'
import { type Match } from '../../src/features/duel/match'
import { wideScreen } from '../../src/features/duel/useCourt'
import Arena from '../../src/features/duel/Arena.vue'
import LoadingScreen from '../../src/ui/LoadingScreen.vue'
import { treeLayout } from '../../src/ui/treeLayout'
import SkillBook from '../../src/ui/SkillBook.vue'
import Modal from '../../src/ui/Modal.vue'
import { prefix } from '../../src/domain/storage'

let app: App | undefined
const one = (sel: string) => document.querySelector<HTMLElement>(sel)
const all = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel))

function monitor(wide: boolean) {
  const screen = window.matchMedia(wideScreen)
  let sync: EventListener | undefined
  vi.spyOn(window, 'matchMedia').mockImplementation((q) => {
    if (q !== wideScreen) return screen
    return {
      get matches() {
        return wide
      },
      addEventListener(_evt: string, fn: EventListener) {
        sync = fn
      },
      removeEventListener(_evt: string, fn: EventListener) {
        if (sync === fn) sync = undefined
      },
    } as unknown as MediaQueryList
  })
  return async (value: boolean) => {
    wide = value
    sync?.(new Event('change'))
    await nextTick()
  }
}
function mount() {
  const match: Match = {
    s: scenario('XP-THANH'),
    me: 0,
    bot: 'LT',
    history: [],
    difficulty: 'normal',
  }
  app = createApp(Arena, { match })
  app.mount('#app')
  return match
}
beforeEach(() => {
  document.body.innerHTML = '<main><div id="app"></div></main>'
  localStorage.clear()
})
afterEach(() => {
  app?.unmount()
  app = undefined
  vi.restoreAllMocks()
  document.body.replaceChildren()
})
it('Giữ nguyên 40 ô, 8 quân và thế cờ trên cả hai bố cục Vân Hải', async () => {
  const resize = monitor(false)
  const match = mount()
  const before = JSON.stringify(match.s)
  const tiles = () => all('.dv-step').map((x) => x.style.getPropertyValue('--tile'))
  const colors = tiles()
  expect(colors).toHaveLength(40)
  expect(all('.dv-man')).toHaveLength(8)
  expect(one('.highcourt')).toBeNull()
  await vi.waitFor(() => expect(one('.cloud-mobile .cloud-pass')).toBeTruthy())
  expect(all('.court-stone')).toHaveLength(8)
  expect(document.body.classList.contains('in-match')).toBe(true)
  const linked = all('.court-stone > use:first-child').map((e) => e.getAttribute('href'))
  expect(linked).toHaveLength(8)
  expect(new Set(linked).size).toBe(1)
  expect(document.getElementById(linked[0]!.slice(1))).toBeTruthy()
  expect(one('.battle-tools [aria-label="Toàn màn hình"]')).toBeTruthy()
  one('[data-lane="0"]')!.dispatchEvent(new MouseEvent('mouseenter'))
  await nextTick()
  expect(one('.court-readout')).toBeNull()
  await resize(true)
  expect(one('.highcourt')).toBeTruthy()
  await vi.waitFor(() => expect(all('.court-stone')).toHaveLength(8))
  expect(tiles()).toEqual(colors)
  expect(all('.dv-bot .court-stone text').map((x) => x.textContent)).toEqual(['?', '?', '?', '?'])
  await resize(false)
  expect(one('.cloud-mobile .cloud-pass')).toBeTruthy()
  expect(all('.court-stone')).toHaveLength(8)
  expect(one('.court-readout')).toBeNull()
  expect(all('.dv-man')).toHaveLength(8)
  expect(tiles()).toEqual(colors)
  expect(JSON.stringify(match.s)).toBe(before)
})
it('Xem nhanh không mở hồ sơ, không phát lệnh và không làm lộ quân đối phương', async () => {
  monitor(true)
  const m = mount()
  await vi.waitFor(() => expect(one('.highcourt')).toBeTruthy())
  const king = one('[data-lane="0"]')!
  king.dispatchEvent(new MouseEvent('mouseenter'))
  await vi.waitFor(() => expect(all('.court-skill')).toHaveLength(5))
  expect(one('.court-readout')?.textContent).toContain('Phá Quan')
  expect(one('.field-pop')).toBeNull()
  king.dispatchEvent(new MouseEvent('mouseleave'))
  one('[data-lane="4"]')!.dispatchEvent(new MouseEvent('mouseenter'))
  await nextTick()
  expect(one('.court-readout')).toBeNull()
  expect(m.history).toEqual([])
})
it('Rê ngang không mở chiêu trễ, dùng bàn phím hiện ngay, rời trận gỡ cờ bố cục', async () => {
  monitor(true)
  mount()
  await vi.waitFor(() => expect(one('.highcourt')).toBeTruthy())
  const king = one('[data-lane="0"]')!
  vi.useFakeTimers()
  try {
    king.dispatchEvent(new MouseEvent('mouseenter'))
    king.dispatchEvent(new MouseEvent('mouseleave'))
    await vi.advanceTimersByTimeAsync(100)
    expect(one('.court-readout')).toBeNull()
    king.dispatchEvent(new FocusEvent('focusin'))
    await nextTick()
    expect(one('.court-readout')?.textContent).toContain('Phá Quan')
    app!.unmount()
    app = undefined
    expect(document.documentElement.classList.contains('in-match')).toBe(false)
    expect(document.body.classList.contains('court-active')).toBe(false)
  } finally {
    vi.useRealTimers()
  }
})
it.each([true, false])('Chọn sân cổ điển trong menu không làm mất ván, rộng %s', async (wide) => {
  monitor(wide)
  const m = mount()
  const before = JSON.stringify(m.s)
  await vi.waitFor(() => expect(one('.van-hai')).toBeTruthy())
  one('button[aria-label="Tùy chọn trận"]')!.click()
  await nextTick()
  all('dialog button')
    .find((x) => x.textContent?.includes('Đổi sang sân cổ điển'))!
    .click()
  await nextTick()
  expect(one('.highcourt')).toBeNull()
  expect(one('.van-hai')).toBeNull()
  expect(one('.court-stone')).toBeNull()
  expect(localStorage.getItem(prefix + 'classic-pc')).toBe('true')
  one('button[aria-label="Tùy chọn trận"]')!.click()
  await nextTick()
  one('.opt-court')!.click()
  await nextTick()
  expect(all('.court-stone')).toHaveLength(8)
  expect(localStorage.getItem(prefix + 'classic-pc')).toBe('false')
  expect(JSON.stringify(m.s)).toBe(before)
})
it('Chỉ đóng màn vào trận khi chính lớp chuyển cảnh đã mờ xong', async () => {
  app = createApp(LoadingScreen, { entry: true })
  app.mount('#app')
  one('.regalia i')!.dispatchEvent(new Event('animationend', { bubbles: true }))
  await nextTick()
  expect(one('.tv-dawn.entry')).toBeTruthy()
  one('.tv-dawn')!.dispatchEvent(new Event('animationend'))
  await nextTick()
  expect(one('.tv-dawn')).toBeNull()
})

it('Chọn tốc độ trực tiếp và bật tắt hiệu ứng ngay trong menu, không thay đổi ván', async () => {
  monitor(false)
  const m = mount()
  const before = JSON.stringify(m.s)
  one('button[aria-label="Tùy chọn trận"]')!.click()
  await nextTick()
  expect(all('.opt-seals svg')).toHaveLength(6)
  expect(one('.opt-turn b')!.textContent).toBe(String(m.s.turn))
  expect(one('.opt-court')).toBeTruthy()
  const rates = all('.opt-speed button')
  expect(rates).toHaveLength(3)
  const lite = one('[role="switch"][aria-label="Hiệu ứng nhẹ"]')!
  const was = lite.getAttribute('aria-checked')
  rates[2].click()
  lite.click()
  await nextTick()
  expect(lite.getAttribute('aria-checked')).not.toBe(was)
  expect(rates[2].getAttribute('aria-pressed')).toBe('true')
  expect(localStorage.getItem(prefix + 'duel-speed')).toBe('2.5')
  expect(one('.battle-tools [aria-label="Tốc độ diễn biến"]')!.textContent).toContain('×2,5')
  expect(one('.opt-shortcuts .save-team')).toBeNull()
  expect(one('.match-options')).toBeTruthy()
  expect(JSON.stringify(m.s)).toBe(before)
})

it('Bảng đội hình chỉ gắn màu, ô và Lực cho thân phận người xem đã biết', async () => {
  monitor(false)
  const m = mount()
  const initial = JSON.stringify(m.s)
  one('.dv-bot .dv-teamlabel')!.click()
  await nextTick()
  expect(all('.battle-roster .unseen-lane')).toHaveLength(4)
  expect(all('.battle-roster .seen-lane')).toHaveLength(0)
  expect(one('.battle-roster')!.textContent).not.toContain('Lực')
  one('dialog .modal-close')!.click()
  await nextTick()
  one('.dv-local .dv-teamlabel')!.click()
  await nextTick()
  expect(all('.battle-roster .seen-lane')).toHaveLength(4)
  expect(all('.battle-roster .unseen-lane')).toHaveLength(0)
  expect(one('.battle-roster')!.textContent).toContain('Ô 1 · 3 Lực')
  expect(JSON.stringify(m.s)).toBe(initial)
})
it('Từ Tùy chọn trận có thể đọc đủ bảy nhóm hướng dẫn và trở lại menu', async () => {
  monitor(false)
  const m = mount()
  one('button[aria-label="Tùy chọn trận"]')!.click()
  await nextTick()
  all('dialog button')
    .find((x) => x.textContent?.trim() === 'Cách chơi')!
    .click()
  await nextTick()
  expect(all('.field-guide details')).toHaveLength(7)
  expect(all('.field-guide details[open]')).toHaveLength(1)
  expect(all('.field-guide details p')).toHaveLength(24)
  one('dialog [aria-label="Trở lại"]')!.click()
  await nextTick()
  expect(one('.match-options')).toBeTruthy()
  expect(m.history).toEqual([])
})
it('Kết quả giữ đúng số Ấn của từng phe và số lượt đã chơi', async () => {
  monitor(false)
  const s = scenario('XP-THANH')
  s.won = 0
  s.turn = 17
  s.seals = [1, 0]
  const match: Match = { s, me: 0, bot: 'LT', difficulty: 'normal', history: [] }
  app = createApp(Arena, { match })
  app.mount('#app')
  await nextTick()
  expect(one('.final-banner')?.dataset.result).toBe('win')
  expect(one('.final-banner')!.textContent).toContain('17 lượt')
  expect(all('.final-score .opt-seals svg')).toHaveLength(6)
  expect(all('.final-score .opt-seals').map((n) => n.getAttribute('aria-label'))).toEqual([
    '1 Ấn',
    '0 Ấn',
  ])
})
it('Tự xếp các nhánh bất đối xứng, nhiều con và nhiều tầng theo cha kể cả khi khai báo đảo thứ tự', () => {
  const map = treeLayout([
    { id: 'R' },
    { id: 'A' },
    { id: 'B' },
    { id: 'C' },
    { id: 'B21', parent: 'B2' },
    { id: 'A1', parent: 'A' },
    { id: 'B1', parent: 'B' },
    { id: 'B2', parent: 'B' },
    { id: 'B3', parent: 'B' },
  ])
  expect(map.width).toBeGreaterThan(1000)
  expect(map.height).toBeGreaterThan(1000)
  expect(map.lines).toHaveLength(8)
  expect([...map.ancestors('B21')]).toEqual(['B21', 'B2', 'B'])
  const pos = (id: string) => map.points.find((n) => n.id === id)!
  expect(pos('B21').y).toBeLessThan(pos('B2').y)
  expect(pos('B').x).toEqual((pos('B1').x + pos('B3').x) / 2)
  for (const a of map.points) {
    expect(a.x).toBeGreaterThanOrEqual(220)
    expect(a.x).toBeLessThanOrEqual(map.width - 220)
    for (const b of map.points)
      if (a.id !== b.id && a.y === b.y) expect(Math.abs(a.x - b.x)).toBeGreaterThan(440)
  }
  expect(() =>
    treeLayout([{ id: 'R' }, { id: 'A', parent: 'B' }, { id: 'B', parent: 'A' }]),
  ).toThrow(/Vòng lặp/)
  expect(() => treeLayout([{ id: 'R' }, { id: 'A', parent: 'B' }])).toThrow(/Thiếu/)
  expect(() => treeLayout([{ id: 'R' }, { id: 'R' }])).toThrow(/Trùng/)
})
it('Kéo trên huy hiệu, chụm, lăn, căn lại và bấm chọn tách riêng với xác nhận', async () => {
  const promote = vi.fn()
  app = createApp(SkillBook, {
    id: 'XP-V',
    check: () => '',
    onPromote: promote,
    live: true,
    force: 3,
  })
  app.mount('#app')
  const node = one('[data-form="XP-THANH"]')!
  const map = one('.sky-map')!
  const plane = one('.sky-plane')!
  const pointer = (el: HTMLElement, type: string, id: number, x: number, y: number) =>
    el.dispatchEvent(
      new PointerEvent('pointer' + type, {
        pointerId: id,
        bubbles: true,
        clientX: x,
        clientY: y,
        button: 0,
        pointerType: 'touch',
      }),
    )
  const paint = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  const tap = () =>
    node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }))
  const start = plane.style.transform
  pointer(node, 'down', 1, 100, 100)
  pointer(node, 'move', 1, 154, 180)
  pointer(node, 'up', 1, 154, 180)
  expect(tap()).toBe(false)
  await paint()
  expect(plane.style.transform).not.toBe(start)
  expect(node.getAttribute('aria-pressed')).toBe('false')
  pointer(map, 'down', 2, 100, 100)
  pointer(map, 'down', 3, 170, 100)
  pointer(map, 'move', 3, 205, 100)
  pointer(map, 'up', 3, 205, 100)
  pointer(map, 'cancel', 2, 100, 100)
  await paint()
  expect(one('.zoom-tools span')!.textContent).toBe('150%')
  map.dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY: 100 }))
  await paint()
  expect(parseFloat(one('.zoom-tools span')!.textContent!)).toBeLessThan(150)
  one('[aria-label="Vừa toàn cây"]')!.click()
  expect(parseFloat(one('.zoom-tools span')!.textContent!)).toBeGreaterThan(0)
  expect(plane.style.transform).not.toBe(start)
  pointer(node, 'down', 4, 30, 90)
  pointer(node, 'move', 4, 31, 92)
  pointer(node, 'up', 4, 31, 92)
  expect(tap()).toBe(true)
  await nextTick()
  expect(node.getAttribute('aria-pressed')).toBe('true')
  expect(promote).not.toHaveBeenCalled()
  one('.sky-commit button')!.click()
  expect(promote).toHaveBeenCalledExactlyOnceWith('XP-THANH')
})
it('Đọc Vua sau Thăng Vị vẫn xem được gốc, không nhảy sang nhánh khác khi tra cứu', async () => {
  app = createApp(SkillBook, { id: 'LT-V-SV', live: true })
  app.mount('#app')
  expect(one('[aria-current="true"]')?.dataset.form).toBe('LT-V-SV')
  one('[data-form="LT-V-TD"]')!.click()
  await nextTick()
  expect(one('.sky-node[aria-pressed="true"]')?.dataset.form).toBe('LT-V-TD')
  expect(one('[aria-current="true"]')?.dataset.form).toBe('LT-V-SV')
  expect(one('.sky-commit')).toBeNull()
  expect(one('.profile-tabs')).toBeNull()
  expect(one('.unit-origin')).toBeNull()
  one('.sky-heading button')!.click()
  await nextTick()
  expect(all('.codex-compare article')).toHaveLength(4)
})
it('Toàn cảnh tướng mở đúng bậc, đóng bảng và giữ nguyên chiêu đang xem', async () => {
  const cast = vi.fn()
  app = createApp(SkillBook, { id: 'TC-S', live: true, onCast: cast, status: () => '' })
  app.mount('#app')
  expect(all('.sky-node')).toHaveLength(1)
  one('.sky-expand')!.click()
  await nextTick()
  expect(all('.sky-skill')).toHaveLength(4)
  expect(one('.sky-panel')).toBeNull()
  all('.sky-skill')[3].click()
  await nextTick()
  expect(one('.rune-row [aria-pressed="true"]')?.textContent).toContain('Thư cuối')
  expect(one('.sky-commit')).toBeNull()
  one('.sky-dismiss')!.click()
  await nextTick()
  expect(one('.sky-panel')).toBeNull()
  one('.sky-node')!.click()
  await nextTick()
  expect(one('.rune-row [aria-pressed="true"]')?.textContent).toContain('Thư cuối')
  expect(cast).not.toHaveBeenCalled()
})
it('Vách hồ sơ đổi độ rộng bằng bàn phím và giữ mức kéo khi quay lại từ toàn cảnh', async () => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1200)
  app = createApp({
    render: () =>
      h(
        Modal,
        { title: 'Thăng Vị', atlas: true },
        { default: () => h(SkillBook, { id: 'XP-V', profile: true }) },
      ),
  })
  app.mount('#app')
  await nextTick()
  const divider = () => one('.sky-reader-divider')
  const width = () => Number(divider()?.getAttribute('aria-valuenow'))
  const key = async (key: string) => {
    divider()?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    await nextTick()
  }
  expect(width()).toBe(468)
  await key('ArrowLeft')
  expect(width()).toBe(500)
  expect(one('.sky-book')?.style.getPropertyValue('--sky-reader-width')).toBe('500px')
  await key('End')
  expect(width()).toBe(864)
  await key('ArrowLeft')
  expect(width()).toBe(864)

  one('.sky-expand')!.click()
  await nextTick()
  expect(divider()).toBeNull()
  one('[data-form="XP-THAN"]')!.click()
  await nextTick()
  expect(one('.profile-tabs')?.textContent).toContain('Thần Luật')
  expect(divider()).toBeNull()
  one('.sky-return')!.click()
  await nextTick()
  expect(width()).toBe(864)
})
it('Toàn cảnh phân biệt nhánh khóa, đủ điều kiện và xác nhận', async () => {
  const promote = vi.fn()
  app = createApp(SkillBook, {
    id: 'XP-V',
    force: 2,

    check: (id: string) => (id === 'XP-THANH' ? '' : 'Cần ít nhất 3 Lực.'),
    onPromote: promote,
  })
  app.mount('#app')
  one('.sky-expand')!.click()
  await nextTick()
  one('[data-form="XP-THAN"]')!.click()
  await nextTick()
  expect(one('.sky-condition.locked')).toBeTruthy()
  expect(one('.sky-commit button:disabled')).toBeTruthy()
  one('.sky-shade')!.click()
  await nextTick()
  expect(one('.sky-panel')).toBeNull()
  one('[data-form="XP-THANH"]')!.click()
  await nextTick()
  expect(all('.sky-condition.ready .required')).toHaveLength(3)
  expect(promote).not.toHaveBeenCalled()
  one('.sky-commit button')!.click()
  expect(promote).toHaveBeenCalledExactlyOnceWith('XP-THANH')
})

function mockScreen(mode: 'standard' | 'webkit' | 'denied' | 'unavailable') {
  let current: Element | null = null
  const restorers: (() => void)[] = []
  function define(owner: object, key: string, desc: PropertyDescriptor) {
    const old = Object.getOwnPropertyDescriptor(owner, key)
    Object.defineProperty(owner, key, { configurable: true, ...desc })
    restorers.push(() =>
      old ? Object.defineProperty(owner, key, old) : Reflect.deleteProperty(owner, key),
    )
  }
  const webkit = mode === 'webkit'
  function change(next: Element | null) {
    current = next
    document.dispatchEvent(new Event(webkit ? 'webkitfullscreenchange' : 'fullscreenchange'))
  }
  const enter = vi.fn(() => {
    if (mode === 'denied') return Promise.reject(new Error('blocked'))
    change(document.documentElement)
    return webkit ? undefined : Promise.resolve()
  })
  const exit = vi.fn(() => {
    change(null)
    return webkit ? undefined : Promise.resolve()
  })
  define(document, 'fullscreenEnabled', { value: true })
  define(document, 'fullscreenElement', { get: () => (webkit ? null : current) })
  define(document, 'webkitFullscreenElement', { get: () => (webkit ? current : null) })
  define(document.documentElement, 'requestFullscreen', {
    value: webkit || mode === 'unavailable' ? undefined : enter,
  })
  define(document.documentElement, 'webkitRequestFullscreen', { value: webkit ? enter : undefined })
  define(document, 'exitFullscreen', { value: webkit ? undefined : exit })
  define(document, 'webkitExitFullscreen', { value: webkit ? exit : undefined })
  return { enter, exit, change, restore: () => restorers.reverse().forEach((r) => r()) }
}
it.each([false, true])('Bật, xoay màn hình và thoát từ menu trên sân rộng=%s', async (wide) => {
  const resize = monitor(wide)
  const screen = mockScreen('standard')
  try {
    const match = mount()
    const before = JSON.stringify(match.s)
    const toggle = () => one('.battle-tools .screen-toggle')!
    toggle().click()
    await nextTick()
    expect(screen.enter).toHaveBeenCalledWith({ navigationUI: 'hide' })
    expect(toggle().getAttribute('aria-label')).toBe('Thoát toàn màn hình')
    await resize(!wide)
    one('[aria-label="Tùy chọn trận"]')!.click()
    await nextTick()
    const menu = one('.opt-shortcuts .screen-toggle')!
    expect(menu.textContent).toContain('Thu nhỏ')
    menu.click()
    await nextTick()
    expect(screen.exit).toHaveBeenCalledOnce()
    expect(one('.match-options')).toBeNull()
    expect(toggle().getAttribute('aria-pressed')).toBe('false')
    toggle().click()
    await nextTick()
    screen.change(null)
    await nextTick()
    expect(toggle().getAttribute('aria-label')).toBe('Toàn màn hình')
    expect(JSON.stringify(match.s)).toBe(before)
  } finally {
    screen.restore()
  }
})
it('Sân cổ điển vẫn bật được toàn màn hình với WebKit trả về void', async () => {
  monitor(false)
  localStorage.setItem(prefix + 'classic-pc', 'true')
  const screen = mockScreen('webkit')
  try {
    mount()
    const button = one('.battle-tools .screen-toggle')!
    button.click()
    await nextTick()
    expect(screen.enter).toHaveBeenCalledOnce()
    expect(button.getAttribute('aria-pressed')).toBe('true')
    button.click()
    await nextTick()
    expect(screen.exit).toHaveBeenCalledOnce()
    expect(button.getAttribute('aria-pressed')).toBe('false')
    expect(one('.screen-guide')).toBeNull()
  } finally {
    screen.restore()
  }
})
it.each(['unavailable', 'denied'] as const)(
  'Hướng dẫn khi toàn màn hình bị chặn (%s), giữ nguyên sân',
  async (mode) => {
    monitor(false)
    const screen = mockScreen(mode)
    try {
      const match = mount()
      const before = JSON.stringify(match.s)
      const button = one('.screen-toggle') as HTMLButtonElement
      button.click()
      await vi.waitFor(() => expect(one('.screen-guide')).toBeTruthy())
      expect(button.disabled).toBe(false)
      expect(button.getAttribute('aria-pressed')).toBe('false')
      one('.screen-guide button')!.click()
      await nextTick()
      expect(one('.screen-guide')).toBeNull()
      expect(JSON.stringify(match.s)).toBe(before)
    } finally {
      screen.restore()
    }
  },
)
