import { ref, computed, onMounted, onBeforeUnmount, nextTick, shallowRef, type Ref } from 'vue'
import { afterFall } from '../../core/orders.ts'
import { formById } from '../../core/promotion'
import { sideOf } from '../../core/model.ts'
import { isDifficulty } from '../../core/difficulty'
import { isProfile } from '../../core/strategies'
import BotWorker from './bot.worker.ts?worker'
import type { ThinkRequest, ThinkResponse } from './bot'
import { createStrategists } from '../../core/ai.ts'
import type { Action, State } from '../../core/engine.ts'
import { say } from '../../domain/navigation'
import { read, store } from '../../domain/storage'
import { beats, small, effects } from './effects'
import { built, E, recognised, type Frame, type Match } from './match'

const key = 'duel.v1'
export function restoreMatch() {
  const m = read<Match | null>(key, null)
  if (
    !m ||
    (m.bot !== 'custom' && !isProfile(m.bot)) ||
    ![0, 1].includes(m.me) ||
    !m.s ||
    !Array.isArray(m.history)
  )
    return null
  const s = m.s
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
  if (m.bot === 'custom') {
    if (typeof m.botName !== 'string' || !m.botName.trim()) m.botName = 'Đội trong kho'
  }
  // Before v27 a fallen main target was saved as -1. The action signature
  // carries its public lane even after a skill or Hộ Giá returned the piece.
  if (s.cmd === -1 && s.phase !== 'open' && s.won < 0) {
    const lane = s.recent?.at(-1)?.split('/').at(-2)
    const turn = s.turn - (s.phase === 'post' ? 0 : 1)
    const owner = m.history
      .find((h) => h.turn === turn && /đẩy chính [PQ] /.test(h.text))
      ?.text.match(/đẩy chính ([PQ]) /)?.[1]
    if (lane && /^[0-7]$/.test(lane)) s.cmd = afterFall(sideOf(Number(lane)))
    else if (owner) s.cmd = afterFall(owner === 'P' ? 0 : 1)
  }
  // A pre-v25 match used the original bot and might have disabled VU.
  // Retire only the opt-in flag. Never refresh an already-spent VU here.
  if ('vu' in s) delete s.vu
  // Old snapshots store committed changes separately from the playback cursor.
  // Keep paid resources and positions. Do not replay a retired cast as a new L1.
  if (!s.orders) {
    s.orders = [false, false]
    // v25 marked every Sân cast as a reveal. Xử án changed type, so
    // consuming its old Sân must not grant a second Xử án on the same flip.
    const events = m.history.filter((h) => h.turn === s.turn).reverse()
    for (const [i, man] of s.men.entries()) {
      const card = E.cards[man.id]
      const own = (h: Match['history'][number]) => h.t === i >> 2
      if (man.id === 'LT-P' && man.l) {
        const flip = events.find(
          (h) =>
            (h.text.includes('lộ Phán quan') &&
              h.text.includes((i < 4 ? 'P ' : 'Q ') + E.colours[i % 4] + ' lộ Phán quan')) ||
            (own(h) && h.text.includes('Phán quan khai Xử án')),
        )
        if (
          (flip && own(flip) && flip.text.includes('Phán quan khai Xử án')) ||
          (s.pending?.i === i && s.pending.code === 'LT-P:0')
        )
          man.l = false
      }
      if (
        card.king &&
        events.some((h) => own(h) && h.text.includes(card.name + ' khai ' + card.skills[0].name))
      )
        s.orders[i >> 2] = true
    }
    const a = s.pending
    if (a) {
      const card = E.cards[s.men[a.i].id]
      if (a.b === 1 && card.skills[0].reveal) {
        a.b = 0
        a.code = card.id + ':0L'
      } else if (a.b === 0 && card.king) {
        s.orders[s.who] = true
        a.i = -1
        if (a.code === 'TC-V:0') a.distance = s.men[a.a[0]].p > 1 ? 2 : 1
      }
    }
    if (
      m.playing?.kind === 'cast' &&
      m.playing.b === 1 &&
      E.cards[s.men[m.playing.i].id].skills[0].reveal
    ) {
      m.playing.b = 0
      m.playing.code = s.men[m.playing.i].id + ':0L'
    }
    if (
      m.playing?.kind === 'cast' &&
      !E.legal(s).some(
        (v) => v.code === m.playing?.code && E.actionKey(v) === E.actionKey(m.playing!),
      )
    )
      delete m.playing
    if (String(m.playing?.kind) === 'expose') delete m.playing
  }
  if (!isDifficulty(m.difficulty)) m.difficulty = 'hard'
  return m
}
type Clip = {
  frames: Frame[]
  at: number
  replay: boolean
  wasPaused: boolean
  next?: State
  notes?: string[]
  action?: Action
}
const blocked = () => document.hidden || !!document.querySelector('dialog[open]')
export function useMatch(match: Match, arena: Ref<HTMLElement | undefined>) {
  const { legal, step, visible, actionKey } = E
  const Think = createStrategists(E)
  const fx = effects(),
    pause = ref(false),
    speed = ref(read('duel-speed', small() ? 1.6 : 1)),
    lite = ref(read('duel-lite', small())),
    silent = ref(read('duel-silent', false))
  if (![1, 1.6, 2.5].includes(speed.value)) speed.value = 1
  const frame = shallowRef<Frame | null>(null),
    state = shallowRef(match.s),
    choices = shallowRef<Action[]>([])
  const counter = ref(''),
    replaying = ref(false),
    last = shallowRef<Frame[]>([])
  const history = shallowRef(match.history.slice().reverse())
  const canAct = computed(
    () =>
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
    const next = step(before, a, notes, (state, text, fx, targets, from) => {
      const origin = a.kind === 'allow' ? before.pending : a
      frames.push({
        state,
        text,
        fx,
        targets,
        from,
        actor: a.kind === 'allow' ? 1 - before.at : before.at,
        action: origin,
      })
    })
    clip = { frames, next, notes, action: a, at: 0, replay: false, wasPaused: false }
    match.playing = a
    store(key, match)
    advance()
  }
  function finish(f: Clip) {
    if (!f.replay && f.action && f.next) {
      if (f.action.kind !== 'pass') {
        const extend =
          ['allow', 'pick', 'decree', 'gift'].includes(f.action.kind) || match.s.ask === 'block'
        last.value = extend ? [...last.value, ...f.frames].slice(-32) : f.frames
        match.history.push({
          turn: match.s.turn,
          t: f.frames[0]?.actor ?? match.s.at,
          text: f.notes!.join(' · '),
        })
        if (match.history.length > 250) match.history.shift()
        history.value = match.history.slice().reverse()
      }
      match.s = f.next
      delete match.playing
      store(key, match)
    } else pause.value = f.wasPaused
    clip = null
    frame.value = null
    replaying.value = false
    state.value = match.s
    run()
  }
  function queue() {
    schedule(next, (beats[frame.value!.fx] || 950) / speed.value)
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
    const shot = clip.frames[clip.at]
    counter.value = clip.at + 1 + '/' + clip.frames.length
    replaying.value = clip.replay
    state.value = shot.state
    frame.value = shot
    nextTick(() => {
      if (!live || !arena.value || shot !== frame.value) return
      fx.animate(arena.value, shot, match.me, speed.value)
      fx.sound(shot.fx, silent.value)
    })
    if (!pause.value) queue()
  }
  function replay() {
    if (clip || !last.value.length) return
    stop()
    clip = { frames: last.value, at: 0, replay: true, wasPaused: pause.value }
    pause.value = false
    advance()
  }
  function nextBeat() {
    if (clip) {
      stop()
      pause.value = true
      next()
    }
  }
  function freeze() {
    pause.value = !pause.value
    stop()
    if (!pause.value) {
      if (clip) queue()
      else run()
    }
  }
  function pace() {
    speed.value = speed.value === 1 ? 1.6 : speed.value === 1.6 ? 2.5 : 1
    store('duel-speed', speed.value)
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
    const current = legal(match.s).find((v) => actionKey(v) === actionKey(a))
    if (current) {
      fx.soundReady(silent.value)
      trigger(current)
    }
  }
  function decideDraw(claim: boolean) {
    if (!live || frame.value || !match.s.drawWindow) return
    const times = match.s.drawWindow
    // The bot leaves the third occurrence to its opponent. On the fourth it claims.
    const bot = times >= 4
    match.s = E.decideDraw(match.s, claim || bot)
    if (claim || bot) {
      match.history.push({
        turn: match.s.turn,
        t: bot ? 1 - match.me : match.me,
        text: (bot ? 'Máy' : 'Bạn') + ' yêu cầu hòa khi thế đầu lượt xuất hiện lần ' + times + '.',
      })
      history.value = match.history.slice().reverse()
    }
    state.value = match.s
    store(key, match)
    run()
  }
  function run() {
    stop()
    if (!live) return
    const s = match.s
    choices.value = s.won < 0 ? legal(s) : []
    if (pause.value || s.won >= 0) return
    if (s.drawWindow) {
      choices.value = []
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
    if (s.at !== match.me) schedule(() => calculate(generation), 35)
  }

  function calculate(ticket: number) {
    const s = match.s,
      masked = visible(s, s.at),
      profile = match.bot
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
      pause.value = true
      say('Máy chưa tìm được nước. Bấm Tiếp tục để thử lại.')
    }
    function fail() {
      if (!valid()) return
      if (local) return fault()
      local = true
      dropWorker()
      clearTimeout(timer)
      const task = Think.search(masked, profile, small() ? 0.4 : 0.55, match.difficulty)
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
        difficulty: match.difficulty,
      } satisfies ThinkRequest)
    } catch {
      localOnly = true
      fail()
    }
  }

  onMounted(() => {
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
    state,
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
    nextBeat,
    freeze,
    pace,
    audioToggle,
    lite,
    toggleLite,
  }
}
