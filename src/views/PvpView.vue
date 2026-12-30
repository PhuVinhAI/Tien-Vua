<script setup lang="ts">
import { scrollStage } from '../domain/navigation'
import { shallowRef, watch } from 'vue'
import { provideCourt } from '../features/duel/useCourt'
import { useRoom } from '../features/pvp/useRoom'
import { toSide } from '../features/pvp/protocol'
import { type Match } from '../features/duel/match'
import Arena from '../features/duel/Arena.vue'
import Lobby from '../features/pvp/Lobby.vue'
import '../features/pvp/online.css'
provideCourt()
const net = useRoom()
const match = shallowRef<Match>()
watch(net.room, (r) => {
  if (!r?.battle) {
    match.value = undefined
    return
  }
  if (!match.value || match.value.round !== r.round) {
    match.value = {
      online: true,
      round: r.round,
      audience: r.seat === -1 ? [r.seats[r.first!], r.seats[1 - r.first!]] : undefined,
      bot: 'custom',
      botName: r.seat === -1 ? r.seats[1 - r.first!] : r.seats[1 - r.seat],
      me: toSide(r),
      difficulty: 'normal',
      s: r.battle.s,
      history: [],
    }
    scrollStage()
  }
})
</script>
<template>
  <template v-if="match">
    <Arena :key="match.round" :match="match" :online="net" />
  </template>
  <Lobby v-else :online="net" />
</template>
