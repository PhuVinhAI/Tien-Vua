import { paintAccent, tint } from './accents'
import { commandSide } from '../../core/orders'
import { royalEffect, type Effect } from '../../core/model'
import { formById, promotionRank } from '../../core/promotion'
import { victoryNames } from '../../core/victory'
import { ceremonyFor, performCeremony } from './ceremony'
import { activeUnit, E } from './match'
import { presentPiece } from './presentation'
import type { Frame } from './match'
export const beats: Record<string, number> = {
  note: 950,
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
  rescue: 1130,
  charge: 920,
  spend: 850,
  block: 1440,
  swim: 760,
  storm: 1130,
  flip: 1120,
  end: 1520,
  abyss: 980,
} satisfies Record<Effect, number>
// The speed multiplier shortens motion. Give key rulings a readable hold.
const holds: Record<string, number> = {
  cast: 1020,
  ult: 1150,
  spell: 730,
  strike: 770,
  promote: 1140,
  block: 1000,
  swim: 420,
  storm: 620,
  seal: 1080,
  demote: 1460,
  return: 1020,
  rescue: 870,
  fall: 700,
  abyss: 670,
  end: 1130,
}
export function beatDuration(
  f: Pick<Frame, 'fx' | 'text' | 'farewell' | 'herald' | 'royal' | 'detail'>,
  speed: number,
) {
  if (f.herald) return Math.max(1620, 2240 / speed)
  if (f.farewell) return Math.max(1350, 2050 / speed)
  const royal = f.royal ?? royalEffect(f.detail)
  if (royal === 'law' || royal === 'passive')
    return Math.max(1050, (royal === 'law' ? 1720 : 1570) / speed)
  const min = f.fx === 'order' ? (/chọn màu phe/i.test(f.text) ? 1350 : 730) : (holds[f.fx] ?? 0)
  return Math.max(min, (beats[f.fx] || 950) / speed)
}
export const labels: Record<string, string> = {
  note: 'Diễn biến',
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
  rescue: 'Kéo từ Vực',
  charge: 'Nhận Lực',
  spend: 'Tiêu Lực',
  block: 'Chặn',
  swim: 'Bơi né',
  storm: 'Gió bão',
  flip: 'Lộ diện',
  end: 'Kết trận',
  abyss: 'Vực',
} satisfies Record<Effect, string>
export const small = () =>
  typeof matchMedia === 'function' && matchMedia('(max-width:980px)').matches
export function effects() {
  const motions: Animation[] = []
  const swimMotions: Animation[] = []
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
      const length = ['strike', 'fall', 'ult', 'abyss', 'end', 'storm'].includes(fx) ? 0.41 : 0.16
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
    // Keep the ending pose if the viewer steps onto the same CSS-driven beat again.
    for (const motion of swimMotions)
      if (motion.playState === 'running' || motion.playState === 'paused') motion.finish()
    swimMotions.length = 0
    for (const el of lit) {
      el.classList.remove('dv-lit')
      el.style.removeProperty('--lit')
    }
    lit.clear()
    for (const el of artifacts) el.remove()
    artifacts.length = 0
  }
  function animate(root: HTMLElement, f: Frame, _me: number, speed: number, stepped = false) {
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
        targets.set(
          i,
          lane?.querySelector('.dv-man, .dv-out .zone-mark') ??
            lane?.querySelector('.dv-unit') ??
            null,
        )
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
      duration = beatDuration(f, speed)
    const anim = (el: Element | null, frames: Keyframe[], ratio = 0.77, easing = 'linear') => {
      if (!reduced && el?.animate)
        motions.push(el.animate(frames, { duration: duration * ratio, easing, fill: 'both' }))
    }
    const royal = f.royal ?? royalEffect(f.detail)
    if (royal) {
      const notice = field.querySelector('.royal-notice')
      const mandate = royal === 'mandate'
      anim(
        notice,
        [
          { opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { opacity: 1, offset: 0.81 },
          { opacity: 0 },
        ],
        0.99,
      )
      anim(
        notice?.querySelector('.royal-notice-plaque') ?? null,
        [
          { scale: light ? '1' : '.82', translate: '0 12px' },
          { scale: light ? '1' : '1.05', translate: '0 0', offset: 0.3 },
          { scale: '1', translate: '0 0' },
        ],
        0.73,
        'ease-out',
      )
      if (mandate && !light) {
        if (f.state.men[f.from]?.form === 'LT-V-TD') {
          for (const lane of f.targets) {
            const piece = target(lane)
            anim(
              piece ?? null,
              [
                { filter: 'brightness(1)' },
                { filter: 'brightness(1.55) drop-shadow(0 0 10px #ffdf91)', offset: 0.4 },
                { filter: 'brightness(1)' },
              ],
              0.9,
              'ease-in-out',
            )
          }
        }
        anim(
          notice?.querySelector('.royal-dawn') ?? null,
          [
            { opacity: 0, scale: '.35 1' },
            { opacity: 1, offset: 0.24 },
            { opacity: 0.5, scale: '1.13 1' },
          ],
          0.97,
          'ease-out',
        )
        anim(
          notice?.querySelector('.royal-horizon') ?? null,
          [{ scale: '1.27' }, { scale: '1.01' }],
          1,
          'ease-out',
        )
      }
      if (!mandate && !light) {
        anim(
          notice?.querySelector('.royal-emblem-frame') ?? null,
          [
            { scale: '.25 1', opacity: 0 },
            { scale: '1.03 1', opacity: 1, offset: 0.42 },
            { scale: '1 1', opacity: 1 },
          ],
          0.51,
          'ease-out',
        )
        anim(
          notice?.querySelector('.royal-emblem') ?? null,
          [
            { scale: '.42', rotate: '-16deg', opacity: 0 },
            { scale: '1.1', rotate: '3deg', opacity: 1, offset: 0.56 },
            { scale: '1', rotate: '0deg' },
          ],
          0.5,
          'ease-out',
        )
        if (royal === 'law')
          anim(
            line(f.from)?.querySelector('.royal-law-mark') ?? null,
            [{ scale: '1' }, { scale: '1.27', offset: 0.34 }, { scale: '1' }],
            0.85,
            'ease-out',
          )
      }
    }
    function gustWake(i: number) {
      const lane = line(i)
      const piece = target(i)
      const trail = lane?.querySelector<SVGElement>('.storm-wake')
      const prior = lane?.querySelectorAll('.dv-step')[f.state.men[i].p - 1]
      if (!piece || !prior) return
      const [x, y] = center(piece)
      const [fromX, fromY] = center(prior)
      const dx = x - fromX
      const dy = y - fromY
      if (trail) {
        trail.style.rotate = Math.atan2(dy, dx) + 'rad'
        anim(
          trail,
          [
            { opacity: 0, translate: -dx * 0.6 + 'px ' + -dy * 0.6 + 'px', scale: '.78' },
            { opacity: 1, offset: 0.27 },
            { opacity: 0, translate: dx * 0.38 + 'px ' + dy * 0.38 + 'px', scale: '1.16' },
          ],
          light ? 0.5 : 0.74,
          'ease-out',
        )
      }
      if (f.fx === 'storm')
        anim(
          piece,
          [{ translate: -dx + 'px ' + -dy + 'px' }, { translate: '0 0' }],
          light ? 0.42 : 0.63,
          'cubic-bezier(.25,.65,.35,1)',
        )
    }

    if (f.herald) {
      const banner = root.querySelector('.auto-farewell')
      if (banner && !reduced) {
        anim(
          banner,
          [
            { opacity: 0, scale: light ? '1' : '.9' },
            { opacity: 1, scale: '1', offset: 0.14 },
            { opacity: 1, scale: '1', offset: 0.84 },
            stepped ? { opacity: 1, scale: '1' } : { opacity: 0, scale: light ? '1' : '1.035' },
          ],
          1,
          'linear',
        )
        if (!light) {
          const self = f.targets[0] >> 2 === f.actor
          anim(
            banner.querySelector('.last-crown'),
            self
              ? [
                  { opacity: 0, translate: '-50% -80%', rotate: '4deg' },
                  { opacity: 1, translate: '-50% -38%', rotate: '-17deg', offset: 0.65 },
                  { translate: '-50% -50%', rotate: '-11deg' },
                ]
              : [
                  { opacity: 0, scale: '.3', rotate: '-50deg' },
                  { opacity: 1, scale: '1.09', rotate: '4deg', offset: 0.7 },
                  { scale: '1', rotate: '0deg' },
                ],
            0.4,
            'ease-out',
          )
        }
      }
    }
    const glow = tint(f)
    if (f.fx === 'storm') {
      anim(
        field.querySelector('.storm-gust'),
        [
          { opacity: 0 },
          { opacity: 0.82, offset: 0.28 },
          { opacity: 0.55, offset: 0.7 },
          { opacity: stepped ? 0.42 : 0 },
        ],
        0.98,
      )
      if (!light)
        for (const trail of field.querySelectorAll('.gust-trails'))
          anim(trail, [{ strokeDashoffset: '92' }, { strokeDashoffset: '0' }], 0.93, 'ease-out')
      for (const i of f.targets) {
        const lane = line(i)
        if (!lane) continue
        gustWake(i)
        lit.add(lane)
        lane.classList.add('dv-lit')
        lane.style.setProperty('--lit', '#a3e9f4')
      }
      return
    }
    if (f.fx === 'fall' && f.detail === 'gust') for (const i of f.targets) gustWake(i)
    const beamFx = ['strike', 'spell', 'block'].includes(f.fx) && f.from >= 0
    const traced = beamFx || f.detail === 'steal'
    const publicTargets = f.targets.length
      ? f.targets
      : (f.fx === 'spell' || f.fx === 'ult') && f.from >= 0
        ? [f.from]
        : []
    const first = ceremonyFor(f, publicTargets[0])
    const bank = (side: number) => field.querySelector('[data-phe="' + side + '"]')
    const sides = (side: number) => bank(side)?.querySelector('.dv-teamlabel') ?? null
    if (!publicTargets.length) {
      // Empty order is a public choice of SIDE. Never invent a fixed piece.
      const recipient =
        f.fx === 'order'
          ? commandSide(E.currentOrder(f.state))
          : f.fx === 'pass'
            ? f.state.pass
              ? f.state.phase === 'pre'
                ? f.state.who
                : 1 - f.state.who
              : 1 - f.actor
            : f.actor
      if (!reduced && recipient !== null) {
        if (f.fx === 'pass' && recipient !== f.actor)
          anim(sides(f.actor), [{ opacity: 1 }, { opacity: 0.5 }, { opacity: 1 }], 0.62)
        anim(
          sides(recipient),
          [{ scale: '1' }, { scale: '1.12', color: glow }, { scale: '1' }],
          0.96,
        )
      }
      return
    }
    const origin = (i: number) =>
      f.from < 5
        ? line(i)?.querySelectorAll('.dv-step')[f.from]
        : line(i)?.querySelector('.dv-road')
    const river = f.fx === 'fall' || f.fx === 'rescue' ? field.querySelector('.dv-chasm') : null
    // Cache geometry before writing a class, particle or animation.
    if (!reduced && f.fx !== 'swim') {
      rect(field)
      for (const i of publicTargets) {
        if (target(i)) rect(target(i))
        if (f.fx === 'travel' || first === 'origin') rect(origin(i))
      }
      if (river) rect(river)
      if (traced) rect(target(f.from))
    }
    if (
      !reduced &&
      !royal &&
      (f.fx === 'promote' ||
        (f.fx === 'ult' && publicTargets.includes(f.from)) ||
        f.fx === 'block' ||
        f.fx === 'end')
    ) {
      const flare = document.createElement('div')
      flare.className =
        'dv-impact coronation' + (f.fx === 'end' || f.fx === 'block' ? ' sever' : '')
      flare.setAttribute('aria-hidden', 'true')
      const promoted = f.fx === 'promote' ? presentPiece(f.state, f.from) : undefined
      const form =
        f.fx === 'promote' ? formById(promoted?.formId ?? f.state.men[f.from]?.form) : undefined
      const rank = promotionRank(form)
      if (rank) flare.dataset.formRank = rank.tone
      flare.textContent =
        promoted?.name ??
        form?.name ??
        f.title ??
        (f.fx === 'promote'
          ? activeUnit(f.state, f.from).name
          : f.fx === 'ult'
            ? (activeUnit(f.state, f.from).skills[4] ?? activeUnit(f.state, f.from).skills[0]).name
            : f.fx === 'block'
              ? f.action?.kind === 'decree'
                ? 'Kháng Chỉ'
                : 'Chặn'
              : f.state.winReason
                ? victoryNames[f.state.winReason]
                : f.state.stormDraw
                  ? 'Hai phe hòa'
                  : 'Hạ Vua')
      attach(field, flare)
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
    }
    // Only a decree spends a seal on a block. A counter skill may spend Force instead.
    const sealSide =
      (f.fx === 'block' && f.action?.kind === 'decree') || first === 'origin'
        ? f.actor
        : f.fx === 'seal'
          ? publicTargets[0] >> 2
          : null
    if (!reduced && sealSide !== null)
      anim(
        bank(sealSide)?.querySelector('.dv-seal') ?? null,
        [{ scale: '1' }, { scale: '1.14', color: glow }, { scale: '1' }],
        0.84,
      )
    const drawn = new Set()
    for (const i of publicTargets) {
      const lane = line(i),
        obj = target(i)
      if (!lane || !obj || drawn.has(i)) continue
      drawn.add(i)
      lit.add(lane)
      lane.classList.add('dv-lit')
      lane.style.setProperty('--lit', glow)
      if (reduced) continue
      if (f.fx === 'swim') {
        for (const motion of lane.getAnimations?.({ subtree: true }) ?? []) {
          const { animationName } = motion as CSSAnimation
          if (!animationName?.startsWith('swim-')) continue
          motion.currentTime = 0
          motion.play()
          swimMotions.push(motion)
        }
        continue
      }
      const [x, y] = center(obj)
      const kind = ceremonyFor(f, i)
      if (kind) {
        const box = rect(obj)
        performCeremony({
          kind,
          farewell: f.farewell,
          own: i >> 2 === f.actor,
          target: obj,
          at: [x, y],
          source: kind === 'origin' ? center(origin(i)) : undefined,
          size: Math.min(box.width, box.height),
          river: river ? rect(river) : undefined,
          board: rect(field),
          light,
          add: (el) => attach(field, el),
          animate: anim,
        })
        continue
      }
      const source =
        f.fx === 'travel'
          ? center(origin(i))
          : f.fx === 'rescue' && river
            ? center(river)
            : f.detail === 'steal' && target(f.from)
              ? center(target(f.from))
              : undefined
      paintAccent({
        frame: f,
        index: i,
        guide: f.fx === 'travel' ? field.querySelector<HTMLElement>('.route-mark') : null,
        at: [x, y],
        source,
        size: Math.min(rect(obj).width, rect(obj).height),
        light: light || publicTargets.length > 2,
        color: glow,
        add: (el) => attach(field, el),
        animate: anim,
      })
      if (f.fx === 'travel' || (f.fx === 'rescue' && source)) {
        const [ox, oy] = source!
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
      if (f.fx === 'charge' || f.fx === 'spend') {
        anim(lane.querySelector('.pips'), [
          { scale: '1' },
          { scale: '1.25', opacity: 0.8 },
          { scale: '1' },
        ])
      }
      if (!light && beamFx && i !== f.from && target(f.from)) {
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
    }
  }
  return {
    seek(ms: number) {
      for (const motion of [...motions, ...swimMotions]) {
        motion.pause()
        motion.currentTime = ms
      }
    },
    // Manual stepping still plays its one beat. Pause only an in-flight beat.
    hold(on: boolean) {
      for (const motion of [...motions, ...swimMotions]) {
        if (on && motion.playState === 'running') motion.pause()
        if (!on && motion.playState === 'paused') motion.play()
      }
    },
    soundReady,
    sound,
    animate,
    clearFx,
    dispose: () => {
      clearFx()
      ctx?.close().catch(() => {})
    },
  }
}
