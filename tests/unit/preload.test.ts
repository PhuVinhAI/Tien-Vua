// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest'
import { nextTick, createApp } from 'vue'
import { warmResources, decodeArt, type Progress } from '../../src/preload'
import { prepareScreen, screen } from '../../src/screens'
import { go } from '../../src/domain/navigation'
import * as replays from '../../src/features/replay/vault'
import App from '../../src/App.vue'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

it('Tiến trình đếm tài nguyên đã xử lý, giữ giới hạn và tiếp tục khi một tệp lỗi', async () => {
  const samples: Progress[] = []
  let running = 0,
    peak = 0
  const failures = await warmResources(
    Array.from({ length: 12 }, (_, i) => ({
      label: 'Tệp ' + i,
      run: async () => {
        peak = Math.max(peak, ++running)
        await Promise.resolve()
        running--
        if (i === 3) throw new Error('Ảnh chưa sẵn sàng')
      },
    })),
    (p) => samples.push(p),
    3,
  )
  expect(peak).toBe(3)
  expect(failures).toBe(1)
  expect(samples.map((p) => p.done)).toEqual(Array.from({ length: 13 }, (_, i) => i))
  expect(samples.at(-1)).toMatchObject({ total: 12, failed: 1, done: 12 })
})

it('Đọc và giải mã mỗi URL đúng một lần, cho phép thử lại khi ảnh hỏng', async () => {
  let reads = 0
  let broken = true
  class Art {
    onload?: () => void
    onerror?: () => void
    set src(_: string) {
      reads++
      queueMicrotask(() => (broken ? this.onerror?.() : this.onload?.()))
    }
    decode = vi.fn(async () => {})
  }
  vi.stubGlobal('Image', Art)
  await expect(decodeArt('/piece.svg')).rejects.toThrow()
  broken = false
  const a = decodeArt('/piece.svg')
  const b = decodeArt('/piece.svg')
  expect(a).toBe(b)
  const img = await a
  expect(img.decode).toHaveBeenCalledTimes(1)
  expect(await decodeArt('/piece.svg')).toBe(img)
  expect(reads).toBe(2)
})

it('Đã nạp đủ thì đi qua mọi trang không hiện màn chờ thứ hai và không tự vào phòng', async () => {
  const api = vi.fn()
  vi.stubGlobal('fetch', api)
  const list = vi.spyOn(replays, 'listReplays').mockResolvedValue([])
  await Promise.all(
    (['duel', 'pvp', 'learn', 'replays', 'trials', 'court'] as const).map(prepareScreen),
  )
  expect(screen('duel')).toBe((await import('../../src/views/DuelView.vue')).default)
  expect(screen('pvp')).toBe((await import('../../src/views/PvpView.vue')).default)
  expect(screen('learn')).toBe((await import('../../src/views/LearnView.vue')).default)
  expect(screen('replays')).toBe((await import('../../src/views/ReplayView.vue')).default)
  expect(screen('trials')).toBe((await import('../../src/views/TrialsView.vue')).default)
  expect(list).not.toHaveBeenCalled()
  document.body.innerHTML = '<div id="app"></div>'
  localStorage.clear()
  go('home')
  const app = createApp(App)
  app.mount('#app')
  try {
    for (const key of [
      'duel',
      'learn',
      'trials',
      'pvp',
      'replays',
      'teams',
      'library',
      'skills',
      'roster',
      'rules',
      'home',
    ] as const) {
      go(key)
      await nextTick()
      expect(document.querySelector('main')?.dataset.page).toBe(key)
      if (key === 'trials')
        expect(document.querySelectorAll('.trial-atlas [data-trial]')).toHaveLength(18)
      else expect(document.querySelector('main')!.textContent!.length).toBeGreaterThan(35)
      expect(document.querySelector('.tv-dawn,[role="alert"]')).toBeNull()
    }
    expect(list).toHaveBeenCalledOnce()
    expect(api).not.toHaveBeenCalled()
  } finally {
    app.unmount()
  }
})
