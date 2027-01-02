<script setup lang="ts">
import { say, scrollStage } from '../domain/navigation'
import { shallowRef, watch } from 'vue'
import { provideCourt } from '../features/duel/useCourt'
import { useRoom } from '../features/pvp/useRoom'
import { toSide } from '../features/pvp/protocol'
import { type Match } from '../features/duel/match'
import Arena from '../features/duel/Arena.vue'
import Lobby from '../features/pvp/Lobby.vue'
import { addReplays } from '../features/replay/vault'
import { currentRules, stoppedRulesText } from '../core/skills/types'
import '../features/pvp/online.css'
provideCourt()
const net = useRoom()
const match = shallowRef<Match>()
let archived = ''
watch(net.room, (r) => {
  if (!r?.battle) {
    match.value = undefined
    return
  }
  if (!currentRules(r.battle.s)) {
    match.value = undefined
    if (!r.rulesStopped) say(stoppedRulesText)
    return
  }
  const replay = r.battle.replay
  if (r.seat !== -1 && r.battle.s.won >= 0 && replay && archived !== replay.id) {
    archived = replay.id
    void addReplays([replay], toSide(r)).catch(() => {
      if (archived === replay.id) archived = ''
      say('Chưa lưu được replay vào Tàng Ảnh Các.')
    })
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
