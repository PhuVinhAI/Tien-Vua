import { computed, onBeforeUnmount, onMounted, ref, watch, type ComputedRef } from 'vue'
import { scrollStage } from '../domain/navigation'

export function useFolio<T>(
  rows: ComputedRef<T[]>,
  size: (width: number, height: number) => number,
) {
  const sheet = ref(0)
  const capacity = ref(size(innerWidth, innerHeight))
  const total = computed(() => Math.ceil(rows.value.length / capacity.value))
  const visible = computed(() =>
    rows.value.slice(sheet.value * capacity.value, (sheet.value + 1) * capacity.value),
  )
  const resize = () => {
    const first = sheet.value * capacity.value
    capacity.value = size(innerWidth, innerHeight)
    sheet.value = Math.floor(first / capacity.value)
  }
  onMounted(() => window.addEventListener('resize', resize))
  onBeforeUnmount(() => window.removeEventListener('resize', resize))
  watch(rows, () => {
    sheet.value = 0
  })
  function turn(delta: number) {
    if (total.value < 2) return
    sheet.value = (sheet.value + delta + total.value) % total.value
    scrollStage()
  }
  let start: { x: number; y: number } | undefined
  // These touch listeners never cancel native scrolling.
  const swipe = {
    touchstartPassive(e: TouchEvent) {
      const t = e.touches[0]
      start = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : undefined
    },
    touchcancelPassive() {
      start = undefined
    },
    touchendPassive(e: TouchEvent) {
      if (!start || e.touches.length) return
      const t = e.changedTouches[0],
        x = t.clientX - start.x,
        y = t.clientY - start.y
      start = undefined
      if (Math.abs(x) > Math.max(56, 1.75 * Math.abs(y))) turn(x < 0 ? 1 : -1)
    },
  }
  return { sheet, total, visible, turn, swipe }
}
