<script setup lang="ts">
import { computed, ref } from 'vue'
import type { TrialEncounter } from '../../core/trials/encounters'
import type { Side } from '../../core/model'
import { four } from '../../domain/catalog'
import { desk } from '../../domain/desk'
import { decks, recognised, shuffle } from '../duel/match'
import SealedLineups from '../formation/SealedLineups.vue'
import SecretColors from '../formation/SecretColors.vue'
import Icon from '../../ui/Icon.vue'
import Relic from '../../ui/Relic.vue'

const p = defineProps<{ encounter: TrialEncounter }>()
const emit = defineEmits<{ exit: []; play: [string[], number[], Side] }>()
const choices = computed(() => [
  ...decks.map((deck) => ({ name: deck.name, ids: deck.members.map(({ id }) => id) })),
  ...desk.pairs.filter((team) => recognised(team.ids)),
])
const choice = ref(0)
const team = computed(() => choices.value[choice.value] ?? choices.value[0])
const first = ref<Side>()
const hues = ref(shuffle(four))
function draw(side: Side) {
  first.value = side
  hues.value = shuffle(four)
}
function play() {
  if (first.value !== undefined) emit('play', team.value.ids, hues.value, first.value)
}
</script>

<template>
  <section class="trial-setup" aria-label="Chuẩn bị vào trận">
    <header>
      <button class="trial-return" @click="$emit('exit')">
        <Icon name="back" />
        Về bản đồ
      </button>
      <div>
        <small>{{ encounter.opponent }}</small>
        <h2>{{ encounter.title }}</h2>
      </div>
      <Relic name="trials" />
    </header>
    <p class="trial-setup-hint">{{ encounter.hint }}</p>
    <label class="trial-pick-team">
      Đội của bạn
      <select v-model="choice" :disabled="first !== undefined">
        <option v-for="({ name }, index) in choices" :key="index" :value="index">{{ name }}</option>
      </select>
    </label>
    <SealedLineups
      :teams="[team.ids, [...p.encounter.team]]"
      :names="[team.name, p.encounter.opponent]"
      :first="first"
      @draw="draw"
    />
    <div v-if="first !== undefined" class="trial-private">
      <div>
        <strong>Gán màu kín</strong>
        <button @click="hues = shuffle(four)">
          <Icon name="mix" :size="16" />
          Xáo màu
        </button>
      </div>
      <SecretColors :ids="team.ids" :hues="hues" @change="hues = $event" />
      <button class="primary trial-start" @click="play">
        <Icon name="duel" />
        Vào trận
      </button>
    </div>
  </section>
</template>

<style scoped>
.trial-setup {
  width: min(100%, 760px);
  min-width: 0;
  margin: 14px auto 36px;
  padding: clamp(13px, 3vw, 24px);
  border: 1px solid #bca27283;
  border-radius: 14px;
  background: linear-gradient(150deg, #214d60, #102941 58%);
  color: #fff0cf;
  box-shadow:
    inset 0 0 0 4px #e3bc7219,
    0 14px 32px #040c2380;
  --soft: #b7ddd5;
  --line: #64869581;
}
.trial-setup header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #a69a6f64;
}
.trial-setup header > div {
  text-align: center;
}
.trial-setup h2 {
  margin: 0;
  color: #fee0a1;
  font-size: clamp(17px, 4vw, 26px);
}
.trial-setup header small {
  font-size: 12px;
}
.trial-setup header .relic {
  width: 45px;
  height: 45px;
  flex: none;
}
.trial-setup-hint {
  color: #dae7df;
  font-size: 14px;
  margin: 12px 0;
}
.trial-pick-team {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  font-weight: 700;
  margin: 8px 0 14px;
}
.trial-pick-team select {
  min-width: 0;
  min-height: 44px;
  padding: 6px 10px;
  border-radius: 7px;
  color: #f7e7c3;
  background: #102c48;
  border: 1px solid #ad976b;
  font: inherit;
}
.trial-return,
.trial-private button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
}
.trial-return,
.trial-private button:not(.primary) {
  background: #102c48;
  color: #f5dfb3;
  border-color: #aa936d9e;
}
.trial-private {
  display: grid;
  gap: 9px;
  margin-top: 15px;
  padding: 12px;
  border-radius: 10px;
  border: 1px solid #75a5a469;
  background: #10263c;
}
.trial-private > div:first-child {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.trial-start {
  justify-self: end;
  min-width: 132px;
}
@media (max-width: 470px) {
  .trial-setup header .relic {
    display: none;
  }
  .trial-setup header > div {
    text-align: right;
  }
  .trial-return {
    gap: 3px;
    padding-inline: 8px;
    white-space: nowrap;
    font-size: 12px;
  }
}
</style>
