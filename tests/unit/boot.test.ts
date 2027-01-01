// @vitest-environment happy-dom
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const hooks = vi.hoisted(() => ({
  mount: vi.fn(),
  prepare: vi.fn(async (_key: string) => {}),
  image: vi.fn(async (_url: string) => {}),
}))
vi.mock('../../src/main', () => ({ mountGame: hooks.mount, prepareScreen: hooks.prepare }))
vi.mock('../../src/preload', async (original) => ({
  ...(await original<typeof import('../../src/preload')>()),
  decodeArt: hooks.image,
}))

const html = readFileSync('index.html', 'utf8')
  .split(/<body\b[^>]*>/)[1]
  .split('<script>')[0]
const gauge = () =>
  Number(document.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow'))
beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  vi.resetAllMocks()
  document.body.innerHTML = html
  vi.stubGlobal('Worker', class {})
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(0) })),
  )
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.replaceChildren()
})
async function start() {
  await import('../../src/boot')
  await vi.dynamicImportSettled()
  await vi.advanceTimersByTimeAsync(1)
}
it('Chỉ đạt 100% khi tải xong cả hình, màn Thí Luyện Đài và gắn ứng dụng', async () => {
  let readyTrials!: () => void
  const trials = new Promise<void>((resolve) => {
    readyTrials = resolve
  })
  hooks.prepare.mockImplementation(async (key) => {
    if (key === 'trials') await trials
  })
  expect(gauge()).toBe(0)
  await start()
  expect(hooks.prepare.mock.calls.flat().sort()).toEqual([
    'court',
    'duel',
    'learn',
    'pvp',
    'replays',
    'trials',
  ])
  expect(hooks.image.mock.calls.length).toBeGreaterThan(30)
  expect(hooks.image.mock.calls.flat().some((url) => url.includes('tang-anh-cac.svg'))).toBe(true)
  expect(hooks.image.mock.calls.flat().some((url) => url.includes('thi-luyen-dai.svg'))).toBe(true)
  expect(new Set(hooks.image.mock.calls.flat()).size).toBe(hooks.image.mock.calls.length)
  expect(fetch).toHaveBeenCalledTimes(1)
  expect(gauge()).toBeLessThan(100)
  expect(hooks.mount).not.toHaveBeenCalled()
  readyTrials()
  await vi.advanceTimersByTimeAsync(1)
  expect(hooks.mount).toHaveBeenCalledOnce()
  expect(gauge()).toBe(100)
  await vi.advanceTimersByTimeAsync(600)
  expect(document.querySelector('#tv-boot')).toBeNull()
})
it('Vẫn vào được sảnh khi một tệp SVG gặp lỗi', async () => {
  hooks.image.mockRejectedValueOnce(new Error('SVG'))
  await start()
  expect(hooks.mount).toHaveBeenCalledOnce()
  expect(gauge()).toBeLessThan(100)
  expect(document.querySelector('.boot-status')?.textContent).toBe('Đang vào game')
})
it('Tệp tùy chọn chậm vẫn tải tiếp và không khởi động game hai lần', async () => {
  let finish!: () => void
  hooks.image.mockReturnValueOnce(
    new Promise<void>((resolve) => {
      finish = resolve
    }),
  )
  await start()
  expect(hooks.mount).not.toHaveBeenCalled()
  expect(gauge()).toBeGreaterThan(0)
  await vi.advanceTimersByTimeAsync(16000)
  expect(gauge()).toBeLessThan(100)
  expect(hooks.mount).toHaveBeenCalledOnce()
  finish()
  await vi.advanceTimersByTimeAsync(650)
  expect(hooks.mount).toHaveBeenCalledOnce()
  expect(document.querySelector('#tv-boot')).toBeNull()
})
