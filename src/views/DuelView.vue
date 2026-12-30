<script setup lang="ts">
import { scrollStage } from '../domain/navigation'
import { afterFall } from '../core/orders.ts'
import { store } from '../domain/storage'
import { shallowRef, ref } from 'vue'
import { restoreMatch } from '../features/duel/useMatch'
import { start, savedOpponent, type Setup } from '../features/duel/match'
import WatchSetup from '../features/duel/WatchSetup.vue'
import { exhibition, pairingOf, spectatorKey, type Pairing } from '../features/duel/watch'
import { watchingBots, teamRequest } from '../domain/navigation'
import DuelSetup from '../features/duel/DuelSetup.vue'
import { provideCourt } from '../features/duel/useCourt'
import Arena from '../features/duel/Arena.vue'
const { art } = provideCourt()
const watching = watchingBots.value
const match = shallowRef(restoreMatch(watching)),
  requested = shallowRef(teamRequest.value),
  config = ref(watching || !!requested.value || !match.value)
teamRequest.value = undefined
const session = ref(0)
function enter(setup: Setup) {
  match.value = start(setup)
  session.value++
  config.value = false
  requested.value = undefined
  scrollStage()
}
function watchGame(pair: Pairing) {
  match.value = exhibition(pair)
  session.value++
  config.value = false
  scrollStage()
}
function recover(t: 0 | 1) {
  const m = match.value!
  match.value = { ...m, s: { ...m.s, cmd: afterFall(t) } }
  store(watching ? spectatorKey : 'duel.v1', match.value)
}
function replay() {
  const m = match.value!
  if (m.nearBot) return watchGame(pairingOf(m))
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
  <component v-if="art && (config || !match)" :is="art.Backdrop" setup-screen />
  <WatchSetup
    v-if="watching && (config || !match)"
    :match="match"
    @start="watchGame"
    @resume="config = false"
  />
  <DuelSetup
    v-else-if="config || !match"
    :match="match"
    :requested="requested"
    @start="enter"
    @resume="
      () => {
        config = false
        requested = undefined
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
  <template v-else>
    <Arena :key="session" :match="match" @prepare="config = true" @restart="replay" />
  </template>
</template>
