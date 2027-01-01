<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import FullscreenButton from '../../ui/FullscreenButton.vue'
import Icon from '../../ui/Icon.vue'
import Arena from '../duel/Arena.vue'
import WeatherBadge from '../duel/weather/WeatherBadge.vue'
import { provideCourt } from '../duel/useCourt'
import { studyMatch, type GuideLesson } from './course'
import type { Progress } from './progress'

const { lesson, number, hasNext, progress } = defineProps<{
  lesson: GuideLesson
  number: number
  hasNext: boolean
  progress: Progress
}>()
const emit = defineEmits<{ leave: []; next: [] }>()
provideCourt(true)
const match = studyMatch(lesson)
const count = lesson.steps.length
const record = progress.log.value.records[lesson.id]
const savedStep = record.guideStep ?? 0
const index = ref(savedStep < count ? savedStep : 0)
const topic = computed(() => lesson.steps[index.value])
const last = computed(() => index.value === count - 1)

function show(indexToShow: number) {
  index.value = indexToShow
  if (record.guideStep !== count) progress.update(lesson.id, { guideStep: indexToShow })
}
function advance() {
  if (last.value) {
    progress.update(lesson.id, { guideStep: count })
    if (hasNext) emit('next')
    else emit('leave')
    return
  }
  show(index.value + 1)
}

onMounted(() => progress.update(lesson.id, {}))
</script>

<template>
  <Arena :match="match" :guide="topic.cue">
    <template #crown>
      <header class="battle-crown study-top">
        <div class="battle-tools">
          <button type="button" aria-label="Về lộ trình" title="Về lộ trình" @click="emit('leave')">
            <Icon name="learn" :size="22" />
            <span>Lộ trình</span>
          </button>
          <FullscreenButton />
        </div>
        <h2 class="board-guide-title">{{ lesson.name }}</h2>
        <div class="battle-tools">
          <WeatherBadge :state="match.s" :highlight="topic.cue.area === 'weather'" compact />
          <button
            type="button"
            aria-label="Xem từ đầu"
            title="Xem từ đầu"
            :disabled="index === 0"
            @click="show(0)"
          >
            <Icon name="history" :size="20" />
          </button>
        </div>
      </header>
    </template>
    <template #coach>
      <section class="study-console board-guide" aria-label="Chỉ dẫn trên sân" @click.stop>
        <div class="study-line">
          <b>Bài {{ number }} · {{ index + 1 }}/{{ count }}</b>
          <progress :max="count" :value="index + 1" aria-label="Tiến độ xem sân" />
        </div>
        <p class="board-guide-copy" aria-live="polite" aria-atomic="true">
          <strong>{{ topic.title }}</strong>
          <span>{{ topic.text }}</span>
        </p>
        <div class="study-controls">
          <button
            type="button"
            aria-label="Mục trước"
            :disabled="index === 0"
            @click="show(index - 1)"
          >
            <Icon name="back" :size="17" />
            Lùi
          </button>
          <button type="button" class="study-go" @click="advance">
            {{ last ? (hasNext ? 'Bài tiếp' : 'Xong') : 'Mục tiếp' }}
            <Icon name="next" :size="17" />
          </button>
        </div>
      </section>
    </template>
  </Arena>
</template>

<style scoped>
.board-guide-title {
  color: var(--guild);
  font: 700 clamp(15px, 2.7vw, 24px) / 1.18 var(--serif);
  text-align: center;
  text-wrap: balance;
}
.study-console.board-guide {
  grid-template-columns: minmax(0, 1fr) max-content;
  grid-template-rows: auto auto;
  gap: 5px 14px;
  padding-block: 6px 8px;
}
.board-guide progress {
  flex: 1;
  height: 9px;
  accent-color: var(--brass);
}
.board-guide-copy {
  display: grid;
  gap: 2px;
  color: #d6e6f3;
  font-size: 14px;
  line-height: 1.28;
}
.board-guide-copy strong {
  color: var(--guild);
  font-size: 16px;
}
@media (max-width: 530px) {
  .study-console.board-guide {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto;
    gap: 4px;
  }
  .board-guide .study-controls {
    justify-content: space-between;
  }
  .board-guide-copy {
    font-size: 13px;
  }
}
</style>
