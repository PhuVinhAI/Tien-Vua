import { activeUnit } from './match'
import type { Frame } from './match'
export const beats: Record<string, number> = {
  pass: 570,
  cast: 1440,
  promote: 1850,
  demote: 1620,
  ult: 1900,
  spell: 1040,
  strike: 1100,
  order: 1090,
  travel: 850,
  fall: 1070,
  seal: 1040,
  return: 1130,
  charge: 920,
  spend: 850,
  block: 1440,
  flip: 1120,
  end: 1520,
  abyss: 980,
}
export const labels: Record<string, string> = {
  pass: 'Nhường',
  cast: 'Khai chiêu',
  promote: 'Thăng Vị',
  demote: 'Thoái vị',
  ult: 'Vương Uy',
  spell: 'Hiệu ứng',
  strike: 'Tấn công',
  order: 'Lệnh',
  travel: 'Di chuyển',
  fall: 'Vượt mép',
  seal: 'Ấn',
  return: 'Về gốc',
  charge: 'Nhận Lực',
  spend: 'Tiêu Lực',
  block: 'Chặn',
  flip: 'Lộ diện',
  end: 'Kết trận',
  abyss: 'Vực',
}
export const small = () =>
  typeof matchMedia === 'function' && matchMedia('(max-width:980px').matches
export function effects() {
  const motions: Animation[] = []
  const lit = new Set<HTMLElement>()
  const artifacts: HTMLElement[] = []
  function attach(field: Element, el: HTMLElement) {
    field.append(el)
    artifacts.push(el)
  }
  const noise: Record<number, AudioBuffer> = {}
  let ctx: AudioContext | undefined
  function skipMotion() {
    return (
      typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  }
  function soundReady(silent: boolean) {
    if (silent) return
    try {
      const Audio = window.AudioContext
      if (Audio && !ctx) ctx = new Audio()
      if (ctx?.state === 'suspended') ctx.resume().catch(() => {})
    } catch {}
  }
  function sound(fx: string, silent: boolean) {
    if (!ctx || silent || fx === 'pass' || ctx.state !== 'running') return
    try {
      const length = ['strike', 'fall', 'ult', 'abyss', 'end'].includes(fx) ? 0.41 : 0.16
      const time = ctx.currentTime,
        g = ctx.createGain(),
        filter = ctx.createBiquadFilter(),
        src = ctx.createBufferSource()
      if (!noise[length]) {
        const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate),
          data = b.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
        noise[length] = b
      }
      const buf = noise[length]
      const hit = ['strike', 'block', 'travel', 'order', 'end'].includes(fx)
      filter.type = hit ? 'lowpass' : 'bandpass'
      filter.Q.value = hit ? 3 : 5
      filter.frequency.setValueAtTime(hit ? 1050 : fx === 'charge' ? 500 : 2700, time)
      filter.frequency.exponentialRampToValueAtTime(
        fx === 'charge' ? 3000 : hit ? 120 : 360,
        time + length,
      )
      g.gain.setValueAtTime(0.0001, time)
      g.gain.linearRampToValueAtTime(0.16, time + (hit ? 0.006 : 0.048))
      g.gain.exponentialRampToValueAtTime(0.0001, time + length)
      src.buffer = buf
      src.connect(filter)
      filter.connect(g)
      g.connect(ctx.destination)
      src.start(time)
    } catch {}
  }
  function clearFx() {
    for (const m of motions) {
      m.finished?.catch((error: unknown) => {
        if ((error as Error)?.name !== 'AbortError') console.error(error)
      })
      m.cancel()
    }
    motions.length = 0
    for (const el of lit) {
      el.classList.remove('dv-lit')
      el.style.removeProperty('--lit')
    }
    lit.clear()
    for (const el of artifacts) el.remove()
    artifacts.length = 0
  }
  function animate(root: HTMLElement, f: Frame, me: number, speed: number) {
    const field = root.querySelector('.dv-field')
    if (!field) return
    const lanes = new Map<number, HTMLElement | null>()
    const targets = new Map<number, Element | null>()
    function line(i: number) {
      if (!lanes.has(i)) lanes.set(i, field!.querySelector<HTMLElement>('[data-lane="' + i + '"]'))
      return lanes.get(i)
    }
    function target(i: number) {
      if (!targets.has(i)) {
        const lane = line(i)
        targets.set(i, lane?.querySelector('.dv-man') ?? lane?.querySelector('.dv-unit') ?? null)
      }
      return targets.get(i)
    }
    const boxes = new Map<Element, DOMRect>()
    const rect = (e: Element | null | undefined) => {
      if (!e) return new DOMRect()
      if (!boxes.has(e)) boxes.set(e, e.getBoundingClientRect())
      return boxes.get(e)!
    }
    const center = (e: Element | null | undefined) => {
      const r = rect(e),
        p = rect(field)
      return [r.left + r.width / 2 - p.left, r.top + r.height / 2 - p.top]
    }
    const light = root.classList.contains('dv-lite'),
      reduced = skipMotion(),
      duration = (beats[f.fx] || 950) / speed
    const anim = (
      el: Element | null,
      frames: Keyframe[],
      ratio = 0.77,
      easing = 'cubic-bezier(.2,.7,.3,1)',
    ) => {
      if (!reduced && el?.animate)
        motions.push(el.animate(frames, { duration: duration * ratio, easing, fill: 'both' }))
    }
    const glow = ['block', 'fall', 'strike', 'end'].includes(f.fx)
      ? '#ff916b'
      : f.fx === 'charge' || f.fx === 'return'
        ? '#8df9c5'
        : '#ffe298'
    const beamFx = ['strike', 'spell', 'block'].includes(f.fx) && f.from >= 0
    const sparks =
      !light &&
      ['promote', 'strike', 'charge', 'ult', 'flip', 'block', 'return', 'end'].includes(f.fx)
    const needPosition = beamFx || sparks || f.fx === 'travel' || f.fx === 'fall'
    // Cache geometry before writing a class, particle or animation.
    if (!reduced && f.targets.length && needPosition) {
      rect(field)
      for (const i of f.targets) {
        if (target(i)) rect(target(i))
        if (f.fx === 'travel') rect(line(i)?.querySelectorAll('.dv-step')[f.from])
      }
      if (f.fx === 'fall') rect(field.querySelector('.dv-chasm'))
      if (beamFx) rect(target(f.from))
    }
    if (f.fx === 'promote' || f.fx === 'ult' || f.fx === 'block' || f.fx === 'end') {
      const flare = document.createElement('div')
      flare.className = 'dv-impact'
      flare.textContent =
        f.fx === 'promote'
          ? activeUnit(f.state, f.from).name
          : f.fx === 'ult'
            ? activeUnit(f.state, f.action!.i!).skills[4].name
            : f.fx === 'block'
              ? 'Chặn'
              : 'Hạ Vua'
      attach(field, flare)
      if (!reduced)
        anim(
          flare,
          [
            { scale: '.76', opacity: 0 },
            { scale: '1.08', opacity: 1, offset: 0.18 },
            { scale: '1', opacity: 1, offset: 0.65 },
            { opacity: 0, scale: '1.1' },
          ],
          0.95,
        )
      else flare.remove()
    }
    const drawn = new Set()
    for (const i of f.targets) {
      const lane = line(i),
        obj = target(i)
      if (!lane || !obj || drawn.has(i)) continue
      drawn.add(i)
      lit.add(lane)
      lane.classList.add('dv-lit')
      lane.style.setProperty('--lit', glow)
      if (reduced) continue
      const [x, y] = needPosition ? center(obj) : [0, 0]
      if (f.fx === 'travel') {
        const cell = lane.querySelectorAll('.dv-step')[f.from],
          [ox, oy] = center(cell)
        anim(
          obj,
          [
            { translate: ox - x + 'px ' + (oy - y) + 'px' },
            {
              translate: (ox - x) * 0.52 + 'px ' + ((oy - y) * 0.52 - 12) + 'px',
              scale: '1.18',
              offset: 0.5,
            },
            { translate: '0px 0px', scale: '1' },
          ],
          0.81,
          'ease-in-out',
        )
      } else if (f.fx === 'fall') {
        const r = rect(field.querySelector('.dv-chasm')),
          c = rect(obj)
        const horiz = r.height > r.width,
          dx = horiz ? r.left + r.width / 2 - c.left - c.width / 2 : 0,
          dy = horiz ? 0 : r.top + r.height / 2 - c.top - c.height / 2
        anim(
          obj,
          [
            { translate: '0px 0px' },
            { translate: dx * 0.68 + 'px ' + (dy * 0.68 - 10) + 'px', scale: '1.15', offset: 0.45 },
            { translate: dx + 'px ' + dy + 'px', rotate: '115deg', scale: '.08', opacity: 0 },
          ],
          0.92,
          'ease-in',
        )
      } else if (f.fx === 'promote') {
        anim(
          obj,
          [
            { scale: '.9', translate: '0 0' },
            {
              scale: '1.34',
              translate: '0 -10px',
              offset: 0.5,
            },
            { scale: '1', translate: '0 0' },
          ],
          1.1,
        )
      } else if (f.fx === 'demote') {
        anim(
          obj,
          [
            { opacity: 0, scale: '1.28', translate: '0 -22px' },
            { opacity: 1, scale: '.85', translate: '0 2px', offset: 0.52 },
            { opacity: 1, scale: '1', translate: '0 0' },
          ],
          0.72,
        )
      } else if (f.fx === 'flip') {
        anim(obj, [
          { rotate: 'y 170deg', scale: '.8', opacity: 0.05 },
          { rotate: 'y 90deg', scale: '1.35', offset: 0.38 },
          { rotate: 'y 0deg', scale: '1' },
        ])
      } else if (f.fx === 'return')
        anim(obj, [
          { opacity: 0, scale: '.1', translate: '0px -40px' },
          { scale: '1.32', opacity: 1, offset: 0.7 },
          { scale: '1', translate: '0px 0px' },
        ])
      else if (f.fx === 'strike')
        anim(
          obj,
          [
            { translate: '0px 0px' },
            { translate: '0px 0px', offset: 0.46 },
            { translate: '-5px 1px' },
            { translate: '6px -2px' },
            { translate: '-3px 1px' },
            { translate: '0px 0px' },
          ],
          0.88,
          'ease-out',
        )
      else anim(obj, [{ scale: '1' }, { scale: '1.21', opacity: 0.86 }, { scale: '1' }])
      if (f.fx === 'seal' || f.fx === 'block' || f.fx === 'charge' || f.fx === 'spend') {
        const el =
          f.fx === 'charge' || f.fx === 'spend'
            ? lane.querySelector('.pips')
            : field
                .querySelectorAll('.dv-bank')
                [(f.fx === 'block' ? f.actor : i >> 2) === me ? 0 : 1].querySelector('.dv-seal')
        anim(el, [{ scale: '1' }, { scale: '1.25', opacity: 0.8 }, { scale: '1' }])
      }
      if (beamFx && i !== f.from && target(f.from)) {
        const [sx, sy] = center(target(f.from)),
          dx = x - sx,
          dy = y - sy
        const beam = document.createElement('i')
        beam.className = 'dv-bolt'
        beam.style.cssText =
          'left:' +
          sx +
          'px;top:' +
          sy +
          'px;width:' +
          Math.hypot(dx, dy) +
          'px;rotate:' +
          Math.atan2(dy, dx) +
          'rad;--spark:' +
          glow
        attach(field, beam)
        anim(
          beam,
          [
            { scale: '0 1', opacity: 0.1 },
            { scale: '1 1', opacity: 1, offset: 0.56 },
            { scale: '1 .1', opacity: 0 },
          ],
          0.66,
        )
      }
      if (sparks) {
        for (let k = 0; k < 4; k++) {
          const p = document.createElement('i')
          p.className = 'dv-spark'
          const ang = (k * Math.PI) / 2 + Math.PI / 4,
            d = 18 + (k % 4) * 8
          p.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + glow + ';color:' + glow
          attach(field, p)
          anim(
            p,
            [
              { opacity: 0 },
              { opacity: 0, offset: f.fx === 'strike' ? 0.39 : 0.08 },
              { opacity: 1, offset: 0.46 },
              {
                translate: Math.cos(ang) * d + 'px ' + Math.sin(ang) * d + 'px',
                opacity: 0,
                scale: '.1',
              },
            ],
            0.93,
          )
        }
      }
    }
  }
  return {
    soundReady,
    sound,
    animate,
    clearFx,
    dispose: () => {
      ctx?.close().catch(() => {})
    },
  }
}
