<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Match } from './match'
import { sides } from '../../domain/catalog'
import Picker from '../../ui/Picker.vue'
import Icon from '../../ui/Icon.vue'
const p = defineProps<{ history: Match['history'] }>()
const emit = defineEmits<{ watch: [turn: number, offset?: number] }>()
const turns = computed(() => {
  const grouped = new Map<number, Match['history']>()
  for (const entry of p.history) {
    if (!grouped.has(entry.turn)) grouped.set(entry.turn, [])
    grouped.get(entry.turn)!.unshift(entry)
  }
  return [...grouped].map(([turn, entries]) => ({
    turn,
    entries,
    canReview: entries.some((x) => x.beat != null),
  }))
})
const pick = ref(turns.value[0]?.turn)
const choices = computed(() => turns.value.map((row) => [String(row.turn), 'Lượt ' + row.turn]))
function chooseTurn(turn: number, canReview: boolean) {
  pick.value = turn
  if (canReview) emit('watch', turn)
}
const focus = computed(() => turns.value.find((x) => x.turn === pick.value))
</script>
<template>
  <p v-if="!focus">Q chọn màu để P mở màn.</p>
  <template v-else>
    <div class="log-select">
      <label>
        Chọn lượt
        <span class="turn-picker">
          <Picker
            kind="turn"
            label="Chọn lượt xem lại"
            :model-value="String(pick)"
            :options="choices"
            @update:model-value="pick = Number($event)"
          />
        </span>
      </label>
      <button v-if="focus.canReview" class="primary play-turn" @click="$emit('watch', focus.turn)">
        <Icon name="resume" :size="17" />
        Xem từ lượt {{ focus.turn }}
      </button>
    </div>
    <div class="turn-strip" aria-label="Phát lại theo lượt">
      <button
        v-for="row in turns"
        :key="row.turn"
        :aria-current="row.turn === pick ? 'true' : undefined"
        @click="chooseTurn(row.turn, row.canReview)"
      >
        <Icon v-if="row.canReview" name="resume" :size="14" />
        Lượt {{ row.turn }}
      </button>
    </div>
    <small v-if="focus.canReview">
      Chạm một nước để xem từ đó. Dùng từng nhịp hoặc phát liên tục.
    </small>
    <small v-else>Lượt này chỉ có nhật ký chữ.</small>
    <ol class="turn-list" :aria-label="'Diễn biến lượt ' + focus.turn">
      <li v-for="(h, i) in focus.entries" :key="i">
        <component
          :is="h.beat == null ? 'div' : 'button'"
          @click="h.beat != null && $emit('watch', h.turn, h.beat)"
        >
          <b :data-side="h.t">{{ sides[h.t] }}</b>
          <span>{{ h.text || 'Cho qua' }}</span>
          <Icon v-if="h.beat != null" name="resume" :size="16" />
        </component>
      </li>
    </ol>
  </template>
</template>
<style scoped>
.log-select,
.log-select label,
.turn-strip {
  display: flex;
  gap: 8px;
  align-items: center;
}
.log-select {
  justify-content: space-between;
  flex-wrap: wrap;
}
.log-select label {
  font-weight: 700;
  flex-wrap: wrap;
}
.turn-picker {
  min-width: 140px;
}
.turn-strip {
  overflow-x: auto;
  padding-block: 3px 9px;
}
.turn-strip button {
  flex: none;
  min-height: 40px;
}
.turn-strip [aria-current] {
  color: var(--onbrand);
  background: var(--brand);
}
.turn-list {
  display: grid;
  gap: 6px;
  list-style: none;
  padding: 0;
  margin: 0;
}
.turn-list li > * {
  display: grid;
  grid-template-columns: 21px 1fr 17px;
  width: 100%;
  align-items: center;
  text-align: left;
  gap: 8px;
  min-height: 46px;
  padding: 9px 11px;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.45;
}
.turn-list b,
.turn-list svg {
  color: var(--accent);
}
.turn-list span {
  overflow-wrap: anywhere;
}
</style>
