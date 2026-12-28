<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue'
import type { Match } from '../duel/match'
import Icon from '../../ui/Icon.vue'
import { by, four } from '../../domain/catalog'
import SealedLineups from '../formation/SealedLineups.vue'
import SecretColors from '../formation/SecretColors.vue'
const props = defineProps<{ match: Match; practice: boolean }>()
const emit = defineEmits<{ ready: [play: boolean]; leave: [] }>()
const teams = [props.match.s.teams[1], props.match.s.teams[0]]
const intended = teams[0].map((id) => props.match.s.men.slice(4).findIndex((m) => m.id === id))
const hues = ref(four.slice())
const correct = computed(() => intended.every((color, k) => hues.value[k] === color))
const step = ref(0),
  playing = ref(false)
const titles = ['Chốt đội kín', 'Mở đồng thời', 'Xếp màu sau khi bốc thăm']
let timeout: number
function stop() {
  window.clearTimeout(timeout)
  playing.value = false
}
function next() {
  if (step.value < 2) step.value++
  else if (!correct.value) hues.value = intended.slice()
  else {
    emit('ready', playing.value)
    return
  }
  if (playing.value) timeout = window.setTimeout(next, 2200)
}
function jump(n: number) {
  stop()
  step.value = n
}
function toggle() {
  if (playing.value) return stop()
  playing.value = true
  next()
}
onBeforeUnmount(stop)
</script>
<template>
  <section class="blind-lesson">
    <div class="box stack">
      <div class="between">
        <button class="sm" @click="emit('leave')">
          <Icon name="back" />
          Lộ trình
        </button>
        <b>Chuẩn bị · {{ step + 1 }}/3</b>
      </div>
      <h2>{{ titles[step] }}</h2>
      <template v-if="step === 0">
        <p>Bạn là A. Cả hai chọn riêng một Vua và ba tướng. Đội mẫu của bạn đã xếp theo ID.</p>
        <div class="sample">
          <b v-for="(id, k) in teams[0]" :key="id">{{ k + 1 }} · {{ by(id).name }}</b>
        </div>
        <p>
          <Icon name="lock" />
          Người B đã chốt. Bạn chưa thấy đội B nên không thể đổi quân để khắc chế sau khi xem.
        </p>
        <button class="primary study-lock" :disabled="playing" @click="next">Chốt bốn ID</button>
      </template>
      <template v-else-if="step === 1">
        <SealedLineups study :teams="teams" :names="['Bạn · A', 'Đối thủ · B']" @draw="jump(2)" />
      </template>
      <template v-else>
        <p>Trong bài này B bốc được P và đi trước. Bạn là Q. Màu của P vẫn kín.</p>
        <p>Đặt Nhân Vương ở Xanh nhạt, Lính gác ở Vàng, Cung thủ ở Xanh dương và Sứ thần ở Hồng.</p>
        <SecretColors :ids="teams[0]" :hues="hues" :fixed="playing" @change="hues = $event" />
        <button v-if="!correct && !practice" class="primary" :disabled="playing" @click="next">
          Xem cách đổi màu
        </button>
        <button v-else class="primary study-deploy" :disabled="!correct || playing" @click="next">
          Che màu và vào sân
        </button>
      </template>
      <div class="between">
        <button class="sm" :disabled="!step" @click="jump(step - 1)">Lùi</button>
        <button v-if="!practice" class="sm" @click="toggle">
          {{ playing ? 'Tạm dừng' : 'Phát liên tục' }}
        </button>
        <small v-else>{{ step === 2 ? 'Chạm vào màu cần đổi.' : 'Tự tập với đội mẫu' }}</small>
      </div>
    </div>
  </section>
</template>
<style scoped>
.blind-lesson {
  min-height: 85svh;
  display: grid;
  place-items: center;
  padding: 12px 0;
  color: var(--ink);
}
.blind-lesson > .box {
  width: min(100%, 560px);
  max-width: 94vw;
  gap: 15px;
  max-height: 94dvh;
  overflow: auto;
}
.sample {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.sample b {
  border-radius: 8px;
  background: var(--paper2);
  padding: 10px;
}
.blind-lesson p {
  margin: 0;
  line-height: 1.5;
}
</style>
