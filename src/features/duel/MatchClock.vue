<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import VanHaiMark from '../../ui/VanHaiMark.vue'
import { clockText } from './matchTime'

const p = defineProps<{ elapsedMs: number; running?: boolean; summary?: boolean }>()
const seconds = ref(0)
watch(
  [() => p.elapsedMs, () => p.running],
  ([elapsed, running], _, onCleanup) => {
    const receivedAt = Date.now()
    let timer: number | undefined
    const tick = () => {
      const ms = elapsed + (running ? Math.max(0, Date.now() - receivedAt) : 0)
      const value = Math.floor(ms / 1000)
      seconds.value = running ? Math.max(seconds.value, value) : value
      if (running) timer = window.setTimeout(tick, 1000 - (ms % 1000))
    }
    onCleanup(() => window.clearTimeout(timer))
    tick()
  },
  { immediate: true },
)
const display = computed(() => clockText(seconds.value))
</script>

<template>
  <time
    class="match-clock van-hai-plaque"
    :class="{ 'match-clock-summary': summary }"
    :datetime="'PT' + seconds + 'S'"
    :role="summary ? undefined : 'timer'"
    :aria-label="summary ? undefined : 'Thời gian trận'"
    title="Thời gian trận"
  >
    <VanHaiMark kind="clock" />
    <span v-if="summary">Thời gian trận</span>
    <b>{{ display }}</b>
  </time>
</template>
