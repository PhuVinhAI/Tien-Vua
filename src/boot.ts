import './css/fonts.css'
import workerUrl from './features/duel/bot.worker.ts?worker&url'
import { decodeArt, warmResources, type Job } from './preload'

// Use exactly the Vite asset URLs used by CSS, the board and the book covers.
// No room, API response, player data or mutable HTML is ever prefetched.
const files = import.meta.glob<string>('./assets/*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})
const splash = document.querySelector<HTMLElement>('#tv-boot')!
const gauge = splash.querySelector<HTMLElement>('[role="progressbar"]')!
const bar = gauge.querySelector<HTMLElement>('i')!
const status = splash.querySelector<HTMLElement>('.boot-status')!
const percent = splash.querySelector<HTMLElement>('.boot-percent')!
function update(value: number, label: string) {
  gauge.setAttribute('aria-valuenow', String(value))
  bar.style.transform = 'scaleX(' + value / 100 + ')'
  percent.textContent = value + '%'
  if (status.textContent !== label) status.textContent = label
}
async function warmBot() {
  if (typeof Worker === 'undefined') return
  const asset = await fetch(workerUrl, { cache: 'force-cache', credentials: 'same-origin' })
  if (!asset.ok) throw new Error('Worker')
  await asset.arrayBuffer()
}
async function launch() {
  const game = import('./main')
  const tasks: Job[] = [
    { label: 'Đang tải trò chơi', run: () => game },
    ...['700 16px Lora', '700 16px Nunito', '400 16px Nunito'].map((font) => ({
      label: 'Đang tải phông chữ',
      run: async () => document.fonts?.load(font, 'Tiễn Vua'),
    })),
    { label: 'Đang chuẩn bị Quân sư', run: warmBot },
    ...(['duel', 'pvp', 'learn', 'replays', 'trials', 'court'] as const).map((key) => ({
      label: key === 'replays' ? 'Đang chuẩn bị Tàng Ảnh Các' : 'Đang chuẩn bị các sân đấu',
      run: async () => (await game).prepareScreen(key),
    })),
    ...Array.from(new Set(Object.values(files)), (url) => ({
      label: 'Đang tải đồ họa Vân Hải',
      run: () => decodeArt(url),
    })),
  ]
  let viewing = true
  const ready = warmResources(
    tasks,
    ({ done, total, label }) => {
      if (viewing) update(Math.floor((100 * done) / (total + 1)), label)
    },
    10,
  )
  // The main bundle is essential. Slow optional downloads must never strand a
  // player. Leave them running for later use if the network is unusually slow.
  const { mountGame } = await game.catch((error) => {
    viewing = false
    throw error
  })
  let timer: number | undefined
  const stalled = new Promise<null>((resolve) => {
    timer = window.setTimeout(() => resolve(null), 16000)
  })
  const result = await Promise.race([ready, stalled])
  clearTimeout(timer)
  viewing = false
  mountGame()
  if (result === 0) update(100, 'Sẵn sàng')
  else status.textContent = 'Đang vào game'
  // Paint the first frame behind the curtain. No minimum wait on a warm cache.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      splash.classList.add('entry')
      splash.setAttribute('aria-hidden', 'true')
      splash.addEventListener('animationend', (e) => {
        if (e.target === splash) splash.remove()
      })
      window.setTimeout(() => splash.remove(), 450)
    }),
  )
}
void launch().catch(() => {
  splash.classList.add('stalled')
  status.textContent = 'Tải trò chơi chưa thành công'
})
