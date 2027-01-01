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

type Layout = Pick<ReturnType<typeof treeLayout>, 'width' | 'height' | 'points'>
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const distance = (a: TreePoint, b: TreePoint) => Math.hypot(a.x - b.x, a.y - b.y)
const mid = (a: TreePoint, b: TreePoint) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

// Keep pointer bookkeeping local to each map. Never update the game or redraw the
// entire tree on a pointermove. Only transform one layer, at most once per frame.
export function useTreeCamera(
  layout: ComputedRef<Layout>,
  selected: () => string,
  squareUnits = false,
) {
  const host = ref<HTMLElement>(),
    plane = useTemplateRef<HTMLElement>('plane'),
    readout = useTemplateRef<HTMLElement>('readout')
  const pointers = new Map<number, TreePoint>()
  let w = 1,
    h = 1,
    unitX = 1,
    unitY = 1,
    left = 0,
    top = 0,
    x = 0,
    y = 0,
    z = 1,
    frame = 0,
    dragged = false
  let observer: ResizeObserver | undefined
  const fitScale = () =>
    Math.min(
      1,
      (1000 * (squareUnits ? w * 0.96 : w)) / (unitX * layout.value.width),
      (1000 * (squareUnits ? Math.max(1, h - 86) : h)) / (unitY * layout.value.height),
    )
  function measure(r = host.value!.getBoundingClientRect()) {
    left = r.left
    top = r.top
    w = r.width || 1
    h = r.height || 1
    unitX = squareUnits ? Math.min(w, h) : w
    unitY = squareUnits ? unitX : h
    if (squareUnits && plane.value) {
      plane.value.style.width = unitX + 'px'
      plane.value.style.height = unitY + 'px'
    }
  }
  function paint() {
    frame = 0
    if (plane.value)
      plane.value.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + z + ')'
    if (squareUnits) {
      host.value?.classList.toggle('zoomed-out', z < 0.8)
      plane.value?.style.setProperty('--camera-scale', String(z))
    }
    const percent = Math.round(z * 100) + '%'
    if (readout.value && readout.value.textContent !== percent) readout.value.textContent = percent
  }
  function move(dx: number, dy: number, now = false) {
    const { width, height } = layout.value
    // Even a corner leaf can be brought to the centre of the viewport.
    x = clamp(dx, w / 2 - (unitX * width * z) / 1000, w / 2)
    y = clamp(dy, h / 2 - (unitY * height * z) / 1000, h / 2)
    if (now) {
      cancelAnimationFrame(frame)
      paint()
    } else if (!frame) frame = requestAnimationFrame(paint)
  }
  function fit() {
    z = fitScale()
    move(
      (w - (unitX * layout.value.width * z) / 1000) / 2,
      (h - (unitY * layout.value.height * z) / 1000) / 2,
      true,
    )
  }
  function center(id = selected(), onlyIfOutside = false) {
    const pt = layout.value.points.find((t) => t.id === id)
    if (!pt) return
    const a = x + (pt.x * unitX * z) / 1000,
      b = y + (pt.y * unitY * z) / 1000
    if (onlyIfOutside && a >= 0.16 * w && a <= 0.84 * w && b >= 0.14 * h && b <= 0.76 * h) return
    z = Math.max(1, z)
    move(w * 0.5 - (pt.x * unitX * z) / 1000, h * 0.43 - (pt.y * unitY * z) / 1000)
  }
  function placeWithRoom(id: string, side: number, above: number, below: number) {
    const pt = layout.value.points.find((point) => point.id === id)
    if (!pt) return
    const px = x + (pt.x * unitX * z) / 1000
    const py = y + (pt.y * unitY * z) / 1000
    const minX = Math.min(side, w / 2)
    const minY = Math.min(above + z * 26, h - below)
    move(x + clamp(px, minX, w - minX) - px, y + clamp(py, minY, h - below) - py, true)
  }
  function reset() {
    if (!host.value) return
    measure()
    const root = layout.value.points[0]
    if ((squareUnits ? w >= h : fitScale() >= 0.65) || !root) fit()
    else if (root.id === selected()) {
      z = 1
      move(w * 0.5 - (unitX * root.x) / 1000, h * 0.685 - (unitY * root.y) / 1000, true)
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
    const tracked = pointers.delete(e.pointerId)
    if (!pointers.size) host.value?.classList.remove('panning')
    return tracked && !dragged && e.type === 'pointerup'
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
    const a = x + (unitX * z * pt.x) / 1000,
      b = y + (unitY * z * pt.y) / 1000
    if (a < w * 0.15 || a > w * 0.85 || b < h * 0.13 || b > h * 0.79)
      move(w * 0.5 - (unitX * z * pt.x) / 1000, h * 0.43 - (unitY * z * pt.y) / 1000)
  }
  onMounted(() => {
    // The parent calls showModal after its children mount. A hidden map
    // has zero bounds and reading them forces an extra layout of the page.
    if (host.value?.closest('dialog:not([open])')) {
      void nextTick(() => {
        if (host.value) reset()
      })
    } else reset()
    if (typeof ResizeObserver === 'undefined' || !host.value) return
    observer = new ResizeObserver(() => {
      const box = host.value?.getBoundingClientRect()
      if (!box?.width || !box.height || (box.width === w && box.height === h)) return
      // The right panel can resize the map. Keep the same world point and zoom.
      const rx = squareUnits ? (w / 2 - x) / unitX : x / w
      const ry = squareUnits ? (h / 2 - y) / unitY : y / h
      measure(box)
      move(
        squareUnits ? w / 2 - rx * unitX : rx * w,
        squareUnits ? h / 2 - ry * unitY : ry * h,
        true,
      )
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
    placeWithRoom,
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
