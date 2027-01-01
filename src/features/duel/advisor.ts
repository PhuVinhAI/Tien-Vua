import { ref, shallowRef, watch, onScopeDispose, type Ref } from 'vue'
import { createStrategists } from '../../core/ai.ts'
import { castStepText, type Action, type Masked, type State, type Side } from '../../core/model.ts'
import { profiles } from '../../core/strategies.ts'
import { formById } from '../../core/promotion.ts'
import { colors, label } from '../../domain/catalog'
import { read, store } from '../../domain/storage'
import { E, built, list, skillOf } from './match'
import BotWorker from './bot.worker.ts?worker'
import type { ThinkRequest, ThinkResponse } from './bot'
import { passLabel, forecastMove } from './prompts'

const key = 'duel-advisor'
export const assisted = ref(read<boolean>(key, false) === true)
export function toggleAdvisor() {
  assisted.value = !assisted.value
  store(key, assisted.value, true)
}

// Only a masked seat enters the one-ply evaluator. The easy bot varies its
// play for variety. For teaching we keep its first-ranked legal alternative.
let planner: ReturnType<typeof createStrategists> | undefined
function profileFor(view: Masked) {
  const own = view.teams[view.at]
  return profiles.find((id) => list(id).every((unit) => own.includes(unit))) ?? 'custom'
}
function legalTip(choices: Action[], pick: Action, ranked?: string[]) {
  const available = new Map(choices.map((action) => [E.actionKey(action), action]))
  for (const key of ranked ?? []) {
    const a = available.get(key)
    if (a) return a
  }
  return available.get(E.actionKey(pick))
}
export function* recommend(view: Masked, choices: Action[]) {
  if (!choices.length || view.drawWindow || view.won >= 0) return
  if (choices.length === 1) return choices[0]
  planner ??= createStrategists(E)
  const decision = yield* planner.search(view, profileFor(view), 1, 'easy')
  return legalTip(
    choices,
    decision.action,
    decision.choices?.map(([k]) => k),
  )
}

export function useAdvisor(
  me: Side,
  state: Readonly<Ref<State>>,
  choices: Readonly<Ref<Action[]>>,
  ready: Readonly<Ref<boolean>>,
) {
  const tip = shallowRef<Action>()
  let worker: Worker | undefined
  let localOnly = typeof Worker === 'undefined'
  let serial = 0
  function stop() {
    worker?.terminate()
    worker = undefined
  }
  onScopeDispose(stop)
  watch(
    [assisted, ready, state, choices],
    ([enabled, active, s, moves], _, cleanup) => {
      const id = ++serial
      tip.value = undefined
      if (!enabled) stop()
      if (!enabled || !active || s.at !== me || !moves.length || s.won >= 0 || s.drawWindow) return
      const view = E.visible(s, me)
      let timer: number | undefined
      let done = false
      const valid = () =>
        !done &&
        id === serial &&
        ready.value &&
        assisted.value &&
        state.value === s &&
        choices.value === moves
      const finish = (action?: Action) => {
        if (!valid()) return
        clearTimeout(timer)
        done = true
        tip.value = action
      }
      cleanup(() => {
        done = true
        clearTimeout(timer)
        if (worker) worker.onmessage = worker.onerror = worker.onmessageerror = null
      })
      if (moves.length === 1) return finish(moves[0])

      // Keep a small, cancellable fallback for browsers with no working worker.
      function fallback() {
        if (!valid()) return
        clearTimeout(timer)
        stop()
        localOnly = true
        const task = recommend(view, moves)
        const advance = () => {
          if (!valid()) return
          try {
            const start = performance.now()
            do {
              const r = task.next()
              if (r.done) return finish(r.value)
            } while (performance.now() - start < 4)
            timer = window.setTimeout(advance, 0)
          } catch {
            finish()
          }
        }
        timer = window.setTimeout(advance, 0)
      }
      if (localOnly) return fallback()
      try {
        const fresh = !worker
        worker ??= new BotWorker()
        worker.onmessage = ({ data }: MessageEvent<ThinkResponse>) => {
          if (valid() && data.id === id) finish(legalTip(moves, data.action, data.ranked))
        }
        worker.onerror = (e) => {
          e.preventDefault()
          fallback()
        }
        worker.onmessageerror = fallback
        timer = window.setTimeout(fallback, 3500)
        worker.postMessage({
          id,
          sets: fresh ? built : undefined,
          view,
          profile: profileFor(view),
          difficulty: 'easy',
          effort: 1,
          rankMoves: true,
        } satisfies ThinkRequest)
      } catch {
        fallback()
      }
    },
    { immediate: true },
  )
  return tip
}

export function explain(s: State, me: Side, a: Action) {
  const lane = (i: number) => colors[i % 4] + (i >> 2 === me ? ' nhà' : ' địch')
  switch (a.kind) {
    case 'open':
      return {
        title: 'Chọn ' + lane(a.i),
        why: 'Bạn cầm Q, được chọn cầu mở màn của P. P sẽ đẩy chính trên cầu này nếu lệnh còn hiệu lực.',
      }
    case 'move': {
      const out = forecastMove(s, me, a)
      const title = 'Đẩy ' + lane(a.i) + ' ' + a.n + ' bước'
      const fall = s.men[a.i].p + a.n > 4
      const rule = fall
        ? 'Khi có quân rơi, lệnh chuyển sang phe bên kia.'
        : a.n === 1
          ? 'Đẩy 1 lấy màu ô đến cho phe bạn.'
          : 'Đẩy 2 lấy màu ô đến cho phe đối thủ.'
      return {
        title,
        why: out.terminal
          ? out.detail + '. ' + out.next + '.'
          : out.destination +
            (out.detail ? ' · ' + out.detail : '') +
            '. ' +
            rule +
            ' Lệnh kế dự kiến → ' +
            out.next +
            '.',
      }
    }
    case 'pass':
      return {
        title: passLabel(s),
        why: !s.pass
          ? 'Giữ tài nguyên và nhường quyền ra chiêu. Nếu bên kia cũng nhường, đợt này kết thúc.'
          : s.phase === 'pre'
            ? 'Bên kia đã nhường. Nhường tiếp để chuyển sang cú đẩy chính.'
            : 'Khép đợt sau cú chính để bắt đầu lượt kế.',
      }
    case 'allow':
      return {
        title: 'Cho qua',
        why: 'Giữ Ấn để Hộ Giá cho Vua. Chiêu đang chờ sẽ được giải quyết.',
      }
    case 'decree':
      return {
        title: 'Kháng Chỉ',
        why:
          'Dùng ' +
          (s.seals[me] === 1 ? 'Ấn cuối' : '1 Ấn') +
          ' để chặn cả chiêu. Đối thủ vẫn mất phí đã trả.',
      }
    case 'swim':
      return {
        title: 'Bơi né · ' + lane(a.i),
        why: 'Dùng quyền bơi của quân này để né phần chiêu nhắm vào nó và giữ Ấn.',
      }
    case 'gift':
      return {
        title: 'Trao Lực cho ' + lane(a.i),
        why: 'Cầu này nhận 1 Lực. Đủ Lực giúp mở thêm chiêu khi thỏa điều kiện.',
      }
    case 'pick':
      return {
        title: 'Chọn ' + lane(a.i),
        why: 'Chọn quân này chịu đẩy. Kiểm tra vị trí của cả hai quân trước khi chốt.',
      }
    case 'banish':
      return {
        title: 'Tiễn ' + lane(a.i),
        why: 'Trục xuất tướng trong Vực để trao 1 Lực cho một quân còn lại.',
      }
    case 'reset':
      return {
        title: 'Quy Nguyên · ' + lane(a.i),
        why: 'Tốn 1 Ấn để về gốc và đặt lại chiêu. Quân mất hết Lực, lệnh đẩy chính vẫn giữ nguyên.',
      }
    case 'promote':
      return {
        title: 'Thăng Vị · ' + formById(a.form)!.name,
        why:
          'Mở cây Thăng Vị của ' +
          label(a.i) +
          '. Vua đổi bộ chiêu, tiêu hết Lực và luôn lộ. Số Ấn được giữ nguyên.',
      }
    case 'cast': {
      const skill = skillOf(a)
      const king = a.i === -1 ? E.indices[me].find((i) => E.cards[s.men[i].id]?.king) : undefined
      const from = king ?? a.i
      const targets = a.a.map(lane).join(' → ')
      const title = skill.name + ' · ' + colors[from % 4]
      const step = castStepText(a)
      const order = targets ? 'Chọn ' + targets + (step ? ' · ' + step : '') + '. ' : ''
      const reason =
        skill.type === 'I'
          ? 'Dùng Vương Lệnh để giữ kín Vua.'
          : skill.type === 'C' || skill.type === 'N'
            ? 'Phản ứng ngay khi chiêu đối thủ còn đang chờ.'
            : skill.type === 'L'
              ? 'Tận dụng thời điểm vừa Lộ để kích hoạt chiêu này.'
              : skill.when || skill.text
      return { title, why: order + reason, skill }
    }
  }
}
