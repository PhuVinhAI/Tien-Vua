<script setup lang="ts">
import { by } from '../../domain/catalog'
import Icon from '../../ui/Icon.vue'
const props = defineProps<{ teams: string[][]; names: string[]; first?: number; study?: boolean }>()
const emit = defineEmits<{ draw: [0 | 1] }>()
function draw() {
  if (props.first !== undefined) return
  emit('draw', props.study ? 1 : Math.random() < 0.5 ? 0 : 1)
}
</script>
<template>
  <div class="sealed-reveal" aria-live="polite">
    <div class="sealed-pair">
      <section v-for="(team, t) in teams" :key="t">
        <h3>
          {{ names[t] }}
          <b v-if="first !== undefined">{{ t === first ? 'P' : 'Q' }}</b>
          <Icon v-else name="lock" :size="16" />
        </h3>
        <div v-for="(id, k) in team" :key="id" class="reveal-id">
          <small>{{ k + 1 }}</small>
          <span>{{ by(id).name }}</span>
          <Icon v-if="by(id).king" name="king" :size="16" />
        </div>
      </section>
    </div>
    <template v-if="first === undefined">
      <small>Hai đội đã chốt. Chỉ danh sách ID 1–4 được công khai.</small>
      <button class="primary deal-sides" @click="draw">
        <Icon name="mix" />
        {{ study ? 'Xem kết quả bốc thăm' : 'Bốc thăm P / Q' }}
      </button>
    </template>
    <p v-else class="seat-result">
      <strong>{{ names[first] }} đi trước (P).</strong>
      {{ names[1 - first] }} chỉ màu mở màn (Q).
    </p>
  </div>
</template>
<style scoped>
.sealed-reveal {
  display: grid;
  gap: 12px;
  min-width: 0;
}
.sealed-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(8px, 2vw, 18px);
}
.sealed-pair section {
  background: var(--paper2);
  border-radius: 12px;
  padding: clamp(8px, 1.3vw, 16px);
  min-width: 0;
}
.sealed-pair h3,
.reveal-id {
  display: flex;
  align-items: center;
  gap: 6px;
  line-height: 1.35;
}
.sealed-pair h3 {
  margin: 0 0 6px;
  padding-bottom: 8px;
  justify-content: space-between;
  border-bottom: 1px solid var(--edge);
  font: 700 18px var(--serif);
  color: var(--accent);
}
.sealed-pair h3 b {
  font: 700 15px var(--serif);
  color: var(--paper);
  background: var(--accent);
  border-radius: 50%;
  width: 24px;
  line-height: 24px;
  text-align: center;
}
.reveal-id {
  font-weight: 600;
  min-height: 35px;
  font-size: clamp(13px, 1.9vw, 16px);
  padding: 4px 0;
  overflow-wrap: anywhere;
}
.reveal-id small {
  font-variant-numeric: tabular-nums;
  color: var(--soft);
  font-weight: 400;
}
.reveal-id .ic {
  color: var(--brass);
}
.seat-result,
.sealed-reveal p {
  margin: 0;
}
.seat-result strong {
  color: var(--accent);
}
@media (prefers-reduced-motion: no-preference) {
  .sealed-pair section {
    animation: unseal 0.32s ease-out;
  }
  .seat-result {
    animation: unseal 0.22s ease-out;
  }
  @keyframes unseal {
    from {
      opacity: 0.3;
      transform: translateY(5px);
    }
  }
}
</style>
