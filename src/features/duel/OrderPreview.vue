<script setup lang="ts">
import { computed } from 'vue'
import type { Action, CastAction, State } from '../../core/model'
import { formById } from '../../core/promotion'
import { by, inks } from '../../domain/catalog'
import { skillOf, titles } from './match'
import { forecastMove } from './prompts'
import CommandCard from './CommandCard.vue'
import Icon from '../../ui/Icon.vue'

type Order = Exclude<Action, CastAction>
type Move = Extract<Order, { kind: 'move' }>
const p = defineProps<{
  s: State
  me: number
  chosen: Order
  complete?: Action
  steps: Move[]
  hint: string
}>()
defineEmits<{ details: [] }>()

// Until a distance is chosen, the first legal move represents a lane only.
// Arbitrary ordering of legal moves must never imply a selected step.
const order = computed(() => (p.complete && p.complete.kind !== 'cast' ? p.complete : p.chosen))
const move = computed(() =>
  p.complete?.kind === 'move' ? forecastMove(p.s, p.me, p.complete) : null,
)
const options = computed(() =>
  !move.value && order.value.kind === 'move'
    ? p.steps.map((step) => ({ n: step.n, ...forecastMove(p.s, p.me, step) }))
    : [],
)
const lanes = computed(() => (order.value.i == null ? [] : [order.value.i]))
const lastSeal = computed(() => p.s.seals[p.me] === 1)
const card = computed(() => {
  const a = order.value
  const title = titles[a.kind]
  switch (a.kind) {
    case 'move':
      return {
        title: 'Cú chính',
        icon: 'target',
        subtitle: move.value ? 'Đẩy ' + a.n + ' bước' : 'Chọn số bước',
      }
    case 'decree':
      return {
        title,
        icon: 'wall',
        subtitle: lastSeal.value ? 'Dùng Ấn cuối' : 'Tốn 1 Ấn',
        summary: p.s.pending ? 'Chặn ' + skillOf(p.s.pending).name : 'Chặn chiêu',
        effect: lastSeal.value
          ? 'Vua rơi sẽ thua'
          : 'Còn ' + (p.s.seals[p.me] - 1) + ' Ấn sau khi chặn',
      }
    case 'open':
      return {
        title: 'Mở màn',
        icon: 'board',
        subtitle: 'Chọn màu',
        effect: 'P nhận lệnh đẩy chính trên cầu này',
      }
    case 'pick':
      return {
        title: 'Ly gián',
        icon: 'target',
        subtitle: 'Chọn đích',
        effect: 'Quân chịu đẩy nếu chiêu không bị chặn',
      }
    case 'gift':
      return {
        title,
        icon: 'bolt',
        subtitle: '+1 Lực',
        effect: 'Tích Lực · ' + p.s.men[a.i].n + ' → ' + Math.min(3, p.s.men[a.i].n + 1),
      }
    case 'banish':
      return {
        title,
        icon: 'depart',
        subtitle: 'Trục xuất',
        effect: 'Rời Vực · Chọn quân nhận 1 Lực',
      }
    case 'reset': {
      const king = by(p.s.men[a.i].id).king
      return {
        title,
        icon: 'qn',
        subtitle: lastSeal.value ? 'Dùng Ấn cuối' : 'Tốn 1 Ấn',
        effect: king
          ? 'Về gốc · Ẩn · 0 Lực · TV0 · Hồi lệnh và VU'
          : 'Về gốc · Ẩn · 0 Lực · Hồi chiêu',
      }
    }
    case 'promote': {
      const form = formById(a.form)!
      return {
        title,
        icon: 'tree',
        subtitle: form.tag,
        effect: 'Thành ' + form.name + ' · Mất ' + p.s.men[a.i].n + ' Lực',
      }
    }
    // These two orders normally execute immediately and do not open the dock.
    case 'pass':
      return {
        title: 'Nhường quyền',
        icon: 'history',
        subtitle: 'Kết thúc',
        effect: 'Nhường quyền ra chiêu',
      }
    case 'allow':
      return {
        title: 'Cho qua',
        icon: 'check',
        subtitle: 'Đáp chiêu',
        effect: 'Để chiêu đang chờ giải quyết',
      }
    case 'swim':
      return {
        title,
        icon: 'swim',
        subtitle: 'Triều Dâng',
        effect: 'Né phần chiêu nhắm vào quân này',
      }
  }
})
</script>
<template>
  <CommandCard
    draft
    class="order-preview"
    :class="{ 'move-preview': order.kind === 'move', 'at-risk': !!move?.detail }"
    :data-order="order.kind"
    :s="s"
    :me="me"
    :title="card.title"
    :subtitle="card.subtitle"
    :lanes="lanes"
    :summary="card.summary"
    :picking="!complete"
    :description="hint"
    :read-label="
      order.kind === 'move' ? 'Cách chơi' : order.kind === 'promote' ? 'Xem cây' : 'Chi tiết'
    "
    @details="$emit('details')"
  >
    <template #badge>
      <template v-if="complete?.kind === 'move'">+{{ complete.n }}</template>
      <Icon v-else :name="card.icon" :size="19" />
    </template>
    <span v-if="move" class="tray-outcome move-readout">
      <span class="preview-row">
        <span class="move-field">
          <b>Ô đáp</b>
          <span class="move-value" :class="{ 'fall-option': move.color == null }">
            <i
              v-if="move.color != null"
              aria-hidden="true"
              :style="{ background: inks[move.color] }"
            ></i>
            {{ move.destination }}
          </span>
        </span>
        <span class="move-field">
          <b>{{ move.terminal ? 'Kết quả' : 'Lệnh kế' }}</b>
          <span class="move-value">{{ move.next }}</span>
        </span>
      </span>
      <span v-if="move.detail" class="move-cost">
        <Icon :name="move.terminal ? 'king' : 'wall'" :size="16" />
        <span>{{ move.detail }}</span>
      </span>
    </span>
    <span v-else-if="options.length" class="tray-outcome step-outcomes">
      <span
        v-for="option in options"
        :key="option.n"
        :class="{ 'fall-option': option.color == null }"
      >
        <b>+{{ option.n }}</b>
        <i
          v-if="option.color != null"
          aria-hidden="true"
          :style="{ background: inks[option.color] }"
        ></i>
        {{ option.destination }}
      </span>
    </span>
    <span v-else class="tray-outcome">{{ card.effect }}</span>
  </CommandCard>
</template>
