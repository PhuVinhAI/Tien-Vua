import { computed, nextTick, onScopeDispose, ref, shallowRef, type Ref } from 'vue'
import { sides } from '../../domain/catalog'
import { read } from '../../domain/storage'
import { beatDuration, effects } from '../duel/effects'
import type { Match, Frame } from '../duel/match'
import type { Action } from '../../core/model'
import { playSpeeds } from '../duel/useMatch'
import { displayBoard, type ReplayArchive } from './format'

export function useReplay(archive: ReplayArchive, arena: Ref<HTMLElement | undefined>, me: number) {
  const cursor = ref(0)
  const pause = ref(true)
  const speed = ref<(typeof playSpeeds)[number]>(1)
  const lite = ref(read('duel-lite', false))
  const last = archive.beats.length - 1
  const done = computed(() => cursor.value === last)
  const beat = computed(() => archive.beats[cursor.value])
  const state = computed(() => displayBoard(beat.value.board, archive))
  const frame = computed<Frame>(() => {
    const { cue, targets, text, ...shot } = beat.value
    const s = state.value
    const action =
      cue === 'decree' ? { kind: cue } : cue && targets.length ? { kind: cue, i: targets[0] } : null
    return {
      ...shot,
      state: s,
      action,
      targets,
      text:
        text ||
        'Phe ' + sides[s.at] + (s.ask === 'block' ? ' có quyền đáp chiêu.' : ' có quyền đi.'),
    }
  })
  const counter = computed(() => cursor.value + 1 + '/' + archive.beats.length)
  const choices = shallowRef<Action[]>([])
  const canAct = ref(false)
  const history: Match['history'] = []
  for (let i = last; i >= 0; i--) {
    const b = archive.beats[i]
    if (b.text) history.push({ turn: b.board.turn, t: b.actor, text: b.text, beat: i })
  }
  const fx = effects()
  let timer = 0
  let alive = true
  function queue(ms = beatDuration(frame.value, speed.value)) {
    clearTimeout(timer)
    if (pause.value || done.value) return
    timer = window.setTimeout(() => {
      if (document.hidden || document.querySelector('dialog[open]')) return queue(160)
      show(cursor.value + 1)
    }, ms)
  }
  function show(i: number) {
    cursor.value = Math.max(0, Math.min(i, last))
    if (done.value) pause.value = true
    fx.clearFx()
    const shot = frame.value
    void nextTick(() => {
      if (alive && arena.value && frame.value === shot)
        fx.animate(arena.value, shot, me, speed.value, pause.value)
    })
    queue()
  }
  function seek(turn: number, offset?: number) {
    pause.value = true
    const index = offset ?? archive.beats.findIndex((b) => b.board.turn === turn)
    if (index >= 0) show(index)
  }
  function step(delta: number) {
    pause.value = true
    show(cursor.value + delta)
  }
  function toggle() {
    pause.value = !pause.value
    fx.hold(pause.value)
    if (!pause.value && done.value) show(0)
    else queue()
  }
  function pace() {
    speed.value = playSpeeds[(playSpeeds.indexOf(speed.value) + 1) % playSpeeds.length]
    queue()
  }
  onScopeDispose(() => {
    alive = false
    clearTimeout(timer)
    fx.clearFx()
    fx.dispose()
  })
  return {
    state,
    frame,
    counter,
    choices,
    canAct,
    lite,
    cursor,
    pause,
    speed,
    done,
    history,
    toggle,
    pace,
    seek,
    step,
    play: () => {},
  }
}
