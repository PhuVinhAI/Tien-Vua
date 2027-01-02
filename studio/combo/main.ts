import { createApp, h, nextTick, shallowRef } from 'vue'
import { loadCourt } from '../../src/features/duel/useCourt'
import { createEncoder } from './video.ts'
import type { ComboStage, Storyboard } from './storyboard.ts'
import App from './App.vue'
import '../../src/css/fonts.css'
import '../../src/gameStyles'

const story = shallowRef<Storyboard>()
const arena = shallowRef<InstanceType<typeof App>>()
let key = 0
let encoder: Awaited<ReturnType<typeof createEncoder>> | undefined
let fitted: HTMLDialogElement | null = null

createApp({
  setup: () => () => (story.value ? h(App, { ref: arena, key, story: story.value }) : null),
}).mount('#app')

function stageView() {
  if (!arena.value) throw new Error('Chưa mở sân Vân Hải.')
  return arena.value
}

// Capture the arena between beats without completing its running Web Animations.
function settleStyles() {
  for (const motion of document.getAnimations()) {
    if (!(motion instanceof CSSAnimation || motion instanceof CSSTransition)) continue
    if (motion.effect?.getTiming().iterations === Infinity) {
      motion.pause()
      motion.currentTime = 0
    } else if (motion.playState !== 'finished') motion.finish()
  }
}

const stage: ComboStage = {
  async load(data) {
    await loadCourt()
    key++
    story.value = data
    document.title = data.title + ' · Tiễn Vua'
    await nextTick()
    await document.fonts.ready
    return stageView().capture
  },
  async show(shot, ms) {
    await stageView().show(shot, ms)
    const atlas = document.querySelector<HTMLDialogElement>('dialog.sky-window[open]')
    if (atlas !== fitted) atlas?.querySelector<HTMLButtonElement>('.sky-fit')?.click()
    fitted = atlas
    settleStyles()
  },
  async start(width, height, fps) {
    encoder = await createEncoder(width, height, fps)
  },
  async capture(jpeg, frames) {
    if (!encoder) throw new Error('Chưa mở bộ mã hóa video.')
    await encoder.capture(jpeg, frames)
  },
  async finish() {
    if (!encoder) throw new Error('Chưa mở bộ mã hóa video.')
    await encoder.finish()
    encoder = undefined
  },
}

window.comboStage = stage
