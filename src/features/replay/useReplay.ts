import { computed, nextTick, onScopeDispose, ref, shallowRef, type Ref } from 'vue'
import { sides } from '../../domain/catalog'
import { read } from '../../domain/storage'
import { beatDuration, effects } from '../duel/effects'
import type { Match, Frame } from '../duel/match'
import type { Action, State } from '../../core/model'
import { playSpeeds } from '../duel/useMatch'
import { displayBoard, type ReplayArchive } from './format'

export function useReplay(archive: ReplayArchive, arena: Ref<HTMLElement | undefined>, me: number) {
  const history: Match['history'] = []
  for (let i = archive.beats.length - 1; i >= 0; i--) {
    const b = archive.beats[i]
    if (b.text) history.push({ turn: b.board.turn, t: b.actor, text: b.text, beat: i })
  }
  return usePlayback(
    arena,
    me,
    archive.beats.map((b) => b.board.turn),
    history,
    (i) => {
      const { cue, targets, text, ...shot } = archive.beats[i]
      const state = displayBoard(shot.board, archive)
      const action =
        cue === 'decree'
          ? { kind: cue }
          : cue && targets.length
            ? { kind: cue, i: targets[0] }
            : null
      return {
        state,
        frame: {
          ...shot,
          state,
          action,
          targets,
          text:
            text ||
            'Phe ' +
              sides[state.at] +
              (state.ask === 'block' ? ' có quyền đáp chiêu.' : ' có quyền đi.'),
        },
      }
    },
  )
}

export type PlaybackBeat = {
  state: State
  frame: Frame | null
  motions?: Frame[]
  duration?: number
  reading?: boolean
}

export function usePlayback(
  arena: Ref<HTMLElement | undefined>,
  me: number,
  turns: readonly number[],
  history: Match['history'],
  at: (index: number) => PlaybackBeat,
) {
  const cursor = ref(0)
  const pause = ref(true)
  const speed = ref<(typeof playSpeeds)[number]>(1)
  const lite = ref(read('duel-lite', false))
  const last = turns.length - 1
  const done = computed(() => cursor.value === last)
  const beat = computed(() => at(cursor.value))
  const state = computed(() => beat.value.state)
  const frame = computed(() => beat.value.frame)
  const counter = computed(() => cursor.value + 1 + '/' + turns.length)
  const choices = shallowRef<Action[]>([])
  const canAct = ref(false)
  const fx = effects()
  let timer = 0
  let alive = true
  let captured = -1
  function queue(
    ms = (beat.value.duration ?? 0) / speed.value ||
      (frame.value ? beatDuration(frame.value, speed.value) : 950),
  ) {
    clearTimeout(timer)
    if (pause.value || done.value) return
    timer = window.setTimeout(() => {
      if (document.hidden || (!beat.value.reading && document.querySelector('dialog[open]')))
        return queue(160)
      void show(cursor.value + 1)
    }, ms)
  }
  function show(i: number, capture = false) {
    cursor.value = Math.max(0, Math.min(i, last))
    captured = capture ? cursor.value : -1
    if (done.value) pause.value = true
    fx.clearFx()
    const shot = beat.value
    if (capture) clearTimeout(timer)
    else queue()
    return nextTick(() => {
      if (!alive || !arena.value || beat.value !== shot) return
      for (const motion of shot.motions ?? (shot.frame ? [shot.frame] : []))
        fx.animate(arena.value, motion, me, speed.value, !capture && pause.value)
    })
  }
  async function captureAt(i: number, ms: number) {
    if (captured !== i) {
      pause.value = false
      await show(i, true)
    }
    fx.seek(ms)
  }
  function seek(turn: number, offset?: number) {
    pause.value = true
    const index = offset ?? turns.indexOf(turn)
    if (index >= 0) void show(index)
  }
  function step(delta: number) {
    pause.value = true
    void show(cursor.value + delta)
  }
  function toggle() {
    pause.value = !pause.value
    fx.hold(pause.value)
    if (!pause.value && done.value) void show(0)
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
    captureAt,
    play: () => {},
  }
}
