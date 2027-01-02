import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm } from 'node:fs/promises'
import { basename, dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { readStoryboard } from '../studio/combo/storyboard.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const viewport = { width: 1280, height: 720 }
const fps = 24

async function openBrowser() {
  const executablePath = process.env.TIEN_VUA_COMBO_BROWSER
  if (executablePath) return chromium.launch({ executablePath })
  for (const channel of ['chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel })
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes('not found')) throw error
    }
  }
  throw new Error('Cần Chrome hoặc Edge. Có thể chỉ định trình duyệt bằng TIEN_VUA_COMBO_BROWSER.')
}

async function exportClip(input: string, output: string) {
  if (extname(output).toLowerCase() !== '.mp4') throw new Error('Tên video phải có đuôi .mp4.')
  const story = readStoryboard(JSON.parse((await readFile(input, 'utf8')).replace(/^\uFEFF/, '')))
  const staging = `${output}.${randomUUID()}.tmp`
  const server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  })
  try {
    await server.listen()
    const address = server.httpServer?.address()
    if (!address || typeof address === 'string') throw new Error('Không mở được sân xuất video.')
    const origin = `http://127.0.0.1:${address.port}`
    const browser = await openBrowser()
    try {
      const page = await browser.newPage({
        viewport,
        deviceScaleFactor: 1,
        reducedMotion: 'no-preference',
      })
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto(`${origin}/studio/combo/`)
      try {
        await page.waitForFunction(() => 'comboStage' in window)
      } catch (error) {
        if (errors.length) throw new Error(errors.join('\n'))
        throw error
      }
      const shots = await page.evaluate((story) => window.comboStage.load(story), story)
      await page.locator('.dv-arena.van-hai').waitFor()
      await page.waitForLoadState('networkidle')
      await page.evaluate(({ width, height, fps }) => window.comboStage.start(width, height, fps), {
        ...viewport,
        fps,
      })

      for (const [index, shot] of shots.entries()) {
        const frames = Math.max(1, Math.round((shot.duration * fps) / 1000))
        const animated = Math.min(frames - 1, Math.ceil((shot.motion * fps) / 1000))
        for (let frame = 0; frame <= animated; frame++) {
          await page.evaluate(({ index, ms }) => window.comboStage.show(index, ms), {
            index,
            ms: (1000 * frame) / fps,
          })
          if (errors.length) throw new Error(errors.join('\n'))
          const jpeg = await page.screenshot({ type: 'jpeg', quality: 94 })
          await page.evaluate(({ jpeg, frames }) => window.comboStage.capture(jpeg, frames), {
            jpeg: jpeg.toString('base64'),
            frames: frame === animated ? frames - animated : 1,
          })
        }
        console.log(`${index + 1}/${shots.length} · ${shot.label}`)
      }

      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.evaluate(() => window.comboStage.finish()),
      ])
      await mkdir(dirname(output), { recursive: true })
      await download.saveAs(staging)
      await rename(staging, output)
      console.log(output)
    } finally {
      await browser.close()
    }
  } finally {
    await server.close()
    await rm(staging, { force: true })
  }
}

const [input, output, ...extra] = process.argv.slice(2)
try {
  if (!input || extra.length)
    throw new Error('Cách dùng: npm run combo:video -- kịch-bản.json [video.mp4]')
  await exportClip(
    resolve(input),
    resolve(output ?? resolve(root, '.build/combos', `${basename(input, extname(input))}.mp4`)),
  )
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
