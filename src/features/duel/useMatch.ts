import type { Online } from '../pvp/useRoom'
import type { Battle } from '../pvp/protocol'
import {
  watch,
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  nextTick,
  shallowRef,
  type Ref,
} from 'vue'
import { formById } from '../../core/promotion'
import { botClaimsDraw } from '../../core/repetition'
import { currentRules, stoppedRulesText } from '../../core/skills/types.ts'
import { isDifficulty } from '../../core/difficulty'
import { isProfile } from '../../core/strategies'
import { trialOf, type TrialId } from '../../core/trials/encounters'
import { searchTrial } from '../../core/trials/search'
import BotWorker from './bot.worker.ts?worker'
import type { ThinkRequest, ThinkResponse } from './bot'
import { createStrategists } from '../../core/ai.ts'
import type { Action, State } from '../../core/engine.ts'
import { say } from '../../domain/navigation'
import { read, store } from '../../domain/storage'
import { beatDuration, small, effects } from './effects'
import { framesFrom, perform, recordAction, trimRecording } from './recording'
import { built, E, recognised, type Frame, type Match } from './match'
import { elapsedTime, finishTime } from './matchTime'
import { archiveMatch, playerKey } from '../replay/fromMatch'
import { replayId } from '../replay/format'
import { recordVictory, trialSaveKey } from '../trials/progress'

import { pilotAt, spectatorKey, validPilot } from './watch'
export function restoreMatch(watching = false, trial?: TrialId) {
  const key = watching ? spectatorKey : trial ? trialSaveKey(trial) : playerKey
  const m = read<Match | null>(key, null)
  if (
    !m ||
    m.trial !== trial ||
    (m.bot !== 'custom' && !isProfile(m.bot)) ||
    ![0, 1].includes(m.me) ||
    !m.s ||
    !Array.isArray(m.history)
  )
    return null
  const s = m.s
  if (!currentRules(s)) {
    store(key, null, true)
    if (s.won === -1) say(stoppedRulesText)
    return null
  }
  if (m.history.some((entry) => typeof entry?.text !== 'string')) return null
  if (
    !Array.isArray(s.men) ||
    s.men.length !== 8 ||
    s.men.some(
      (x) => !x || (x.form != null && (!x.f || !x.known || formById(x.form)?.base !== x.id)),
    )
  )
    return null
  if (
    ![0, 1].every(
      (t) =>
        recognised(s.teams?.[t]) && E.indices[t].every((i) => s.teams[t].includes(s.men?.[i]?.id)),
    )
  )
    return null
  if (![0, 1].every((t) => new Set(E.indices[t].map((i) => s.men[i].id)).size === 4)) return null
  if (trial && !trialOf(trial)?.team.every((id, i) => s.teams[1 - m.me][i] === id)) return null
  if (!!m.nearBot !== watching) return null
  if (watching && (m.me !== 0 || !validPilot(m.nearBot, s.teams[0]) || !validPilot(m, s.teams[1])))
    return null
  if (m.bot === 'custom') {
    if (typeof m.botName !== 'string' || !m.botName.trim()) m.botName = 'Đội trong kho'
  }
  if (!isDifficulty(m.difficulty)) m.difficulty = 'hard'
  if (m.replayId != null && !/^[0-9a-f]{32}$/.test(m.replayId)) delete m.replayId
  if (
    m.timing &&
    (!Number.isFinite(m.timing.startedAt) ||
      (m.timing.finishedAt != null && !Number.isFinite(m.timing.finishedAt)))
  )
    delete m.timing
  if (
    m.recording &&
    (!Array.isArray(m.recording) ||
      m.recording.some(
        (r) =>
          !r?.start ||
          r.start.men?.length !== 8 ||
          !currentRules(r.start) ||
          !Array.isArray(r.keys),
      ))
  )
    delete m.recording
  return m
}
type Clip = {
  update?: Battle
  frames: Frame[]
  at: number
  replay: boolean
  wasPaused: boolean
  next?: State
  notes?: string[]
  action?: Action
}
export const playSpeeds = [1, 1.6, 2.5] as const
const blocked = () => document.hidden || !!document.querySelector('dialog[open]')
export function useMatch(match: Match, arena: Ref<HTMLElement | undefined>, online?: Online) {
  const watching = !!match.nearBot
  const trial = match.trial
  const key = watching ? spectatorKey : trial ? trialSaveKey(trial) : playerKey
  const { legal, visible, actionKey } = E
  if (!online && match.s.won < 0) match.timing ??= { startedAt: Date.now() }
  const localTime = shallowRef(match.timing)
  const matchTime = computed(() => {
    if (online) {
      const b = online.battle.value
      if (b?.elapsedMs != null) return { elapsedMs: b.elapsedMs, running: b.s.won < 0 }
    } else if (localTime.value) {
      return {
        elapsedMs: elapsedTime(localTime.value, Date.now()),
        running: localTime.value.finishedAt == null,
      }
    }
  })
  let localAI: ReturnType<typeof createStrategists> | undefined
  const fx = effects(),
    pause = ref(false),
    speed = ref(read('duel-speed', small() ? 1.6 : 1)),
    lite = ref(read('duel-lite', false)),
    silent = ref(read('duel-silent', false))
  if (!playSpeeds.some((item) => item === speed.value)) speed.value = 1
  const frame = shallowRef<Frame | null>(null),
    state = shallowRef(match.s),
    choices = shallowRef<Action[]>([])
  const counter = ref(''),
    replaying = ref(false),
    last = shallowRef<Frame[]>([])
  const history = shallowRef(match.history.slice().reverse())
  const settled = shallowRef<Battle>()
  const remoteQueue: Battle[] = []
  let localTape: Battle['events'] = []
  function accept(b: Battle) {
    settled.value = b
    match.s = b.s
    state.value = b.s
    choices.value = b.choices
    localTape = [...localTape, ...b.events].slice(-240)
    const earliest = localTape[0]?.id ?? Infinity
    match.history = b.history.map((h) =>
      h.beat != null && h.beat < earliest ? { ...h, beat: undefined } : h,
    )
    history.value = match.history.slice().reverse()
    if (b.events.length)
      last.value = b.events
        .slice(-4)
        .flatMap((e) => e.frames)
        .slice(-32)
  }
  // Keep playback local. The server is the sole source of live state and legal actions.
  function pump() {
    if (!online || !live || clip || !remoteQueue.length) return
    const b = remoteQueue[0]
    if (pause.value && b.s.won < 0) return
    if (blocked() && b.s.won < 0 && b.events.length) {
      schedule(pump, 100)
      return
    }
    remoteQueue.shift()
    const frames = b.events.flatMap((e) => e.frames)
    if (!frames.length) {
      if (b.s.won < 0 && settled.value && b.s.drawWindow === settled.value.s.drawWindow) {
        settled.value = b
      } else {
        pause.value = false
        accept(b)
      }
      return pump()
    }
    pause.value = false
    choices.value = []
    clip = { update: b, frames, at: 0, replay: false, wasPaused: false }
    advance()
  }
  if (online)
    watch(online.battle, (b) => {
      if (b && currentRules(b.s)) {
        remoteQueue.push(b)
        pump()
      }
    })
  const canAct = computed(
    () =>
      !watching &&
      !match.audience &&
      (!online ||
        (!online.busy.value && !online.offline.value && online.battle.value === settled.value)) &&
      !frame.value &&
      !pause.value &&
      !state.value.drawWindow &&
      state.value.at === match.me &&
      state.value.won < 0,
  )
  let timer = 0,
    generation = 0,
    live = true,
    busy = false,
    localOnly = false,
    workScale = 1,
    worker: Worker | null = null
  let clip: Clip | null = null
  // Keep the unfinished live action while the spectator browses earlier turns.
  let parked: Clip | null = null
  let stepOnce = false
  const clock = () => performance.now()
  function dropWorker() {
    worker?.terminate()
    worker = null
    busy = false
  }
  function stop() {
    generation++
    window.clearTimeout(timer)
    if (busy) dropWorker()
  }
  function schedule(fn: () => void, delay: number) {
    const ticket = generation
    window.clearTimeout(timer)
    const attempt = () => {
      if (ticket !== generation || !live || pause.value) return
      if (blocked()) {
        timer = window.setTimeout(attempt, 160)
        return
      }
      fn()
    }
    timer = window.setTimeout(attempt, delay)
  }
  function trigger(a: Action) {
    stop()
    const before = match.s,
      notes: string[] = [],
      frames: Frame[] = []
    const next = perform(before, a, frames, notes)
    // Save the end before playing the final animation, including on page reload.
    if (next.won >= 0) localTime.value = match.timing = finishTime(match.timing, Date.now())
    clip = { frames, next, notes, action: a, at: 0, replay: false, wasPaused: false }
    match.playing = a
    store(key, match)
    if (trial && next.won === match.me) recordVictory(trial)
    if (next.won >= 0 && !watching) void archiveMatch(match, { action: a, next })
    advance()
  }
  function finish(f: Clip) {
    if (f.update) {
      accept(f.update)
      pause.value = false
    } else if (!f.replay && f.action && f.next) {
      const beat = recordAction(match, f.action)
      if (f.action.kind !== 'pass' || f.frames.some((frame) => frame.fx === 'storm')) {
        const extend =
          ['allow', 'pick', 'decree', 'gift'].includes(f.action.kind) || match.s.ask === 'block'
        last.value = extend ? [...last.value, ...f.frames].slice(-32) : f.frames
        match.history.push({
          turn: match.s.turn,
          beat,
          t: f.frames[0]?.actor ?? match.s.at,
          text: f.notes!.join(' · '),
        })
        if (match.history.length > 250) match.history.shift()
        if (watching) trimRecording(match)
        history.value = match.history.slice().reverse()
      }
      match.s = f.next
      delete match.playing
      store(key, match)
    } else pause.value = f.wasPaused
    if (f.replay && parked) {
      clip = parked
      parked = null
      advance()
      return
    }
    clip = null
    frame.value = null
    replaying.value = false
    state.value = match.s
    run()
  }
  function queue() {
    schedule(next, beatDuration(frame.value!, speed.value))
  }
  function next() {
    if (clip) {
      clip.at++
      advance()
    }
  }
  function advance() {
    fx.clearFx()
    if (!clip || !live) return
    if (clip.at >= clip.frames.length) return finish(clip)
    if (stepOnce && !clip.replay) {
      pause.value = true
      stepOnce = false
    }
    const recorded = clip.frames[clip.at]
    // Use the existing order beat, including after restoring a saved action or replaying a turn.
    const shot =
      recorded.fx === 'order' &&
      clip.frames[clip.at + 1]?.farewell &&
      !online &&
      pilotAt(match, recorded.actor)
        ? { ...recorded, herald: true }
        : recorded
    counter.value = clip.at + 1 + '/' + clip.frames.length
    replaying.value = clip.replay
    state.value = shot.state
    frame.value = shot
    nextTick(() => {
      if (!live || !arena.value || shot !== frame.value) return
      fx.animate(arena.value, shot, match.me, speed.value, pause.value)
      fx.sound(shot.fx, silent.value)
    })
    if (!pause.value) queue()
  }
  function review(turn: number, offset = 0) {
    if (clip && (!watching || clip.replay)) return
    try {
      const first =
        offset || match.history.find((h) => h.turn === turn && h.beat != null)?.beat || 0
      const frames = online
        ? localTape.filter((e) => e.id >= first).flatMap((e) => e.frames)
        : framesFrom(match, turn, offset)
      if (!frames.length) return say('Lượt này chỉ có nhật ký chữ.')
      stop()
      parked = clip
      stepOnce = false
      clip = { frames, at: 0, replay: true, wasPaused: pause.value }
      pause.value = true
      advance()
    } catch {
      say('Không đọc được lượt này. Ván hiện tại vẫn giữ nguyên.')
    }
  }
  function leaveReview() {
    if (!clip?.replay) return
    stop()
    fx.clearFx()
    finish(clip)
  }
  function previousBeat() {
    if (!clip?.replay || !clip.at) return
    stop()
    pause.value = true
    clip.at--
    advance()
  }
  function replay() {
    if (clip || !last.value.length) return
    stop()
    clip = { frames: last.value, at: 0, replay: true, wasPaused: pause.value }
    pause.value = false
    advance()
  }
  function nextBeat() {
    if (
      watching &&
      !clip?.replay &&
      match.s.won < 0 &&
      (!clip || clip.at + 1 === clip.frames.length)
    ) {
      // At an action boundary, wait for the correct pilot, then freeze on the next shot.
      if (stepOnce) return
      stop()
      pause.value = false
      stepOnce = true
      if (clip) next()
      else run()
      return
    }
    if (clip) {
      stop()
      pause.value = true
      next()
    }
  }
  function freeze() {
    stepOnce = false
    pause.value = !pause.value
    fx.hold(pause.value)
    stop()
    if (!pause.value) {
      if (clip) queue()
      else run()
    }
  }
  function pace() {
    const position = playSpeeds.findIndex((n) => n === speed.value)
    setSpeed(playSpeeds[(position + 1) % playSpeeds.length])
  }
  function setSpeed(nextSpeed: (typeof playSpeeds)[number]) {
    if (speed.value === nextSpeed) return
    speed.value = nextSpeed
    store('duel-speed', speed.value)
    if (clip && !pause.value) queue()
  }
  function toggleLite() {
    lite.value = !lite.value
    store('duel-lite', lite.value)
  }
  function audioToggle() {
    silent.value = !silent.value
    store('duel-silent', silent.value)
    fx.soundReady(silent.value)
    fx.sound('charge', silent.value)
  }
  function play(a: Action) {
    if (!canAct.value || !choices.value.includes(a)) return
    if (online) {
      fx.soundReady(silent.value)
      void online.send({ op: 'play', key: actionKey(a) })
      return
    }
    const current = legal(match.s).find((v) => actionKey(v) === actionKey(a))
    if (current) {
      fx.soundReady(silent.value)
      trigger(current)
    }
  }
  function decideDraw(claim: boolean) {
    if (!live || frame.value || !match.s.drawWindow) return
    if (online) {
      void online.send({ op: claim ? 'claim' : 'continue' })
      return
    }
    const times = match.s.drawWindow
    const bot = botClaimsDraw(times)
    match.s = E.decideDraw(match.s, claim || bot)
    if (claim || bot) {
      localTime.value = match.timing = finishTime(match.timing, Date.now())
      match.history.push({
        turn: match.s.turn,
        t: watching ? match.s.at : bot ? 1 - match.me : match.me,
        text:
          (watching ? 'Máy ' + (match.s.at ? 'Q' : 'P') : bot ? 'Máy' : 'Bạn') +
          ' yêu cầu hòa khi thế đầu lượt xuất hiện lần ' +
          times +
          '.',
      })
      if (match.history.length > 250) match.history.shift()
      if (watching) trimRecording(match)
      history.value = match.history.slice().reverse()
    }
    state.value = match.s
    store(key, match)
    if (match.s.won >= 0 && !watching) void archiveMatch(match)
    run()
  }
  function run() {
    stop()
    if (!live) return
    if (online) {
      pump()
      return
    }
    const s = match.s
    choices.value = s.won < 0 ? legal(s) : []
    if (pause.value || s.won >= 0) return
    if (s.drawWindow) {
      choices.value = []
      if (watching) schedule(() => decideDraw(false), 120)
      return
    }
    const saved = match.playing
    if (saved) {
      const a = choices.value.find((v) => actionKey(v) === actionKey(saved))
      if (a) return trigger(a)
      delete match.playing
    }
    if (choices.value.length === 1 && ['pass', 'allow', 'gift'].includes(choices.value[0].kind))
      return trigger(choices.value[0])
    if (pilotAt(match, s.at)) schedule(() => calculate(generation), 35)
  }

  function calculate(ticket: number) {
    const s = match.s
    const pilot = pilotAt(match, s.at)
    if (!pilot) return
    const masked = visible(s, s.at),
      profile = pilot.bot,
      difficulty = pilot.difficulty
    const record = trial ? match.recording?.at(-1) : undefined
    const trialPlayed = record?.start.turn === s.turn ? record.keys : undefined
    let done = false,
      local = false
    const valid = () => !done && ticket === generation && live && match.s === s && !pause.value
    function take(r: { action: Action }) {
      if (!valid()) return
      const a = choices.value.find((v) => r?.action && actionKey(v) === actionKey(r.action))
      if (!a) return fail()
      clearTimeout(timer)
      busy = false
      // Reading a card or changing tabs must never cost a player an animation.
      if (blocked() || document.hidden) {
        timer = window.setTimeout(() => take(r), 150)
        return
      }
      done = true
      trigger(a)
    }
    function fault() {
      if (!valid()) return
      done = true
      stepOnce = false
      pause.value = true
      say('Máy chưa tìm được nước. Bấm Tiếp tục để thử lại.')
    }
    function fail() {
      if (!valid()) return
      if (local) return fault()
      local = true
      dropWorker()
      clearTimeout(timer)
      const task = trial
        ? searchTrial(E, masked, trial, trialPlayed)
        : (localAI ??= createStrategists(E)).search(
            masked,
            profile,
            small() ? 0.4 : 0.55,
            difficulty,
          )
      function chunk() {
        if (!valid()) return
        if (document.hidden || blocked()) {
          timer = window.setTimeout(chunk, 150)
          return
        }
        try {
          const until = clock() + 5
          do {
            const p = task.next()
            if (p.done) return take(p.value)
          } while (clock() < until)
          timer = window.setTimeout(chunk, 0)
        } catch {
          fault()
        }
      }
      timer = window.setTimeout(chunk, 0)
    }
    if (choices.value.length === 1) return take({ action: choices.value[0] })
    if (localOnly || typeof Worker === 'undefined') return fail()
    try {
      const fresh = !worker
      if (fresh) worker = new BotWorker()
      const runner = worker!
      runner.onmessage = (ev: MessageEvent<ThinkResponse>) => {
        if (!valid() || runner !== worker || ev.data.id !== ticket || local) return
        const { elapsed, nodes } = ev.data
        if (small() && nodes > 4500)
          workScale = Math.min(
            1,
            Math.max(0.72, 0.6 * workScale + (0.4 * (nodes / Math.max(1, elapsed)) * 520) / 25600),
          )
        take(ev.data)
      }
      runner.onerror = (ev) => {
        ev.preventDefault()
        if (runner === worker && valid()) {
          localOnly = true
          fail()
        }
      }
      busy = true
      timer = window.setTimeout(fail, 5500)
      runner.postMessage({
        sets: fresh ? built : undefined,
        view: masked,
        profile,
        id: ticket,
        effort: workScale,
        difficulty,
        trial,
        trialPlayed,
      } satisfies ThinkRequest)
    } catch {
      localOnly = true
      fail()
    }
  }

  onMounted(() => {
    if (online?.battle.value) {
      accept(online.battle.value)
      return
    }
    if (!watching) {
      match.replayId ??= replayId()
      if (trial && match.s.won === match.me) recordVictory(trial)
      if (match.s.won >= 0) void archiveMatch(match)
    }
    store(key, match)
    run()
  })
  onBeforeUnmount(() => {
    live = false
    stop()
    dropWorker()
    fx.clearFx()
    fx.dispose()
  })
  return {
    settled,
    state,
    matchTime,
    decideDraw,
    frame,
    choices,
    canAct,
    counter,
    replaying,
    last,
    history,
    pause,
    silent,
    speed,
    play,
    replay,
    review,
    previousBeat,
    leaveReview,
    nextBeat,
    freeze,
    pace,
    setSpeed,
    audioToggle,
    lite,
    toggleLite,
  }
}
