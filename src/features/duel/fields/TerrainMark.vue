<script setup lang="ts">
import type { TerrainId } from '../../../core/fieldEffects'

defineProps<{ terrain: TerrainId }>()
</script>

<template>
  <svg class="terrain-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
    <path
      d="M12 2h16l10 10v16L28 38H12L2 28V12Z"
      :fill="terrain === 'water' ? '#174a5b' : '#22304c'"
      stroke="#d1aa6c"
    />
    <path d="M13 5h14l8 8v14l-8 8H13l-8-8V13Z" stroke="#d1aa6c" stroke-opacity=".45" />
    <g v-if="terrain === 'water'" stroke-linecap="round" stroke-linejoin="round">
      <path
        d="M9 24c5 0 8-3 10-7s5-5 9-5c-3 2-2 6 3 7-4 2-7 0-8-2-1 4-4 7-9 8"
        fill="#68d1c9"
        fill-opacity=".44"
        stroke="#b7f3e7"
        stroke-width="1.45"
      />
      <path d="M9 29c4-4 7-4 11-1s7 3 11-1" stroke="#8edbd9" stroke-width="1.4" />
    </g>
    <g v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4">
      <path
        d="M9 21c4-2 7-4 11-4s7 2 11 4M10 24c4-2 7-4 10-4s6 2 10 4M13 22v6m14-6v6"
        stroke="#f0cf91"
      />
      <path d="M11 14h4c0-2 2-3 4-2 1-3 6-3 7 1 2 0 3 1 3 2h-7m-3 14h3m-5 2h8" stroke="#c1d4eb" />
    </g>
  </svg>
</template>

<style scoped>
.terrain-mark {
  display: block;
  width: 30px;
  height: 30px;
  flex: none;
}
</style>
