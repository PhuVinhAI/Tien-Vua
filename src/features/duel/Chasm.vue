<script setup lang="ts">
import type { Cue } from '../learn/player'
import { computed } from 'vue'
import { label } from '../../domain/catalog'
import type { Action, State } from '../../core/model'

type Move = Extract<Action, { kind: 'move' }>
const props = defineProps<{
  me: number
  cue?: Cue
  men: State['men']
  steps: Move[]
  landings: Map<number, number>
}>()
defineEmits<{ step: [number, number] }>()

// Each slot is shared by a pair of opposing bridges, in the same order as Bank.
const slots = computed(() => {
  const cells = Array.from({ length: 4 }, (_, i) => ({
    index: i,
    move: undefined as Move | undefined,
    forecast: [] as number[],
  }))
  const slot = (i: number) => cells[props.me === 0 ? i % 4 : 3 - (i % 4)]
  for (const step of props.steps) {
    if (props.men[step.i].p + step.n >= 5) slot(step.i).move = step
  }
  for (const [i, p] of props.landings) if (p === 5) slot(i).forecast.push(i)
  return cells
})
const showDrops = computed(() => slots.value.some((c) => c.move || c.forecast.length))
</script>
<template>
  <div class="dv-chasm">
    <svg aria-hidden="true" viewBox="0 0 100 400" preserveAspectRatio="none">
      <path
        fill="#234346"
        d="M0 0h22L8 52l20 21-21 41 17 46-6 57 14 76-23 52 17 55H0ZM100 0H74l11 55-28 52 23 24-4 42 10 67-19 24 17 61-16 26 15 49h17Z"
      />
      <path
        d="M34 0 22 44l21 23-19 39 19 47-4 66 10 72-21 48 17 61M70 0l-9 51-14 44 13 42 4 42 4 55-17 40 16 52-12 25 11 49"
        stroke="#628981"
        fill="none"
        opacity=".38"
        stroke-width="2"
      />
    </svg>
    <div v-if="showDrops" class="drop-grid" role="group" aria-label="Vực">
      <div v-for="slot in slots" :key="slot.index" class="drop-slot">
        <button
          v-if="slot.move"
          type="button"
          class="edge-drop"
          :class="{
            'study-glow':
              cue?.cell === 5 && cue.lanes.includes(slot.move.i) && cue.action?.n === slot.move.n,
          }"
          :data-drop="slot.move.i"
          :aria-label="label(slot.move.i) + ' · +' + slot.move.n + ' Rơi xuống Vực'"
          :aria-pressed="slot.forecast.includes(slot.move.i)"
          @click="$emit('step', slot.move.i, slot.move.n)"
        >
          +{{ slot.move.n }} Rơi
        </button>
        <span
          v-else-if="slot.forecast.length"
          class="edge-drop drop-preview"
          :class="{ 'study-glow': cue?.cell === 5 }"
          :aria-label="slot.forecast.map(label).join(', ') + ' · Dự kiến rơi xuống Vực'"
        >
          {{ cue?.action?.kind === 'move' ? '+' + cue.action.n + ' Rơi' : 'Rơi' }}
        </span>
      </div>
    </div>
    <slot v-else />
  </div>
</template>
