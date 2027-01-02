<script setup lang="ts">
import { computed } from 'vue'
import { inks, label, sides } from '../../domain/catalog'
import type { State } from '../../core/model'
import { identity, zones } from './match'
import Icon from '../../ui/Icon.vue'
import VanHaiMark from '../../ui/VanHaiMark.vue'

const p = defineProps<{
  state: State
  viewer: number
  actor: number
  title: string
  phase: string
  icon: string
  summary: string
  lanes: number[]
}>()
// Filter the anonymous command marker (-1) before reading the state. Use
// the same view of each lane as on the board, also during spectator replay.
const lanes = computed(() => Array.from(new Set(p.lanes)).filter((i) => i >= 0 && p.state.men[i]))
</script>
<template>
  <section class="turn-report" :data-side="sides[actor]">
    <div class="report-head">
      <span class="report-emblem"><Icon :name="icon" :size="22" /></span>
      <div>
        <small class="report-turn">
          <VanHaiMark kind="turn" />
          Lượt {{ state.turn }} · Phe {{ sides[actor] }} · {{ phase }}
        </small>
        <h3>{{ title }}</h3>
      </div>
    </div>
    <p v-if="summary">{{ summary }}</p>
    <div v-if="lanes.length" class="report-lanes">
      <div v-for="i in lanes" :key="i" class="report-lane">
        <span class="report-gem" :style="{ '--report-gem': inks[i % 4] }" />
        <div>
          <strong>{{ identity(state, viewer, i) }}</strong>
          <small>{{ label(i) }} · {{ zones[state.men[i].p] }}</small>
        </div>
        <span class="report-power van-hai-plaque">
          <Icon name="bolt" :size="15" />
          {{ state.men[i].n }} Lực
        </span>
      </div>
    </div>
    <slot />
  </section>
</template>
