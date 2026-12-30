<script setup lang="ts">
import type { State } from '../../core/model'
import Icon from '../../ui/Icon.vue'
import Relic from '../../ui/Relic.vue'
import './turnBanner.css'

// The caller supplies public text. This component never reads a hidden hand
// or derives possible replies for the other seat.
defineProps<{
  kind: 'play' | 'wait' | 'observe' | 'menu' | 'pause' | 'event' | 'advice' | 'result'
  title: string
  text: string
  icon: string
  phase?: State['phase']
  detailLabel?: string
  reason?: string
  subject?: string
  hue?: string
}>()
defineEmits<{ details: [] }>()
</script>
<template>
  <component
    :is="detailLabel ? 'button' : 'div'"
    :type="detailLabel ? 'button' : undefined"
    class="turn-banner"
    :class="{ 'board-note': kind === 'event', 'advisor-line': kind === 'advice' }"
    :data-kind="kind"
    :aria-label="detailLabel"
    :aria-haspopup="detailLabel ? 'dialog' : undefined"
    @click="detailLabel && $emit('details')"
  >
    <span class="turn-emblem" aria-hidden="true">
      <Relic v-if="kind === 'advice'" name="advisor" />
      <Icon v-else :name="icon" :size="22" />
    </span>
    <span class="turn-copy">
      <strong>{{ title }}</strong>
      <span v-if="subject" class="turn-subject">
        <i v-if="hue" :style="{ background: hue }" aria-hidden="true" />
        {{ subject }}
      </span>
      <span class="turn-instruction">{{ text }}</span>
      <span v-if="reason" class="turn-reason">{{ reason }}</span>
    </span>
    <span v-if="phase && phase !== 'open'" class="turn-progress" aria-hidden="true">
      <span
        v-for="(label, step) in { pre: 'Trước', move: 'Đẩy', post: 'Sau' }"
        :key="step"
        :class="{ current: phase === step }"
      >
        {{ label }}
      </span>
    </span>
    <svg v-else-if="!detailLabel" class="turn-flourish" viewBox="0 0 44 16" aria-hidden="true">
      <path d="M0 8 24 7l6-6 7 7-7 7-6-6ZM37 8l3-3 3 3-3 3Z" fill="currentColor" />
      <path d="m26 8 4-4 4 4-4 4Z" fill="#10243a" />
    </svg>
    <span v-if="detailLabel" class="turn-expand" aria-hidden="true">
      <Icon name="more" :size="18" />
    </span>
  </component>
</template>
