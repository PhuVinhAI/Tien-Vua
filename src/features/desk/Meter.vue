<script setup lang="ts">
import { computed } from 'vue'
import { desk } from '../../domain/desk'
import { by, sides } from '../../domain/catalog'
import Seal from '../../ui/Seal.vue'
import Lamp from '../../ui/Lamp.vue'
const p = withDefaults(defineProps<{ t: number; k?: number }>(), { k: -1 })
const seals = computed(() => p.k < 0),
  m = computed(() => desk.mixMeters[p.t])
const bits = computed(() => (seals.value ? m.value.seals : m.value.force[p.k]))
const prefix = computed(
  () =>
    'Phe ' +
    sides[p.t] +
    ' · ' +
    (seals.value ? 'Ấn' : 'ID ' + (p.k + 1) + ' · ' + by(desk.slots[p.t][p.k]).name + ' · Đèn Lực'),
)
function flip(j: number) {
  if (seals.value) m.value.seals ^= 2 ** j
  else m.value.force[p.k] ^= 2 ** j
}
</script>
<template>
  <div class="tv-meter" :class="seals ? 'tv-court' : 'tv-force'" role="group" :aria-label="prefix">
    <span class="tv-reading">
      <span>{{ seals ? 'Ấn' : 'Lực' }}</span>
      <b aria-live="polite">{{ [0, 1, 2].filter((j) => bits & (2 ** j)).length }}/3</b>
    </span>
    <div class="tv-switches">
      <button
        v-for="j in [0, 1, 2]"
        :key="j"
        class="tv-switch"
        :aria-label="prefix + ' ' + (j + 1)"
        :aria-pressed="!!(bits & (2 ** j))"
        @click="flip(j)"
      >
        <component :is="seals ? Seal : Lamp" :on="!!(bits & (2 ** j))" />
      </button>
    </div>
  </div>
</template>
