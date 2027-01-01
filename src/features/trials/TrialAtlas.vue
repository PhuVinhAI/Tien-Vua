<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import atlas from '../../assets/thi-luyen-dai.svg'
import victory from '../../assets/trial-victory.svg'
import bossVictory from '../../assets/trial-victory-boss.svg'
import {
  summit,
  trialEncounters,
  trialOpen,
  trialRegions,
  type TrialEncounter,
  type TrialId,
} from '../../core/trials/encounters'
import Icon from '../../ui/Icon.vue'
import Modal from '../../ui/Modal.vue'
import Relic from '../../ui/Relic.vue'
import { useTreeCamera } from '../../ui/useTreeCamera'
import TrialDetail from './TrialDetail.vue'
import { victories } from './progress'

const p = defineProps<{ selected: TrialEncounter; resume: boolean }>()
const emit = defineEmits<{ select: [TrialId]; enter: []; exit: [] }>()
const query =
  typeof matchMedia === 'function' ? matchMedia('(max-width: 780px), (pointer: coarse)') : undefined
const compact = ref(query?.matches ?? false)
const detail = ref(false)
const inspector = ref<HTMLElement>()
const won = computed(() => new Set(victories.value))
const total = trialEncounters.length
function resize() {
  compact.value = query?.matches ?? false
}
onMounted(() => {
  query?.addEventListener('change', resize)
  host.value?.focus({ preventScroll: true })
})
onBeforeUnmount(() => query?.removeEventListener('change', resize))

const coordinates: Record<TrialId, [number, number]> = {
  'don-may': [355, 1240],
  'doc-lenh': [486, 1150],
  'xe-hang': [622, 1205],
  'giu-ben': [756, 1088],
  'song-kich': [548, 1350],
  'bam-vo': [854, 1235],
  'doc-sac': [773, 928],
  'keo-trieu': [657, 818],
  'doi-trieu': [781, 668],
  'bon-ky': [963, 647],
  'che-co': [489, 891],
  'song-nguoc': [492, 665],
  'nghenh-tien': [1077, 533],
  'tiep-vo': [1238, 489],
  'trieu-tien': [1389, 413],
  'chu-van-mon': [1554, 296],
  'dong-sac': [1160, 363],
  'doi-duong': [1463, 578],
}
const regions = [
  { ...trialRegions[0], x: 308, y: 1053, anchor: 'don-may' },
  { ...trialRegions[1], x: 645, y: 523, anchor: 'doc-sac' },
  { ...trialRegions[2], x: 1455, y: 172, anchor: summit },
] as const
const layout = computed(() => ({
  width: 1800,
  height: 1450,
  points: trialEncounters.map(({ id }) => ({ id, x: coordinates[id][0], y: coordinates[id][1] })),
}))
const { host, fit, center, placeWithRoom, focus, zoom, start, drag, end, guard, key, wheel } =
  useTreeCamera(layout, () => p.selected.id, true)

const ways = trialEncounters.flatMap((trial) => {
  if (!trial.after) return []
  const [x, y] = coordinates[trial.after]
  const [toX, toY] = coordinates[trial.id]
  const midX = (x + toX) / 2
  const midY = (y + toY) / 2
  return [
    {
      trial,
      d:
        Math.abs(toX - x) >= Math.abs(toY - y)
          ? `M${x} ${y}C${midX} ${y} ${midX} ${toY} ${toX} ${toY}`
          : `M${x} ${y}C${x} ${midY} ${toX} ${midY} ${toX} ${toY}`,
    },
  ]
})
async function select(id: TrialId) {
  emit('select', id)
  detail.value = true
  if (compact.value) return
  await nextTick()
  const panel = inspector.value
  if (panel && p.selected.id === id)
    placeWithRoom(id, panel.offsetWidth / 2 + 14, panel.offsetHeight + 90, 82)
}
function enter() {
  detail.value = false
  emit('enter')
}
function jump(id: TrialId) {
  detail.value = false
  center(id)
}
function overview() {
  detail.value = false
  fit()
}
function backdropKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && detail.value && !compact.value) detail.value = false
}
let lastTouch: HTMLButtonElement | undefined
let touchAt = 0
let trialTouch: { pointer: number; button: HTMLButtonElement } | undefined
const isTouch = (event: PointerEvent) => event.pointerType === 'touch' && event.isPrimary
function beginGesture(event: PointerEvent) {
  start(event)
  if (!isTouch(event)) return
  const button = (event.target as Element).closest<HTMLButtonElement>('button[data-trial]')
  trialTouch = button ? { pointer: event.pointerId, button } : undefined
}
function activateTouch(button: HTMLButtonElement) {
  lastTouch = button
  touchAt = performance.now()
  // Some browsers skip the click following a touch right after panning.
  button.click()
}
function tapControl(event: PointerEvent) {
  if (!isTouch(event)) return
  const button = (event.target as Element).closest<HTMLButtonElement>('button[data-trial-control]')
  if (button) activateTouch(button)
}
function release(event: PointerEvent) {
  const completed = end(event)
  if (trialTouch?.pointer !== event.pointerId) return
  const { button } = trialTouch
  trialTouch = undefined
  if (completed) activateTouch(button)
}
function filterTouchClick(event: MouseEvent) {
  if (
    event.detail &&
    lastTouch &&
    performance.now() - touchAt < 600 &&
    (event.target as Element).closest('button') === lastTouch
  ) {
    event.preventDefault()
    event.stopPropagation()
  }
}
</script>

<template>
  <Teleport to="body">
    <section
      class="trial-atlas"
      :class="{ 'trial-compact': compact }"
      aria-label="Thí Luyện Đài"
      @keydown="backdropKey"
      @pointerup="tapControl"
      @click.capture="filterTouchClick"
    >
      <section
        ref="host"
        class="trial-viewport"
        aria-label="Không gian 2D Thí Luyện Đài"
        tabindex="0"
        @pointerdown="beginGesture"
        @pointermove="drag"
        @pointerup="release"
        @pointercancel="release"
        @lostpointercapture="release"
        @click.capture="guard"
        @click="detail = false"
        @wheel.prevent="wheel"
        @keydown="key"
      >
        <div class="trial-sky" aria-hidden="true"></div>
        <div ref="plane" class="trial-plane">
          <svg
            class="trial-art"
            :viewBox="'0 0 ' + layout.width + ' ' + layout.height"
            :style="{ width: layout.width / 10 + '%', height: layout.height / 10 + '%' }"
            aria-hidden="true"
          >
            <image :href="atlas" :width="layout.width" :height="layout.height" />
            <g
              v-for="{ trial, d } in ways"
              :key="trial.id"
              class="trial-way"
              :class="{
                lit: trialOpen(trial, victories),
                cleared: won.has(trial.id),
                branch: trial.kind === 'side',
              }"
            >
              <path :d="d" class="trial-way-shadow" />
              <path :d="d" class="trial-way-stroke" />
            </g>
          </svg>
          <div
            v-for="{ id, name, x, y, symbol } in regions"
            :key="id"
            class="trial-region"
            :data-region="id"
            :style="{ left: x / 10 + '%', top: y / 10 + '%' }"
          >
            <Relic :name="symbol" />
            <h2>{{ name }}</h2>
          </div>
          <button
            v-for="trial in trialEncounters"
            :key="trial.id"
            type="button"
            class="trial-stop"
            :data-trial="trial.id"
            :data-kind="trial.kind"
            :data-status="
              won.has(trial.id) ? 'won' : trialOpen(trial, victories) ? 'open' : 'locked'
            "
            :style="{
              left: coordinates[trial.id][0] / 10 + '%',
              top: coordinates[trial.id][1] / 10 + '%',
            }"
            :aria-pressed="selected.id === trial.id"
            :aria-expanded="detail && selected.id === trial.id"
            :aria-label="
              trial.title +
              (won.has(trial.id)
                ? ' · Đã thắng'
                : trialOpen(trial, victories)
                  ? ''
                  : ' · Đang khóa')
            "
            @focus="focus(trial.id)"
            @click.stop="select(trial.id)"
          >
            <span class="trial-marker">
              <img
                v-if="won.has(trial.id)"
                class="trial-victory"
                :src="trial.kind === 'boss' ? bossVictory : victory"
                :data-seal="trial.kind === 'boss' ? 'boss' : 'stage'"
                alt=""
                draggable="false"
              />
              <template v-else>
                <svg viewBox="0 0 64 64" class="trial-ring" aria-hidden="true" fill="none">
                  <circle cx="32" cy="32" r="27" />
                  <circle cx="32" cy="32" r="22" stroke-dasharray="1 3" opacity=".56" />
                  <path
                    v-for="angle in [0, 90, 180, 270]"
                    :key="angle"
                    d="m32 0 4 5-4 5-4-5Z"
                    :transform="'rotate(' + angle + ' 32 32)'"
                    fill="currentColor"
                  />
                </svg>
                <Icon
                  :name="
                    !trialOpen(trial, victories)
                      ? 'lock'
                      : trial.kind === 'boss'
                        ? 'king'
                        : trial.kind === 'side'
                          ? 'tree'
                          : 'duel'
                  "
                  :size="23"
                />
              </template>
            </span>
            <span class="trial-stop-name">{{ trial.title }}</span>
          </button>
          <div
            v-if="!compact && detail"
            :key="selected.id"
            class="trial-anchor"
            :style="{
              left: coordinates[selected.id][0] / 10 + '%',
              top: coordinates[selected.id][1] / 10 + '%',
            }"
            @pointerdown.stop
            @click.stop
            @wheel.stop
          >
            <aside ref="inspector" class="trial-inspector">
              <TrialDetail
                :encounter="selected"
                :resume="resume"
                @enter="enter"
                @close="detail = false"
              />
            </aside>
          </div>
        </div>
      </section>

      <header class="trial-hud">
        <button
          type="button"
          class="trial-back"
          data-trial-control
          aria-label="Về bản đồ Vân Hải"
          @click="$emit('exit')"
        >
          <Icon name="back" />
          <span>Vân Hải</span>
        </button>
        <div class="trial-name">
          <Relic name="trials" />
          <h1>Thí Luyện Đài</h1>
        </div>
        <div class="trial-progress van-hai-plaque" aria-live="polite">
          <Icon :name="won.has(summit) ? 'king' : 'check'" :size="18" />
          <b>{{ victories.length }} / {{ total }}</b>
        </div>
      </header>
      <nav class="trial-regions" aria-label="Đi tới vùng">
        <button
          v-for="region in regions"
          :key="region.id"
          data-trial-control
          @click="jump(region.anchor)"
        >
          <Relic :name="region.symbol" />
          <span>{{ region.name }}</span>
        </button>
      </nav>
      <div class="trial-camera" role="group" aria-label="Điều khiển bản đồ">
        <button aria-label="Phóng to" title="Phóng to" data-trial-control @click="zoom(1.25)">
          <Icon name="plus" />
        </button>
        <output ref="readout" aria-label="Mức thu phóng"></output>
        <button aria-label="Thu nhỏ" title="Thu nhỏ" data-trial-control @click="zoom(0.8)">
          <Icon name="minus" />
        </button>
        <button aria-label="Toàn cảnh" title="Toàn cảnh" data-trial-control @click="overview">
          <Icon name="world" />
        </button>
      </div>

      <Modal v-if="compact && detail" :title="selected.title" bottom-sheet @close="detail = false">
        <TrialDetail :encounter="selected" :resume="resume" in-dialog @enter="enter" />
      </Modal>
    </section>
  </Teleport>
</template>

<style scoped>
.trial-atlas {
  position: fixed;
  z-index: 9;
  inset: 0;
  overflow: hidden;
  background: #081831;
  color: #fce4b3;
}
.trial-viewport {
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: none;
  overscroll-behavior: none;
  cursor: grab;
  user-select: none;
}
.trial-viewport.panning,
.trial-viewport.panning button {
  cursor: grabbing;
}
.trial-sky {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(180deg, #0615280d 4%, #0a284c46 36%, #102a447a 68%, #08172ccb),
    url('../../assets/van-hai.svg') center / cover no-repeat;
}
.trial-plane {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  will-change: transform;
}
.trial-art {
  position: absolute;
  left: 0;
  top: 0;
  overflow: visible;
  pointer-events: none;
}
.trial-way {
  fill: none;
  stroke: #92abad;
  stroke-width: 3;
  stroke-opacity: 0.55;
}
.trial-way .trial-way-shadow {
  stroke: #0c1e37;
  stroke-opacity: 0.86;
  stroke-width: 9;
}
.trial-way.branch .trial-way-stroke {
  stroke-dasharray: 5 7;
}
.trial-way.lit {
  stroke: #ffcf84;
  stroke-opacity: 0.95;
}
.trial-way.cleared {
  stroke: #89e8cc;
  stroke-opacity: 1;
}
.trial-region {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
  pointer-events: none;
  padding: 4px 21px 5px 17px;
  background: url('../../assets/tablet.svg') center / 100% 100% no-repeat;
  color: #ffe0a4;
  text-shadow: 0 2px 4px #010915;
}
.trial-region .relic {
  width: 32px;
  height: 32px;
}
.trial-region h2 {
  margin: 0;
  font-size: 21px;
  color: inherit;
}
button.trial-stop {
  position: absolute;
  transform: translate(-50%, -26px);
  display: grid;
  justify-items: center;
  gap: 2px;
  width: max-content;
  max-width: 138px;
  padding: 0;
  color: #ffebc9;
  background: transparent;
  border: 0;
  box-shadow: none;
  text-shadow: 0 1px 3px #010913;
  touch-action: none;
}
.trial-marker {
  position: relative;
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  color: #ffda9b;
  background: radial-gradient(circle at 40% 30%, #3a7282, #101f3c 73%);
  box-shadow:
    0 0 0 3px #081b32c9,
    0 2px 9px #020b20a6;
}
.trial-marker .trial-ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.trial-stop[data-kind='boss'] .trial-marker {
  background: radial-gradient(circle at 40% 30%, #526b69, #152540 73%);
}
.trial-stop[data-status='locked'] .trial-marker {
  color: #9eb3c2;
  background: #1b304a;
}
.trial-stop[aria-pressed='true'] .trial-marker {
  box-shadow:
    0 0 0 3px #dca76b73,
    0 0 24px #efc66e95;
}
.trial-stop:hover .trial-marker,
.trial-stop:focus-visible .trial-marker {
  outline: 2px solid #fff0ba;
  outline-offset: 3px;
}
.trial-stop[data-status='won'] .trial-marker {
  background: none;
  box-shadow: none;
}
.trial-victory {
  display: block;
  width: 111%;
  height: 111%;
  max-width: none;
  pointer-events: none;
  filter: drop-shadow(0 3px 2px #040d1f) drop-shadow(0 0 5px #65deb691);
}
.trial-stop[data-kind='boss'] .trial-victory {
  width: 127%;
  height: 115%;
  filter: drop-shadow(0 3px 2px #040d1f) drop-shadow(0 0 5px #f2c16a9c);
}
.trial-stop[data-status='won'][aria-pressed='true'] .trial-victory {
  filter: drop-shadow(0 3px 2px #040d1f) drop-shadow(0 0 7px #ffe2a4);
}
.trial-stop-name {
  padding: 4px 11px;
  background: url('../../assets/tablet.svg') center / 100% 100% no-repeat;
  color: inherit;
  font-size: 13px;
  line-height: 1.15;
  text-align: center;
}
.trial-stop:is([aria-pressed='true'], :hover, :focus-visible) .trial-stop-name {
  background-image: url('../../assets/tablet-gold.svg');
  color: #422618;
  text-shadow: 0 1px #f9dfa3;
}
.trial-hud {
  position: absolute;
  inset: 0 0 auto;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: start;
  gap: 12px;
  padding: env(safe-area-inset-top) max(12px, env(safe-area-inset-right)) 13px
    max(12px, env(safe-area-inset-left));
  background: linear-gradient(#020918a6, transparent);
  border: 0;
  box-shadow: none;
  pointer-events: none;
}
.trial-name {
  display: flex;
  gap: 7px;
  align-items: center;
  justify-content: center;
  width: clamp(220px, 40vw, 480px);
  height: clamp(49px, 8vh, 76px);
  padding: 0 12px 0.55em;
  background: url('../../assets/mantle.svg') center / 100% 100% no-repeat;
  color: #ffe2a0;
  filter: drop-shadow(0 5px 5px #040d26a6);
}
.trial-name h1 {
  white-space: nowrap;
  margin: 0;
  color: inherit;
  font-size: clamp(17px, 3vw, 29px);
  text-shadow: 0 2px 4px #040c20;
}
.trial-name .relic {
  width: 34px;
  height: 34px;
}
.trial-atlas :is(.trial-back, .trial-regions button, .trial-camera button) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  color: #ffe4aa;
  border: 1px solid #ddae69;
  border-radius: 999px;
  background: linear-gradient(#183950, #091730);
  box-shadow:
    inset 0 0 0 3px #051326,
    0 3px 5px #04112a66;
}
.trial-atlas
  :is(.trial-back, .trial-regions button, .trial-camera button):is(:hover, :focus-visible) {
  background: #225065;
  color: #fff4cc;
  border-color: #fff4bb;
}
.trial-back {
  justify-self: start;
  pointer-events: auto;
  margin-top: 10px;
  white-space: nowrap;
}
.trial-progress {
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 41px;
  margin-top: 11px;
  padding: 0 13px;
  color: #ffe4aa;
  white-space: nowrap;
}
.trial-regions,
.trial-camera {
  position: absolute;
  bottom: max(16px, env(safe-area-inset-bottom));
  display: flex;
  gap: 7px;
  align-items: center;
}
.trial-regions {
  left: max(16px, env(safe-area-inset-left));
}
.trial-regions .relic {
  width: 26px;
  height: 26px;
}
.trial-camera {
  right: max(16px, env(safe-area-inset-right));
}
.trial-camera button {
  min-width: 44px;
  padding: 0;
}
.trial-camera output {
  color: #f7dfaa;
  min-width: 43px;
  text-align: center;
  font-size: 13px;
  text-shadow: 0 1px 3px #060c1c;
}
.trial-anchor {
  position: absolute;
  z-index: 1;
  width: 0;
  height: 0;
  transform: scale(calc(1 / var(--camera-scale, 1)));
  transform-origin: 0 0;
}
.trial-inspector {
  position: absolute;
  bottom: calc(13px + 26px * var(--camera-scale, 1));
  left: 0;
  translate: -50% 0;
  width: clamp(305px, 29vw, 370px);
  cursor: auto;
  filter: drop-shadow(0 7px 9px #020a1eba);
  animation: reveal-trial 140ms ease-out both;
}
.trial-inspector::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -5px;
  width: 10px;
  height: 10px;
  transform: translateX(-50%) rotate(45deg);
  border-right: 1px solid #d5ad6c;
  border-bottom: 1px solid #d5ad6c;
  background: #0b2438;
  pointer-events: none;
}
@keyframes reveal-trial {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .trial-inspector {
    animation: none;
  }
}
.trial-compact .trial-marker {
  width: 38px;
  height: 38px;
}
.trial-compact .trial-marker > :deep(.ic) {
  width: 18px;
  height: 18px;
}
.trial-compact button.trial-stop {
  min-width: 42px;
  min-height: 42px;
  max-width: 104px;
  transform: translate(-50%, -19px);
}
.trial-compact .trial-stop-name {
  padding: 3px 8px;
  font-size: 11px;
}
.trial-compact .trial-region h2 {
  font-size: 16px;
}
.trial-compact .trial-region .relic {
  width: 23px;
  height: 23px;
}
.trial-compact
  .zoomed-out
  .trial-stop:not([aria-pressed='true'], [data-kind='boss'], :focus-visible)
  .trial-stop-name {
  display: none;
}
@media (max-width: 780px) {
  .trial-regions {
    left: max(8px, env(safe-area-inset-left));
    gap: 4px;
  }
  .trial-regions button {
    width: 36px;
    min-width: 36px;
    padding: 0;
  }
  .trial-atlas :is(.trial-back, .trial-regions button, .trial-camera button) {
    min-height: 36px;
  }
  .trial-regions .relic {
    width: 23px;
    height: 23px;
  }
  .trial-regions span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .trial-camera {
    right: max(8px, env(safe-area-inset-right));
    gap: 4px;
  }
  .trial-camera button {
    min-width: 36px;
  }
  .trial-hud {
    gap: 6px;
  }
  .trial-name {
    width: clamp(168px, 48vw, 300px);
  }
  .trial-back span {
    display: none;
  }
  .trial-back {
    width: 36px;
    padding: 0;
  }
  .trial-name .relic {
    width: 25px;
    height: 25px;
  }
  .trial-progress {
    gap: 3px;
    padding-inline: 10px;
    font-size: 13px;
    min-height: 35px;
  }
  .trial-camera output {
    min-width: 30px;
    font-size: 11px;
  }
}
@media (max-width: 360px) {
  .trial-hud {
    padding-inline: max(8px, env(safe-area-inset-left), env(safe-area-inset-right));
  }
  .trial-name {
    gap: 4px;
    padding-inline: 8px;
  }
  .trial-name h1 {
    font-size: 15px;
  }
  .trial-name .relic {
    width: 21px;
    height: 21px;
  }
  .trial-progress > :deep(.ic) {
    display: none;
  }
  .trial-compact .trial-marker {
    width: 32px;
    height: 32px;
  }
  .trial-compact button.trial-stop {
    transform: translate(-50%, -16px);
  }
  .trial-compact .trial-stop-name {
    padding-inline: 7px;
    font-size: 10px;
  }
}
</style>
