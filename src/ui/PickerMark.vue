<script setup lang="ts">
import { computed } from 'vue'
import { by, group } from '../domain/catalog'
import Insignia from './Insignia.vue'
import Icon from './Icon.vue'
import Crest from './Crest.vue'

const p = defineProps<{ kind?: string; value: string }>()
const unit = computed(() => (p.kind === 'unit' && p.value ? by(p.value) : undefined))
const crest = computed(() =>
  p.kind === 'set' && p.value ? group(p.value)?.style : p.kind === 'style' ? p.value : '',
)
const symbol = computed(() => {
  const v = p.value
  switch (p.kind) {
    case 'role':
      return v === '1' ? 'king' : v === '0' ? 'pawn' : 'roster'
    case 'set':
      return 'decks'
    case 'team':
      return v === 'pack' ? 'decks' : 'teams'
    case 'skill':
      return (
        (
          {
            I: 'king',
            A: 'duel',
            S: 'bolt',
            N: 'wall',
            L: 'eye',
            X: 'rush',
            U: 'bolt',
            R: 'wave',
            C: 'wall',
            V: 'moon',
            B: 'flame',
          } as Record<string, string>
        )[v] || 'skills'
      )
    case 'fee':
      return v === 'I' ? 'king' : v === 'A' ? 'eye' : v === 'V' ? 'moon' : 'bolt'
    case 'turn':
      return 'history'
    case 'push':
      return 'target'
    default:
      return 'filters'
  }
})
</script>
<template>
  <span class="pg" aria-hidden="true">
    <Insignia v-if="unit" :id="unit.id" :king="unit.king" :class="group(unit.set)?.style" />
    <Crest v-else-if="crest" :kind="crest" :class="crest" />
    <Icon v-else :name="symbol" :size="18" />
  </span>
</template>
