<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from '../../ui/Icon.vue'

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
const padded = (n: number) => String(n).padStart(2, '0')
const display = computed(() => {
  const hours = Math.floor(seconds.value / 3600)
  const minutes = Math.floor(seconds.value / 60) % 60
  return (hours ? padded(hours) + ':' : '') + padded(minutes) + ':' + padded(seconds.value % 60)
})
</script>

<template>
  <time
    class="match-clock"
    :class="{ 'match-clock-summary': summary }"
    :datetime="'PT' + seconds + 'S'"
    :role="summary ? undefined : 'timer'"
    :aria-label="summary ? undefined : 'Thời gian trận'"
    title="Thời gian trận"
  >
    <Icon name="clock" :size="summary ? 17 : 14" />
    <template v-if="summary">Thời gian trận</template>
    <b>{{ display }}</b>
  </time>
</template>
