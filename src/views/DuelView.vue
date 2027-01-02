<script setup lang="ts">
import { scrollStage } from '../domain/navigation'
import { shallowRef, ref } from 'vue'
import { restoreMatch } from '../features/duel/useMatch'
import { start, savedOpponent, type Setup } from '../features/duel/match'
import WatchSetup from '../features/duel/WatchSetup.vue'
import { exhibition, pairingOf, type Pairing } from '../features/duel/watch'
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
  <template v-else>
    <Arena :key="session" :match="match" @prepare="config = true" @restart="replay" />
  </template>
</template>
