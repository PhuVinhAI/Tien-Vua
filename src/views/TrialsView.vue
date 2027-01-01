<script setup lang="ts">
import { go, copy, returnToVanHai } from '../domain/navigation'
import { teamCode } from '../domain/codes'
import { summit } from '../core/trials/encounters'
import Arena from '../features/duel/Arena.vue'
import DuelSetup from '../features/duel/DuelSetup.vue'
import { provideCourt } from '../features/duel/useCourt'
import TrialAtlas from '../features/trials/TrialAtlas.vue'
import { useTrials } from '../features/trials/useTrials'
import Icon from '../ui/Icon.vue'

const { art } = provideCourt(true)
const { selected, active, match, resume, select, enter, play, restart } = useTrials()
const back = () => go('trials')
</script>

<template>
  <TrialAtlas
    v-if="!active"
    :selected="selected"
    :resume="resume"
    @select="select"
    @enter="enter"
    @exit="returnToVanHai"
  />
  <template v-else-if="!match">
    <component v-if="art" :is="art.Backdrop" setup-screen />
    <DuelSetup :key="active.id" :trial="active" :match="null" @exit="back" @start="play" />
  </template>
  <Arena v-else :key="active.id" :match="match" @prepare="back" @restart="restart">
    <template #trial-result="{ won, moment, review }">
      <div v-if="won && active.id === summit" class="trial-finish-detail">
        <strong>Đã hạ Vân Môn</strong>
        <button @click="copy(teamCode(1, [...active.team]))">
          <Icon name="copy" :size="17" />
          Mã đội chủ đài
        </button>
      </div>
      <div v-else-if="!won" class="trial-finish-detail">
        <small>{{ active.hint }}</small>
        <div class="trial-review-links">
          <button v-if="moment" @click="review(moment.turn, moment.beat)">
            <Icon name="history" :size="17" />
            Xem nhịp đáng chú ý
          </button>
          <button @click="go('learn', false, active.lesson)">Tập ở Học chơi</button>
        </div>
      </div>
    </template>
  </Arena>
</template>

<style scoped>
.trial-finish-detail {
  display: grid;
  gap: 6px;
  padding-top: 3px;
  width: 100%;
}
.trial-finish-detail > strong {
  color: #ffd892;
  font-size: 15px;
}
.trial-finish-detail > small {
  color: inherit;
  font-size: 12px;
}
.trial-review-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}
.trial-finish-detail button {
  min-height: 39px;
  font-size: 12px;
  width: max-content;
  max-width: 100%;
  justify-self: center;
}
</style>
