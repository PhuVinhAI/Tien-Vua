<script setup lang="ts">
import { scrollStage, stageY } from '../domain/navigation'
import { computed, ref, nextTick, onMounted, onBeforeUnmount, watch, watchPostEffect } from 'vue'
import { course, chapters } from '../features/learn'
import { useProgress } from '../features/learn/progress'
import type { Mode } from '../features/learn/player'
import { lessonHints, type CourseLesson, type GuideLesson } from '../features/learn/course'
import BoardGuide from '../features/learn/BoardGuide.vue'
import LessonRoom from '../features/learn/LessonRoom.vue'
import Icon from '../ui/Icon.vue'
import Finder from '../ui/Finder.vue'
import { searchable } from '../domain/catalog'
import { E, list } from '../features/duel/match'
import { go, lessonId } from '../domain/navigation'
import '../css/learn.css'
const progress = useProgress(),
  { log, saved } = progress
const record = (l: CourseLesson) => log.value.records[l.id]
const done = (l: CourseLesson) =>
  (l.kind === 'guide' ? record(l).guideStep : record(l).practiced) === l.steps.length
function guideLabel(l: GuideLesson) {
  if (done(l)) return 'Xem lại'
  return record(l).guideStep ? 'Xem tiếp' : 'Xem sân'
}
const finished = computed(() => course.filter(done).length)
function nextChapter() {
  chapter.value++
  scrollStage()
}
const nextLesson = computed(
  () =>
    course.find((l) => l.id === log.value.last && !done(l)) ??
    course.find((l) => !done(l)) ??
    course[0],
)
const current = computed(() => course.find((l) => l.id === lessonId.value))
const following = computed(() => current.value && course[course.indexOf(current.value) + 1])
const initialMode = ref<Mode>('watch')
const chapterIndex = (l: CourseLesson) => chapters.findIndex((c) => c.lessons.includes(l))
const chapter = ref(chapterIndex(current.value ?? nextLesson.value))
const selected = computed(() => chapters[chapter.value])
const query = ref('')
const number = (l: CourseLesson) => chapters[chapterIndex(l)].lessons.indexOf(l) + 1
watch(
  lessonId,
  (id) => {
    if (id && !current.value) go('learn')
  },
  { immediate: true },
)
const focusLesson = ref('')
const aim = computed(
  () =>
    selected.value.lessons.find((l) => l.id === focusLesson.value) ??
    (selected.value.lessons.includes(nextLesson.value)
      ? nextLesson.value
      : (selected.value.lessons.find((l) => !done(l)) ?? selected.value.lessons[0])),
)
const rail = ref<HTMLElement>()
watchPostEffect(() => {
  const el = rail.value,
    btn = el?.children[chapter.value] as HTMLElement | undefined
  if (!el || !btn || query.value.trim() || el.scrollWidth <= el.clientWidth) return
  el.scrollLeft +=
    btn.getBoundingClientRect().left -
    el.getBoundingClientRect().left -
    (el.clientWidth - btn.offsetWidth) / 2
})
const matching = searchable(
  () => course,
  (l) =>
    [
      l.name,
      l.objective,
      ...(l.kind === 'guide'
        ? l.steps.flatMap((s) => [s.title, s.text])
        : [lessonHints(l), ...l.steps.flatMap((s) => [s.title, s.goal, s.note])]),
      ...[l.setup.p ?? 'XP', l.setup.q ?? 'LT'].flatMap((t) =>
        (Array.isArray(t) ? t : list(t)).map((i) => E.cards[i].name),
      ),
    ].join(' '),
  () => query.value,
)
const rows = computed(() => (query.value.trim() ? matching.value : selected.value.lessons))
let scrollY = 0
function pickLesson(l: CourseLesson) {
  if (query.value.trim()) return open(l)
  focusLesson.value = l.id
  void nextTick(() =>
    document.querySelector('.study-banner')?.scrollIntoView?.({ block: 'nearest' }),
  )
}
function open(l: CourseLesson, mode: Mode = 'watch') {
  if (!current.value) scrollY = stageY()
  focusLesson.value = l.id
  initialMode.value = mode
  go('learn', false, l.id)
  chapter.value = chapterIndex(l)
  scrollStage()
}
function openNext(mode: Mode = 'watch') {
  if (following.value) open(following.value, mode)
}
function leave() {
  if (current.value) chapter.value = chapterIndex(current.value)
  go('learn')
  nextTick(() => scrollStage(scrollY))
}
function key(e: KeyboardEvent) {
  if (
    current.value &&
    e.key === 'Escape' &&
    !document.querySelector('dialog[open],.field-pop,.dd-aim')
  )
    leave()
}
onMounted(() => window.addEventListener('keydown', key))
onBeforeUnmount(() => window.removeEventListener('keydown', key))
</script>
<template>
  <BoardGuide
    v-if="current?.kind === 'guide'"
    :key="'guide-' + current.id"
    :lesson="current"
    :number="number(current)"
    :has-next="!!following"
    :progress="progress"
    @leave="leave"
    @next="openNext()"
  />
  <LessonRoom
    v-else-if="current"
    :key="current.id"
    :lesson="current"
    :number="number(current)"
    :has-next="!!following"
    :initial-mode="initialMode"
    :progress="progress"
    @leave="leave"
    @next="openNext"
  />
  <div v-else class="academy">
    <div class="study-heading">
      <h2>Hành trình luyện cờ</h2>

      <div class="study-score">
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <circle cx="18" cy="18" r="15" />
          <circle
            cx="18"
            cy="18"
            r="15"
            pathLength="100"
            :stroke-dasharray="(finished / course.length) * 100 + ' 100'"
          />
          <path d="M9 14l5 3 4-6 4 6 5-3-3 9H12z" />
        </svg>
        <span>
          <b>{{ finished }} / {{ course.length }}</b>
          bài đã hoàn thành
        </span>
      </div>
    </div>
    <div class="study-layout">
      <aside>
        <h2>Lộ trình</h2>
        <div ref="rail" class="study-chapters" aria-label="Chọn chương">
          <button
            v-for="(c, i) in chapters"
            :key="c.name"
            :aria-pressed="i === chapter && !query.trim()"
            @click="
              () => {
                chapter = i
                query = ''
              }
            "
          >
            <Icon :name="c.icon" :size="21" />
            <span>
              <small>Chương {{ i + 1 }}</small>
              <strong>{{ c.name }}</strong>
            </span>
            <b>{{ c.lessons.filter(done).length }}/{{ c.lessons.length }}</b>
          </button>
        </div>
        <p v-if="!saved" role="status">
          Trình duyệt chưa lưu được tiến độ. Bạn vẫn có thể học tiếp trong lần mở này.
        </p>
        <p v-else class="study-local">
          <Icon name="save" :size="16" />
          Tiến độ lưu trên thiết bị này.
        </p>
      </aside>
      <div>
        <section v-if="!query.trim()" class="study-banner">
          <svg class="study-art" viewBox="0 0 380 220" aria-hidden="true">
            <defs>
              <linearGradient id="course-cliff" x2="0" y2="1">
                <stop stop-color="#396583" />
                <stop offset="1" stop-color="#0e2543" />
              </linearGradient>
              <linearGradient id="course-road" x2="0" y2="1">
                <stop stop-color="#e1be76" />
                <stop offset="1" stop-color="#93643e" />
              </linearGradient>
              <g id="course-man" stroke="#302b21" stroke-width="2">
                <ellipse cx="0" cy="0" rx="27" ry="9" fill="#102425" />
                <ellipse cx="0" cy="-5" rx="24" ry="8" fill="#e5be79" />
                <path d="M-21-6Q-9-20-14-38H14Q9-20 21-6Q0 3-21-6" fill="url(#course-road)" />
                <path d="m-22-49 22-12 22 12v24L0-13l-22-12Z" fill="url(#course-road)" />
                <path d="m-18-47 18-10 18 10v20L0-17l-18-10Z" fill="#113960" stroke="#f6dfa1" />
                <path d="m-11-41 6 5 5-9 5 9 6-5-3 13H-8z" stroke="none" fill="#ffe2a0" />
              </g>
            </defs>
            <circle cx="242" cy="86" r="71" fill="#d6b873" opacity=".27" />
            <circle cx="242" cy="86" r="77" fill="none" stroke="#fce2a1" opacity=".45" />
            <path
              d="m0 119 48-27 22 7 61-64 14 12 8-5 38 49 32-24 26 28 50-51 18 12 28-33 35 22v175H0Z"
              fill="url(#course-cliff)"
            />
            <path d="m0 103 61-21 52 59 36-23 44 36L289 84l18 9 73-62v189H0Z" fill="#0b2038" />
            <g fill="none" stroke="#fff1be" stroke-linecap="round" opacity=".6">
              <path
                d="M60 63h67m-22-6h49m128 18h64m-14 6h39M199 39q6-4 11 1 4-6 11-6M222 53q5-4 8 0 3-4 8-4"
              />
            </g>
            <g
              transform="matrix(1 .18 -.96 .55 174 91)"
              stroke="#ebc886"
              stroke-width="1.6"
              fill="#78503a"
            >
              <rect x="-5" y="0" width="235" height="182" rx="6" fill="#402e29" />
              <g v-for="r in 4" :key="r">
                <rect
                  v-for="c in 5"
                  :key="c"
                  :x="(c - 1) * 45"
                  :y="6 + (r - 1) * 43"
                  width="42"
                  height="39"
                  rx="3"
                  :fill="['#906138', '#4c8c7b', '#345779', '#87515b'][(r + c + chapter) % 4]"
                />
              </g>
            </g>
            <use href="#course-man" transform="translate(293 133) scale(.78)" />
            <use href="#course-man" transform="translate(179 169) scale(1.24)" />
            <use href="#course-man" transform="translate(89 191) scale(.95)" />
          </svg>
          <div>
            <b>
              {{
                finished === course.length
                  ? 'Ôn tập'
                  : log.last === aim.id
                    ? 'Đang học'
                    : 'Chương ' + (chapter + 1)
              }}
              · Bài {{ number(aim) }} / {{ selected.lessons.length }}
            </b>
            <h2>{{ aim.name }}</h2>
            <p>{{ aim.objective }}</p>
            <div class="row">
              <button class="accent" @click="open(aim)">
                <Icon name="resume" :size="16" />
                {{
                  aim.kind === 'guide'
                    ? guideLabel(aim)
                    : record(aim).watchStep
                      ? 'Xem tiếp'
                      : 'Xem trên sân'
                }}
              </button>
              <button v-if="aim.kind !== 'guide'" class="onink" @click="open(aim, 'practice')">
                <Icon name="target" :size="17" />
                {{ record(aim).practiced && !done(aim) ? 'Tập tiếp' : 'Tự tập' }}
              </button>
            </div>
          </div>
        </section>
        <div class="study-index">
          <h2>{{ query.trim() ? 'Kết quả · ' + rows.length : selected.name }}</h2>
          <Finder v-model="query" label="Tìm luật, quân hoặc chiêu" />
        </div>
        <div class="study-list" :class="{ 'quest-line': !query.trim() }">
          <article
            v-for="l in rows"
            :key="l.id"
            :class="{ 'study-marked': !query.trim() && l.id === aim.id }"
          >
            <button
              class="study-open"
              :aria-pressed="query.trim() ? undefined : l.id === aim.id"
              @click="pickLesson(l)"
            >
              <span class="study-n" :class="{ complete: done(l) }">
                <Icon v-if="done(l)" name="check" />
                {{ number(l) }}
              </span>
              <span class="study-label">
                <strong>{{ l.name }}</strong>
                <span>{{ l.objective }}</span>
                <small v-if="l.kind === 'guide'">
                  {{ l.steps.length }} mục ·
                  {{ done(l) ? 'Đã xem' : record(l).guideStep ? 'Đang xem' : 'Nhận diện sân' }}
                </small>
                <small v-else>
                  <template v-if="query.trim()">{{ chapters[chapterIndex(l)].name }} ·</template>
                  {{ l.steps.length }} bước ·
                  {{
                    done(l)
                      ? 'Đã thực hành'
                      : record(l).practiced
                        ? 'Đã tập ' + record(l).practiced + '/' + l.steps.length
                        : record(l).seen
                          ? 'Đã xem'
                          : record(l).watchStep
                            ? 'Đang xem'
                            : 'Xem mẫu'
                  }}
                </small>
              </span>
              <Icon name="resume" :size="16" />
            </button>
            <button
              v-if="l.kind === 'guide'"
              class="study-train"
              :aria-label="'Xem sân · ' + l.name"
              @click="open(l)"
            >
              <Icon name="eye" />
              {{ guideLabel(l) }}
            </button>
            <button
              v-else
              class="study-train"
              :aria-label="'Tự tập · ' + l.name"
              @click="open(l, 'practice')"
            >
              <Icon name="target" />
              {{ done(l) ? 'Tập lại' : record(l).practiced ? 'Tập tiếp' : 'Tự tập' }}
            </button>
          </article>
          <div v-if="!rows.length" class="empty">
            Chưa có bài phù hợp.
            <button @click="query = ''">Xóa tìm kiếm</button>
          </div>
        </div>
        <div class="study-bottom">
          <button v-if="!query && chapter + 1 < chapters.length" @click="nextChapter">
            Chương tiếp · {{ chapters[chapter + 1].name }}
          </button>
          <button @click="go('duel')">
            <Icon name="duel" />
            Đấu máy
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
