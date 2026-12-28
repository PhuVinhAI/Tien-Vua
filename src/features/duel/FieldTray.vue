<script setup lang="ts">
import type { Cue } from '../learn/player'
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import type { State, Action } from '../../core/model'
import { by, inks, bname, costText, types, orderLabel } from '../../domain/catalog'
import { formsOf, formById } from '../../core/promotion'
import { choiceSide, nextCommand } from '../../core/orders'
import { glyph } from '../../ui/skillGlyph'
import Icon from '../../ui/Icon.vue'
import { activeUnit, skillOf, caption, titles } from './match'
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
}>()
defineEmits<{
  select: [a: Action]
  play: [a: Action]
  info: [i: number, b?: number]
  cancel: []
  tv: [branch?: string]
  distance: [n: number]
}>()
const unit = computed(() => activeUnit(p.s, p.source))
const m = computed(() => p.s.men[p.source])
const quick = computed(() =>
  unit.value.skills.map((r, b) => {
    const a = p.choices.find(
      (x) =>
        x.kind === 'cast' && x.b === b && (x.i === p.source || (x.i === -1 && unit.value.king)),
    )
    return { r: a ? skillOf(a) : r, b, a }
  }),
)
const branching = ref(false)
const branches = computed(() =>
  formsOf(m.value.id).map((form) => ({
    form,
    action: p.choices.find((a) => a.kind === 'promote' && a.i === p.source && a.form === form.id),
  })),
)
const tv = computed(() => branches.value.some((b) => b.action))
watch([() => p.source, () => p.chosen], () => {
  branching.value = false
})
const extras = computed(() =>
  p.choices.filter((a) => a.i === p.source && ['banish', 'reset'].includes(a.kind)),
)
const commit = computed(() => {
  const a = p.complete
  if (!a) return 'Chọn đích'
  if (a.kind === 'cast') return a.b === 4 ? 'Khai VU' : 'Thi triển'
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
const preview = computed(() => {
  const x = p.complete
  if (!x) return p.hint
  if (x.kind === 'promote') return formById(x.form)!.name + ' · Mất ' + p.s.men[x.i].n + ' Lực'
  if (x.kind === 'move') {
    const end = p.s.men[x.i].p + x.n,
      cmd = nextCommand(p.s.who, x.i, x.n, end)
    if (end <= 4) return 'Ô ' + end + ' · Lệnh sau ' + orderLabel(cmd)
    const side = x.i >> 2
    const next = choiceSide(cmd) === 0 ? 'P' : 'Q'
    if (p.s.men[x.i].form) {
      return p.s.seals[side]
        ? '−1 Ấn · Thoái vị về TV0 · Giữ ' + p.s.men[x.i].n + ' Lực · Lượt sau chọn màu phe ' + next
        : 'Hết Ấn · Vua rơi, phe ' + (side === 0 ? 'P' : 'Q') + ' thua'
    }
    return 'Rơi · Lượt sau chọn màu phe ' + next
  }
  if (x.kind === 'decree')
    return p.s.seals[p.me] === 1
      ? 'Ấn cuối · Vua rơi sẽ thua'
      : 'Còn ' + (p.s.seals[p.me] - 1) + ' Ấn sau khi chặn'
  if (x.kind === 'reset')
    return (
      (p.s.seals[p.me] === 1 ? 'Ấn cuối · ' : '') +
      (by(p.s.men[x.i].id).king ? 'TV0 · Ẩn, 0 Lực · Hồi lệnh và VU' : 'Về gốc, ẩn, 0 Lực')
    )
  if (x.kind === 'pick') return caption(p.s, p.me, x) + ' chịu đẩy'
  return caption(p.s, p.me, x) || p.hint
})

// Geometry is read only when a palette opens, its target changes or the board resizes.
// No layout reads occur during playback. Legal moves still come from the engine.
const panel = ref<HTMLElement>()
const point = ref<Record<string, string>>({})
let observer: ResizeObserver | undefined
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))
function place() {
  const el = panel.value,
    board = el?.parentElement
  if (!board || !el) return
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
  const w = el.offsetWidth,
    h = el.offsetHeight,
    x = (r.left + r.right) / 2,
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
      '.dv-step.has-step,.edge-drop,.dd-valid .dv-man,.ghost-step,.rift-actions,.dd-valid .dv-out:not([hidden]),.dd-source .dv-man',
    ),
    (e) => e.getBoundingClientRect(),
  )
  // Keep the name buttons usable without displacing a possible move or target.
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
        protectedRects.reduce((sum, t) => sum + overlaps(a, b, t), 0) +
        names.reduce((sum, t) => sum + overlaps(a, b, t) * 0.12, 0)
      return { a, b, cost, side: c.side }
    })
    .sort((a, b) => a.cost - b.cost)[0]
  point.value = {
    left: Math.round(winner.a - box.left - board.clientLeft) + 'px',
    top: Math.round(winner.b - box.top - board.clientTop) + 'px',
    '--point-x': clamp(x - winner.a, 18, w - 18) + 'px',
    '--point-y': clamp(y - winner.b, 18, h - 18) + 'px',
  }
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
  el.dataset.side = facing
}
onMounted(() => {
  place()
  if (typeof ResizeObserver === 'function' && panel.value) {
    observer = new ResizeObserver(place)
    observer.observe(panel.value)
    if (panel.value.parentElement) observer.observe(panel.value.parentElement)
  }
  window.addEventListener('resize', place)
})
watch(() => [p.anchor, p.complete, p.chosen, p.path, branching.value], place, { flush: 'post' })
onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('resize', place)
})
</script>
<template>
  <section
    ref="panel"
    class="field-pop"
    :class="{ 'field-confirm': chosen }"
    :style="point"
    :aria-label="chosen ? 'Xác nhận nước đi' : 'Lệnh của ' + unit.name"
  >
    <template v-if="chosen">
      <div class="pop-heading">
        <span class="tray-outcome" aria-live="polite">{{ preview }}</span>
        <button class="pop-close" aria-label="Hủy thao tác" @click="$emit('cancel')">
          <Icon name="close" :size="17" />
        </button>
      </div>
      <div class="pop-choices">
        <template v-if="exact.length > 1 && chosen.kind === 'cast'">
          <button
            v-for="a in exact"
            :key="a.distance"
            class="distance"
            :class="{ 'study-glow': guide?.distance === a.distance }"
            :aria-pressed="a === complete"
            @click="$emit('distance', a.distance!)"
          >
            −{{ a.distance }}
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
          <Icon name="bolt" :size="14" />
          {{ m.n }} Lực
        </span>
        <button class="pop-close" aria-label="Đóng lệnh" @click="$emit('cancel')">
          <Icon name="close" />
        </button>
      </div>
      <template v-if="branching">
        <div class="branch-pair">
          <button
            v-for="{ form, action } in branches"
            :key="form.id"
            :class="{
              available: action,
              'study-glow': guide?.kind === 'promote' && guide.form === form.id,
            }"
            :data-form="form.id"
            @click="action ? $emit('select', action) : $emit('tv', form.id)"
          >
            <span>
              <Icon :name="action ? 'tree' : 'lock'" :size="17" />
              {{ form.tag }}
            </span>
            <b>{{ form.name }}</b>
            <small>{{ action ? 'Chọn nhánh' : 'Điều kiện' }}</small>
          </button>
        </div>
        <div class="piece-rites">
          <button @click="branching = false">
            <Icon name="back" :size="15" />
            Chiêu
          </button>
          <button class="compare-tv" @click="$emit('tv')">
            <Icon name="eye" :size="16" />
            Xem hai nhánh
          </button>
        </div>
      </template>
      <template v-else>
        <div class="piece-skills">
          <button
            v-for="{ a, b, r } in quick"
            :key="b"
            class="quick-rune"
            :class="{ usable: a, royal: b === 4, 'study-glow': a && guide?.code === a.code }"
            :aria-label="bname(b) + ' · ' + r.name + (a ? ' · Chọn đích' : ' · Xem chi tiết')"
            :title="types[r.type][0] + ' · ' + costText(r) + ' · ' + r.text"
            @click="a ? $emit('select', a) : $emit('info', source, b)"
          >
            <span class="rune-symbol">
              <Icon :name="a ? glyph(r, b) : 'lock'" :size="19" />
              <b>{{ bname(b) }}</b>
            </span>
            <span>{{ r.name }}</span>
          </button>
        </div>
        <div v-if="extras.length || (unit.king && formsOf(m.id).length)" class="piece-rites">
          <button
            v-if="unit.king && formsOf(m.id).length"
            class="piece-tv"
            :class="{ available: tv, 'study-glow': tv && guide?.kind === 'promote' }"
            @click="tv ? (branching = true) : $emit('tv')"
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
      </template>
    </template>
  </section>
</template>
