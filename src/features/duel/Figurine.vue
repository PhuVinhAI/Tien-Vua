<script setup lang="ts">
import { useId } from 'vue'
import type { PieceBadge } from './presentation'
import RoyalPieceBadges from './RoyalPieceBadges.vue'
defineProps<{ id: string | number; isKing: boolean; badges?: readonly PieceBadge[] }>()
const emit = defineEmits<{ badge: [id?: string] }>()
const uid = 'stone' + useId()
</script>
<template>
  <svg class="dv-man" viewBox="0 0 54 64" aria-hidden="true">
    <defs>
      <linearGradient :id="uid + 'g'">
        <stop stop-color="#845329" />
        <stop offset=".2" stop-color="#ffe5a6" />
        <stop offset=".5" stop-color="#bf8342" />
        <stop offset=".76" stop-color="#ffe4a2" />
        <stop offset="1" stop-color="#764623" />
      </linearGradient>
      <linearGradient :id="uid + 'b'">
        <stop stop-color="#091b23" />
        <stop offset=".25" stop-color="#39616a" />
        <stop offset=".51" stop-color="#143e42" />
        <stop offset="1" stop-color="#06121a" />
      </linearGradient>
      <radialGradient :id="uid + 'h'" cx=".35" cy=".14" r=".98">
        <stop stop-color="#fff" stop-opacity=".6" />
        <stop offset=".56" stop-color="#fff" stop-opacity="0" />
        <stop offset="1" stop-color="#102537" stop-opacity=".38" />
      </radialGradient>
    </defs>
    <ellipse cx="27" cy="54" rx="25" ry="8" fill="#000" opacity=".43" />
    <path d="M3 46v6c2 12 46 12 48 0v-6" :fill="'url(#' + uid + 'g)'" stroke="#392a20" />
    <ellipse cx="27" cy="46" rx="24" ry="9" :fill="'url(#' + uid + 'b)'" stroke="#ffe6a4" />
    <path
      d="M11 43q5-7 5-16h22q0 9 5 16c-1 9-31 9-32 0Z"
      :fill="'url(#' + uid + 'g)'"
      stroke="#2b1c13"
    />
    <path
      d="M7 13 27 3l20 10v21L27 45 7 34Z"
      :fill="'url(#' + uid + 'g)'"
      stroke="#352616"
      stroke-width="1.2"
    />
    <path
      d="M10 15 27 6l17 9v17L27 41 10 32Z"
      fill="var(--hue)"
      stroke="#51361a"
      stroke-width="1.4"
    />
    <path
      d="M10 15 27 6l17 9v17L27 41 10 32Z"
      :fill="'url(#' + uid + 'h)'"
      stroke="#fff4c6"
      stroke-opacity=".58"
    />
    <g v-if="isKing">
      <path
        d="m15 3 7 5 5-7 5 7 7-5-3 11H18Z"
        stroke="#51351b"
        stroke-width="1.5"
        :fill="'url(#' + uid + 'g)'"
      />
      <path d="M19 13h16" stroke="#fff2bb" />
    </g>
    <text
      x="27"
      :y="isKing ? 33 : 31"
      text-anchor="middle"
      fill="#0b2030"
      font-family="Nunito,sans-serif"
      :font-size="isKing ? 20 : 23"
      font-weight="900"
      paint-order="stroke"
      stroke="#ffffff55"
      stroke-width="1.5"
    >
      {{ id }}
    </text>
    <ellipse cx="27" cy="52" rx="11" ry="1.5" fill="var(--hue)" />
    <RoyalPieceBadges
      v-if="badges?.length"
      :badges="badges"
      transform="scale(.59)"
      @read="emit('badge', $event)"
    />
  </svg>
</template>
