<script setup lang="ts">
import { computed } from 'vue'
import type { State } from '../../core/model'
import { inks, label } from '../../domain/catalog'
import { identity, zones } from './match'
import Icon from '../../ui/Icon.vue'
import './spell.css'

// Every confirmation uses the same frame, projection and responsive layout.
// The card only opens details. Confirming an order is always a separate button.
const p = defineProps<{
  s: State
  me: number
  title: string
  subtitle: string
  description?: string
  summary?: string
  lanes: readonly number[]
  draft?: boolean
  picking?: boolean
  rankStyle?: Record<string, boolean>
  readLabel: string
}>()
defineEmits<{ details: [] }>()
const single = computed(() => (p.lanes.length === 1 ? p.lanes[0] : undefined))
</script>
<template>
  <button
    type="button"
    class="board-note incoming-spell"
    :class="{ 'spell-preview': draft, 'await-target': picking }"
    :aria-live="draft ? 'polite' : undefined"
    :aria-description="description"
    aria-haspopup="dialog"
    @click="$emit('details')"
  >
    <span class="spell-band">
      <span class="spell-rank" :class="rankStyle">
        <slot name="badge" />
      </span>
      <span class="spell-origin">
        <strong>{{ title }}</strong>
        <small>{{ subtitle }}</small>
      </span>
      <svg class="spell-arrow" viewBox="0 0 48 20" aria-hidden="true">
        <path d="M0 10 6 7l6 3-6 3zM9 9h24l-5-6 14 7-14 7 5-6H9z" fill="currentColor" />
        <path d="m34 1 12 9-12 9" fill="none" stroke="currentColor" stroke-width="1.4" />
      </svg>
      <span v-if="summary" class="spell-summary">{{ summary }}</span>
      <span v-else-if="single != null" class="spell-target">
        <strong>
          <i aria-hidden="true" :style="{ background: inks[single % 4] }"></i>
          {{ label(single) }}
        </strong>
        <small>
          {{ identity(s, me, single) }} ·
          <span class="spell-zone">{{ zones[s.men[single].p] }}</span>
        </small>
      </span>
      <span v-else-if="lanes.length" class="spell-many">
        <span v-for="i in lanes" :key="i">
          <i aria-hidden="true" :style="{ background: inks[i % 4] }"></i>
          {{ label(i) }}
        </span>
      </span>
      <span v-else class="spell-summary">Toàn sân</span>
      <span class="spell-effect">
        <slot />
      </span>
      <span class="spell-read">
        <Icon name="rules" :size="19" />
        <span>{{ readLabel }}</span>
      </span>
    </span>
  </button>
</template>
