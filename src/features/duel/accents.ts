import { skillOf, type Frame } from './match'

// A single crest per public target. Even a four-target Vương Uy shares its
// title, with secondary rays omitted. No cursor follows a concealed commander.
type Point = readonly number[]
type Context = {
  frame: Frame
  index: number
  at: Point
  guide?: HTMLElement | null
  source?: Point
  size: number
  light: boolean
  color: string
  add: (node: HTMLElement) => void
  animate: (el: Element, frames: Keyframe[], ratio?: number, easing?: string) => void
}
type Glyph =
  | 'focus'
  | 'aegis'
  | 'counter'
  | 'unveil'
  | 'lance'
  | 'restore'
  | 'flare'
  | 'frost'
  | 'swap'
  | 'step'
  | 'crest'
  | 'wave'
const delta = (x: number, y: number) => x + 'px ' + y + 'px'
const gradient = (angle: number) => angle + 'deg'

export function tint(f: Frame) {
  if (f.detail === 'swap') return '#dfa6ff'
  if (f.detail === 'steal') return '#a9ffe0'
  switch (f.fx) {
    case 'charge':
    case 'return':
    case 'spell':
      return '#92ffd9'
    case 'travel':
      return f.state.men[f.targets[0]]?.p < f.from ? '#86ebff' : '#ffdf84'
    case 'seal':
    case 'fall':
    case 'rescue':
    case 'flip':
      return '#9befff'
    case 'swim':
      return '#83eee0'
    case 'abyss':
      return f.state.men[f.targets[0]]?.p === 5 ? '#77e9ff' : '#ff956e'
    case 'block':
    case 'strike':
    case 'end':
    case 'spend':
    case 'demote':
      return '#ff916b'
    default:
      return '#ffe298'
  }
}

export function paintAccent({
  frame: f,
  index,
  at: [x, y],
  source,
  guide,
  size,
  light,
  color,
  add,
  animate,
}: Context) {
  const d = Math.max(34, Math.min(94, size))
  const y0 = y - d * 0.29
  function glyph(name: Glyph, factor = 1, cy = y, cx = x) {
    const el = document.createElement('i'),
      n = d * factor
    el.className = 'ritual-fx fx-' + name
    el.setAttribute('aria-hidden', 'true')
    el.style.cssText =
      'width:' +
      n +
      'px;height:' +
      n +
      'px;left:' +
      (cx - n / 2) +
      'px;top:' +
      (cy - n / 2) +
      'px;--lit:' +
      color
    add(el)
    return el
  }
  function pulse(el: Element, start = '.33', end = '1.23', twist = 0) {
    animate(
      el,
      [
        { scale: start, opacity: 0, rotate: gradient(-twist) },
        { scale: '1.06', opacity: 1, offset: 0.32 },
        { scale: '1', opacity: 1, offset: 0.6 },
        { opacity: 0, scale: end, rotate: gradient(twist) },
      ],
      0.94,
    )
  }
  function wave() {
    if (!light)
      animate(
        glyph('wave', 1.1),
        [
          { opacity: 0, scale: '.28' },
          { opacity: 0.83, scale: '.7', offset: 0.28 },
          { opacity: 0, scale: '1.65' },
        ],
        0.84,
        'ease-out',
      )
  }
  function flight(icon: Glyph, start: number, end: number) {
    animate(
      glyph(icon, 0.91),
      [
        { translate: delta(0, start * d), opacity: 0, scale: '.35' },
        { translate: delta(0, -0.18 * d), scale: '1', opacity: 1, offset: 0.4 },
        { translate: delta(0, end * d), opacity: 0, scale: '.52' },
      ],
      0.97,
      'ease-in-out',
    )
  }
  const [ox, oy] = source ?? [x, y]
  switch (f.fx) {
    case 'travel': {
      const swap = f.detail === 'swap'
      if (light && !swap) return
      const badge = swap ? glyph('swap', 1.09, oy, ox) : guide
      if (!badge) return
      if (!swap) {
        const n = d * 0.64
        badge.style.cssText =
          'left:' +
          (ox - n / 2) +
          'px;top:' +
          (oy - n / 2) +
          'px;width:' +
          n +
          'px;height:' +
          n +
          'px'
      }
      if (!swap) badge.style.rotate = Math.atan2(y - oy, x - ox) + 'rad'
      if (!swap && f.state.men[index].p < f.from) badge.style.backgroundImage = 'var(--retrace)'
      animate(
        badge,
        [
          { opacity: 0, scale: '.4' },
          { opacity: 1, scale: '1', offset: 0.3 },
          { opacity: 0.93, scale: '.87', offset: 0.58 },
          { opacity: 0, scale: '.64' },
        ],
        0.82,
      )
      break
    }
    case 'order':
      pulse(glyph('focus', 1.5), '1.7', '1.1', 26)
      break
    case 'flip':
      animate(
        glyph('unveil', 1.02, y0),
        [
          { opacity: 0, scale: '.35 .01' },
          { opacity: 1, scale: '1.1 .95', offset: 0.34 },
          { opacity: 1, scale: '1', offset: 0.6 },
          { translate: '0 -14px', scale: '1.2 .1', opacity: 0 },
        ],
        0.94,
      )
      break
    case 'demote':
      animate(
        glyph('crest', 1.1, y0),
        [
          { opacity: 0, translate: delta(0, -0.5 * d) },
          { opacity: 1, rotate: '0deg', offset: 0.21 },
          { translate: delta(0, 0.53 * d), rotate: '32deg', scale: '.4', opacity: 0 },
        ],
        0.89,
        'ease-in',
      )
      wave()
      break
    case 'seal':
      if (f.detail === 'restore') flight('restore', 0.6, -1)
      else pulse(glyph('aegis', 1.34), '1.35', '.48')
      break
    case 'return':
    case 'rescue':
      pulse(glyph('aegis', 1.19), '1.66', '.1')
      wave()
      break
    case 'charge':
      if (f.detail === 'recharge') pulse(glyph('restore', 1.25), '.65', '1.28', 115)
      else if (f.detail === 'steal' && source)
        animate(
          glyph('frost', 0.83),
          [
            { translate: delta(ox - x, oy - y), opacity: 0 },
            { translate: delta(ox - x, oy - y), opacity: 1, offset: 0.14 },
            { translate: delta(0, 0), scale: '1.22', opacity: 1, offset: 0.7 },
            { scale: '.24', opacity: 0 },
          ],
          0.96,
          'ease-in-out',
        )
      else flight('frost', 0.56, -1.05)
      wave()
      break
    case 'spend':
      flight('flare', -0.86, 0.63)
      break
    case 'strike':
      animate(
        glyph('lance', 1.53),
        [
          { opacity: 0, scale: '.16' },
          { opacity: 0, scale: '.26', offset: 0.29 },
          { opacity: 1, scale: '1.07', offset: 0.48 },
          { opacity: 0, scale: '1.37' },
        ],
        0.89,
      )
      break
    case 'block':
      pulse(glyph(f.action?.kind === 'decree' ? 'counter' : 'aegis', 1.29), '1.54', '.74')
      wave()
      break
    case 'ult':
      if (index === f.from) {
        pulse(glyph('crest', 1.14, y0))
        wave()
      } else pulse(glyph('focus', 1.2), '1.57', '.97', 20)
      break
    case 'cast': {
      if (index !== f.from && f.from >= 0) {
        pulse(glyph('focus', 1.21), '1.34', '.88')
        break
      }
      const type = f.action?.kind === 'cast' ? skillOf(f.action).type : ''
      const name: Glyph =
        type === 'I'
          ? 'crest'
          : type === 'C'
            ? 'aegis'
            : type === 'L'
              ? 'unveil'
              : type === 'R' || type === 'V'
                ? 'restore'
                : type === 'S'
                  ? 'flare'
                  : 'focus'
      pulse(
        glyph(name, name === 'focus' ? 1.47 : 1.05, name === 'focus' ? y : y0),
        '.61',
        '1.3',
        name === 'focus' ? 65 : 0,
      )
      break
    }
    case 'spell':
      pulse(glyph('wave', 1.18), '.25', '1.62')
      if (!light) pulse(glyph('frost', 0.72, y0))
      break
    case 'note':
      pulse(glyph('focus', 1.2))
      break
  }
}
