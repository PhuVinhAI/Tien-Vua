<script setup lang="ts">
import { computed } from 'vue'
import type { PieceBadge } from './presentation'

const props = defineProps<{ badges: readonly PieceBadge[] }>()
const emit = defineEmits<{ read: [id?: string] }>()
const slots = ['translate(-8 7)', 'translate(64 7)', 'translate(-8 53)', 'translate(64 53)']
const visible = computed(() =>
  props.badges.slice(0, props.badges.length > slots.length ? slots.length - 1 : slots.length),
)
const hidden = computed(() => props.badges.length - visible.value.length)
</script>

<template>
  <g class="royal-piece-badges">
    <g
      v-for="(badge, index) in visible"
      :key="badge.id"
      class="royal-piece-badge"
      :data-kind="badge.id"
      :data-slot="index + 1"
      :data-tone="badge.tone"
      :transform="slots[index]"
      @click.stop="emit('read', badge.id)"
    >
      <title>{{ badge.label }}</title>
      <rect x="-4" y="-4" width="44" height="44" fill="transparent" />
      <path
        class="badge-rim"
        d="M18-4 25 1 34 2 35 11 40 18 35 25 34 34 25 35 18 40 11 35 2 34 1 25-4 18 1 11 2 2 11 1Z"
      />
      <circle class="badge-inlay" cx="18" cy="18" r="17" />
      <image
        :class="{
          'royal-law-mark': badge.id === 'law',
          'royal-passive-mark': badge.id === 'passive',
        }"
        :href="badge.icon"
        x="1"
        y="1"
        width="34"
        height="34"
      />
    </g>
    <g
      v-if="hidden"
      class="royal-piece-badge royal-badge-more"
      data-kind="more"
      data-slot="4"
      :transform="slots[3]"
      @click.stop="emit('read')"
    >
      <title>{{ hidden }} trạng thái khác</title>
      <rect x="-2" y="-2" width="40" height="40" fill="transparent" />
      <path class="badge-rim" d="M18 0 32 5 36 18 32 31 18 36 4 31 0 18 4 5Z" />
      <circle class="badge-inlay" cx="18" cy="18" r="14" />
      <text x="18" y="19" dominant-baseline="middle" text-anchor="middle">+{{ hidden }}</text>
    </g>
  </g>
</template>

<style scoped>
.royal-piece-badge {
  --badge-rim: #dbb47d;
  --badge-inlay: #8acaad;
  cursor: pointer;
  pointer-events: all;
}
.royal-piece-badge[data-kind='law'] {
  --badge-inlay: #94cded;
}
.royal-piece-badge[data-tone='harm'] {
  --badge-rim: #e3a08f;
  --badge-inlay: #f287a1;
}
.badge-rim {
  fill: #0a1d33;
  stroke: var(--badge-rim);
  stroke-width: 1.6;
  filter: drop-shadow(0 2px 2px #030a18);
}
.badge-inlay {
  fill: none;
  stroke: var(--badge-inlay);
  stroke-width: 1.5;
}
.royal-piece-badge:hover .badge-rim {
  stroke: #fff0bf;
}
.royal-piece-badge image {
  transform-box: fill-box;
  transform-origin: center;
  filter: drop-shadow(0 0 3px #83efd19d) drop-shadow(0 1px 2px #071022);
}
.royal-badge-more text {
  fill: #ffedc5;
  font:
    800 15px Nunito,
    sans-serif;
}
.dv-lite .royal-piece-badge image {
  filter: none;
}
</style>
