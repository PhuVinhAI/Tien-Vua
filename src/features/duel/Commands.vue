<script setup lang="ts">
import { computed } from 'vue'
import { tileColor } from '../../core/orders'
import { castStepText, sideOf } from '../../core/model'
import { aftershockSteps } from '../../core/skills/promotionXP'
import { colorVolleySteps } from '../../core/skills/deckTS'
import type { CastAction, State } from '../../core/model'
import { bname, colors, costText, label, sides } from '../../domain/catalog'
import { E, skillOf, specificCaption, identity } from './match'
import CommandCard from './CommandCard.vue'
const p = defineProps<{
  s: State
  me: number
  action: CastAction
  actor?: number
  description?: string
  // Draft lanes contain only explicit taps or the forced path, never a candidate's hidden targets.
  draft?: { path: number[]; ready: boolean; hint: string }
  outcome?: string
}>()
defineEmits<{ details: [] }>()
const spell = computed(() => skillOf(p.action))
const source = computed(() => {
  if (p.action.i === -1) return p.action.code === 'public:0' ? 'Ẩn danh' : 'Vương Lệnh'
  return identity(p.s, p.me, p.action.i)
})
const picking = computed(() => p.draft && !p.draft.ready)
const effect = computed(() => {
  if (picking.value)
    return p.draft!.path.length ? p.draft!.hint : spell.value.brief || spell.value.text
  if (p.outcome) return p.outcome
  const a = p.action
  if (a.code === 'XP-B:3' && (p.draft || p.s.pending?.code === a.code))
    return a.hits.length + ' địch · Đẩy mỗi quân ' + aftershockSteps(a.hits.length) + ' bước'
  if (p.draft && (a.code === 'TS-V:4' || a.code === 'TS-B:4')) {
    const steps = colorVolleySteps(a.code, (i) => p.s.men[i].p, E.indices[sideOf(a.i)])
    return a.hits.length + ' địch · Đẩy mỗi quân ' + steps + ' bước'
  }
  if (p.draft && a.code === 'TS-V:1' && p.s.who !== sideOf(a.i))
    return 'Đánh trả · Ép lộ rồi đẩy 1 bước'
  if (p.draft && a.code === 'HB1-CK:0') return specificCaption(p.s, a)
  if (p.draft && (a.code === 'TS-D:0' || a.code === 'TS-X:1')) {
    return specificCaption(p.s, a) + (a.code === 'TS-D:0' ? ' · +1 Lực' : '')
  }
  if (p.draft && a.code === 'TS-D:2') {
    const x = a.a[0]
    const dest = p.s.men[x].p + (a.distance ?? 1)
    return castStepText(a) + ' · Ô ' + dest + ' ' + colors[tileColor(x, dest)] + ' · +1 Lực'
  }
  if (p.draft && (a.code === 'TS-X:3' || a.code === 'TS-V:0')) {
    const i = a.a[0]
    const n = a.code === 'TS-X:3' ? 2 : 1
    const hue = colors[tileColor(i, p.s.men[i].p + n)]
    return n === 2 ? 'Màu ô đáp của đích đầu · ' + hue : 'Tiến 1 đến ô ' + hue + ' · +1 Lực'
  }
  if (a.code === 'TC-V:0' && a.distance) return 'Lùi ' + a.distance + ' bước'
  if (a.code === 'TC-L:3' && p.s.pending?.i === -1) return 'Chặn Vương Lệnh · Không đẩy trả'
  return spell.value.brief || spell.value.text
})
// Keep the order and roles of asymmetric choices. Only use public lane colours
// for groups. Single-target names must pass through the viewer's projection.
const targets = computed(() => {
  if (picking.value)
    return p.draft!.path.length ? { lanes: p.draft!.path } : { summary: p.draft!.hint }
  const a = p.action
  switch (a.code) {
    case 'TS-D:0':
    case 'TS-X:1':
    case 'HB1-CK:0':
      if (p.draft) return { lanes: a.a }
      break
    case 'TS-B:0':
    case 'TC-B:0':
      return { lanes: [a.i] }
    case 'LT-A:0':
      return { lanes: [a.a[0], a.a[0] ^ 4] }
    case 'TC-V:0':
    case 'TS-D:2':
    case 'TC-L:0':
    case 'TC-L:1':
    case 'TC-L:2':
    case 'TC-L:3':
    case 'HB1-HV:2':
    case 'HB1-CK:1':
    case 'HB1-CK:2':
      return { lanes: a.a }
    case 'TS-A:4':
    case 'TC-A:3':
    case 'HB1-CK:3':
    case 'HB1-DK:3':
      return { lanes: a.hits }
    case 'HB1-QS:3':
      if (a.hits.length) return { lanes: a.hits }
      break
    case 'XP-A:4':
      return { summary: 'Vua · ' + label(a.a[0]) + (a.hits.length > 1 ? ' và các địch khác' : '') }
    case 'XP-A:3':
      if (a.hits.length > 1)
        return { summary: label(a.hits[0]) + ' +3 · ' + label(a.hits[1]) + ' +2' }
      break
  }
  const summary = specificCaption(p.s, a)
  return summary ? { summary } : { lanes: a.hits.length ? a.hits : a.a }
})
</script>
<template>
  <CommandCard
    :s="s"
    :me="me"
    :title="spell.name"
    :subtitle="(actor == null ? '' : sides[actor] + ' · ') + source"
    :summary="targets.summary"
    :lanes="targets.lanes ?? []"
    :draft="!!draft"
    :picking="picking"
    :description="description"
    :rank-style="{ edict: spell.type === 'I', ultimate: action.b === 4 }"
    read-label="Xem chiêu"
    @details="$emit('details')"
  >
    <template #badge>{{ bname(action.b, spell, source) }}</template>
    <span v-if="draft" class="spell-price">{{ costText(spell) }} ·</span>
    {{ effect }}
  </CommandCard>
</template>
