<script setup lang="ts">
import { inject } from 'vue'
import { tokenKey } from '../useCourt'
defineProps<{ id: string | number; isKing: boolean }>()
const refId = '#' + inject(tokenKey)!
</script>
<template>
  <svg class="dv-man court-stone" viewBox="0 0 92 104" aria-hidden="true">
    <use :href="refId + 'base'" />
    <g :transform="isKing ? 'translate(0 5) scale(1 .96)' : undefined">
      <use :href="refId + 'face'" />
      <text
        x="46"
        :y="isKing ? 55 : 53"
        fill="#0a1727"
        stroke="#fff3b9"
        stroke-opacity=".48"
        stroke-width="2.4"
        paint-order="stroke"
        font-family="Lora,Georgia,serif"
        font-size="36"
        font-weight="700"
        text-anchor="middle"
      >
        {{ id }}
      </text>
    </g>
    <use v-if="isKing" :href="refId + 'crown'" />
  </svg>
</template>
