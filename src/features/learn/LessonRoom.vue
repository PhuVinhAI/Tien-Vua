<script setup lang="ts">
import OpeningLesson from './OpeningLesson.vue'
import { nextTick, computed, ref, onMounted, onBeforeUnmount } from 'vue'
import Arena from '../duel/Arena.vue'
import WeatherBadge from '../duel/weather/WeatherBadge.vue'
import { beatName } from '../duel/ceremony'
import { labels } from '../duel/effects'
import { skillOf } from '../duel/match'
import { sides } from '../../domain/catalog'
import { scrollStage } from '../../domain/navigation'
import FullscreenButton from '../../ui/FullscreenButton.vue'
import Icon from '../../ui/Icon.vue'
import Modal from '../../ui/Modal.vue'
import { usePlayer, type Mode } from './player'
import type { Lesson } from './course'
import type { Progress } from './progress'

const { lesson, initialMode, progress, number, hasNext } = defineProps<{
  lesson: Lesson
  initialMode: Mode
  progress: Progress
  number: number
  hasNext: boolean
}>()
const emit = defineEmits<{ leave: []; next: [mode: Mode] }>()
const {
  player,
  match,
  rounds,
  round,
  demotedLanes,
  index,
  beat,
  practice,
  running,
  first,
  result,
  end,
  error,
  hints,
  frame,
  speed,
  annotation,
  command,
  change,
  previous,
  seek,
  next,
  toggle,
  pace,
  stop,
} = usePlayer(lesson, initialMode, progress)
const notes = ref(false)
const hasOpening = lesson.id === 'chot-doi'
const opening = ref(hasOpening && index.value === 0)
async function deploy(play: boolean) {
  scrollStage()
  opening.value = false
  await nextTick()
  if (play && !practice.value) toggle()
}
const { state: s } = player
const pending = computed(() => (s.value.pending ? skillOf(s.value.pending).name : ''))
const showOrder = computed(
  () => !round.value.title || (round.value.action.kind === 'move' && !demotedLanes.value.length),
)
const stage = computed(() => {
  if (frame.value)
    return (
      (beatName(frame.value) || labels[frame.value.fx]) +
      ' · ' +
      (beat.value + 1) +
      '/' +
      round.value.frames.length
    )
  if (result.value) return end.value ? (practice.value ? 'Đã thực hành' : 'Đã xem hết') : 'Kết quả'
  if (round.value.title) return round.value.title
  if (s.value.ask) return { block: 'Phản ứng', fork: 'Chọn đích', gift: 'Trao Lực' }[s.value.ask]
  return { open: 'Mở màn', pre: 'Trước cú chính', move: 'Cú chính', post: 'Sau cú chính' }[
    s.value.phase
  ]
})
const message = computed(() => {
  if (error.value) return error.value
  if (frame.value) return frame.value.text
  if (result.value) return round.value.note
  return practice.value ? round.value.goal : round.value.goal.replace('Chạm ', 'Khi tự tập, chạm ')
})
const detail = computed(() => {
  if (error.value) return hints.value ? round.value.hint : 'Thử lại trên sân hoặc bật chỉ dẫn.'
  if (frame.value) return annotation.value
  if (result.value) return showOrder.value ? command.value : ''
  if (round.value.title && showOrder.value && s.value.phase === 'move') return command.value
  if (!practice.value || hints.value) return round.value.hint
  return pending.value ? 'Đang chờ · ' + pending.value : command.value
})
function showNotes() {
  stop()
  notes.value = true
}
function switchMode() {
  change(practice.value ? 'watch' : 'practice')
  if (hasOpening && index.value === 0) opening.value = true
}
function restart() {
  seek(0, -1)
  opening.value = hasOpening
}
function key(e: KeyboardEvent) {
  if (opening.value) return
  if (e.metaKey || e.altKey || e.ctrlKey || e.repeat || document.querySelector('dialog[open]'))
    return
  if (!practice.value) {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      next()
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      previous()
    }
    if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault()
      toggle()
    }
  }
}
onMounted(() => window.addEventListener('keydown', key))
onBeforeUnmount(() => window.removeEventListener('keydown', key))
</script>
<template>
  <OpeningLesson
    v-if="opening"
    :match="match"
    :title="lesson.name"
    :practice="practice"
    @ready="deploy"
    @leave="emit('leave')"
  />
  <Arena v-else :match="match" :training="player">
    <template #crown="{ aim, hand, cancel, undo, canUndo }">
      <header class="battle-crown study-top">
        <div class="battle-tools">
          <button aria-label="Về lộ trình" title="Về lộ trình" @click="emit('leave')">
            <Icon name="learn" :size="22" />
            <span>Lộ trình</span>
          </button>
          <FullscreenButton />
          <button
            class="study-notes-shortcut"
            aria-label="Ghi chú bài học"
            title="Ghi chú bài học"
            @click="showNotes"
          >
            <Icon name="rules" />
          </button>
        </div>
        <button class="study-title" @click="showNotes">
          <span>
            Bài {{ number }} ·
            <span class="study-side">Bạn là {{ sides[match.me] }} ·</span>
            Lượt {{ s.turn }} {{ sides[s.who] }}
          </span>
          <strong>{{ lesson.name }}</strong>
        </button>
        <div class="battle-tools">
          <WeatherBadge :state="s" compact />
          <template v-if="aim || hand != null">
            <button v-if="canUndo" aria-label="Lùi một đích" @click="undo">
              <Icon name="back" />
            </button>
            <button aria-label="Hủy chọn" @click="cancel"><Icon name="close" :size="22" /></button>
          </template>
          <template v-else>
            <button aria-label="Tốc độ diễn biến" @click="pace">×{{ speed }}</button>
            <button aria-label="Học lại từ đầu" title="Học lại từ đầu" @click="restart">
              <Icon name="history" :size="20" />
            </button>
          </template>
        </div>
      </header>
    </template>
    <template #coach="{ cancel }">
      <section class="study-console" aria-label="Điều khiển bài học" @click.stop>
        <div class="study-line">
          <b>{{ practice ? 'Tự tập' : 'Xem mẫu' }} · {{ index + 1 }}/{{ rounds.length }}</b>
          <progress
            v-if="round.title"
            class="study-example-progress"
            :max="rounds.length"
            :value="index + 1"
            aria-label="Tiến độ bài học"
          />
          <div v-else class="study-track" aria-label="Các bước trong bài">
            <button
              v-for="(r, i) in rounds"
              :key="i"
              :aria-current="i === index ? 'step' : undefined"
              :aria-label="'Bước ' + (i + 1) + ' · ' + r.goal"
              :title="r.goal"
              :class="{ past: i < index || (i === index && result) }"
              :disabled="practice && i > progress.log.value.records[lesson.id].practiced"
              @click="
                () => {
                  cancel()
                  seek(i, -1)
                }
              "
            ></button>
          </div>
          <strong>{{ stage }}</strong>
        </div>
        <button
          class="study-note"
          :class="{ mistake: error, 'opening-note': hasOpening }"
          aria-live="polite"
          @click="showNotes"
        >
          <span>
            <b>{{ message }}</b>
            <small v-if="detail">{{ detail }}</small>
          </span>
          <Icon name="more" :size="18" />
        </button>
        <div class="study-controls">
          <button
            class="study-prev"
            aria-label="Lùi một nhịp"
            :disabled="first && !index"
            @click="
              () => {
                cancel()
                previous()
              }
            "
          >
            <Icon name="back" />
            <span>Lùi</span>
          </button>
          <template v-if="end">
            <button v-if="!practice" class="study-go" @click="switchMode">
              <Icon name="target" />
              Tự tập
            </button>
            <button
              v-else
              @click="
                () => {
                  switchMode()
                  restart()
                }
              "
            >
              <Icon name="eye" />
              Xem lại
            </button>
            <button
              :class="{ 'study-go': practice }"
              @click="hasNext ? emit('next', practice ? 'practice' : 'watch') : emit('leave')"
            >
              {{ hasNext ? 'Bài tiếp' : 'Lộ trình' }}
            </button>
          </template>
          <template v-else-if="practice && first">
            <button
              :aria-pressed="hints"
              @click="
                () => {
                  hints = !hints
                  error = ''
                }
              "
            >
              <Icon name="light" />
              {{ hints ? 'Tắt chỉ dẫn' : 'Bật chỉ dẫn' }}
            </button>
            <button
              @click="
                () => {
                  cancel()
                  switchMode()
                }
              "
            >
              <Icon name="eye" />
              Xem mẫu
            </button>
          </template>
          <template v-else-if="practice && result">
            <button @click="seek(index, -1)">Thử lại</button>
            <button class="study-go" @click="next">Bước tiếp</button>
          </template>
          <template v-else>
            <button class="study-go" @click="toggle">
              <Icon :name="running ? 'hold' : 'resume'" :size="16" />
              {{ running ? 'Tạm dừng' : frame ? 'Phát tiếp' : 'Phát liên tục' }}
            </button>
            <button class="study-beat" @click="next">
              <Icon name="step" :size="16" />
              Từng bước
            </button>
            <button v-if="!practice" class="study-try" aria-label="Tự tập" @click="switchMode">
              <Icon name="target" :size="17" />
              <span>Tự tập</span>
            </button>
          </template>
        </div>
      </section>
    </template>
  </Arena>
  <Modal v-if="notes" :title="'Bài ' + number + ' · ' + lesson.name" @close="notes = false">
    <h3>{{ lesson.objective }}</h3>
    <template v-if="lesson.overview">
      <p v-for="rule in lesson.overview" :key="rule">{{ rule }}</p>
    </template>
    <p v-else>
      Bạn là phe {{ sides[match.me] }}. Đối thủ đi theo kịch bản của bài này. Các nước đi và phản
      ứng đều dùng luật Đấu máy.
    </p>
    <div class="hint">
      <b>
        {{ stage }}
        <template v-if="showOrder">· {{ command }}</template>
      </b>
      <p>{{ message }}</p>
      <p v-if="detail">{{ detail }}</p>
    </div>
    <p v-if="round.title">Chọn một bước dưới đây để xem lại diễn biến trên sân.</p>
    <p v-else-if="practice">
      Chạm mặt cầu để ra lệnh và chạm bảng tên để đọc chiêu. Khi chỉ có một đích, sân chọn sẵn. Đi
      sai không mất Lực hay Ấn.
    </p>
    <p v-else>
      Phát liên tục để xem cả bài. Từng bước dừng tại mỗi chuyển động, lần lộ, thay đổi Lực và Ấn.
      Chạm một đoạn trên thanh tiến độ để quay về đầu bước đó.
    </p>
    <div class="study-outline">
      <details v-for="(r, i) in rounds" :key="i" :open="i === index">
        <summary>Bước {{ i + 1 }} · {{ r.title ?? r.goal }}</summary>
        <p v-if="r.title">{{ r.goal }}</p>
        <p>{{ r.hint }}</p>
        <p>{{ r.note }}</p>
        <button
          class="sm"
          @click="
            () => {
              notes = false
              change('watch')
              seek(i, -1)
            }
          "
        >
          {{ lesson.steps[i].example ? 'Xem thế này' : 'Xem bước này' }}
        </button>
      </details>
    </div>
    <button class="primary" @click="notes = false">Về sân</button>
  </Modal>
</template>
