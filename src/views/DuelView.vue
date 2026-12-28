<script setup lang="ts">
import { afterFall } from '../core/orders.ts'
import { store } from '../domain/storage'
import { shallowRef, ref } from 'vue'
import { restoreMatch } from '../features/duel/useMatch'
import { start, savedOpponent, type Setup } from '../features/duel/match'
import { fromDesk } from '../domain/navigation'
import DuelSetup from '../features/duel/DuelSetup.vue'
import Arena from '../features/duel/Arena.vue'
const match = shallowRef(restoreMatch()),
  from = ref(fromDesk.value),
  config = ref(from.value || !match.value)
fromDesk.value = false
const session = ref(0)
function enter(setup: Setup) {
  match.value = start(setup)
  session.value++
  config.value = false
  from.value = false
  window.scrollTo(0, 0)
}
function recover(t: 0 | 1) {
  const m = match.value!
  match.value = { ...m, s: { ...m.s, cmd: afterFall(t) } }
  store('duel.v1', match.value)
}
function replay() {
  const m = match.value!
  if (m.blind) {
    config.value = true
    return
  }
  enter({
    me: m.me,
    ids: m.s.teams[m.me],
    hues: m.s.teams[m.me].map(
      (id) => m.s.men.findIndex((x, i) => i >> 2 === m.me && x.id === id) % 4,
    ),
    difficulty: m.difficulty,
    bot: m.bot,
    opponent: savedOpponent(m),
    origin: 'custom',
  })
}
</script>
<template>
  <DuelSetup
    v-if="config || !match"
    :match="match"
    :from-desk="from"
    @start="enter"
    @resume="
      () => {
        config = false
        from = false
      }
    "
  />
  <section
    class="hint"
    v-else-if="match.s.won < 0 && match.s.cmd === -1 && match.s.phase !== 'open'"
  >
    <h2>Tiếp tục ván cũ</h2>
    <p>Nhật ký không còn cú chính trước. Quân phe nào đã rơi do cú đẩy đó?</p>
    <div class="row">
      <button @click="recover(0)">Phe P</button>
      <button @click="recover(1)">Phe Q</button>
      <button @click="config = true">Về thiết lập</button>
    </div>
  </section>
  <Arena v-else :key="session" :match="match" @prepare="config = true" @restart="replay" />
</template>
