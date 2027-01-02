// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest'
import { scenario } from '../../studio/scenarios'
import type { Action, State, Effect } from '../../src/core/model'
import { effects, beatDuration, labels, beats } from '../../src/features/duel/effects'
import { beatName, ceremonyFor } from '../../src/features/duel/ceremony'
import { forcedFarewell } from '../../src/features/duel/farewell'
import { perform } from '../../src/features/duel/recording'
import { E, type Frame } from '../../src/features/duel/match'

function play(s: State, choose: (a: Action) => boolean) {
  const frames: Frame[] = []
  const a = E.legal(s).find(choose)
  expect(a).toBeTruthy()
  const state = perform(s, a!, frames, [])
  return { frames, state }
}
const choose = (a: Action) => a.kind === 'move'
it('Tách Quy Nguyên từ trục xuất, Hộ Giá, Thoái Vị và Thăng Vị', () => {
  const q = play(scenario('qn'), (a) => a.kind === 'reset' && a.i === 1).frames.at(-1)!
  expect(q.from).toBe(6)
  expect(ceremonyFor(q, 1)).toBe('origin')
  expect(beatName(q)).toBe('Quy Nguyên')
  const { frames } = play(scenario('seal'), choose)
  expect(frames.some((f) => f.farewell)).toBe(false)
  expect(beatName(frames.find((f) => f.fx === 'seal')!)).toBe('Hộ Giá')
  expect(ceremonyFor(frames.find((f) => f.fx === 'return')!, 4)).toBeUndefined()
  const p = play(scenario('XP-THANH'), (a) => a.kind === 'promote' && a.form === 'XP-THANH')
  expect(ceremonyFor(p.frames.at(-1)!, 0)).toBe('ascend')
  const s = scenario('seal')
  Object.assign(s.men[4], { form: 'LT-V-SV', n: 2, f: true, known: true })
  const d = play(s, choose)
  expect(d.frames.some((f) => f.fx === 'demote')).toBe(true)
  expect(d.state.men[4].n).toBe(2)
})
it('Tách Vực, trục xuất, Vua rơi vì kỹ năng và đòn bắt buộc', () => {
  const s = scenario('seal')
  s.cmd = 5
  s.men[5].p = 4
  s.seals[1] = 0
  const fall = play(s, choose)
  expect(ceremonyFor(fall.frames.find((f) => f.fx === 'abyss')!, 5)).toBe('rift')
  expect(fall.frames.some((f) => f.farewell)).toBe(false)
  const exile = play(scenario('missing'), (a) => a.kind === 'banish' && a.i === 1)
  expect(beatName(exile.frames.at(-1)!)).toBe('Trục xuất')
  const block = scenario('block')
  block.seals[1] = 0
  const skill = play(block, (a) => a.kind === 'allow')
  expect(skill.state.won).toBe(0)
  expect(skill.frames.some((f) => f.farewell)).toBe(false)
  s.cmd = 4
  const last = play(s, choose)
  const f = last.frames.find((f) => f.farewell)!
  expect(f.fx).toBe('fall')
  expect(beatDuration(f, 2.5)).toBeGreaterThan(beatDuration({ ...f, farewell: false }, 2.5))
  expect(ceremonyFor(last.frames.at(-1)!, 4)).toBe('exile')
})
it('Không dùng hoạt cảnh cuối khi còn chọn +1, +2, đổi màu, có Ấn hoặc trước khi đẩy', () => {
  const s = scenario('seal'),
    possible = () => forcedFarewell(s, E.legal(s))
  expect(possible()).toBeUndefined()
  s.seals[1] = 0
  s.men[4].p = 3
  expect(possible()).toBeUndefined()
  s.men[4].p = 4
  s.cmd = 11
  expect(possible()).toBeUndefined()
  s.cmd = 4
  s.phase = 'pre'
  expect(possible()).toBeUndefined()
  s.phase = 'move'
  expect(possible()).toEqual({ kind: 'move', i: 4, n: 1 })
})
function mockMotion() {
  return {
    currentTime: 0,
    playState: 'running',
    cancel: vi.fn(),
    finish() {
      this.playState = 'finished'
    },
    pause() {
      this.playState = 'paused'
    },
    play() {
      this.playState = 'running'
    },
  }
}
function scene() {
  const root = document.createElement('main')
  root.innerHTML =
    '<div class="dv-field"><div class="storm-gust"></div><div class="dv-chasm"></div><div data-phe="0"><i class="dv-teamlabel"></i><i class="dv-seal"></i></div><div data-phe="1"><i class="dv-teamlabel"></i></div>' +
    [0, 1]
      .map(
        (i) =>
          '<div data-lane="' +
          i +
          '"><span class="pips"></span><div class="dv-road"><i class="dv-step"></i><b class="dv-man"></b></div></div>',
      )
      .join('') +
    '</div>'
  const animate = vi.fn(mockMotion)
  const old = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'animate')
  Object.defineProperty(HTMLElement.prototype, 'animate', { configurable: true, value: animate })
  const restore = () => {
    if (old) Object.defineProperty(HTMLElement.prototype, 'animate', old)
    else Reflect.deleteProperty(HTMLElement.prototype, 'animate')
  }
  return { root, animate, restore }
}
afterEach(() => vi.restoreAllMocks())
it('Mọi nhịp có hiệu ứng. Tạm dừng, tiếp tục và dọn sạch cả khi chạy từng bước', () => {
  const { root, animate, restore } = scene(),
    fx = effects()
  const s = scenario('qn')
  const f: Frame = {
    state: s,
    fx: 'abyss',
    actor: 0,
    from: 0,
    targets: [1],
    action: null,
    text: '',
  }
  try {
    fx.animate(root, f, 0, 1)
    expect(root.querySelectorAll('.chain')).toHaveLength(2)
    fx.hold(true)
    expect(animate.mock.results.every((r) => r.value.playState === 'paused')).toBe(true)
    fx.hold(false)
    expect(animate.mock.results.every((r) => r.value.playState === 'running')).toBe(true)
    fx.clearFx()
    expect(animate.mock.results.every((r) => r.value.cancel.mock.calls.length === 1)).toBe(true)
    root.classList.add('dv-lite')
    fx.animate(root, f, 0, 1)
    expect(root.querySelector('.chain')).toBeNull()
    expect(root.querySelector('.edict')).toBeTruthy()
    fx.clearFx()
    root.classList.remove('dv-lite')
    for (const name of Object.keys(beats) as Effect[]) {
      expect(labels[name]).toBeTruthy()
      if (name === 'swim') continue
      animate.mockClear()
      fx.animate(
        root,
        {
          ...f,
          fx: name,
          targets: name === 'pass' ? [] : ['ult', 'promote'].includes(name) ? [0] : [1],
        },
        0,
        2.5,
      )
      expect(animate, name).toHaveBeenCalled()
      fx.clearFx()
      expect(root.querySelector('.dv-lit,.dv-impact,.ritual-fx,.dv-bolt')).toBeNull()
    }
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduced-motion') }))
    animate.mockClear()
    fx.animate(root, f, 0, 1)
    expect(animate).not.toHaveBeenCalled()
    expect(root.querySelector('.edict')).toBeNull()
    expect(root.querySelector('.dv-lit')).toBeTruthy()
  } finally {
    fx.dispose()
    restore()
    vi.unstubAllGlobals()
  }
})
it('Bơi né cùng tạm dừng, tiếp tục và phát lại quân, vệt nước và huy hiệu', () => {
  const { root, animate, restore } = scene()
  const fx = effects()
  const lane = root.querySelector('[data-lane="1"]')!
  const swim = ['swim-slide', 'swim-glide', 'swim-mark-arrive'].map((animationName) => ({
    ...mockMotion(),
    animationName,
    currentTime: 155,
  }))
  const unrelated = { ...mockMotion(), animationName: 'field-current' }
  const getAnimations = vi.fn(() => [...swim, unrelated])
  Object.defineProperty(lane, 'getAnimations', { value: getAnimations })
  const frame: Frame = {
    state: scenario('lh-flood'),
    fx: 'swim',
    actor: 0,
    from: 1,
    targets: [1],
    action: { kind: 'swim', i: 1 },
    text: '',
  }
  try {
    fx.animate(root, frame, 0, 2.5, true)
    expect(animate).not.toHaveBeenCalled()
    expect(swim.every((motion) => motion.currentTime === 0)).toBe(true)
    fx.hold(true)
    expect(swim.every((motion) => motion.playState === 'paused')).toBe(true)
    expect(unrelated.playState).toBe('running')
    fx.hold(false)
    expect(swim.every((motion) => motion.playState === 'running')).toBe(true)
    fx.clearFx()
    expect(swim.every((motion) => motion.playState === 'finished')).toBe(true)
    expect(lane.classList.contains('dv-lit')).toBe(false)

    fx.animate(root, frame, 0, 1, true)
    expect(swim.every((motion) => motion.playState === 'running')).toBe(true)
    fx.clearFx()
    getAnimations.mockClear()
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduced-motion') }))
    fx.animate(root, frame, 0, 1)
    expect(getAnimations).not.toHaveBeenCalled()
    expect(lane.classList.contains('dv-lit')).toBe(true)
  } finally {
    fx.dispose()
    restore()
    vi.unstubAllGlobals()
  }
})
it('Vương Lệnh không vẽ đường nối tới Vua ẩn', () => {
  const { root, restore } = scene(),
    fx = effects()
  try {
    const s = scenario('missing')
    s.men[1].p = 1
    const a = E.legal(s).find((a) => a.kind === 'cast' && a.i === -1)!
    const frames: Frame[] = []
    perform(s, a, frames)
    const launch = frames.find((x) => x.fx === 'cast')!
    expect(beatName(launch)).toBe('Vương Lệnh')
    expect(launch.from).toBe(-1)
    fx.animate(root, launch, 0, 1)
    expect(root.querySelector('.dv-bolt')).toBeNull()
  } finally {
    fx.dispose()
    restore()
  }
})
