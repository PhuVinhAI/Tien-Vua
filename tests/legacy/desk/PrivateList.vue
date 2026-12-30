<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { sides, by, group } from '../../../src/domain/catalog'
import { desk, mayMark } from '../../../src/domain/desk'
import { show, close } from '../../../src/domain/navigation'
import { boardTarget, manual, zones } from '../manual/manual'
import Modal from '../../../src/ui/Modal.vue'
import ColorTag from './ColorTag.vue'
const p = defineProps<{ view: number; live?: boolean }>(),
  emit = defineEmits<{ close: [] }>()
const current = ref(p.view),
  g = computed(() => (p.live ? desk.G : null))
const role = computed(() => g.value?.seat ?? desk.seat)
const visible = computed(() =>
  [0, 1].filter((t) => mayMark(role.value, t) && (t === current.value || current.value === 2)),
)
const color = (t: number, k: number) =>
  g.value ? manual(g.value).matchMarks(t)[k] : desk.marks[t][k]
function card(t: number, k: number, id: string) {
  const v = g.value,
    c = color(t, k)
  return v && c >= 0 ? (manual(v).shown(4 * t + c) ?? by(id)) : by(id)
}
function detail(t: number, k: number, id: string) {
  const c = color(t, k),
    i = t * 4 + c,
    v = g.value
  return !v
    ? by(id).role
    : c < 0
      ? 'Chưa gán màu'
      : (v.show[i] ? 'Lộ' : 'Ẩn') + ' · ' + zones[v.p[i]] + ' · ' + v.lv[i] + ' Lực'
}
function hide() {
  if (document.hidden) {
    close()
    emit('close')
  }
}
onMounted(() => document.addEventListener('visibilitychange', hide))
onBeforeUnmount(() => document.removeEventListener('visibilitychange', hide))
</script>
<template>
  <Modal title="Bảng kín" :wide="current === 2" @close="emit('close')">
    <div v-if="role === 2" class="tv-tabs">
      <button
        class="tv-tab"
        :class="{ chosen: i === current }"
        v-for="(name, i) in ['Phe P', 'Phe Q', 'Cả hai']"
        :key="i"
        @click="current = i"
      >
        {{ name }}
      </button>
    </div>
    <div class="tv-private" :class="{ 'tv-dual': current === 2 }">
      <section v-for="t in visible" :key="t" class="tv-private-side">
        <h3>Phe {{ sides[t] }}</h3>
        <div
          v-for="(id, k) in (g?.ids ?? desk.slots)[t]"
          :key="k"
          class="tv-private-row"
          :class="[
            group(by(id).set).style,
            {
              'tv-order':
                g &&
                color(t, k) >= 0 &&
                g.win < 0 &&
                (g.after ? g.q === 4 * t + color(t, k) : boardTarget(g, 4 * t + color(t, k))),
            },
          ]"
        >
          <b class="number">{{ k + 1 }}</b>
          <button class="slotname" @click="show('card', card(t, k, id).id)">
            <span>{{ card(t, k, id).name }}</span>
            <small>{{ detail(t, k, id) }}</small>
          </button>
          <ColorTag :t="t" :k="k" :live="live" />
        </div>
      </section>
    </div>
    <small v-if="live">
      Quân từng lộ và Vua xác nhận kín khi Quy Nguyên giữ nguyên màu đến hết ván.
    </small>
    <button class="primary" @click="emit('close')">Đóng bảng kín</button>
  </Modal>
</template>
