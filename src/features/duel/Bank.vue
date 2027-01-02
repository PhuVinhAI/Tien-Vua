<script setup lang="ts">
import { fixedBridge, tileColor } from '../../core/orders.ts'
import type { Cue } from '../learn/course'
import { formById, promotionRank } from '../../core/promotion'
import { levelNames } from '../../core/difficulty'
import { computed } from 'vue'
import type { Action, State } from '../../core/engine.ts'
import { inks, levels, colors, by, label, sides } from '../../domain/catalog'
import { pilotAt } from './watch'
import { ALL_PIECES, E, activeUnit, botTitle, zones, identity, known, type Match } from './match'
import { presentPiece, type PieceBadge } from './presentation'
import Icon from '../../ui/Icon.vue'
import VanHaiMark from '../../ui/VanHaiMark.vue'
import ZoneMark from '../../ui/ZoneMark.vue'
import Pips from '../../ui/Pips.vue'
import Seal from '../../ui/Seal.vue'
import RoleLabel from '../../ui/RoleLabel.vue'
import type { CourtKit } from './useCourt'
import Figurine from './Figurine.vue'
import FieldEffectsArt from './fields/FieldEffectsArt.vue'
import TerrainBadge from './fields/TerrainBadge.vue'
import StormWake from './weather/StormWake.vue'
import SwimBadge from './fields/SwimBadge.vue'
import SwimWake from './fields/SwimWake.vue'
import { activeFields, coversSide, terrainOf } from '../../core/fieldEffects'
import type { Side } from '../../core/model'
import { markColor, publicRelay, relayMark } from '../../core/tuSac'
import { canRigTide, hasHoiTrieu, tideLine } from '../../core/hoiTrieu'
import tideMark from '../../assets/day-trieu.svg'
import type { CellChoice } from './targeting'
import '../../ui/promotionName.css'
const p = defineProps<{
  t: Side
  art?: CourtKit
  cue?: Cue
  guided?: boolean
  turn?: { yours: boolean; label: string }
  viewer?: number
  relayViewer?: number
  match: Match
  s: State
  ready: number[]
  targets: number[]
  picks: number[]
  badges: Map<number, string>
  landings: Map<number, number>
  cellOptions?: CellChoice[]
  steps: Extract<Action, { kind: 'move' }>[]
  hit: number[]
  focus?: number
  source?: number
  lite?: boolean
  stillWater?: boolean
  swimSpeed?: number
  swimmer?: number
  gusting?: readonly number[]
  pieceEffects?: readonly (readonly PieceBadge[])[]
  targeting?: boolean
}>()
const emit = defineEmits<{
  peek: [i?: number, pointer?: boolean]
  roster: [number]
  inspect: [number]
  info: [number]
  step: [number, number]
  'cell-choice': [number, number]
  effects: [i: number, id?: string]
}>()
// Every legal destination has a single distance from its current square.
const moves = computed(() => {
  const bits = new Uint8Array(p.s.men.length)
  for (const a of p.steps) bits[a.i] |= 1 << a.n
  return bits
})
function landing(i: number, j: number) {
  const n = j - p.s.men[i].p
  return n > 0 && moves.value[i] & (1 << n) ? n : 0
}
function position(i: number, j: number) {
  if (choiceAt(i, j)) {
    emit('cell-choice', i, j)
    return
  }
  const a = landing(i, j)
  if (a) emit('step', i, a)
  else if (j === p.s.men[i].p) inspectRoad(i)
  else emit('inspect', i)
}
const choiceAt = (i: number, j: number) =>
  p.cellOptions?.some(({ lane, cell }) => lane === i && cell === j)
const signal = computed(() => {
  const owner = (1 - p.t) as Side
  if ((p.relayViewer ?? p.viewer ?? p.match.me) !== owner && !publicRelay(p.s.men, owner)) return
  const mark = relayMark(p.s, owner)
  if (!mark) return
  const hue = markColor(mark)
  return { ...mark, hue, label: 'Dấu ' + sides[owner] + ' · ' + colors[hue] }
})
const tideStatus = computed(() => {
  if (!hasHoiTrieu(p.s.teams[p.t])) return
  const ready = canRigTide(p.s, p.t)
  const line = tideLine(p.s, p.t)
  const label = line
    ? line.mode === 'rescue'
      ? 'Dây kéo'
      : 'Dây rút'
    : ready
      ? 'Còn lần dựng dây'
      : 'Đã dùng lần dựng dây'
  return { label, remaining: ready ? 1 : 0 }
})
function inspectRoad(i: number) {
  if (!p.targeting && i >> 2 !== p.match.me && effectsAt(i)?.length) emit('effects', i)
  else emit('inspect', i)
}
const rows = computed(() => (p.match.me === 0 ? E.indices[p.t] : E.indices[p.t].slice().reverse()))
const ordered = computed(() =>
  !p.guided && p.s.won < 0 && p.s.phase !== 'open' ? E.pushTargets(p.s) : [],
)
const command = computed(() => (fixedBridge(E.currentOrder(p.s)) ? E.currentOrder(p.s) : -1))
const pinned = (i: number) => command.value === i && ordered.value.includes(i)
const marker = (i: number) => (p.s.phase === 'post' ? 'Kế' : 'Lệnh') + ' · ' + label(i)

function loc(i: number) {
  const m = p.s.men[i]
  return m.f ? 'Lộ' : m.known ? 'Ẩn lại' : 'Ẩn'
}
const bot = computed(() => pilotAt(p.match, p.t))
const shortTurn = computed(() => {
  const viewer = p.viewer ?? p.match.me
  if (viewer !== 0 && viewer !== 1) return 'Lượt ' + sides[p.t]
  return viewer === p.t ? 'Lượt mình' : 'Lượt địch'
})
const seen = (i: number) => known(p.s, p.viewer ?? p.match.me, i)
const name = (i: number) => identity(p.s, p.viewer ?? p.match.me, i)
const formTone = (i: number) =>
  seen(i)
    ? (presentPiece(p.s, i)?.formTone ??
      promotionRank(formById(presentPiece(p.s, i)?.formId ?? p.s.men[i].form))?.tone)
    : undefined
const effectsAt = (i: number) => p.pieceEffects?.[i]
const effectLabels = (i: number) =>
  effectsAt(i)
    ?.map(({ label }) => label)
    .join(' · ')
const showForce = (i: number) =>
  !seen(i) ||
  (presentPiece(p.s, i)?.showForce !== false && formById(p.s.men[i].form)?.skills[0]?.type !== 'M')
const fields = computed(() => activeFields(p.s).filter((field) => coversSide(field, p.t)))
const water = computed(() => terrainOf(p.s, p.t) === 'water')
const swimDuration = computed(() => Math.max(340, 650 / (p.swimSpeed ?? 1)) + 'ms')
const infoLabel = (i: number) =>
  effectsAt(i)?.length
    ? (i >> 2 === p.match.me ? 'Kỹ năng của ' : 'Xem trạng thái của ') + name(i)
    : seen(i)
      ? 'Xem hồ sơ ' + name(i)
      : 'Xem đội hình phe ' + sides[p.t]
</script>
<template>
  <section class="dv-bank" :class="t === match.me ? 'dv-local' : 'dv-bot'" :data-phe="t">
    <div class="dv-bankhead" :data-turn="turn ? (turn.yours ? 'you' : 'active') : undefined">
      <button
        class="dv-teamlabel"
        :class="{ 'study-glow': cue?.area === 'teams' }"
        :inert="guided || undefined"
        :aria-label="'Đội hình phe ' + sides[t] + (turn ? ' · ' + turn.label : '')"
        @click="$emit('roster', t)"
      >
        <b class="bank-seat" :class="{ 'van-hai-seat': art }">
          <VanHaiMark v-if="art" kind="seat" />
          {{ sides[t] }}
        </b>
        <span class="bank-name">{{ match.audience?.[t] ?? (bot ? botTitle(bot) : 'Bạn') }}</span>
        <span v-if="turn" class="bank-turn van-hai-plaque">
          <VanHaiMark kind="turn" />
          <span class="bank-turn-full">{{ turn.label }}</span>
          <span class="bank-turn-short">{{ shortTurn }}</span>
        </span>
        <Icon v-else name="more" :size="16" />
      </button>
      <TerrainBadge :state="s" :side="t" :highlight="cue?.area === 'terrain'" compact />
      <span class="dv-level-tag" v-if="match.online">{{ match.audience ? 'Xem' : 'PvP' }}</span>
      <span class="dv-level-tag" v-else-if="!guided && !cue?.tag && bot">
        {{ levelNames[bot.difficulty] }}
      </span>
      <span v-if="signal" class="relay-summary" :style="{ color: inks[signal.hue] }">
        {{ signal.label }}
      </span>
      <span
        v-if="tideStatus"
        class="tide-quota"
        :title="tideStatus.label"
        :aria-label="tideStatus.label"
        role="img"
      >
        <img :src="tideMark" alt="" />
        <span>{{ tideStatus.label }}</span>
        <b>{{ tideStatus.remaining }}</b>
      </span>
      <span class="dd-rule"></span>
      <span
        v-if="
          (viewer === ALL_PIECES || (!match.nearBot && t === match.me)
            ? s.orders
            : (s.announced ?? s.orders))[t]
        "
        class="dv-order-mark"
        aria-label="Đã ra Vương Lệnh"
        title="Đã ra Vương Lệnh"
      >
        VL ✓
      </span>
      <span
        class="dv-seal"
        :class="{ 'study-glow': cue?.seal === t }"
        :aria-label="s.seals[t] + ' Ấn'"
      >
        {{ s.seals[t] }} Ấn
        <Seal v-for="n in 3" :key="n" :on="s.seals[t] >= n" />
      </span>
    </div>
    <div class="dv-roads" :class="{ 'with-water': water }" :inert="guided || undefined">
      <FieldEffectsArt :fields="fields" :still="lite || stillWater" />
      <div
        v-for="i in rows"
        :key="i"
        v-memo="[
          match.me,
          viewer,
          art,
          presentPiece(s, i),
          effectsAt(i),
          targeting,
          s.teams[t].indexOf(s.men[i].id),
          s.men[i].id,
          s.men[i].form,
          s.men[i].p,
          s.men[i].n,
          s.men[i].f,
          s.men[i].known,
          s.won,
          ordered.includes(i),
          pinned(i),
          s.phase,
          badges.get(i),
          signal?.lane === i ? signal.label : undefined,
          cellOptions,
          ready.includes(i),
          targets.includes(i),
          picks.indexOf(i),
          landings.get(i),
          hit.includes(i),
          focus === i,
          source === i,
          swimmer === i,
          gusting?.includes(i),
          s.men[i].swam,
          lite,
          swimDuration,
          moves[i],
          cue?.lanes.includes(i),
          cue?.cell,
          cue?.area,
          cue?.power,
          cue?.tag,
          cue?.origin,
        ]"
        class="dv-bridge"
        :class="{
          'lesson-lane': cue?.lanes.includes(i),
          'lesson-power': cue?.power && cue.lanes.includes(i),
          'dv-order': ordered.includes(i) && s.men[i].p < 5 && s.won < 0,
          'dv-ready': ready.includes(i),
          'fixed-command': pinned(i),
          'dv-gone': s.men[i].p >= 5,
          'at-rift': s.men[i].p === 5,
          'in-exile': s.men[i].p === 6,
          'dd-source': source === i,
          'dd-valid': targets.includes(i),
          'dd-focus': focus === i || picks.includes(i),
          'field-hit': hit.includes(i),
          'field-locked': picks.includes(i),
          'field-landing': landings.has(i),
        }"
        :data-lane="i"
        @mouseenter="art && $emit('peek', i, true)"
        @mouseleave="art && $emit('peek')"
        @focusin="art && $emit('peek', i)"
        @focusout="art && $emit('peek')"
        :style="{ '--hue': inks[i % 4] }"
        @click.self.stop="$emit('inspect', i)"
      >
        <button
          type="button"
          class="dv-unit"
          aria-haspopup="dialog"
          :title="infoLabel(i)"
          :aria-label="infoLabel(i) + ' · ' + label(i)"
          @click.stop="
            effectsAt(i)?.length && !targeting && (i >> 2 !== match.me || s.phase !== 'move')
              ? inspectRoad(i)
              : $emit('info', i)
          "
        >
          <span class="dv-color">
            <Icon :name="pinned(i) ? 'target' : 'eye'" :size="14" />
            {{ pinned(i) ? sides[t] + ' · ' + colors[i % 4] : colors[i % 4] }}
          </span>
          <strong :key="name(i)" :data-form-rank="formTone(i)">{{ name(i) }}</strong>
          <span class="dv-mini">
            <Pips v-if="showForce(i)" :value="s.men[i].n" />
            <span class="dv-piece-status">
              {{ s.men[i].p >= 5 ? s.men[i].n + ' Lực' : loc(i) }}
            </span>
          </span>
          <span v-if="s.men[i].p <= 4" class="dv-piece-meta">
            <span class="dv-pos">{{ zones[s.men[i].p] }}</span>
            <RoleLabel
              v-if="seen(i)"
              :role="(formById(presentPiece(s, i)?.formId) ?? activeUnit(s, i)).role"
              compact
            />
          </span>
        </button>
        <button
          type="button"
          class="dv-road"
          :aria-haspopup="
            effectsAt(i)?.length && !targeting && i >> 2 !== match.me ? 'dialog' : undefined
          "
          :title="effectsAt(i)?.length && !targeting ? effectLabels(i) : undefined"
          :aria-label="
            [
              label(i),
              pinned(i) ? marker(i) : '',
              badges.get(i),
              signal?.lane === i ? signal.label : '',
              name(i),
              effectLabels(i),
              zones[s.men[i].p],
              s.men[i].p < 5 ? 'Màu ô ' + colors[tileColor(i, s.men[i].p)] : '',
              showForce(i) ? s.men[i].n + ' Lực' : '',
              s.men[i].p < 5 ? loc(i) : '',
              s.men[i].swam ? 'Vừa Bơi né' : '',
              picks.includes(i)
                ? 'Đích ' + (picks.indexOf(i) + 1)
                : targets.includes(i)
                  ? 'Có thể chọn'
                  : ready.includes(i)
                    ? 'Sẵn sàng'
                    : '',
              landings.has(i)
                ? landings.get(i) === 5
                  ? 'Dự kiến rơi'
                  : 'Dự kiến về ô ' + landings.get(i)
                : '',
            ]
              .filter(Boolean)
              .join(' · ')
          "
          @click.stop="inspectRoad(i)"
        >
          <span
            v-for="j in levels"
            :key="s.men[i].p === j ? 'piece' : j"
            class="dv-step"
            :class="{
              'study-glow':
                cue?.lanes.includes(i) &&
                (cue.cell === j || (cue.area === 'bridge' && (j === 0 || j === 4))),
              'dv-here': s.men[i].p === j,
              'has-step': landing(i, j),
              'ghost-step': landings.get(i) === j,
              'cast-cell-option': choiceAt(i, j),
            }"
            @click.stop="position(i, j)"
            :style="{
              '--tile': inks[tileColor(i, j)],
              '--swim-duration': swimmer === i && s.men[i].p === j ? swimDuration : undefined,
            }"
          >
            <i>{{ j }}</i>
            <span v-if="landing(i, j)" class="step-mark">+{{ landing(i, j) }}</span>
            <span v-else-if="choiceAt(i, j)" class="step-mark">{{ j }}</span>
            <span v-else-if="landings.get(i) === j" class="step-ghost">
              <Icon name="target" :size="17" />
              {{ j }}
            </span>
            <component
              :is="art?.Token ?? Figurine"
              v-if="s.men[i].p === j"
              :class="{ 'swim-pose': swimmer === i && !lite }"
              :id="seen(i) ? s.teams[t].indexOf(s.men[i].id) + 1 : '?'"
              :is-king="seen(i) && by(s.men[i].id).king"
              :badges="effectsAt(i)"
              @badge="$emit('effects', i, $event)"
            />
            <SwimWake v-if="swimmer === i && s.men[i].p === j" :still="lite" />
            <StormWake v-if="gusting?.includes(i) && s.men[i].p === j" />
            <span
              v-if="signal?.lane === i && signal.position === j"
              class="relay-flag"
              :title="signal.label"
              :aria-label="signal.label"
            >
              <Icon name="target" :size="14" />
            </span>
            <SwimBadge
              v-if="s.men[i].swam && s.men[i].p === j"
              class="step-swim-mark"
              :arriving="swimmer === i && !lite"
            />
          </span>
          <span v-if="cue?.tag && cue.lanes.includes(i)" class="study-badge">
            {{ cue.action?.kind === 'cast' && cue.origin === i ? 'Ra chiêu' : cue.tag }}
          </span>
          <span
            v-if="badges.has(i) && !cue?.tag"
            class="lane-role"
            :class="{ suggested: !picks.includes(i) }"
          >
            {{ badges.get(i) }}
          </span>
          <span class="lane-count" v-else-if="picks.includes(i)">{{ picks.indexOf(i) + 1 }}</span>
          <b
            v-if="s.men[i].p >= 5 && (landings.get(i) ?? 5) >= 5"
            class="dv-out"
            :class="{ 'study-glow': guided && cue?.lanes.includes(i) && cue.cell === s.men[i].p }"
            aria-hidden="true"
          >
            <i class="zone-end"></i>
            <span class="zone-name">
              <ZoneMark :position="s.men[i].p" />
              <span>{{ zones[s.men[i].p] }}</span>
            </span>
            <i class="zone-end"></i>
          </b>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cast-cell-option {
  cursor: pointer;
  box-shadow: inset 0 0 0 2px var(--tile);
}
.relay-summary {
  font-size: clamp(10px, 1.1vw, 13px);
  font-weight: 700;
  white-space: nowrap;
}
.tide-quota {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: 2px;
  color: #adf6e6;
  font-size: 11px;
  white-space: nowrap;
}
.tide-quota img {
  width: 17px;
  height: 17px;
}
.tide-quota b {
  display: none;
  font-variant-numeric: tabular-nums;
}
@media (max-width: 960px) {
  .tide-quota span {
    display: none;
  }
  .tide-quota b {
    position: absolute;
    right: -2px;
    bottom: -2px;
    display: grid;
    place-items: center;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #183c49;
    font-size: 9px;
  }
}
.relay-flag {
  position: absolute;
  top: 1px;
  left: 1px;
  display: grid;
  place-items: center;
  width: clamp(16px, 1.7vw, 22px);
  aspect-ratio: 1;
  border: 1px solid var(--tile);
  border-radius: 4px;
  background: #19243a;
  color: var(--tile);
  z-index: 4;
  pointer-events: none;
}
.dv-bridge .dv-unit strong[data-form-rank] {
  white-space: normal;
  text-wrap: balance;
}
.dv-piece-meta {
  display: flex;
  align-items: center;
  gap: 5px;
}
.dv-piece-meta:not(:has(.van-hai-role)) {
  display: contents;
}
@media (max-width: 360px) {
  .dv-bridge .dv-unit:has(.van-hai-role) {
    gap: 0;
  }
  .dv-bridge .dv-unit:has(.van-hai-role) .dv-color {
    display: none;
  }
}
.dv-roads {
  position: relative;
  --swim-direction: 1;
  --swim-reach: clamp(12px, 1.75vw, 26px);
  --swim-rise: clamp(8px, 1.8dvh, 17px);
}
.dv-bot .dv-roads {
  --swim-direction: -1;
}
.dv-roads > .field-art {
  border-radius: 9px;
}
.with-water .dv-bridge:not(.dv-gone) .dv-road {
  box-shadow:
    inset 0 0 0 1px #65cfcf66,
    inset 0 0 18px #3aa4c64a;
}
.swim-pose {
  animation: swim-slide var(--swim-duration, 650ms) ease-in-out both;
}
.step-swim-mark {
  --swim-mark-size: clamp(21px, 2.3vw, 33px);
  position: absolute;
  z-index: 3;
  inset-inline-end: -3px;
  inset-block-start: -4px;
}
.dv-bot .step-swim-mark {
  inset-inline-end: auto;
  inset-inline-start: -3px;
}
@keyframes swim-slide {
  0%,
  100% {
    translate: 0 0;
    rotate: 0deg;
    scale: 1;
  }
  13% {
    translate: calc(-3px * var(--swim-direction)) 2px;
    rotate: calc(-4deg * var(--swim-direction));
    scale: 1.02 0.94;
  }
  38% {
    translate: calc(var(--swim-reach) * var(--swim-direction)) calc(-1 * var(--swim-rise));
    rotate: calc(12deg * var(--swim-direction));
    scale: 0.95 1.02;
  }
  58% {
    translate: calc(var(--swim-reach) * var(--swim-direction) * 0.77) calc(-0.38 * var(--swim-rise));
    rotate: calc(7deg * var(--swim-direction));
  }
  79% {
    translate: calc(2px * var(--swim-direction)) 2px;
    rotate: 0deg;
    scale: 1.02 0.97;
  }
}
@media (max-width: 980px) and (orientation: portrait), (max-height: 500px) {
  .dv-roads {
    --swim-reach: clamp(9px, 2.5vw, 13px);
    --swim-rise: 7px;
    --swim-art-width: clamp(62px, 155%, 96px);
  }
  .step-swim-mark {
    --swim-mark-size: 21px;
    inset-block-start: -3px;
  }
}
@media (max-width: 980px) and (orientation: portrait) {
  .step-swim-mark {
    --swim-mark-size: clamp(21px, 5.7vw, 25px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .swim-pose {
    animation: none;
  }
}
</style>
