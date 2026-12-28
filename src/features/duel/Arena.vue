<script setup lang="ts">
import { proxyRefs, watch, ref, shallowRef, computed, onMounted, onBeforeUnmount } from 'vue'

import { levelNames } from '../../core/difficulty'
import type { Action } from '../../core/engine.ts'
import { by, sides, colors, label, orderLabel, costText } from '../../domain/catalog'
import { go, say, show } from '../../domain/navigation'
import SaveTeam from '../formation/SaveTeam.vue'
import SkillBook from '../../ui/SkillBook.vue'
import FieldTray from './FieldTray.vue'
import { roleHint, aimOptions, landings, route } from './targeting'
import { formsOf } from '../../core/promotion'
import {
  botTitle,
  activeUnit,
  skillOf,
  E,
  identity,
  zones,
  known,
  caption,
  helps,
  titles,
  type Match,
} from './match'
import { labels } from './effects'
import { useMatch } from './useMatch'
import Commands from './Commands.vue'
import Bank from './Bank.vue'
import Chasm from './Chasm.vue'
import DuelHelp from './DuelHelp.vue'
import Icon from '../../ui/Icon.vue'
import Modal from '../../ui/Modal.vue'
import Ability from '../../ui/Ability.vue'
import type { Player, Cue } from '../learn/player'
const { match, training } = defineProps<{ match: Match; training?: Player }>()
defineEmits<{ restart: []; prepare: [] }>()
const emptyLanes: number[] = []
const { me } = match,
  enemy = botTitle(match)
const arena = training?.arena ?? ref<HTMLElement>()
// Exactly one owner for this board. Lessons never mount the bot, timers or autosave.
const game = training ? undefined : useMatch(match, arena)
const { state: s, frame, choices, canAct, counter, play, lite } = training ?? game!
const duel = game && proxyRefs(game)
const pause = computed(() => duel?.pause ?? false)
const replaying = computed(() => duel?.replaying ?? false)
const dialog = ref(''),
  index = ref(0),
  selected = shallowRef<Action>(),
  aim = ref(false)
const name = (i: number) => identity(s.value, me, i)
const skill = (a?: Action | null) => (a?.kind === 'cast' ? skillOf(a) : null)
const spell = computed(() => skill(selected.value)),
  playing = computed(() => skill(frame.value?.action))
const hand = ref<number>()
const bookRank = ref(0),
  startForm = ref<string>()
const path = ref<number[]>([])
const distance = ref(0)
const ownKing = computed(() => E.indices[me].find((i) => by(s.value.men[i].id).king)!)
const sourceFor = (a: Action) => (a.i === -1 ? ownKing.value : a.i)
const source = computed(() => {
  return hand.value ?? ownKing.value
})
const ready = computed(() =>
  canAct.value
    ? [
        ...new Set(
          choices.value
            .filter((a) =>
              ['promote', 'cast', 'move', 'gift', 'open', 'pick', 'banish'].includes(a.kind),
            )
            .map((a) => sourceFor(a)!),
        ),
      ]
    : [],
)
const field = computed(() =>
  aim.value && selected.value
    ? aimOptions(choices.value, selected.value, path.value)
    : { exact: [], next: [], candidates: [], sequential: false },
)
const target = computed(() => {
  const list = field.value.exact
  return list.length === 1 ? list[0] : list.find((a) => (a.n ?? a.distance) === distance.value)
})

const highlights = computed(() =>
  aim.value
    ? [...new Set([...path.value, ...field.value.next, ...(target.value?.hits ?? [])])]
    : [],
)
const cue = computed<Cue | undefined>(() => {
  const c = training?.cue.value
  const a = c?.action
  if (!a || !canAct.value || !c) return c
  if (aim.value && a.kind === 'cast' && selected.value?.code === a.code) {
    const next = a.a.find((i) => !path.value.includes(i))
    return {
      ...c,
      origin: undefined,
      tag: next != null && a.a.length > 1 ? 'Đích ' + (a.a.indexOf(next) + 1) : 'Đích',
      lanes: next == null ? a.a : [next],
    }
  }
  return c
})
const marks = computed(() => {
  const a = cue.value?.action
  if (!canAct.value && a?.kind === 'move') return new Map([[a.i, s.value.men[a.i].p + a.n]])
  return landings(s.value, target.value, me)
})
const hint = computed(() => {
  const a = selected.value
  if (!a) return ''
  if (field.value.exact.length > 1 && !target.value) return 'Chọn số bước'
  if (target.value && a.kind !== 'cast') return 'Xác nhận'
  if (a.kind === 'cast') {
    if (target.value) return field.value.next.length ? 'Có thể chọn thêm' : 'Xác nhận đích'
    return roleHint(a.code, path.value.length)
  }
  return a.kind === 'move' ? 'Chọn số bước' : 'Chọn cầu sáng'
})
const steps = computed(() =>
  canAct.value && s.value.phase === 'move' ? choices.value.filter((a) => a.kind === 'move') : [],
)
const sourceGlow = computed(() =>
  !canAct.value ||
  steps.value.length ||
  s.value.phase === 'open' ||
  s.value.ask === 'gift' ||
  s.value.ask === 'fork'
    ? undefined
    : hand.value,
)
function info(i: number, b = 0, form?: string) {
  training?.stop()
  if (!known(s.value, me, i)) return roster(i >> 2)
  index.value = i
  bookRank.value = b
  startForm.value = form
  dialog.value = 'Thông tin cầu'
}
function tree(branch?: string) {
  const i = source.value,
    m = s.value.men[i]
  const promo = choices.value.find((a) => a.kind === 'promote' && a.i === i)
  info(i, 0, branch ?? m.form ?? (promo?.kind === 'promote' ? promo.form : formsOf(m.id)[0]?.id))
}
function pickLane(i: number) {
  const chosen = selected.value
  if (!chosen) return
  const existing = path.value.indexOf(i)
  if (existing >= 0) {
    path.value = field.value.sequential
      ? path.value.slice(0, existing)
      : path.value.filter((x) => x !== i)
  } else if (field.value.next.includes(i)) path.value = [...path.value, i]
  else {
    const start = aimOptions(choices.value, chosen, [])
    if (start.next.includes(i)) path.value = [i]
    else {
      say('Chọn một cầu đang sáng.')
      return
    }
  }
  distance.value = 0
}
function chooseStep(i: number, n: number) {
  const a = steps.value.find((v) => v.i === i && v.n === n)
  if (a) {
    pick(a)
    distance.value = n
  }
}
function undoTarget() {
  distance.value = 0
  path.value = path.value.slice(0, -1)
}
function spellState(b: number) {
  const i = index.value,
    m = s.value.men[i],
    r = activeUnit(s.value, i).skills[b]
  if (castAt(b)) return ''
  if (m.p === 6) return 'Đã trục xuất'
  if (b === 4 && s.value.ult[i >> 2]) return 'Đã dùng Vương Uy ở dạng này'
  if (
    r.type === 'I' &&
    (i >> 2 === me ? s.value.orders : (s.value.announced ?? s.value.orders))[i >> 2]
  )
    return 'Đã ra lệnh · QN Vua để hồi'
  if (r.type === 'I' && m.f) return 'Vua đã lộ · Cần Quy Nguyên'
  if (!b && !m.form && m.f && !m.l) return 'Đã lộ · Cần Quy Nguyên'
  if (m.used & (1 << b)) return 'Đã dùng trong lượt'
  if (m.n < Math.min(3, b)) return 'Thiếu ' + (Math.min(3, b) - m.n) + ' Lực'
  if (!canAct.value) return 'Chưa đến quyền'
  if (['C', 'N'].includes(r.type)) return 'Chờ chiêu có thể chặn'
  if (r.type === 'R' || r.type === 'V') return 'Cần đúng điều kiện trong Vực'
  return 'Chưa đúng thời điểm hoặc thế cờ'
}
function detail() {
  if (selected.value?.kind === 'promote') tree(selected.value.form)
  else if (spell.value) dialog.value = 'Chi tiết chiêu'
  else if (selected.value?.kind === 'move') dialog.value = 'Cách chơi'
  else if (selected.value) dialog.value = 'Xem thao tác'
}
watch(
  choices,
  () => {
    hand.value = undefined
    cancel()
  },
  { flush: 'sync' },
)
function keyboard(e: KeyboardEvent) {
  if (
    dialog.value ||
    document.querySelector('dialog[open]') ||
    !canAct.value ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.repeat
  )
    return
  if (e.key === 'Escape') {
    cancel()
    return
  }
  if (e.key === 'Backspace' && aim.value && selected.value?.kind === 'cast') {
    e.preventDefault()
    undoTarget()
    return
  }
  if (e.key === 'Enter' && aim.value && target.value && !(e.target instanceof HTMLButtonElement)) {
    e.preventDefault()
    act(target.value)
    return
  }
  const digit = e.shiftKey ? e.code.replace(/^Digit/, '') : e.key
  if (/^[1-4]$/.test(digit)) {
    const c = Number(digit) - 1
    if (aim.value) {
      if (selected.value?.kind === 'promote') return
      if (
        selected.value?.kind === 'move' &&
        c < 2 &&
        steps.value.some((a) => a.i === selected.value?.i && a.n === c + 1)
      ) {
        distance.value = c + 1
        return
      }
      const match = field.value.next.filter((i) => i % 4 === c)
      if (match.length === 1) inspect(match[0])
      else if (match.length > 1) inspect(match.find((i) => i >> 2 === (e.shiftKey ? 1 - me : me))!)
    } else {
      const direct = choices.value.filter(
        (a) => ['open', 'pick', 'gift', 'move'].includes(a.kind) && a.i != null && a.i % 4 === c,
      )
      inspect(direct[0]?.i ?? (e.shiftKey ? 1 - me : me) * 4 + c)
    }
  }
}
const skip = computed(() => choices.value.find((a) => ['pass', 'allow'].includes(a.kind)))
const decree = computed(() => choices.value.find((a) => a.kind === 'decree'))
const skipName = computed(() =>
  s.value.ask === 'block'
    ? 'Cho qua'
    : s.value.pass
      ? s.value.phase === 'pre'
        ? 'Đẩy chính'
        : 'Sang lượt'
      : 'Nhường',
)
const anchor = computed(() => {
  const a = selected.value
  if (!aim.value || !a) return hand.value
  if (a.kind === 'cast') return path.value.at(-1) ?? source.value
  return a.i ?? s.value.pending?.hits?.[0] ?? ownKing.value
})
// Only the chosen piece opens a command palette. Targeting restores the whole play area.
const showMenu = computed(() => canAct.value && !aim.value && hand.value !== undefined)
const showConfirm = computed(() => canAct.value && aim.value && field.value.exact.length > 0)
function dismissSurface(e: MouseEvent) {
  if (!(e.target instanceof Element) || e.target.closest('button,.field-pop,.dv-caption')) return
  if (aim.value) cancel()
  else hand.value = undefined
}
const moves = computed(
  () => s.value.phase === 'move' && new Set(choices.value.map((a) => a.i)).size === 1,
)
const phase = computed(
  () =>
    ({ open: 'Mở màn', pre: 'Trước cú chính', move: 'Cú chính', post: 'Sau cú chính' })[
      s.value.phase
    ],
)
const cmd = computed(() => {
  const { phase, cmd, won } = s.value
  if (won >= 0) return 'Kết trận'
  if (phase === 'open') return 'Q chỉ định quân của P'
  return (
    (phase === 'post' ? 'Lệnh sau' : 'Lệnh') +
    ' · ' +
    orderLabel(phase === 'move' ? E.currentOrder(s.value) : cmd)
  )
})
const prompt = computed(() => {
  const v = s.value
  if (frame.value)
    return replaying.value ? 'Xem lại diễn biến' : labels[frame.value.fx] || 'Diễn biến'
  if (v.won === 2) return 'Hòa do lặp thế'
  if (v.won >= 0) return v.won === me ? 'Chiến thắng' : 'Thất bại'
  if (pause.value) return 'Đã tạm dừng'
  if (v.at !== me) return (match.bot === 'custom' ? 'Máy' : enemy) + ' đang tính…'
  if (v.ask)
    return {
      gift: 'Trao 1 Lực thưởng',
      fork: 'Bạn chọn quân chịu đẩy',
      block: 'Chặn chiêu của máy?',
    }[v.ask]
  if (v.phase === 'open') return 'Chọn màu mở màn cho P'
  if (v.phase === 'move') return aim.value && target.value ? 'Xem trước cú đẩy' : 'Chọn nước đẩy'
  return v.pass ? 'Máy đã nhường' : v.who === me ? 'Đến quyền bạn' : 'Bạn có thể chen'
})
const message = computed(() => {
  const v = s.value
  if (v.won === 2) return 'Hai phe hòa do thế đầu lượt lặp lại.'
  if (v.won >= 0) return 'Vua phe ' + sides[1 - v.won] + ' rơi khi đã hết Ấn.'
  if (pause.value) return 'Chạm Tiếp tục để chơi.'
  if (aim.value && selected.value?.kind === 'move')
    return target.value ? 'Chạm ô khác để đổi nước.' : 'Chọn số bước trên cầu.'
  if (v.pending) return skill(v.pending)?.name + ' · ' + caption(v, me, v.pending)
  if (v.phase === 'pre' && !v.ask && E.currentOrder(v) !== v.cmd)
    return orderLabel(E.currentOrder(v)) + ' nếu quân nhận lệnh chưa trở lại.'
  if (v.at !== me) return 'Đang chọn nước…'
  if (v.phase === 'move') return moves.value ? 'Chạm ô +1, +2 hoặc Rơi.' : 'Chạm cầu sáng để đẩy.'
  if (v.ask || v.phase === 'open') return 'Chọn một cầu sáng.'
  return v.pass
    ? v.phase === 'pre'
      ? 'Nhường để đẩy chính.'
      : 'Nhường để sang lượt.'
    : choices.value.some((a) => a.kind === 'cast' && skillOf(a).type === 'L')
      ? 'Có chiêu Lộ trong đợt này.'
      : v.orders[me]
        ? 'Đã ra Vương Lệnh lượt này.'
        : 'Chạm quân để ra chiêu, chạm tên để xem hồ sơ.'
})
function tvCheck(id: string) {
  return canAct.value ? E.promotionOff(s.value, index.value, id) : 'Chờ đến quyền.'
}
function promote(id: string) {
  const action = choices.value.find(
    (a) => a.kind === 'promote' && a.i === index.value && a.form === id,
  )
  if (action && canAct.value) act(action)
}
function castAt(b: number) {
  return (
    canAct.value &&
    choices.value.find(
      (a) =>
        a.kind === 'cast' &&
        (a.i === index.value ||
          (a.i === -1 && index.value >> 2 === me && by(s.value.men[index.value].id).king)) &&
        a.b === b,
    )
  )
}
function readyName(b: number) {
  const a = castAt(b)
  return a ? skillOf(a).name : ''
}
function roster(t: number) {
  training?.stop()
  index.value = t
  dialog.value = 'Đội hình'
}
function knownIndex(id: string, t: number) {
  return E.indices[t].find((i) => known(s.value, me, i) && s.value.men[i].id === id)
}
function inspect(i: number) {
  if (training && !canAct.value) {
    training.stop()
    return info(i)
  }
  if (frame.value) {
    dialog.value = 'Diễn biến chiêu'
    return
  }
  if (!canAct.value) return info(i)
  if (aim.value) {
    if (selected.value?.kind === 'promote') return
    if (selected.value?.kind === 'move') {
      const step = steps.value.find((a) => a.i === i)
      if (step) pick(step)
      else say('Chọn cầu nhận lệnh.')
    } else pickLane(i)
    return
  }
  const direct = choices.value.find(
    (a) => a.i === i && ['pick', 'gift', 'open', 'move'].includes(a.kind),
  )
  if (direct) return pick(direct)
  if (
    i >> 2 !== me ||
    s.value.phase === 'move' ||
    s.value.phase === 'open' ||
    s.value.ask === 'gift' ||
    s.value.ask === 'fork'
  )
    return info(i)
  if (hand.value === i) {
    hand.value = undefined
    return
  }
  hand.value = i
}
function cancel() {
  hand.value = undefined
  aim.value = false
  distance.value = 0
  path.value = []
  selected.value = undefined
  dialog.value = ''
}
function act(a: Action) {
  cancel()
  play(a)
}
function pick(a: Action | false | undefined) {
  if (!a || !canAct.value) return
  selected.value = a
  if (a.kind === 'pass' || a.kind === 'allow') return act(a)
  dialog.value = ''
  distance.value = 0
  aim.value = true
  if (a.kind === 'cast') {
    hand.value = sourceFor(a)
    const list = aimOptions(choices.value, a, []).candidates
    path.value = list.length === 1 ? [...a.a] : []
  } else path.value = route(a)
}
onMounted(() => {
  window.addEventListener('keydown', keyboard)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', keyboard)
})
function replayFromMenu() {
  dialog.value = ''
  duel?.replay()
}
function hold() {
  dialog.value = ''
  duel?.freeze()
}
function fullscreen() {
  dialog.value = ''
  const op = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen?.()
  if (!op) say('Thiết bị chưa hỗ trợ toàn màn hình.')
  else op.catch(() => say('Trình duyệt chưa cho phép toàn màn hình.'))
}
</script>
<template>
  <div
    ref="arena"
    class="dv-arena"
    :class="{ 'dd-aim': aim, 'dv-lite': lite, 'study-arena': !!training }"
  >
    <div class="dv-board" @click="dismissSurface">
      <slot
        v-if="training"
        name="crown"
        :aim="aim"
        :hand="hand"
        :cancel="cancel"
        :undo="undoTarget"
        :can-undo="!!path.length && selected?.kind === 'cast'"
      />
      <header v-else-if="duel" class="battle-crown">
        <div class="battle-tools">
          <button aria-label="Tùy chọn trận" @click="dialog = 'Tùy chọn trận'">
            <Icon name="menu" :size="21" />
          </button>
          <button aria-label="Tốc độ diễn biến" @click="duel.pace">×{{ duel.speed }}</button>
          <button
            class="desk-only lite-toggle"
            :aria-pressed="lite"
            title="Hiệu ứng nhẹ"
            @click="duel.toggleLite"
          >
            <Icon name="light" />
            Nhẹ
          </button>
        </div>
        <div class="turn-seal">
          <span>{{ s.won >= 0 ? 'Kết trận' : 'Lượt ' + s.turn + ' · ' + sides[s.who] }}</span>
          <strong>
            {{ frame ? (replaying ? 'Xem lại' : labels[frame.fx]) : pause ? 'Tạm dừng' : phase }}
          </strong>
        </div>
        <div class="battle-tools">
          <template v-if="aim && canAct">
            <button
              v-if="path.length && selected?.kind === 'cast'"
              class="tray-back"
              aria-label="Lùi một đích"
              @click="undoTarget"
            >
              <Icon name="back" />
            </button>
            <button class="tray-close" aria-label="Hủy chọn" @click="cancel">
              <Icon name="close" />
            </button>
          </template>
          <template v-else>
            <button
              class="desk-only"
              v-if="!frame"
              aria-label="Xem lại"
              title="Xem lại"
              :disabled="!duel.last.length"
              @click="duel.replay"
            >
              <Icon name="back" />
            </button>
            <button
              v-if="!frame"
              aria-label="Diễn biến"
              title="Diễn biến"
              @click="dialog = 'Diễn biến'"
            >
              <Icon name="history" />
            </button>
            <button
              v-if="frame || s.won < 0"
              :aria-label="pause ? 'Tiếp tục' : 'Tạm dừng'"
              @click="hold"
            >
              <Icon :name="pause ? 'resume' : 'hold'" />
            </button>
            <button
              v-if="frame"
              class="beat-next"
              aria-label="Từng bước"
              title="Từng bước"
              @click="duel.nextBeat"
            >
              <Icon name="step" />
            </button>
          </template>
        </div>
      </header>
      <div class="dv-field">
        <template v-for="(t, k) in [me, 1 - me]" :key="t">
          <Chasm
            v-if="k === 1"
            :me="me"
            :men="s.men"
            :steps="steps"
            :cue="cue"
            :landings="marks"
            @step="chooseStep"
          >
            <div v-if="canAct && !aim && skip && !showMenu" class="rift-actions">
              <button
                v-if="decree"
                :class="{ 'study-glow': cue?.action?.kind === 'decree' }"
                class="tray-stop"
                aria-label="Kháng Chỉ · 1 Ấn"
                @click="pick(decree)"
              >
                Kháng Chỉ
              </button>
              <button
                class="tray-pass"
                :class="{ 'study-glow': cue?.action?.kind === skip.kind }"
                @click="act(skip)"
              >
                {{ skipName }}
              </button>
            </div>
            <b v-else-if="frame">{{ counter }}</b>
            <b
              v-else-if="
                !canAct && cue?.action && ['pass', 'decree', 'allow'].includes(cue.action.kind)
              "
              class="study-glow"
            >
              {{ cue.action.kind === 'decree' ? 'Kháng Chỉ' : skipName }}
            </b>
            <b v-else-if="!canAct">{{ pause ? 'Tạm dừng' : s.won >= 0 ? 'Kết trận' : 'Vực' }}</b>
            <b v-else>
              {{
                aim
                  ? target
                    ? 'Xác nhận'
                    : hint
                  : showMenu
                    ? name(source)
                    : s.phase === 'move'
                      ? 'Cú chính'
                      : prompt
              }}
            </b>
          </Chasm>
          <Bank
            :s="s"
            :t="t"
            :match="match"
            :cue="cue"
            :ready="aim ? emptyLanes : ready"
            :picks="path"
            :landings="marks"
            :steps="steps"
            :hit="target?.hits ?? s.pending?.hits ?? emptyLanes"
            @step="chooseStep"
            :targets="highlights"
            :source="sourceGlow"
            :focus="target?.i"
            @roster="roster"
            @inspect="inspect"
            @info="info"
          />
        </template>
      </div>
      <slot
        v-if="training"
        name="coach"
        :aim="aim"
        :cancel="cancel"
        :selected="selected"
        :target="target"
        :detail="detail"
      />
      <div v-else class="dv-caption" aria-live="polite">
        <button v-if="frame" class="board-note" @click="dialog = 'Diễn biến chiêu'">
          <b>
            {{ replaying ? 'Xem lại' : sides[frame.actor] }} · {{ labels[frame.fx] || 'Diễn biến' }}
          </b>
          <span>{{ frame.text }}</span>
          <Icon name="more" :size="16" />
        </button>
        <template v-else-if="pause">
          <b>Tạm dừng</b>
          <span>{{ message }}</span>
        </template>
        <button v-else-if="aim && selected" class="board-note" @click="detail">
          <b>
            {{ spell?.name ?? (selected.kind === 'move' ? 'Đẩy chính' : titles[selected.kind]) }}
            <small v-if="spell">{{ costText(spell) }}</small>
          </b>
          <span>
            {{
              selected.kind === 'promote'
                ? 'Lộ Vua, giữ ô và Ấn. Thay toàn bộ chiêu. Chạm để xem nhánh.'
                : (spell?.text ?? helps[selected.kind] ?? message)
            }}
          </span>
          <Icon name="more" :size="16" />
        </button>
        <Commands v-else-if="s.pending" :s="s" :me="me" @details="dialog = 'Chiêu đang chờ'" />
        <template v-else-if="showMenu">
          <b>{{ name(source) }}</b>
          <span>Chiêu sáng dùng được. Chạm khóa để xem điều kiện.</span>
        </template>
        <template v-else>
          <b>{{ prompt }}</b>
          <span>{{ message }}</span>
          <small v-if="s.phase !== 'open' && s.won < 0">{{ cmd }}</small>
        </template>
      </div>
      <FieldTray
        v-if="(showMenu || showConfirm) && anchor != null"
        :s="s"
        :me="me"
        :choices="choices"
        :source="source"
        :anchor="anchor"
        :guide="cue?.action"
        :chosen="aim ? selected : undefined"
        :complete="target"
        :exact="field.exact"
        :path="path"
        :hint="hint"
        @select="pick"
        @play="act"
        @info="info"
        @undo="undoTarget"
        @cancel="cancel"
        @tv="tree"
        @distance="distance = $event"
      />
      <div
        v-if="duel && !frame && !pause && s.drawWindow && s.won < 0"
        class="field-result"
        role="dialog"
        aria-label="Lặp thế đầu lượt"
      >
        <strong>Lặp thế lần {{ s.drawWindow }}</strong>
        <span class="opponent-name">
          {{
            s.drawWindow >= 4
              ? 'Máy yêu cầu hòa.'
              : 'Hai bên có quyền hòa trước hành động đầu tiên.'
          }}
        </span>
        <div>
          <button v-if="s.drawWindow < 4" @click="duel.decideDraw(false)">Chơi tiếp</button>
          <button class="primary" @click="duel.decideDraw(true)">
            {{ s.drawWindow >= 4 ? 'Xem kết quả' : 'Yêu cầu hòa' }}
          </button>
        </div>
      </div>
      <div v-if="!training && !frame && s.won >= 0" class="field-result">
        <Icon name="king" :size="42" />
        <strong>{{ prompt }}</strong>
        <span class="opponent-name">{{ enemy }} · {{ s.turn }} lượt</span>
        <div>
          <button @click="$emit('prepare')">Đổi đội</button>
          <button class="primary" @click="$emit('restart')">
            {{ match.blind ? 'Chọn kín ván mới' : 'Đấu lại' }}
          </button>
        </div>
      </div>
      <button v-else-if="pause" class="field-resume" @click="hold">
        <Icon name="resume" />
        Tiếp tục
      </button>
    </div>
  </div>
  <Modal
    v-if="dialog"
    :wide="['Thông tin cầu', 'Thăng Vị'].includes(dialog)"
    :title="dialog"
    @close="dialog = ''"
  >
    <template v-if="duel && dialog === 'Tùy chọn trận'">
      <p class="opponent-name">{{ enemy }} · {{ levelNames[match.difficulty] }}</p>
      <button @click="hold">{{ pause ? 'Tiếp tục' : 'Tạm dừng' }}</button>
      <button @click="duel.pace">Tốc độ ×{{ duel.speed }}</button>
      <button @click="duel.audioToggle">{{ duel.silent ? 'Bật âm' : 'Tắt âm' }}</button>
      <button class="lite-toggle" :aria-pressed="lite" @click="duel.toggleLite">
        Hiệu ứng nhẹ · {{ lite ? 'Bật' : 'Tắt' }}
      </button>
      <button :disabled="!!frame || !duel.last.length" @click="replayFromMenu">
        Xem lại nước vừa rồi
      </button>
      <button @click="fullscreen">Toàn màn hình</button>
      <button @click="dialog = 'Cách chơi'">Cách chơi</button>
      <SaveTeam :ids="s.teams[me]" />
      <button @click="$emit('prepare')">Ván mới</button>
      <button @click="go('home')">Rời sân</button>
    </template>
    <DuelHelp v-else-if="dialog === 'Cách chơi'" />
    <ol class="dv-log" v-else-if="duel && dialog === 'Diễn biến'">
      <li v-if="!duel.history.length">Q chọn màu để P mở màn.</li>
      <li v-for="(h, i) in duel.history" :key="i">
        <b>{{ h.turn }} · {{ sides[h.t] }}</b>
        <span>{{ h.text }}</span>
      </li>
    </ol>
    <template v-else-if="dialog === 'Diễn biến chiêu' && frame">
      <p>{{ frame.text }}</p>
      <Ability single v-if="playing" :r="playing" :b="frame.action!.b!" />
    </template>
    <Ability
      single
      v-else-if="dialog === 'Chiêu đang chờ' && s.pending"
      :r="skillOf(s.pending)"
      :b="s.pending.b"
    />
    <Ability single v-else-if="dialog === 'Chi tiết chiêu' && spell" :r="spell" :b="selected!.b!" />
    <template v-else-if="dialog === 'Đội hình'">
      <h3>Phe {{ sides[index] }}</h3>
      <button
        class="dv-listbtn"
        v-for="(id, k) in s.teams[index]"
        :key="id"
        @click="show('card', id)"
      >
        <b>
          {{ k + 1 }} ·
          {{ knownIndex(id, index) === undefined ? by(id).name : name(knownIndex(id, index)!) }}
        </b>
        <span>
          {{ knownIndex(id, index) === undefined ? 'Chưa lộ' : colors[knownIndex(id, index)! % 4] }}
        </span>
      </button>
      <SaveTeam v-if="!training && index === me" :ids="s.teams[me]" />
    </template>
    <template v-else-if="dialog === 'Thông tin cầu' || dialog === 'Thăng Vị'">
      <div class="between">
        <b>{{ label(index) }} · {{ zones[s.men[index].p] }}</b>
        <span>{{ s.men[index].f ? 'Đã lộ' : 'Đang ẩn' }}</span>
      </div>
      <SkillBook
        v-if="known(s, me, index)"
        :id="activeUnit(s, index).id"
        :initial="bookRank"
        :start-form="startForm"
        :force="s.men[index].n"
        live
        :check="index >> 2 === me && !s.men[index].form ? tvCheck : undefined"
        :status="index >> 2 === me ? spellState : undefined"
        :ready-name="readyName"
        @cast="(b) => pick(castAt(b))"
        @promote="promote"
      />
    </template>
    <template v-else-if="dialog === 'Xem thao tác' && selected">
      <h3>{{ titles[selected.kind] }}</h3>
      <p>{{ helps[selected.kind] || message }}</p>
    </template>
  </Modal>
</template>
