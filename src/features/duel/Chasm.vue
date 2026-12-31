<script setup lang="ts">
import type { Cue } from '../learn/course'
import { computed } from 'vue'
import { label } from '../../domain/catalog'
import type { Action, State } from '../../core/model'

type Move = Extract<Action, { kind: 'move' }>
const props = defineProps<{
  me: number
  farewell?: boolean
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
        <component
          v-if="slot.move || slot.forecast.length"
          :is="slot.move ? 'button' : 'span'"
          :type="slot.move ? 'button' : undefined"
          class="edge-drop"
          :class="{
            'drop-preview': !slot.move,
            'last-drop': farewell && slot.move,
            'study-glow':
              cue?.cell === 5 &&
              (!slot.move || (cue.lanes.includes(slot.move.i) && cue.action?.n === slot.move.n)),
          }"
          :data-drop="slot.move?.i"
          :aria-label="
            !slot.move
              ? slot.forecast.map(label).join(', ') + ' · Dự kiến rơi xuống Vực'
              : farewell
                ? 'Tiễn Vua · ' + label(slot.move.i)
                : label(slot.move.i) + ' · +' + slot.move.n + ' Rơi xuống Vực'
          "
          :aria-pressed="slot.move && slot.forecast.includes(slot.move.i)"
          @click="slot.move && $emit('step', slot.move.i, slot.move.n)"
        >
          <svg class="rift-mark" viewBox="0 0 28 28" aria-hidden="true" fill="none">
            <g v-if="farewell && slot.move" fill="currentColor">
              <path d="M2 7L9 12L14 3L19 12L26 7L22 20H6ZM6 22H22L21 24H7Z" />
              <path d="M14 11L17 15L14 19L11 15Z" fill="var(--rift-gem)" />
            </g>
            <g v-else>
              <path
                d="M1 5L9 9L6 12L10 22L1 15ZM27 5L19 9L22 12L18 22L27 15Z"
                fill="currentColor"
                opacity=".28"
              />
              <path
                d="M1 5L9 9L6 12L10 22M27 5L19 9L22 12L18 22"
                stroke="currentColor"
                stroke-width="1.55"
                stroke-linejoin="round"
              />
              <path
                d="M14 1L18.3 7.5L14 14L9.7 7.5Z"
                fill="var(--rift-gem)"
                stroke="currentColor"
                stroke-width="1.4"
              />
              <path d="M9 14L14 17L19 14L14 22ZM11 22L14 24L17 22L14 27Z" fill="currentColor" />
            </g>
          </svg>
          <span class="rift-word">
            {{
              slot.move
                ? farewell
                  ? 'Tiễn Vua'
                  : '+' + slot.move.n + ' Rơi'
                : cue?.action?.kind === 'move'
                  ? '+' + cue.action.n + ' Rơi'
                  : 'Rơi'
            }}
          </span>
        </component>
      </div>
    </div>
    <slot v-else />
  </div>
</template>
