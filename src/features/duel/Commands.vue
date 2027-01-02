<script setup lang="ts">
import { computed } from 'vue'
import { tileColor } from '../../core/orders'
import { casterId } from '../../core/model'
import { markColor } from '../../core/tuSac'
import type { CastAction, State } from '../../core/model'
import { bname, colors, costText, label, sides } from '../../domain/catalog'
import { castCells, skillOf, specificCaption, identity } from './match'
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
  if (a.code === 'TS-V:4' || a.code === 'TS-B:4') {
    const steps = a.code === 'TS-B:4' ? 3 : a.hits.length
    return a.hits.length + ' địch · Đẩy mỗi quân ' + steps + ' bước'
  }
  const placement = castCells(a)
  if (placement) return placement + ' · ' + (spell.value.brief || spell.value.text)
  if (p.draft && a.code === 'TS-V:0') {
    const i = a.a[0]
    return 'Tiến 1 đến ô ' + colors[tileColor(i, p.s.men[i].p + 1)] + ' · +1 Lực'
  }
  if (a.code === 'TC-V:0' && a.distance) return 'Lùi ' + a.distance + ' bước'
  return spell.value.brief || spell.value.text
})
// Keep the order and roles of asymmetric choices. Only use public lane colours
// for groups. Single-target names must pass through the viewer's projection.
const targets = computed(() => {
  if (picking.value)
    return p.draft!.path.length ? { lanes: p.draft!.path } : { summary: p.draft!.hint }
  const a = p.action
  switch (a.code) {
    case 'TC-V:0':
    case 'TC-L:0':
    case 'TC-L:1':
    case 'TC-L:2':
    case 'TC-L:3':
      return { lanes: a.a }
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
    <template #badge>{{ bname(action.b, spell, casterId(action)) }}</template>
    <span v-if="draft" class="spell-price">{{ costText(spell) }} ·</span>
    <span v-if="action.relay" class="spell-price">
      Dấu {{ colors[markColor(action.relay)] }} · {{ label(action.relay.lane) }} ·
    </span>
    {{ effect }}
  </CommandCard>
</template>
