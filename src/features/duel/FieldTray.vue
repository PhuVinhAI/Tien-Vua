<script setup lang="ts">
import type { Cue } from '../learn/course'
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { castStepText, type State, type Action, type CastAction } from '../../core/model'
import { by, colors, inks, label, bname, costText, types } from '../../domain/catalog'
import { tileColor } from '../../core/orders'
import { formById, formsOf } from '../../core/promotion'
import { forecastMove, lockHint } from './prompts'
import { glyph } from '../../ui/skillGlyph'
import Icon from '../../ui/Icon.vue'
import Commands from './Commands.vue'
import OrderPreview from './OrderPreview.vue'
import { quickSkills } from './quickSkills'
import { activeUnit, caption, titles } from './match'
import { castChoiceLabel, choiceDistance, type CellChoice } from './targeting'
const p = defineProps<{
  s: State
  guide?: Cue['action']
  me: number
  choices: Action[]
  source: number
  chosen?: Action
  complete?: Action
  exact: Action[]
  path: number[]
  hint: string
  anchor: number
  docked?: boolean
  fixed?: boolean
  canUndo?: boolean
  cellOptions?: CellChoice[]
  effectCount?: number
}>()
defineEmits<{
  select: [a: Action]
  play: [a: Action]
  info: [i: number, b?: number]
  readSkill: [lane: number, tier: number]
  cancel: []
  undo: []
  detail: []
  tv: [branch?: string]
  effects: []
  distance: [n: number]
  'cell-choice': [lane: number, cell: number]
}>()
const unit = computed(() => activeUnit(p.s, p.source))
const m = computed(() => p.s.men[p.source])
const hasForms = computed(() => m.value.p < 5 && formsOf(m.value.id).length > 0)
const quick = computed(() =>
  quickSkills(p.s, p.source, p.choices).map(({ r, b, a }) => ({
    r,
    b,
    a,
    off: a ? '' : lockHint(p.s, p.source, b, true),
  })),
)
const tv = computed(() => p.choices.some((a) => a.kind === 'promote' && a.i === p.source))
const extras = computed(() =>
  p.choices.filter((a) => a.i === p.source && ['banish', 'reset'].includes(a.kind)),
)
const commit = computed(() => {
  const a = p.complete
  if (!a) return 'Chọn đích'
  if (a.kind === 'cast') {
    const skill = unit.value.skills[a.b]
    return a.b === 4 || skill.type === 'M'
      ? 'Khai ' + bname(a.b, skill, unit.value.id)
      : 'Thi triển'
  }
  if (a.kind === 'promote') return 'Thăng Vị'
  if (a.kind === 'decree') return 'Chặn · 1 Ấn'
  if (a.kind === 'move') return 'Đẩy ' + a.n + ' bước'
  return a.kind === 'open'
    ? 'Chỉ định'
    : a.kind === 'reset'
      ? 'QN · 1 Ấn'
      : a.kind === 'gift'
        ? 'Trao Lực'
        : a.kind === 'banish'
          ? 'Tiễn tướng'
          : 'Xác nhận'
})
const move = computed(() =>
  p.complete?.kind === 'move' ? forecastMove(p.s, p.me, p.complete) : null,
)
const lastSeal = computed(
  () => ['reset', 'decree'].includes(p.chosen?.kind ?? '') && p.s.seals[p.me] === 1,
)
const stepOptions = computed(() =>
  p.docked && p.chosen?.kind === 'move'
    ? p.exact.filter(
        (a): a is Extract<Action, { kind: 'move' }> => a.kind === 'move' && a.i === p.chosen?.i,
      )
    : [],
)
const fallingStep = computed(() =>
  stepOptions.value.find((a) => forecastMove(p.s, p.me, a).color == null),
)
const castDirections = computed(() =>
  p.exact.filter((a): a is CastAction => a.kind === 'cast' && choiceDistance(a) != null),
)
// Course exercises keep their own compact palette and instructions.
const preview = computed(() => {
  const x = p.complete
  if (!x) return p.hint
  if (x.kind === 'promote') return formById(x.form)!.name + ' · Mất ' + p.s.men[x.i].n + ' Lực'
  if (move.value) {
    const { destination, detail, next, terminal } = move.value
    return [destination, detail, (terminal ? 'Kết quả ' : 'Lệnh kế ') + next]
      .filter(Boolean)
      .join(' · ')
  }
  if (x.kind === 'decree')
    return p.s.seals[p.me] === 1
      ? 'Ấn cuối · Vua rơi sẽ thua'
      : 'Còn ' + (p.s.seals[p.me] - 1) + ' Ấn sau khi chặn'
  if (x.kind === 'reset')
    return (
      (p.s.seals[p.me] === 1 ? 'Ấn cuối · ' : '') +
      (by(p.s.men[x.i].id).king ? 'Về dạng gốc · Ẩn, 0 Lực · Hồi lệnh và VU' : 'Về gốc, ẩn, 0 Lực')
    )
  if (x.kind === 'cast' && p.fixed && x.a.length === 1) return 'Đã chọn · ' + caption(p.s, p.me, x)
  return caption(p.s, p.me, x) || p.hint
})

// Geometry is read only when a palette opens, its target changes or the board resizes.
// No layout reads occur during playback. Legal moves still come from the engine.
const panel = ref<HTMLElement>()
let measured = ''
let observer: ResizeObserver | undefined
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))
function place(resized = false) {
  if (p.docked) return
  const el = panel.value,
    board = el?.parentElement
  if (!board || !el) return
  const w = el.offsetWidth,
    h = el.offsetHeight
  const size = [w, h, board.offsetWidth, board.offsetHeight].join('/')
  // ResizeObserver reports the initial size too. Don't rescan the same targets twice.
  if (resized && measured === size) return
  measured = size
  const lane = board.querySelector('[data-lane="' + p.anchor + '"]')
  const piece = lane?.querySelector('.dv-man, .dv-out:not([hidden])') ?? lane
  const zone = board.querySelector('.dv-field')
  if (!piece || !zone) return
  const box = board.getBoundingClientRect(),
    bounds = zone.getBoundingClientRect()
  const lead =
    p.chosen?.kind === 'move'
      ? (lane?.querySelector('.ghost-step') ??
        board.querySelector('[data-drop="' + p.anchor + '"][aria-pressed="true"]'))
      : undefined
  const r = (lead ?? piece).getBoundingClientRect()
  const x = (r.left + r.right) / 2,
    y = (r.top + r.bottom) / 2
  const left = box.left + 8,
    right = box.right - 8 - w,
    top = bounds.top + 2,
    bottom = bounds.bottom - 2 - h
  const vertical =
    board.querySelector('.dv-chasm')!.getBoundingClientRect().width > bounds.width / 2
  // Reserve the visible landing squares, drop buttons and other possible targets.
  const protectedRects = Array.from(
    board.querySelectorAll(
      '.fixed-command .dv-color,.dv-step.has-step,.edge-drop,.dd-valid .dv-man,.ghost-step,.rift-actions,.dd-valid .dv-out:not([hidden]),.dd-source .dv-man',
    ),
    (e) => e.getBoundingClientRect(),
  )
  // Keep the name buttons usable without displacing a possible move or target.
  const pin = board.querySelector('.fixed-command .dv-color')?.getBoundingClientRect()
  const names = Array.from(board.querySelectorAll('.dv-unit strong'), (el) =>
    el.getBoundingClientRect(),
  )
  const candidates = [
    { x: x - w / 2, y: r.top - 12, dy: -h, dx: 0, side: 'bottom' },
    { x: x - w / 2, y: r.bottom + 12, dy: 0, dx: 0, side: 'top' },
    { x: r.right + 12, y: y - h / 2, dy: 0, dx: 0, side: 'left' },
    { x: r.left - 12, y: y - h / 2, dy: 0, dx: -w, side: 'right' },
  ]
  // A two-target confirmation may need to clear an entire group of pieces.
  for (const t of protectedRects) {
    candidates.push(
      { x: x - w / 2, y: t.top - 12, dy: -h, dx: 0, side: 'bottom' },
      { x: x - w / 2, y: t.bottom + 12, dy: 0, dx: 0, side: 'top' },
      { x: t.right + 12, y: y - h / 2, dy: 0, dx: 0, side: 'left' },
      { x: t.left - 12, y: y - h / 2, dy: 0, dx: -w, side: 'right' },
    )
  }
  const overlaps = (a: number, b: number, t: DOMRect) =>
    Math.max(0, Math.min(a + w, t.right) - Math.max(a, t.left)) *
    Math.max(0, Math.min(b + h, t.bottom) - Math.max(b, t.top))
  const winner = candidates
    .map((c, k) => {
      const a = clamp(c.x + c.dx, left, right),
        b = clamp(c.y + c.dy, top, bottom)
      const cost =
        (vertical === k % 4 < 2 ? 0 : 12) +
        Math.hypot(
          Math.max(0, Math.abs(a + w / 2 - x) - w / 2),
          Math.max(0, Math.abs(b + h / 2 - y) - h / 2),
        ) +
        (k >= 4 ? 18 : 0) +
        Math.abs(a - c.x - c.dx) +
        Math.abs(b - c.y - c.dy) +
        overlaps(a, b, r) * 10 +
        (pin ? overlaps(a, b, pin) * 80 : 0) +
        protectedRects.reduce((sum, t) => sum + overlaps(a, b, t), 0) +
        names.reduce((sum, t) => sum + overlaps(a, b, t) * 0.12, 0)
      return { a, b, cost, side: c.side }
    })
    .sort((a, b) => a.cost - b.cost)[0]
  // These coordinates belong to this element only. No second Vue render for positioning.
  const leftPx = Math.round(winner.a - box.left - board.clientLeft)
  const topPx = Math.round(winner.b - box.top - board.clientTop)
  el.style.left = leftPx + 'px'
  el.style.top = topPx + 'px'
  el.style.setProperty('--point-x', clamp(x - winner.a, 18, w - 18) + 'px')
  el.style.setProperty('--point-y', clamp(y - winner.b, 18, h - 18) + 'px')
  // Only point to the anchor if it really is on that side.
  const facing =
    winner.b + h <= r.top
      ? 'bottom'
      : winner.b >= r.bottom
        ? 'top'
        : winner.a >= r.right
          ? 'left'
          : winner.a + w <= r.left
            ? 'right'
            : ''
  if (el.dataset.side !== facing) el.dataset.side = facing
}
const reposition = () => place()
onMounted(() => {
  if (p.docked) return
  place()
  if (typeof ResizeObserver === 'function' && panel.value) {
    observer = new ResizeObserver(() => place(true))
    observer.observe(panel.value)
    if (panel.value.parentElement) observer.observe(panel.value.parentElement)
  }
  window.addEventListener('resize', reposition)
})
// Arena keys dock and free palette separately. The dock never measures the board.
if (!p.docked)
  watch(() => [p.anchor, p.complete, p.chosen, p.path], reposition, {
    flush: 'post',
  })
onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('resize', reposition)
})
</script>
<template>
  <section
    ref="panel"
    class="field-pop"
    :class="{
      'skill-menu': !chosen,
      'field-confirm': chosen && exact.length,
      'action-dock': docked,
      'has-spell': docked && !!chosen,
      'last-seal': lastSeal,
    }"
    :aria-label="chosen ? 'Xác nhận nước đi' : 'Lệnh của ' + unit.name"
  >
    <template v-if="chosen">
      <Commands
        v-if="docked && chosen.kind === 'cast'"
        :s="s"
        :me="me"
        :action="complete?.kind === 'cast' ? complete : chosen"
        :draft="{ path, ready: !!complete, hint }"
        :description="hint"
        @details="$emit('detail')"
      />
      <OrderPreview
        v-else-if="docked && chosen.kind !== 'cast'"
        :s="s"
        :me="me"
        :chosen="chosen"
        :complete="complete"
        :steps="stepOptions"
        :hint="hint"
        @details="$emit('detail')"
      />
      <div v-else class="pop-heading">
        <span class="tray-outcome" aria-live="polite">{{ preview }}</span>
        <button class="pop-close" aria-label="Hủy thao tác" @click="$emit('cancel')">
          <Icon name="close" :size="17" />
        </button>
      </div>
      <div class="pop-choices">
        <template v-if="docked">
          <button
            v-if="chosen.kind === 'cast'"
            class="tray-back"
            :disabled="canUndo === undefined ? fixed || !path.length : !canUndo"
            @click="$emit('undo')"
          >
            <Icon name="back" :size="16" />
            Lùi đích
          </button>
          <button class="tray-close pop-close" aria-label="Hủy chọn" @click="$emit('cancel')">
            Hủy
          </button>
        </template>
        <template v-if="stepOptions.length > 1">
          <button
            v-for="a in stepOptions"
            type="button"
            class="distance move-option"
            :key="a.n"
            :aria-label="
              'Chọn đẩy ' + a.n + ' bước' + (a === fallingStep ? ' · Rơi xuống Vực' : '')
            "
            :aria-pressed="a === complete"
            :class="{
              'fall-step': a === fallingStep,
              'study-glow': guide?.kind === 'move' && guide.i === a.i && guide.n === a.n,
            }"
            @click="$emit('distance', a.n)"
          >
            +{{ a.n }}
          </button>
        </template>
        <template v-else-if="cellOptions?.length">
          <button
            v-for="{ lane, cell } in cellOptions"
            :key="cell"
            class="distance"
            type="button"
            :aria-label="label(lane) + ' · Ô ' + cell + ' ' + colors[tileColor(lane, cell)]"
            @click="$emit('cell-choice', lane, cell)"
          >
            {{ cell === s.men[lane].p ? 'Giữ ô' : 'Ô ' + cell }} ·
            {{ colors[tileColor(lane, cell)] }}
          </button>
        </template>
        <template v-else-if="castDirections.length > 1 && chosen.kind === 'cast'">
          <button
            v-for="a in castDirections"
            :key="choiceDistance(a)"
            type="button"
            class="distance"
            :class="{ 'study-glow': guide && choiceDistance(guide) === choiceDistance(a) }"
            :aria-label="castStepText(a)"
            :aria-pressed="a === complete"
            @click="$emit('distance', choiceDistance(a)!)"
          >
            {{ castChoiceLabel(a) }}
          </button>
        </template>
        <button
          v-if="complete"
          class="tray-commit"
          :class="{
            'study-glow':
              guide &&
              complete.kind === guide.kind &&
              complete.code === guide.code &&
              complete.i === guide.i &&
              complete.n === guide.n &&
              complete.distance === guide.distance &&
              String(complete.a) === String(guide.a) &&
              (guide.kind !== 'promote' ||
                (complete.kind === 'promote' && guide.form === complete.form)),
          }"
          @click="$emit('play', complete)"
        >
          <Icon name="check" :size="17" />
          {{ commit }}
        </button>
        <button v-else-if="docked" class="wait-target" disabled>
          {{ chosen.kind === 'move' ? 'Chọn bước' : exact.length > 1 ? 'Chọn cự ly' : 'Thi triển' }}
        </button>
        <span v-else-if="chosen.kind === 'move'" class="select-distance">
          Chạm +1 hoặc +2 trên cầu
        </span>
      </div>
    </template>
    <template v-else>
      <div class="pop-heading">
        <button class="piece-name" @click="$emit('info', source)">
          <i class="dot" :style="{ background: inks[source % 4] }"></i>
          <b>{{ unit.name }}</b>
          <Icon name="eye" :size="17" />
        </button>
        <span class="pop-force">
          <i class="charge-gems" aria-hidden="true">
            <i v-for="n in 3" :key="n" :class="{ charged: m.n >= n }"></i>
          </i>
          {{ m.n }} Lực
        </span>
        <button class="pop-close" aria-label="Đóng lệnh" @click="$emit('cancel')">
          <Icon name="close" />
        </button>
      </div>
      <div class="piece-skills">
        <button
          v-for="{ a, b, r, off } in quick"
          :key="b"
          class="quick-rune"
          :class="{
            usable: a,
            decree: r.type === 'I',
            royal: b === 4,
            'study-glow': a && guide?.code === a.code,
          }"
          :aria-label="
            bname(b, r, unit.id) +
            ' · ' +
            r.name +
            (a ? ' · Xem chi tiết' : ' · ' + off + ' · Xem chi tiết')
          "
          :title="types[r.type][0] + ' · ' + costText(r) + ' · ' + r.text"
          aria-haspopup="dialog"
          @click="$emit('readSkill', source, b)"
        >
          <span class="rune-symbol">
            <Icon :name="a ? glyph(r, b) : 'lock'" :size="19" />
            <b>{{ bname(b, r, unit.id) }}</b>
          </span>
          <span>{{ r.name }}</span>
          <small :class="a ? 'rune-cost' : 'rune-lock'">{{ off || costText(r) }}</small>
        </button>
      </div>
      <div v-if="extras.length || hasForms" class="piece-rites">
        <button
          v-if="hasForms"
          class="piece-tv"
          :class="{ available: tv, 'study-glow': tv && guide?.kind === 'promote' }"
          @click="$emit('tv', guide?.kind === 'promote' ? guide.form : undefined)"
        >
          <Icon name="tree" :size="17" />
          Thăng Vị
        </button>
        <button
          v-for="a in extras"
          :class="{ 'study-glow': guide?.kind === a.kind && guide.i === a.i }"
          :key="a.kind"
          @click="$emit('select', a)"
        >
          <Icon :name="a.kind === 'reset' ? 'qn' : 'wave'" :size="16" />
          {{ a.kind === 'reset' ? 'QN · 1 Ấn' : titles[a.kind] }}
        </button>
      </div>
      <button
        v-if="effectCount"
        type="button"
        class="piece-effect-trigger"
        aria-haspopup="dialog"
        @click="$emit('effects')"
      >
        <Icon name="skills" :size="17" />
        Trạng thái
        <span>{{ effectCount }}</span>
      </button>
    </template>
  </section>
</template>
