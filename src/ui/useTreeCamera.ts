import {
  ref,
  useTemplateRef,
  nextTick,
  onMounted,
  onBeforeUnmount,
  watch,
  type ComputedRef,
} from 'vue'
import type { treeLayout, TreePoint } from './treeLayout'

type Layout = ReturnType<typeof treeLayout>
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const distance = (a: TreePoint, b: TreePoint) => Math.hypot(a.x - b.x, a.y - b.y)
const mid = (a: TreePoint, b: TreePoint) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

// Keep pointer bookkeeping local to each map. Never update the game or redraw the
// entire tree on a pointermove. Only transform one layer, at most once per frame.
export function useTreeCamera(layout: ComputedRef<Layout>, selected: () => string) {
  const host = ref<HTMLElement>(),
    plane = useTemplateRef<HTMLElement>('plane'),
    readout = useTemplateRef<HTMLElement>('readout')
  const pointers = new Map<number, TreePoint>()
  let w = 1,
    h = 1,
    left = 0,
    top = 0,
    x = 0,
    y = 0,
    z = 1,
    frame = 0,
    dragged = false
  let observer: ResizeObserver | undefined
  const fitScale = () => Math.min(1, 1000 / layout.value.width, 1000 / layout.value.height)
  function measure(r = host.value!.getBoundingClientRect()) {
    left = r.left
    top = r.top
    w = r.width || 1
    h = r.height || 1
  }
  function paint() {
    frame = 0
    if (plane.value)
      plane.value.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + z + ')'
    const percent = Math.round(z * 100) + '%'
    if (readout.value && readout.value.textContent !== percent) readout.value.textContent = percent
  }
  function move(dx: number, dy: number, now = false) {
    const { width, height } = layout.value
    // Even a corner leaf can be brought to the centre of the viewport.
    x = clamp(dx, w * (0.5 - (width / 1000) * z), w * 0.5)
    y = clamp(dy, h * (0.5 - (height / 1000) * z), h * 0.5)
    if (now) {
      cancelAnimationFrame(frame)
      paint()
    } else if (!frame) frame = requestAnimationFrame(paint)
  }
  function fit() {
    z = fitScale()
    move(
      (w * (1 - (layout.value.width / 1000) * z)) / 2,
      (h * (1 - (layout.value.height / 1000) * z)) / 2,
      true,
    )
  }
  function center(id = selected(), onlyIfOutside = false) {
    const pt = layout.value.points.find((t) => t.id === id)
    if (!pt) return
    const a = x + (pt.x * w * z) / 1000,
      b = y + (pt.y * h * z) / 1000
    if (onlyIfOutside && a >= 0.16 * w && a <= 0.84 * w && b >= 0.14 * h && b <= 0.76 * h) return
    z = Math.max(1, z)
    move(w * (0.5 - (pt.x / 1000) * z), h * (0.43 - (pt.y / 1000) * z))
  }
  function reset() {
    measure()
    const root = layout.value.points[0]
    if (fitScale() >= 0.65 || !root) fit()
    else if (root.id === selected()) {
      z = 1
      move(w * (0.5 - root.x / 1000), h * (0.685 - root.y / 1000), true)
    } else {
      z = 1
      center()
    }
  }
  function zoom(factor: number, anchor = { x: w / 2, y: h / 2 }, to = anchor) {
    const next = clamp(z * factor, Math.min(0.55, fitScale()), 2.5),
      ratio = next / z
    z = next
    move(to.x - (anchor.x - x) * ratio, to.y - (anchor.y - y) * ratio)
  }
  function wheel(e: WheelEvent) {
    if (!frame) measure()
    zoom(Math.exp(clamp(-e.deltaY * (e.deltaMode === 0 ? 0.0016 : 0.055), -0.4, 0.4)), {
      x: e.clientX - left,
      y: e.clientY - top,
    })
  }
  function start(e: PointerEvent) {
    if (e.button !== 0 || pointers.size >= 2) return
    if (!pointers.size) {
      measure()
      dragged = false
    } else dragged = true
    pointers.set(e.pointerId, { x: e.clientX - left, y: e.clientY - top })
    const capture = (e.target as Element).closest('button') ?? host.value!
    capture.setPointerCapture?.(e.pointerId)
  }
  function drag(e: PointerEvent) {
    const last = pointers.get(e.pointerId)
    if (!last) return
    const next = { x: e.clientX - left, y: e.clientY - top }
    if (!dragged && distance(last, next) < 6) return
    if (!host.value?.classList.contains('panning')) host.value?.classList.add('panning')
    dragged = true
    pointers.set(e.pointerId, next)
    const other = [...pointers.entries()].find(([k]) => k !== e.pointerId)?.[1]
    if (other) {
      zoom(
        Math.max(10, distance(next, other)) / Math.max(10, distance(last, other)),
        mid(last, other),
        mid(next, other),
      )
    } else move(x + next.x - last.x, y + next.y - last.y)
  }
  function end(e: PointerEvent) {
    pointers.delete(e.pointerId)
    if (!pointers.size) host.value?.classList.remove('panning')
  }
  function guard(e: MouseEvent) {
    if (dragged && e.detail > 0 && !(e.target as Element).closest('.sky-tools')) {
      e.stopPropagation()
      e.preventDefault()
    }
  }
  function key(e: KeyboardEvent) {
    if (e.altKey || e.metaKey || e.ctrlKey) return
    switch (e.key) {
      case 'ArrowUp':
        move(x, y + h * 0.2)
        break
      case 'ArrowDown':
        move(x, y - h * 0.2)
        break
      case 'ArrowLeft':
        move(x + w * 0.2, y)
        break
      case 'ArrowRight':
        move(x - w * 0.2, y)
        break
      case '+':
      case '=':
        zoom(1.25)
        break
      case '-':
        zoom(0.8)
        break
      case 'Home':
        fit()
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
  }
  function focus(id: string) {
    if (!pointers.size) center(id, true)
  }
  function focusPoint(pt: TreePoint) {
    if (pointers.size) return
    const a = x + (w * z * pt.x) / 1000,
      b = y + (h * z * pt.y) / 1000
    if (a < w * 0.15 || a > w * 0.85 || b < h * 0.13 || b > h * 0.79)
      move(w * (0.5 - (z * pt.x) / 1000), h * (0.43 - (z * pt.y) / 1000))
  }
  onMounted(() => {
    // The parent calls showModal after its children mount. A hidden map
    // has zero bounds and reading them forces an extra layout of the page.
    if (host.value?.closest('dialog:not([open])')) {
      void nextTick(() => {
        if (host.value) reset()
      })
    } else reset()
    if (typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver(() => {
      const box = host.value?.getBoundingClientRect()
      if (!box?.width || !box.height || (box.width === w && box.height === h)) return
      // The right panel can resize the map. Keep the same world point and zoom.
      const rx = x / w,
        ry = y / h
      measure(box)
      move(rx * w, ry * h, true)
    })
    observer.observe(host.value!)
  })
  watch(layout, reset, { flush: 'post' })
  watch(selected, focus)
  onBeforeUnmount(() => {
    observer?.disconnect()
    cancelAnimationFrame(frame)
    pointers.clear()
  })
  return {
    host,
    fit,
    center,
    focus,
    focusPoint,
    zoom,
    start,
    drag,
    end,
    guard,
    key,
    wheel,
  }
}
