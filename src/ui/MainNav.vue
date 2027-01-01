<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  go,
  page,
  sections,
  places,
  spectate,
  watchingBots,
  teamReturn,
  show,
  returnToSetup,
  mapRequested,
} from '../domain/navigation'
import Icon from './Icon.vue'
import Relic from './Relic.vue'

type Stop = (typeof places)[number]
const current = computed(() => (page.value === 'duel' && watchingBots.value ? 'watch' : page.value))
const dialog = ref<HTMLDialogElement>()
const open = ref(false)
function dismiss(leaving: boolean) {
  window.removeEventListener('resize', frame)
  abortInput()
  touches.clear()
  // Returning focus to a screen about to disappear forces its entire layout.
  // Native close handles cancellation. On navigation v-if removes the dialog
  // together with the old screen, and focus follows the new map button.
  if (leaving) {
    // Detaching the focused landmark during Vue's patch forces Chromium
    // to lay out the destination before its lobby styles have mounted.
    const focused = document.activeElement
    if (focused instanceof HTMLElement && dialog.value?.contains(focused)) focused.blur()
  } else dialog.value?.close()
  open.value = false
  if (leaving)
    void nextTick(() => {
      if (document.activeElement === document.body)
        document.querySelector<HTMLButtonElement>('.open-chart')?.focus({ preventScroll: true })
    })
}
function close() {
  dismiss(false)
}
async function reveal() {
  open.value = true
  await nextTick()
  zoom.value = 1
  dragged = false
  dialog.value?.showModal()
  frame()
  window.addEventListener('resize', frame)
  dialog.value
    ?.querySelector<HTMLElement>(page.value === 'home' ? '[data-place="teams"]' : '[aria-current]')
    ?.focus({ preventScroll: true })
}
function choose(place: Stop) {
  if (place === current.value) return close()
  dismiss(true)
  const target = place === 'watch' ? 'duel' : place
  if (teamReturn.value?.origin === target) {
    if (target !== 'duel' || watchingBots.value === (place === 'watch')) return returnToSetup()
    teamReturn.value = undefined
  }
  if (place === 'watch') spectate()
  else go(place)
}
function lobby() {
  dismiss(page.value !== 'home')
  if (page.value !== 'home') go('home')
}
function dataMenu() {
  close()
  show('data')
}
const terrain: Record<Stop, [number, number]> = {
  learn: [200, 362],
  trials: [277, 522],
  pvp: [1040, 344],
  watch: [831, 179],
  library: [436, 206],
  teams: [663, 461],
  duel: [895, 660],
  rules: [215, 686],
  roster: [538, 752],
  skills: [1260, 594],
  replays: [1150, 766],
}
const map = ref<HTMLElement>()
const width = ref(0),
  height = ref(0)
const zoom = ref(1)
const x = ref(0),
  y = ref(0)
const baseWidth = computed(() => Math.max(750, width.value, height.value * 1.6))
const scaledWidth = computed(() => baseWidth.value * zoom.value)
const camera = computed(() => ({
  '--label-scale': String(1 / Math.sqrt(zoom.value)),
  width: baseWidth.value + 'px',
  height: baseWidth.value / 1.6 + 'px',
  transform: 'translate3d(' + -x.value + 'px,' + -y.value + 'px,0) scale(' + zoom.value + ')',
}))
const scaledHeight = computed(() => scaledWidth.value / 1.6)
function clamp(v: number, extent: number) {
  return Math.max(0, Math.min(v, Math.max(0, extent)))
}
function place(left: number, top: number) {
  x.value = clamp(left, scaledWidth.value - width.value)
  y.value = clamp(top, scaledHeight.value - height.value)
}
function centre(item: Stop = current.value as Stop) {
  const [cx, cy] = terrain[item] ?? terrain.teams
  const dx = scaledWidth.value - width.value,
    dy = scaledHeight.value - height.value
  // Keep both coasts on screen at normal desktop aspect ratios.
  place(
    zoom.value === 1 && dx < width.value * 0.14
      ? dx / 2
      : (cx / 1440) * scaledWidth.value - width.value / 2,
    zoom.value === 1 && dy < height.value * 0.22
      ? dy / 2
      : ((cy - 24) / 900) * scaledHeight.value - height.value / 2,
  )
}
let leftEdge = 0,
  topEdge = 0
function frame() {
  abortInput()
  if (!map.value) return
  const rect = map.value.getBoundingClientRect()
  leftEdge = rect.left
  topEdge = rect.top
  width.value = map.value.clientWidth
  height.value = map.value.clientHeight
  centre()
}
function resize(factor: number, px = width.value / 2, py = height.value / 2) {
  const old = zoom.value
  zoom.value = Math.max(1, Math.min(2.4, old * factor))
  if (zoom.value === 1 && old > 1) {
    centre()
    return
  }
  const scale = zoom.value / old
  place((x.value + px) * scale - px, (y.value + py) * scale - py)
}
// Keep the illustration at a fixed layout size. Coalesce raw pointer samples
// until the next paint, including both fingers from the same pinch.
const touches = new Map<number, [number, number]>()
let dragged = false
let raf = 0,
  scrollFactor = 1,
  pivotX = 0,
  pivotY = 0
let last: { x: number; y: number; gap: number } | undefined
function sample() {
  const [a, b] = touches.values()
  if (!a) return
  return b
    ? { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, gap: Math.hypot(a[0] - b[0], a[1] - b[1]) }
    : { x: a[0], y: a[1], gap: 0 }
}
function abortInput() {
  if (raf) cancelAnimationFrame(raf)
  raf = 0
  last = undefined
  scrollFactor = 1
}
function flush() {
  if (raf) cancelAnimationFrame(raf)
  raf = 0
  if (scrollFactor !== 1) {
    resize(scrollFactor, pivotX, pivotY)
    scrollFactor = 1
  }
  const point = sample()
  if (dragged && last && point) {
    if (last.gap && point.gap) resize(point.gap / last.gap, last.x - leftEdge, last.y - topEdge)
    place(x.value + last.x - point.x, y.value + last.y - point.y)
  }
  last = point
}
function queue() {
  if (!raf) raf = requestAnimationFrame(flush)
}
function wheel(e: WheelEvent) {
  if (!map.value || e.ctrlKey || e.metaKey || !e.deltaY) return
  e.preventDefault()
  scrollFactor *= Math.exp(
    -Math.sign(e.deltaY) * Math.min(0.132, Math.abs(e.deltaY) * (e.deltaMode ? 0.05 : 0.002)),
  )
  pivotX = e.clientX - leftEdge
  pivotY = e.clientY - topEdge
  queue()
}
function press(e: PointerEvent) {
  if (e.button !== 0) return
  if (raf) flush()
  if (!touches.size) dragged = false
  else dragged = true
  touches.set(e.pointerId, [e.clientX, e.clientY])
  last = sample()
  ;(e.target as Element).setPointerCapture?.(e.pointerId)
}
function pan(e: PointerEvent) {
  const origin = touches.get(e.pointerId)
  if (!origin) return
  if (!dragged && Math.hypot(e.clientX - origin[0], e.clientY - origin[1]) < 6) return
  dragged = true
  touches.set(e.pointerId, [e.clientX, e.clientY])
  queue()
}
function release(e: PointerEvent) {
  if (!touches.has(e.pointerId)) return
  if (raf) flush()
  touches.delete(e.pointerId)
  last = sample()
}
function homeMap() {
  abortInput()
  zoom.value = 1
  centre()
}
function jump(e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  if (e.detail === 0) {
    centre()
    return
  }
  place(
    ((e.clientX - r.left) / r.width) * scaledWidth.value - width.value / 2,
    ((e.clientY - r.top) / r.height) * scaledHeight.value - height.value / 2,
  )
}
function move(e: KeyboardEvent) {
  const delta: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }
  if (e.altKey || e.ctrlKey || e.metaKey) return
  if (e.key === '+' || e.key === '-') {
    e.preventDefault()
    resize(e.key === '+' ? 1.25 : 0.8)
    return
  }
  if (!delta[e.key]) return
  const nodes = Array.from(dialog.value!.querySelectorAll<HTMLButtonElement>('.islet'))
  const index = nodes.indexOf(e.target as HTMLButtonElement)
  if (index < 0) return
  e.preventDefault()
  const [ux, uy] = delta[e.key],
    [a, b] = terrain[places[index]]
  let best = Infinity,
    next = index
  for (const [i, item] of places.entries()) {
    const dx = terrain[item][0] - a,
      dy = terrain[item][1] - b
    const forward = dx * ux + dy * uy
    if (forward <= 0) continue
    const cost = forward + Math.abs(dx * uy - dy * ux) * 1.65
    if (cost < best) {
      best = cost
      next = i
    }
  }
  nodes[next].focus({ preventScroll: true })
  centre(places[next])
}
function focusOn(e: FocusEvent, item: Stop) {
  if (!touches.size && (e.target as HTMLElement).matches(':focus-visible')) centre(item)
}
function hotkey(e: KeyboardEvent) {
  if (
    e.key.toLowerCase() !== 'm' ||
    e.defaultPrevented ||
    e.repeat ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.isComposing
  )
    return
  if (
    e.target instanceof HTMLElement &&
    (e.target.isContentEditable ||
      e.target.closest('input,textarea,select,[role=listbox],[role=combobox]'))
  )
    return
  if (open.value) {
    close()
    return
  }
  if (
    document.body.classList.contains('in-match') ||
    document.querySelector('dialog[open], [role=listbox]')
  )
    return
  e.preventDefault()
  void reveal()
}
onMounted(() => {
  window.addEventListener('keydown', hotkey)
  if (mapRequested.value) {
    mapRequested.value = false
    void reveal()
  }
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', hotkey)
  if (open.value) close()
})
watch(current, () => {
  if (open.value) close()
})
</script>
<template>
  <button
    type="button"
    class="open-chart"
    title="Bản đồ Vân Hải (M)"
    aria-keyshortcuts="M"
    aria-haspopup="dialog"
    aria-label="Bản đồ Vân Hải"
    :aria-expanded="open"
    @click="reveal"
  >
    <svg v-once viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#141729" stroke="#a8683d" stroke-width="3" />
      <circle cx="32" cy="32" r="25" fill="#163c51" stroke="#ffeaa2" stroke-width="2" />
      <circle
        cx="32"
        cy="32"
        r="20"
        fill="none"
        stroke="#ffdf95"
        stroke-width="4"
        stroke-dasharray="1 4"
      />
      <path
        v-for="n in 4"
        :key="n"
        d="M32 0 38 9 32 14 26 9Z"
        :transform="'rotate(' + n * 90 + ' 32 32)'"
        fill="#efb45c"
        stroke="#ffedbb"
      />
      <g transform="rotate(32 32 32)">
        <path d="M32 7 41 32 32 57 23 32Z" fill="#ec8041" stroke="#ffe6a0" stroke-width="2" />
        <path d="M32 8 32 32H23Z" fill="#ffeaa9" />
        <path d="M23 32h18L32 56Z" fill="#5be7db" />
        <path d="M32 32h9L32 56Z" fill="#186e84" />
      </g>
      <circle cx="32" cy="32" r="4" fill="#452234" stroke="#ffd188" stroke-width="2" />
    </svg>
    <span>
      Bản đồ
      <template v-if="page === 'home'">Vân Hải</template>
    </span>
  </button>
  <Teleport to="body">
    <dialog
      v-if="open"
      class="chart"
      ref="dialog"
      aria-labelledby="map-title"
      @cancel.prevent="close"
      @keydown="move"
    >
      <header>
        <h2 id="map-title" aria-label="Bản đồ Vân Hải">
          <span>
            <span>Bản đồ</span>
            Vân Hải
          </span>
        </h2>
        <button type="button" aria-label="Đóng bản đồ" @click="close">
          <Icon name="close" :size="22" />
        </button>
      </header>
      <div
        ref="map"
        class="map-window"
        @wheel="wheel"
        @pointerdown="press"
        @pointermove="pan"
        @pointerup="release"
        @pointercancel="release"
        @lostpointercapture="release"
      >
        <nav class="terrain" aria-label="Chọn điểm đến" :style="camera">
          <button
            v-for="item in places"
            :key="item"
            type="button"
            class="islet"
            v-memo="[item, current]"
            :data-place="item"
            :style="{ left: terrain[item][0] / 14.4 + '%', top: terrain[item][1] / 9 + '%' }"
            :aria-current="item === current ? 'page' : undefined"
            @focus="focusOn($event, item)"
            @click="(!dragged || !$event.detail) && choose(item)"
          >
            <span style="transform: scale(var(--label-scale))">
              <svg class="relic" viewBox="0 0 64 64" aria-hidden="true">
                <use :href="'#tv-place-' + item" />
              </svg>
              {{ item === 'watch' ? 'Máy đấu máy' : sections[item] }}
            </span>
          </button>
        </nav>
      </div>
      <div class="scope">
        <button aria-label="Thu nhỏ bản đồ" :disabled="zoom <= 1" @click="resize(0.8)">−</button>
        <button aria-label="Vị trí hiện tại" @click="homeMap()"><Icon name="target" /></button>
        <button aria-label="Phóng to bản đồ" :disabled="zoom >= 2.4" @click="resize(1.25)">
          +
        </button>
      </div>
      <button
        class="mini-terrain"
        aria-label="Di chuyển trên bản đồ thu nhỏ"
        @click="jump"
        v-if="scaledWidth > width * 1.14 || scaledHeight > height * 1.22"
      >
        <i
          v-for="item in places"
          :key="item"
          v-memo="[item, current]"
          :class="{ here: item === current }"
          :style="{ left: terrain[item][0] / 14.4 + '%', top: terrain[item][1] / 9 + '%' }"
        ></i>
        <span
          :style="{
            transform:
              'translate3d(' +
              (100 * x) / scaledWidth +
              '%,' +
              (100 * y) / scaledHeight +
              '%,0) scale(' +
              Math.min(1, width / scaledWidth) +
              ',' +
              Math.min(1, height / scaledHeight) +
              ')',
          }"
        ></span>
      </button>
      <footer>
        <button type="button" aria-label="Sảnh chính" @click="lobby">
          <Relic name="king" class="chart-action-icon" viewBox="0 -1.5 64 64" />
          <span class="chart-action-label">Sảnh chính</span>
        </button>
        <button type="button" aria-label="Dữ liệu" @click="dataMenu">
          <Icon name="data" class="chart-action-icon" :size="24" />
          <span class="chart-action-label">Dữ liệu</span>
        </button>
      </footer>
    </dialog>
  </Teleport>
</template>
