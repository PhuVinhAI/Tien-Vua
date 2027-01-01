import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type { Action } from '../../core/model'
import { fixedBridge, tileColor } from '../../core/orders.ts'
import { orderLabel, sides } from '../../domain/catalog'
import { E, type Frame } from '../duel/match'
import { read } from '../../domain/storage'
import { beatName } from '../duel/ceremony'
import { beatDuration, effects, labels } from '../duel/effects'
import { prepare, type Cue, type Lesson, type Round } from './course'
import type { Progress } from './progress'

export type Mode = 'watch' | 'practice'
export function usePlayer(lesson: Lesson, initialMode: Mode, progress: Progress) {
  const { match, rounds } = prepare(lesson)
  const arena = ref<HTMLElement>()
  const fx = effects()
  const record = computed(() => progress.log.value.records[lesson.id])
  const resume = (m: Mode) =>
    m === 'watch'
      ? record.value.seen
        ? 0
        : record.value.watchStep
      : record.value.practiced % rounds.length
  const mode = ref<Mode>(initialMode),
    index = ref(resume(initialMode)),
    beat = ref(-1)
  const running = ref(false),
    speed = ref(1),
    hints = ref(true),
    error = ref('')
  const lite = ref(read('duel-lite', false))
  const practice = computed(() => mode.value === 'practice')
  const playedMove = shallowRef<Round>()
  const round = computed(() => playedMove.value ?? rounds[index.value])
  const demotedLanes = computed(() =>
    round.value.frames.flatMap((f) => (f.fx === 'demote' ? f.targets : [])),
  )
  const first = computed(() => beat.value < 0)
  const result = computed(() => beat.value === round.value.frames.length)
  const end = computed(() => result.value && index.value === rounds.length - 1)
  const frame = computed<Frame | null>(() => round.value.frames[beat.value] ?? null)
  const state = computed(
    () => frame.value?.state ?? (result.value ? round.value.after : round.value.before),
  )
  const canAct = computed(() => practice.value && first.value)
  const choices = computed(() => (canAct.value ? E.legal(state.value) : []))
  const counter = computed(() =>
    frame.value ? beat.value + 1 + '/' + round.value.frames.length : '',
  )
  const moveName = computed(() =>
    round.value.action.kind === 'move'
      ? 'Cú chính'
      : frame.value
        ? beatName(frame.value) || labels[frame.value.fx]
        : '',
  )
  const command = computed(() => {
    const s = state.value
    if (s.won >= 0) return 'Phe ' + sides[s.won] + ' thắng'
    if (s.phase === 'open') return 'Q chỉ định cầu P'
    if (
      round.value.title &&
      round.value.action.kind === 'move' &&
      result.value &&
      s.phase === 'post'
    ) {
      const order = E.currentOrder(s)
      return (
        'Lượt kế ' +
        sides[1 - s.who] +
        ' · ' +
        (fixedBridge(order) ? 'Đẩy ' : '') +
        orderLabel(order)
      )
    }
    return (
      (s.phase === 'post' ? 'Lệnh sau · ' : 'Lệnh · ') +
      orderLabel(s.phase === 'move' ? E.currentOrder(s) : s.cmd)
    )
  })
  const cue = computed<Cue>(() => {
    const r = round.value,
      s = state.value,
      a = r.action,
      f = frame.value
    if (f) {
      const lanes = f.targets.slice()
      const tag = beatName(f) || (f.fx === 'pass' ? 'Lệnh' : labels[f.fx])
      if (f.fx === 'pass' && s.phase === 'pre' && !lanes.length) lanes.push(...E.pushTargets(s))
      if (f.fx === 'order' && f.action?.kind === 'move' && f.targets.includes(f.action.i))
        return { lanes, tag: 'Đẩy', cell: s.men[f.action.i].p + f.action.n }
      if (f.fx === 'order' && !lanes.length)
        return { lanes: E.pushTargets(s), tag: s.phase === 'post' ? 'Lệnh kế' : 'Lệnh' }
      if (r.title && f.fx === 'travel' && a.kind === 'move') {
        const cell = s.men[a.i].p
        return { lanes, cell, tag: cell < f.from + a.n ? 'Mép 4' : 'Ô đáp' }
      }
      if (f.fx === 'seal' || f.fx === 'return' || (f.fx === 'block' && f.action?.kind === 'decree'))
        return { lanes, tag, seal: f.fx === 'block' ? f.actor : (lanes[0] ?? 0) >> 2 }
      return {
        lanes,
        tag,
        power: ['charge', 'spend', 'demote'].includes(f.fx),
        cell: f.fx === 'travel' ? s.men[lanes[0]]?.p : undefined,
      }
    }
    if (result.value) {
      if (s.won >= 0) return { lanes: [s.men.findIndex((m) => m.p === 6 && E.cards[m.id].king)] }
      if (demotedLanes.value.length)
        return { lanes: demotedLanes.value, tag: 'TV0', cell: 0, power: true }
      if (a.kind === 'reset')
        return { lanes: [a.i], tag: 'QN', cell: 0, power: true, seal: match.me }
      if (a.kind === 'move' || a.kind === 'pass' || a.kind === 'open')
        return { lanes: E.pushTargets(s), tag: s.phase === 'post' ? 'Lệnh kế' : 'Lệnh' }
      const changes = s.men.flatMap((m, i) =>
        m.p !== r.before.men[i].p || m.n !== r.before.men[i].n || m.f !== r.before.men[i].f
          ? [i]
          : [],
      )
      return {
        lanes: changes,
        tag: 'Kết quả',
        power: a.kind === 'gift',
        seal: s.seals.findIndex((v, i) => v !== r.before.seals[i]),
      }
    }
    if (practice.value && !hints.value) return { lanes: [] }
    if (practice.value && r.playMove) return { lanes: E.pushTargets(s), tag: 'Chọn màu' }
    const lanes = r.source == null ? [] : [r.source]
    if (a.kind === 'pass') lanes.push(...E.pushTargets(s))
    if (!practice.value && a.kind === 'cast') lanes.push(...a.a)
    if (a.kind === 'allow' || a.kind === 'decree') lanes.push(...(s.pending?.a ?? []))
    return {
      lanes,
      action: a,
      origin: r.source,
      power: a.kind === 'gift',
      tag:
        a.kind === 'cast'
          ? 'Đích'
          : a.kind === 'pass'
            ? s.phase === 'post'
              ? 'Lệnh kế'
              : 'Lệnh'
            : a.kind === 'move'
              ? 'Đẩy'
              : a.kind === 'open'
                ? 'Mở màn'
                : a.kind === 'reset'
                  ? 'QN'
                  : a.kind === 'promote'
                    ? 'Thăng Vị'
                    : a.kind === 'gift'
                      ? 'Nhận Lực'
                      : a.kind === 'banish'
                        ? 'Tiễn tướng'
                        : 'Đích',
      cell: a.kind === 'move' ? s.men[a.i].p + a.n : undefined,
      seal: ['reset', 'decree'].includes(a.kind) ? match.me : undefined,
    }
  })
  const annotation = computed(() => {
    const f = frame.value,
      a = f?.action ?? round.value.action
    if (!f) return result.value ? round.value.note : round.value.goal
    const i = f.targets[0]
    if (f.fx === 'swim')
      return 'Quân đã bơi giữ ô, Lực và trạng thái Ẩn/Lộ trước phần chiêu nhắm vào nó.'
    if (f.fx === 'storm') return 'Quân có Trụ Bão giữ ô. Các quân khác trên cầu bị xô về phía Vực.'
    if (f.fx === 'seal') return 'Còn Ấn trước khi rơi nên Vua được cứu, kể cả khi đây là Ấn cuối.'
    if (f.fx === 'return' && a.kind === 'reset')
      return 'Quân trở về gốc và được tính là ẩn. Đối thủ vẫn nhớ quân từng thấy.'
    if (f.fx === 'demote')
      return (
        'Vua về TV0, vẫn lộ và giữ ' +
        f.state.men[i].n +
        ' Lực. ' +
        (f.state.ult[i >> 2]
          ? 'VU nhánh đã dùng nên VU gốc bị khóa.'
          : 'Quyền VU chưa dùng chuyển về TV0.')
      )
    if (f.fx === 'fall') return 'Quân vừa vượt ô 4. Xét thân phận và số Ấn trước khi xử lý.'
    if (f.fx === 'travel' && a.kind === 'move' && a.i === i) {
      const p = f.from + a.n
      return p > 4
        ? 'Ô 4 là mép cầu. Bước tiếp theo đưa quân xuống Vực.'
        : 'Ô ' +
            p +
            ' màu ' +
            E.colours[tileColor(i, p)] +
            '. Đi ' +
            a.n +
            ' bước nên lệnh theo ô đáp thuộc phe ' +
            sides[a.n === 1 ? f.actor : 1 - f.actor] +
            '.'
    }
    if (f.fx === 'charge')
      return f.detail === 'recharge'
        ? 'Đúng đèn của chiêu vừa sáng lại. Kiểm tra lại điều kiện trước khi dùng.'
        : 'Ba đèn cạnh tên quân biểu thị Lực. Mỗi đèn sáng là 1 Lực.'
    if (f.fx === 'spend')
      return a.kind === 'promote'
        ? 'Thăng Vị tiêu toàn bộ Lực của Vua.'
        : a.kind === 'cast' && a.i !== i
          ? 'Quân bị rút Lực mất đèn theo thứ tự từ phải sang trái.'
          : 'Đèn tắt theo phí thực trả. Ngưỡng mở chiêu và phí có thể khác nhau.'
    if (f.fx === 'block')
      return 'Bỏ hiệu ứng gốc, giữ phí đã trả và trạng thái lộ. Không chặn lồng nhau.'
    if (f.fx === 'ult') return 'Vương Uy cần đủ 3 Lực và đúng thế. Kháng Chỉ không chặn được.'
    if (f.fx === 'pass') {
      if (!f.state.pass) return 'Phe kia nhận quyền. Nếu họ cũng nhường, đợt này khép lại.'
      return f.state.phase === 'post'
        ? 'Khép lượt, hai phe xóa dấu đã dùng chiêu thường và giữ Lực hiện có.'
        : 'Hai lần nhường liên tiếp khép đợt chiêu.'
    }
    if (f.fx === 'flip')
      return 'Thân phận trên cầu này vừa được công khai. Các cầu còn ẩn vẫn giữ dấu hỏi.'
    if (f.fx === 'cast' && f.action?.i === -1)
      return 'Vương Lệnh chỉ công khai mục tiêu. Vua vẫn ẩn và không tiêu Lực.'
    if (f.fx === 'order' && a.kind === 'move' && f.targets.length)
      return 'Đẩy chính đúng một lần trong lượt. Được chọn 1 hoặc 2 bước, ở ô 4 chỉ còn 1 bước.'
    if (f.fx === 'return')
      return 'Vua ở TV0 trở về ô 0 và vẫn lộ. Hộ Giá giữ Lực và các dấu chiêu đã dùng.'
    if (f.fx === 'end') return 'Vua đã hết Ấn trước khi rơi. Trận đấu dừng ngay.'
    if (f.fx === 'abyss')
      return f.state.men[i]?.p === 6
        ? 'Tướng bị trục xuất mất hết Lực. Nếu có quân nhận được Lực, hãy trao sau khi xử lý xong.'
        : 'Tướng ở Vực vẫn giữ Lực. Rơi và trục xuất là hai sự kiện khác nhau.'
    if (f.fx === 'promote')
      return 'Vua giữ ô và Ấn, đổi toàn bộ chiêu. L0 của nhánh mới dùng được khi đã lộ.'
    if (f.fx === 'travel')
      return 'Di chuyển do chiêu không đổi lệnh đẩy chính. Theo dõi số ô và hướng đi của quân.'
    if (f.fx === 'cast')
      return 'Lúc khai chiêu, công khai quân và đích. Nếu bị chặn, quân vẫn lộ và phí đã trả vẫn mất.'
    if ((f.fx === 'spell' || f.fx === 'strike') && a.kind === 'cast')
      return a.b === 4
        ? 'Vương Uy không bị Kháng Chỉ. Xử lý lần lượt từng đích.'
        : 'Chiêu đã qua bước phản ứng. Làm theo thứ tự trên thẻ trước khi chuyển quyền.'
    return round.value.goal
  })
  let timer = 0,
    disposed = false
  function stop() {
    if (running.value) fx.hold(true)
    running.value = false
    window.clearTimeout(timer)
  }
  function queue() {
    window.clearTimeout(timer)
    if (!running.value || disposed) return
    const delay = frame.value
      ? Math.max(1500 / speed.value, beatDuration(frame.value, speed.value))
      : (result.value ? 4200 : 3200) / speed.value
    timer = window.setTimeout(() => {
      if (document.hidden || document.querySelector('dialog[open]')) return stop()
      if (running.value && !disposed) advance()
    }, delay)
  }
  function seek(k: number, b: number, auto = false) {
    stop()
    fx.clearFx()
    error.value = ''
    if (k !== index.value || b < 0) playedMove.value = undefined
    index.value = k
    beat.value = b
    const r = record.value
    if (result.value && practice.value && k === r.practiced)
      progress.update(lesson.id, { practiced: k + 1 })
    if (!practice.value) {
      if (end.value) progress.update(lesson.id, { seen: true, watchStep: 0 })
      else if (b === -1) progress.update(lesson.id, { watchStep: k })
    }
    running.value = auto && !end.value && !(result.value && practice.value)
    const shot = frame.value
    if (shot)
      nextTick(() => {
        if (!disposed && arena.value && frame.value === shot)
          fx.animate(arena.value, shot, match.me, speed.value)
      })
    queue()
  }
  function advance() {
    if (end.value) return
    if (result.value) seek(index.value + 1, -1, running.value)
    else if (!canAct.value) seek(index.value, beat.value + 1, running.value)
  }
  function next() {
    stop()
    advance()
  }
  function previous() {
    if (beat.value >= 0) seek(index.value, beat.value - 1)
    else if (index.value > 0)
      seek(index.value - 1, practice.value ? -1 : rounds[index.value - 1].frames.length)
  }
  function toggle() {
    if (running.value) return stop()
    if (end.value) return seek(0, -1, true)
    if (canAct.value) return
    running.value = true
    fx.hold(false)
    if (!frame.value) advance()
    else queue()
  }
  function pace() {
    speed.value = speed.value === 1 ? 1.5 : speed.value === 1.5 ? 2 : 1
    queue()
  }
  function change(m: Mode) {
    mode.value = m
    hints.value = true
    seek(m === 'practice' ? resume(m) : index.value, -1)
  }
  function play(action: Action) {
    if (!canAct.value || !choices.value.includes(action)) return
    const { action: target, playMove } = round.value
    if (action.kind === 'move' && playMove) playedMove.value = playMove(action)
    else if (E.actionKey(target) !== E.actionKey(action) || target.code !== action.code) {
      error.value =
        action.kind === 'move' && target.kind === 'move' && target.i === action.i
          ? 'Thử số bước khác. Hãy so màu ô đáp và phe nhận lệnh.'
          : action.code && action.code === target.code
            ? 'Đúng chiêu, hãy kiểm tra lại đích và thứ tự chọn.'
            : 'Nước này hợp lệ nhưng chưa đúng mục tiêu của bước. Hãy thử lại.'
      return
    }
    seek(index.value, 0, true)
  }
  function visibility() {
    if (document.hidden) stop()
  }
  watch(
    () => [mode.value, index.value],
    () => {
      error.value = ''
    },
  )
  onMounted(() => {
    progress.update(lesson.id, {})
    document.addEventListener('visibilitychange', visibility)
  })
  onBeforeUnmount(() => {
    disposed = true
    stop()
    document.removeEventListener('visibilitychange', visibility)
    fx.clearFx()
    fx.dispose()
  })
  const player = { arena, state, frame, choices, canAct, counter, play, lite, cue, stop }
  return {
    player,
    match,
    rounds,
    round,
    demotedLanes,
    index,
    beat,
    mode,
    practice,
    running,
    first,
    result,
    end,
    error,
    hints,
    frame,
    speed,
    annotation,
    command,
    moveName,
    change,
    previous,
    seek,
    next,
    toggle,
    pace,
    stop,
  }
}
export type Player = ReturnType<typeof usePlayer>['player']
