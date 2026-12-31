<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { E, type Match } from '../duel/match'
import Icon from '../../ui/Icon.vue'
import Insignia from '../../ui/Insignia.vue'
import VanHaiMark from '../../ui/VanHaiMark.vue'
import { by, colors, four, group, inks } from '../../domain/catalog'
import { scrollStage } from '../../domain/navigation'
import SealedLineups from '../formation/SealedLineups.vue'
import SecretColors from '../formation/SecretColors.vue'

const { match, title } = defineProps<{ match: Match; title: string; practice: boolean }>()
const emit = defineEmits<{ ready: [play: boolean]; leave: [] }>()
const teams = [match.s.teams[1], match.s.teams[0]]
const names = ['Bạn · A', 'Đối thủ · B']
const roster = teams[0].map(by)
const intended = teams[0].map((id) => E.indices[1].findIndex((i) => match.s.men[i].id === id))
const hues = ref(four.slice())
const correct = computed(() => intended.every((color, k) => hues.value[k] === color))
const step = ref(0)
const playing = ref(false)
const stageTitle = ref<HTMLElement>()
const stepDelay = 2200
const stages = [
  { label: 'Chốt đội', title: 'Chốt đội kín' },
  { label: 'Bốc phe', title: 'Hai đội đã chốt' },
  { label: 'Gán màu', title: 'Gán màu kín' },
]
watch(
  step,
  () => {
    scrollStage()
    if (!playing.value) stageTitle.value?.focus({ preventScroll: true })
  },
  { flush: 'post' },
)

let timeout: number
function stop() {
  window.clearTimeout(timeout)
  playing.value = false
}
function next() {
  if (step.value < stages.length - 1) step.value++
  else if (!correct.value) hues.value = intended.slice()
  else {
    emit('ready', playing.value)
    return
  }
  if (playing.value) timeout = window.setTimeout(next, stepDelay)
}
function jump(n: number) {
  stop()
  step.value = n
}
function toggle() {
  if (playing.value) return stop()
  playing.value = true
  timeout = window.setTimeout(next, stepDelay)
}
onBeforeUnmount(stop)
</script>
<template>
  <section class="lesson-opening" aria-labelledby="opening-title">
    <header class="opening-scene">
      <button type="button" class="opening-back" aria-label="Về lộ trình" @click="emit('leave')">
        <Icon name="back" :size="17" />
        Lộ trình
      </button>
      <h2 id="opening-title">{{ title }}</h2>
      <ol class="opening-steps" aria-label="Chuẩn bị vào sân" role="list">
        <li
          v-for="(stage, i) in stages"
          :key="stage.label"
          :aria-current="i === step ? 'step' : undefined"
          :class="{ 'opening-done': i < step }"
        >
          {{ stage.label }}
        </li>
      </ol>
    </header>

    <div class="opening-panel">
      <h3 ref="stageTitle" tabindex="-1">{{ stages[step].title }}</h3>
      <template v-if="step === 0">
        <p>Mỗi bên chọn một Vua và ba Tướng, rồi chốt thứ tự ID từ 1 đến 4.</p>
        <div class="opening-lineups">
          <section class="opening-roster" :aria-label="names[0]">
            <h4>{{ names[0] }} · Đội mẫu</h4>
            <ol class="opening-units" role="list">
              <li v-for="(unit, k) in roster" :key="unit.id">
                <span>{{ k + 1 }}</span>
                <Insignia :id="unit.id" :king="unit.king" :class="group(unit.set).style" />
                <strong>{{ unit.name }}</strong>
              </li>
            </ol>
          </section>
          <section class="opening-locked" :aria-label="names[1]">
            <VanHaiMark kind="lock" />
            <div>
              <h4>{{ names[1] }} · Đã chốt</h4>
              <p>Hai danh sách sẽ mở cùng lúc sau khi bạn chốt đội.</p>
            </div>
          </section>
        </div>
        <button type="button" class="primary study-lock" :disabled="playing" @click="next">
          <Icon name="lock" :size="17" />
          Chốt bốn ID
        </button>
      </template>
      <template v-else-if="step === 1">
        <p>Bốc P và Q trước khi mỗi bên tự gán màu.</p>
        <SealedLineups study :teams="teams" :names="names" @draw="jump(2)" />
      </template>
      <template v-else>
        <p class="opening-result van-hai-plaque">
          <strong class="van-hai-seat" data-team="Q">
            <VanHaiMark kind="seat" />
            Q
          </strong>
          <span>
            <b>Bạn là Q, chỉ cầu mở màn.</b>
            Đối thủ là P và đi lượt đầu.
          </span>
        </p>
        <div class="opening-colors">
          <div>
            <p>Xếp màu đội bạn theo mẫu. Màu của đối thủ vẫn được giữ kín.</p>
            <dl class="opening-targets">
              <div v-for="(unit, k) in roster" :key="unit.id">
                <dt>{{ unit.name }}</dt>
                <dd>
                  <i class="dot" :style="{ background: inks[intended[k]] }"></i>
                  {{ colors[intended[k]] }}
                </dd>
              </div>
            </dl>
          </div>
          <SecretColors :ids="teams[0]" :hues="hues" :fixed="playing" @change="hues = $event" />
        </div>
        <button
          v-if="!correct && !practice"
          type="button"
          class="primary"
          :disabled="playing"
          @click="next"
        >
          Xem cách đổi màu
        </button>
        <button
          v-else
          type="button"
          class="primary study-deploy"
          :disabled="!correct || playing"
          @click="next"
        >
          Che màu và vào sân
          <Icon name="next" :size="17" />
        </button>
      </template>

      <footer v-if="step || !practice" class="opening-tools">
        <button v-if="step" type="button" @click="jump(step - 1)">
          <Icon name="back" :size="16" />
          Lùi bước
        </button>
        <button v-if="!practice" type="button" class="opening-play" @click="toggle">
          <Icon :name="playing ? 'hold' : 'resume'" :size="16" />
          {{ playing ? 'Tạm dừng' : 'Phát liên tục' }}
        </button>
      </footer>
    </div>
  </section>
</template>
<style scoped>
.lesson-opening {
  width: min(100%, 880px);
  margin-inline: auto;
  display: grid;
  gap: clamp(10px, 2dvh, 18px);
  color: var(--ink);
}
.opening-scene,
.opening-panel {
  display: grid;
  gap: clamp(10px, 1.5vw, 16px);
  min-width: 0;
  padding: clamp(12px, 2.5vw, 25px);
  border: 1px solid var(--rim);
  border-radius: 15px 5px;
  box-shadow: var(--carving);
}
.opening-scene {
  justify-items: start;
  background:
    linear-gradient(96deg, #08162df5 8%, #081931df 44%, #1027402b 92%),
    url('../../assets/van-hai-opening.svg') 58% center / cover;
}
.opening-scene h2 {
  font-size: clamp(23px, 3.25vw, 38px);
  color: var(--guild);
  text-wrap: balance;
}
.opening-back,
.opening-tools button {
  min-height: 42px;
  border-color: var(--rim);
  background: var(--inset);
  color: var(--guild);
}
.opening-steps {
  width: min(100%, 408px);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 5px;
  padding: 0;
  margin: 0;
  list-style: none;
}
.opening-steps li {
  display: grid;
  place-items: center;
  min-height: 34px;
  padding: 4px 9px;
  background: var(--vh-tab);
  color: var(--soft);
  font-size: clamp(12px, 1.55vw, 15px);
  font-weight: 800;
  text-align: center;
}
.opening-steps [aria-current='step'] {
  background: var(--vh-gold);
  color: #371d10;
}
.opening-steps .opening-done {
  color: var(--accent);
}
.opening-panel {
  background: var(--panel-night);
}
.opening-panel h3 {
  color: var(--guild);
}
.opening-panel p {
  color: var(--soft);
  text-wrap: pretty;
}
.opening-lineups,
.opening-colors {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: start;
  gap: clamp(9px, 1.8vw, 18px);
}
.opening-roster,
.opening-locked {
  padding: clamp(10px, 1.6vw, 16px);
  border: 1px solid var(--rim);
  border-radius: 10px 4px;
  background: linear-gradient(145deg, var(--paper2), var(--inset) 85%);
}
.opening-lineups h4 {
  color: var(--guild);
  font-family: var(--serif);
}
.opening-units {
  display: grid;
  list-style: none;
  margin: 5px 0 0;
  padding: 0;
}
.opening-units li {
  display: grid;
  grid-template-columns: 18px 27px minmax(0, 1fr);
  align-items: center;
  gap: 7px;
  min-height: 35px;
  border-top: 1px solid var(--line);
}
.opening-units span {
  color: var(--brass);
  font-size: 13px;
  text-align: center;
}
.opening-units .insignia {
  width: 27px;
  height: auto;
}
.opening-locked,
.opening-result {
  display: flex;
  align-items: center;
  gap: 10px;
}
.opening-locked {
  align-self: stretch;
  justify-content: center;
}
.opening-locked .van-hai-mark {
  width: clamp(34px, 4.5vw, 48px);
  height: auto;
}
.opening-panel .opening-result {
  padding: 7px 12px;
  color: var(--ink);
}
.opening-result b {
  color: var(--guild);
}
.opening-result .van-hai-seat {
  --mark-stone: color-mix(in srgb, var(--badge) 50%, #102339);
  flex: 0 0 32px;
  color: #fff2cd;
  font: 700 16px var(--serif);
}
.opening-targets {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 5px;
  margin-top: 8px;
}
.opening-targets > div {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  gap: 2px 8px;
  padding: 3px 7px;
  border-bottom: 1px solid var(--line);
  font-size: 14px;
}
.opening-targets dd {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--soft);
  white-space: nowrap;
}
.opening-targets .dot {
  flex: none;
  margin: 0;
}
.opening-panel .primary {
  min-height: 44px;
}
.opening-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.opening-play {
  margin-inline-start: auto;
}
@media (min-width: 621px) {
  .opening-scene {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }
  .opening-scene h2 {
    grid-area: 1 / 1;
  }
  .opening-steps {
    grid-column: 1 / -1;
  }
}
@media (max-width: 620px) {
  .opening-lineups,
  .opening-colors {
    grid-template-columns: minmax(0, 1fr);
  }
  .opening-locked {
    justify-content: flex-start;
  }
  .opening-targets {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .opening-targets > div {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
