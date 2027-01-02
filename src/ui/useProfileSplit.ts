import { computed, ref, watch, type Ref } from 'vue'

export function useProfileSplit(book: Readonly<Ref<HTMLElement | null>>, enabled: () => boolean) {
  const width = ref(0)
  const preferredWidth = ref<number>()
  const minWidth = 355
  const maxWidth = computed(() =>
    Math.max(minWidth, width.value - Math.max(320, Math.round(width.value * 0.28))),
  )
  const clampWidth = (value: number) =>
    Math.round(Math.min(maxWidth.value, Math.max(minWidth, value)))
  const defaultWidth = computed(() =>
    width.value <= 1000
      ? Math.min(width.value * 0.48, 470)
      : Math.min(650, Math.max(430, width.value * 0.39)),
  )
  const readerWidth = computed(() => clampWidth(preferredWidth.value ?? defaultWidth.value))
  const readerStyle = computed(() =>
    width.value ? { '--sky-reader-width': `${readerWidth.value}px` } : undefined,
  )

  watch(
    [book, enabled],
    ([el, active], _, cleanup) => {
      if (!el || !active) return
      const measure = () => (width.value = el.clientWidth)
      measure()
      if (typeof ResizeObserver === 'undefined') return
      const observer = new ResizeObserver(measure)
      observer.observe(el)
      cleanup(() => observer.disconnect())
    },
    { flush: 'post' },
  )

  let grip: { pointer: number; x: number; width: number } | undefined
  function startResize(e: PointerEvent) {
    if (e.button !== 0 || grip) return
    grip = { pointer: e.pointerId, x: e.clientX, width: readerWidth.value }
    e.preventDefault()
    const handle = e.currentTarget as HTMLElement
    handle.focus({ preventScroll: true })
    handle.setPointerCapture?.(e.pointerId)
  }
  function moveResize(e: PointerEvent) {
    if (!grip || grip.pointer !== e.pointerId) return
    preferredWidth.value = clampWidth(grip.width + grip.x - e.clientX)
  }
  function endResize(e?: PointerEvent) {
    if (!e || grip?.pointer === e.pointerId) grip = undefined
  }
  function resizeWithKey(e: KeyboardEvent) {
    let next: number
    switch (e.key) {
      case 'ArrowLeft':
        next = readerWidth.value + 32
        break
      case 'ArrowRight':
        next = readerWidth.value - 32
        break
      case 'Home':
        next = minWidth
        break
      case 'End':
        next = maxWidth.value
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
    preferredWidth.value = clampWidth(next)
  }

  return {
    minWidth,
    maxWidth,
    readerWidth,
    readerStyle,
    startResize,
    moveResize,
    endResize,
    resizeWithKey,
  }
}
