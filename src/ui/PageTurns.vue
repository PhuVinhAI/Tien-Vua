<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// This control follows its scroll region. Wheel, touch and focus still use native scrolling.
const props = defineProps<{ stage?: boolean; label: string }>()
const rail = ref<HTMLElement>()
const count = ref(0)
const current = ref(0)
let area: HTMLElement | undefined
let size: ResizeObserver | undefined
let children: MutationObserver | undefined
let frame = 0
let end = 0
let idle = 0
const moving = ref(false)

function track() {
  if (!area || !end || !count.value) return
  const y = area.scrollTop
  current.value =
    y <= 1
      ? 0
      : y >= end - 1
        ? count.value - 1
        : Math.min(count.value - 2, Math.max(1, Math.round(((count.value - 1) * y) / end)))
}
const up = ref(false)
const down = ref(false)
function position() {
  if (!area) return
  up.value = area.scrollTop > 1
  down.value = area.scrollTop < end - 1
  track()
}
function duringScroll() {
  position()
  // Let the content pass unobstructed while a swipe or wheel is in motion.
  moving.value = true
  clearTimeout(idle)
  idle = window.setTimeout(() => {
    moving.value = false
  }, 180)
}
function measure() {
  frame = 0
  if (!area || !rail.value) return
  const h = area.clientHeight
  end = Math.max(0, area.scrollHeight - h)
  // The floating control never contributes to the height of the scroll area.
  const active =
    h > 120 && end > 1 && (!props.stage || !document.body.classList.contains('in-match'))
  count.value = active ? Math.min(7, 1 + Math.ceil(end / Math.max(h * 0.85, 1))) : 0
  position()
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(measure)
}
function observe() {
  if (!area || !size) return
  size.disconnect()
  size.observe(area)
  for (const child of area.children) size.observe(child)
  schedule()
}
function turn(direction: number) {
  if (!area) return
  const height = area.clientHeight
  let distance = height * 0.85
  if (!props.stage) {
    // Keep a whole row together when browsing the grid of generals or teams.
    const cells = area.firstElementChild?.children
    if (cells?.length) {
      const first = cells[0].getBoundingClientRect().top
      for (const cell of cells) {
        const row = cell.getBoundingClientRect().top - first
        if (row < 1) continue
        if (row < height) distance = row * Math.floor(height / row)
        break
      }
    }
  }
  area.scrollBy({
    top: direction * distance,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
onMounted(() => {
  const target = rail.value?.previousElementSibling
  if (!(target instanceof HTMLElement) || typeof ResizeObserver === 'undefined') return
  area = target
  // Keep the scroll area the same width before and after a turn becomes available.
  area.classList.add('has-turns')
  size = new ResizeObserver(schedule)
  children = new MutationObserver(observe)
  children.observe(area, { childList: true })
  area.addEventListener('scroll', duringScroll, { passive: true })
  observe()
})
onBeforeUnmount(() => {
  size?.disconnect()
  children?.disconnect()
  cancelAnimationFrame(frame)
  clearTimeout(idle)
  area?.removeEventListener('scroll', duringScroll)
  area?.classList.remove('has-turns')
})
</script>

<template>
  <div
    ref="rail"
    v-show="count && down"
    class="page-turns"
    :class="{ 'stage-turns': stage, 'is-moving': moving }"
    role="group"
    :aria-label="label"
  >
    <button type="button" aria-label="Lật lên" title="Lật lên" :disabled="!up" @click="turn(-1)">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M5 24 20 9l15 15-15-7Z" fill="currentColor" />
        <path d="m14 27 6-5 6 5-6 5Z" fill="#76e7da" stroke="currentColor" />
      </svg>
    </button>
    <span aria-hidden="true">
      <i v-for="i in count" :key="i" :class="{ lit: i - 1 === current }" />
    </span>
    <button
      type="button"
      aria-label="Lật xuống"
      title="Lật xuống"
      :disabled="!down"
      @click="turn(1)"
    >
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M5 16 20 31l15-15-15 7Z" fill="currentColor" />
        <path d="m14 13 6 5 6-5-6-5Z" fill="#76e7da" stroke="currentColor" />
      </svg>
    </button>
  </div>
</template>
