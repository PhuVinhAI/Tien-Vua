import type { Frame } from './match'
import './ceremony.css'

// 'abyss' is shared by a fall and banishment in the engine. 'return' also
// covers Hộ Giá. Never infer an event from its translated message or a face.
export function ceremonyFor(f: Frame, i: number) {
  if (f.fx === 'fall') return 'fall'
  if ((f.fx === 'abyss' || f.fx === 'end') && f.state.men[i]?.p === 6) return 'exile'
  if (f.fx === 'abyss' && f.state.men[i]?.p === 5) return 'rift'
  if (f.fx === 'return' && f.action?.kind === 'reset') return 'origin'
  if (f.fx === 'promote') return 'ascend'
}
export function beatName(f: Frame) {
  if (f.herald || f.farewell) return f.actor === f.targets[0] >> 2 ? 'Tự tiễn Vua' : 'Tiễn Vua'
  const kind = ceremonyFor(f, f.targets[0])
  if (f.detail === 'swap') return 'Hoán vị'
  if (f.detail === 'recharge') return 'Hồi chiêu'
  if (f.detail === 'steal') return 'Cướp Lực'
  if (f.detail === 'restore') return 'Hồi Ấn'
  if (f.fx === 'seal') return 'Hộ Giá'
  if (f.fx === 'block' && f.action?.kind === 'decree') return 'Kháng Chỉ'
  if (f.fx === 'cast' && f.action?.kind === 'cast' && f.action.i === -1) return 'Vương Lệnh'
  if (f.fx === 'travel') return f.state.men[f.targets[0]]?.p < f.from ? 'Lùi' : 'Tiến'
  if (f.fx === 'order' && !f.targets.length) return 'Đổi lệnh'
  if (f.fx === 'charge' && f.action?.kind === 'gift') return 'Trao Lực'
  if (kind === 'origin') return 'Quy Nguyên'
  if (kind === 'exile' && f.fx !== 'end') return 'Trục xuất'
}
type Point = readonly number[]
type Paint = {
  kind: NonNullable<ReturnType<typeof ceremonyFor>>
  target: Element
  at: Point
  source?: Point
  size: number
  river?: DOMRect
  board: DOMRect
  light: boolean
  farewell?: boolean
  own?: boolean
  add: (el: HTMLElement) => void
  animate: (el: Element, frames: Keyframe[], ratio?: number, easing?: string) => void
}
// Use compositor transforms on small local drawings. All geometry is already
// measured, so this function only writes and never forces another layout.
export function performCeremony({
  kind,
  target,
  at: [x, y],
  source,
  size,
  river,
  board,
  light,
  farewell,
  own,
  add,
  animate,
}: Paint) {
  const px = (dx: number, dy: number) => dx + 'px ' + dy + 'px'
  function mark(name: string, side: number, left = x, top = y) {
    const el = document.createElement('i')
    el.className = 'ritual-fx ' + name
    el.setAttribute('aria-hidden', 'true')
    el.style.cssText =
      'width:' +
      side +
      'px;height:' +
      side +
      'px;left:' +
      (left - side / 2) +
      'px;top:' +
      (top - side / 2) +
      'px'
    add(el)
    return el
  }
  const d = Math.max(38, Math.min(size, 106))
  if (kind === 'fall' && river) {
    const across = river.height > river.width
    const dx = across ? river.x - board.x + river.width / 2 - x : 0
    const dy = across ? 0 : river.y - board.y + river.height / 2 - y
    if (farewell) {
      // Keep the subsequent public reveal and banishment beats in order.
      const crown = mark('fx-crest departing', d * 1.1)
      animate(
        crown,
        [
          { scale: '.2', opacity: 0 },
          { translate: px(0, -d * 0.63), opacity: 1, scale: '1', offset: 0.19 },
          {
            translate: px(dx, dy - d * 0.51),
            scale: '1.06',
            rotate: own ? '-24deg' : '18deg',
            opacity: 1,
            offset: 0.63,
          },
          { translate: px(dx, dy), rotate: own ? '-120deg' : '135deg', scale: '.05', opacity: 0 },
        ],
        0.94,
        'linear',
      )
      if (!light) {
        const burst = mark('rays last-rays', d * 2.1, x + dx, y + dy)
        burst.style.color = own ? '#ff8879' : '#ffe298'
        animate(
          burst,
          [
            { opacity: 0, scale: '.2' },
            { opacity: 0, offset: 0.44 },
            { opacity: 0.95, scale: '.97', offset: 0.69 },
            { opacity: 0, scale: '1.26', rotate: '52deg' },
          ],
          0.98,
        )
      }
    }
    const r = mark(
      'undertow',
      Math.min(d * 1.65, across ? river.width * 1.15 : river.height * 1.65),
      x + dx,
      y + dy,
    )
    if (farewell) r.classList.add(own ? 'last-dusk' : 'last-dawn')
    animate(
      r,
      [
        { opacity: 0, scale: '.18', rotate: '-70deg' },
        { opacity: 1, scale: '.95', offset: 0.47 },
        { scale: '1.12', opacity: 1, offset: 0.74 },
        { rotate: '95deg', scale: '.3', opacity: 0 },
      ],
      0.99,
      'ease-in-out',
    )
    animate(
      target,
      [
        { translate: '0px 0px', scale: '1', opacity: 1 },
        { translate: px(dx * 0.36, dy * 0.36 - 9), rotate: '-13deg', scale: '1.13', offset: 0.31 },
        { translate: px(dx, dy), scale: '.58', opacity: 1, rotate: '65deg', offset: 0.63 },
        { translate: px(dx, dy), scale: '.04', rotate: '125deg', opacity: 0 },
      ],
      0.82,
      'linear',
    )
    if (!light)
      animate(
        mark('surface', d, x + dx, y + dy),
        [
          { scale: '.2 .12', opacity: 0 },
          { scale: '.4 .22', opacity: 0, offset: 0.5 },
          { scale: '1 .5', opacity: 1, offset: 0.66 },
          { scale: '1.55 .75', opacity: 0 },
        ],
        0.99,
        'ease-out',
      )
  } else if (kind === 'rift') {
    animate(
      mark('undertow', d * 1.34),
      [
        { opacity: 0, scale: '1.55', rotate: '-80deg' },
        { opacity: 0.89, scale: '1', offset: 0.44 },
        { rotate: '80deg', scale: '.4', opacity: 0 },
      ],
      0.9,
    )
    animate(
      target,
      [{ scale: '.74', opacity: 0.38 }, { scale: '1.1', opacity: 1, offset: 0.52 }, { scale: '1' }],
      0.72,
    )
  } else if (kind === 'exile') {
    if (!light)
      for (const sign of [-1, 1]) {
        const chain = mark('chain', d * 1.95)
        chain.style.rotate = sign * 37 + 'deg'
        animate(
          chain,
          [
            { scale: '0 1', opacity: 0 },
            { scale: '1 1', opacity: 1, offset: 0.32 },
            { scale: '1 1', opacity: 1, offset: 0.7 },
            { scale: '1 .45', opacity: 0 },
          ],
          0.92,
        )
      }
    const stamp = mark('edict', d * 1.27)
    animate(target, [{ opacity: 0.3 }, { opacity: 0.2, offset: 0.52 }, { opacity: 1 }], 0.93)
    animate(
      stamp,
      [
        { opacity: 0, scale: '1.48', rotate: '-24deg' },
        { opacity: 1, scale: '.86', rotate: '0deg', offset: 0.36 },
        { scale: '1', opacity: 1, offset: 0.68 },
        { scale: '.7', opacity: 0 },
      ],
      0.94,
      'ease-out',
    )
  } else if (kind === 'origin') {
    const [ox, oy] = source ?? [x, y]
    const ring = mark('origin', d * 1.7)
    animate(
      ring,
      [
        { translate: px(ox - x, oy - y), rotate: '-100deg', scale: '.3', opacity: 0 },
        { translate: px(ox - x, oy - y), scale: '.93', opacity: 1, offset: 0.18 },
        { translate: '0px 0px', rotate: '40deg', scale: '.7', opacity: 1, offset: 0.54 },
        { translate: '0px 0px', scale: '1.05', opacity: 1, offset: 0.73 },
        { rotate: '90deg', scale: '1.22', opacity: 0 },
      ],
      0.97,
      'ease-in-out',
    )
    animate(
      target,
      [
        { scale: '.01', opacity: 0 },
        { scale: '.1', opacity: 0, offset: 0.42 },
        { scale: '1.15', opacity: 1, offset: 0.76 },
        { scale: '1', opacity: 1 },
      ],
      0.94,
      'ease-out',
    )
    if (!light)
      animate(
        mark('surface', d),
        [
          { opacity: 0, scale: '1.6' },
          { opacity: 1, scale: '1.1', offset: 0.54 },
          { opacity: 0, scale: '.2' },
        ],
        0.78,
        'ease-in',
      )
  } else if (kind === 'ascend') {
    if (!light)
      animate(
        mark('rays', d * 2.35),
        [
          { scale: '.33', opacity: 0, rotate: '-18deg' },
          { scale: '1', opacity: 1, offset: 0.34 },
          { scale: '1.1', opacity: 0.86, offset: 0.64 },
          { scale: '1.2', opacity: 0, rotate: '18deg' },
        ],
        0.97,
      )
    const wings = mark('ascend', d * 1.96, x, y - d * 0.18)
    animate(
      wings,
      [
        { scale: '.12 .66', opacity: 0, translate: '0px 12px' },
        { opacity: 1, scale: '1.08', translate: '0px 0px', offset: 0.35 },
        { scale: '1', opacity: 1, offset: 0.74 },
        { scale: '1.1', translate: '0px -12px', opacity: 0 },
      ],
      0.98,
    )
    animate(
      target,
      [
        { scale: '.9' },
        { scale: '1.23', translate: '0px -8px', offset: 0.4 },
        { scale: '1.16', translate: '0px -6px', offset: 0.74 },
        { scale: '1', translate: '0px 0px' },
      ],
      0.96,
    )
  }
}
