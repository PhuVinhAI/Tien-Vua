<script setup lang="ts">
import { computed } from 'vue'
import { by, group } from '../../domain/catalog'
import Icon from '../../ui/Icon.vue'
import Insignia from '../../ui/Insignia.vue'
import VanHaiMark from '../../ui/VanHaiMark.vue'
const props = defineProps<{ teams: string[][]; names: string[]; first?: number; study?: boolean }>()
const emit = defineEmits<{ draw: [0 | 1] }>()
const rosters = computed(() => props.teams.map((team) => team.map(by)))
function draw() {
  if (props.first !== undefined) return
  emit('draw', props.study ? 1 : Math.random() < 0.5 ? 0 : 1)
}
</script>
<template>
  <div class="sealed-reveal" aria-live="polite">
    <div class="sealed-pair">
      <section v-for="(team, t) in rosters" :key="t" class="sealed-roster">
        <header class="sealed-roster-head">
          <h3>{{ names[t] }}</h3>
          <b v-if="first !== undefined" class="sealed-seat van-hai-seat">
            <VanHaiMark kind="seat" />
            {{ t === first ? 'P' : 'Q' }}
          </b>
          <VanHaiMark v-else class="sealed-lock" kind="lock" />
        </header>
        <ol class="sealed-roster-list" role="list">
          <li v-for="(unit, k) in team" :key="unit.id" class="reveal-id">
            <small>{{ k + 1 }}</small>
            <Insignia :id="unit.id" :king="unit.king" :class="group(unit.set).style" />
            <span>{{ unit.name }}</span>
          </li>
        </ol>
      </section>
    </div>
    <template v-if="first === undefined">
      <small class="sealed-note">Chỉ danh sách ID 1–4 được công khai.</small>
      <button class="primary deal-sides" @click="draw">
        <Icon name="mix" />
        {{ study ? 'Xem kết quả bốc thăm' : 'Bốc thăm P / Q' }}
      </button>
    </template>
    <p v-else class="seat-result van-hai-plaque">
      <VanHaiMark kind="turn" />
      <span class="seat-result-text">
        <strong>{{ names[first] }} đi trước (P).</strong>
        <span>{{ names[1 - first] }} chỉ màu mở màn (Q).</span>
      </span>
    </p>
  </div>
</template>
<style scoped>
.sealed-reveal {
  display: grid;
  gap: clamp(12px, 1.2vw, 16px);
  min-width: 0;
}
.sealed-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(10px, 2vw, 18px);
}
.sealed-roster {
  --roster-ink: #c9fff0;
  --roster-stone: #1c676a;
  --roster-edge: #6baca2;
  min-width: 0;
  padding: clamp(9px, 1.2vw, 16px);
  border: 1px solid color-mix(in srgb, var(--roster-edge) 66%, #ddbb7f);
  border-radius: 11px 4px 11px 4px;
  background:
    linear-gradient(145deg, color-mix(in srgb, var(--roster-stone) 39%, #0b192f), #08172de8 76%),
    url('../../assets/van-hai-river.svg') center bottom / cover;
  box-shadow:
    inset 0 0 0 2px #091427,
    0 3px 9px #020b1966;
}
.sealed-roster + .sealed-roster {
  --roster-ink: #ffddba;
  --roster-stone: #7c3b47;
  --roster-edge: #c48d76;
}
.sealed-roster-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  margin: 0 0 4px;
  padding-bottom: 5px;
  border-bottom: 1px solid color-mix(in srgb, var(--roster-edge) 50%, transparent);
  background: none;
}
.sealed-roster-head h3 {
  margin: 0;
  color: var(--roster-ink);
  font: 700 clamp(15px, 1.55vw, 22px) / 1.2 var(--serif);
  overflow-wrap: anywhere;
}
.sealed-seat,
.sealed-roster-head > .sealed-lock {
  --mark-stone: var(--roster-stone);
  width: clamp(26px, 3vw, 38px);
  height: auto;
  aspect-ratio: 1;
  flex: none;
}
.sealed-seat {
  color: #fff1c6;
  font: 700 clamp(14px, 1.55vw, 20px) / 1 var(--serif);
  text-shadow: 0 1px 2px #060f20;
}
.sealed-roster-list {
  display: grid;
  list-style: none;
  margin: 0;
  padding: 0;
}
.reveal-id {
  display: grid;
  grid-template-columns: max-content clamp(21px, 3vw, 31px) minmax(0, 1fr);
  align-items: center;
  gap: clamp(4px, 0.7vw, 9px);
  min-height: clamp(33px, 3.2vw, 39px);
  padding: 3px 1px;
  color: #fff1d4;
  font: 700 clamp(12px, 1.3vw, 16px) / 1.2 var(--serif);
  overflow-wrap: anywhere;
}
.reveal-id + .reveal-id {
  border-top: 1px solid #d1b18526;
}
.reveal-id small {
  font:
    700 12px/1 Nunito,
    sans-serif;
  color: #debd86;
}
.reveal-id .insignia {
  width: 100%;
  height: auto;
  filter: drop-shadow(0 2px 2px #01091b);
}
.sealed-note {
  color: var(--soft);
}
.seat-result {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  padding: 8px 15px;
  color: #f3dfb6;
  font-size: clamp(13px, 1.2vw, 16px);
  line-height: 1.35;
}
.seat-result-text {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 3px 14px;
}
.seat-result strong {
  color: #c6ffed;
}
@media (prefers-reduced-motion: no-preference) {
  .sealed-roster {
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
