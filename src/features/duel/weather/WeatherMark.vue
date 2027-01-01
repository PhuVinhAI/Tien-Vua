<script setup lang="ts">
import { computed } from 'vue'
import type { WeatherId } from '../../../core/weather'

const props = defineProps<{ weather: WeatherId }>()

const marks = {
  clear: {
    light:
      'M13 19a7 7 0 1 1 14 0M20 7v2m-8 1.5 1.6 1.6m-5.2 5.4 2.3.4m17.3-7.4-1.6 1.6m5.2 5.4-2.3.4',
    sky: 'M8.5 23.6h3.8a5 5 0 0 1 8.6-2.3 4.3 4.3 0 0 1 6 2.3h4.6M10.5 27.4h6.4m3.1 0h9.5m-15.4 3.2h8.8m2.5 0h1.9',
  },
} satisfies Record<WeatherId, { light: string; sky: string }>
const mark = computed(() => marks[props.weather] ?? marks.clear)
</script>

<template>
  <svg class="weather-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
    <path d="M20 1.8 33 7l5.2 13L33 33l-13 5.2L7 33 1.8 20 7 7Z" fill="#122b46" stroke="#d0a96e" />
    <path d="M20 4.7 31 9l4.3 11L31 31l-11 4.3L9 31 4.7 20 9 9Z" stroke="#967a59" />
    <g stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55">
      <path :d="mark.light" stroke="#ffe0a0" />
      <path :d="mark.sky" stroke="#aed8f1" />
    </g>
  </svg>
</template>

<style scoped>
.weather-mark {
  display: block;
  flex: none;
  width: var(--weather-mark-size, 30px);
  height: var(--weather-mark-size, 30px);
}
</style>
