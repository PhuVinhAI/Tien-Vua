<script setup lang="ts">
import { tileColor } from '../../core/orders.ts'
import type { Cue } from '../learn/player'
import { formById } from '../../core/promotion'
import { levelNames } from '../../core/difficulty'
import { computed } from 'vue'
import type { Action, State } from '../../core/engine.ts'
import { inks, levels, colors, by, label, sides } from '../../domain/catalog'
import { E, botTitle, zones, identity, known, type Match } from './match'
import Icon from '../../ui/Icon.vue'
import Pips from '../../ui/Pips.vue'
import Seal from '../../ui/Seal.vue'
import Figurine from './Figurine.vue'
const p = defineProps<{
  t: number
  cue?: Cue
  match: Match
  s: State
  ready: number[]
  targets: number[]
  picks: number[]
  landings: Map<number, number>
  steps: Extract<Action, { kind: 'move' }>[]
  hit: number[]
  focus?: number
  source?: number
}>()
const emit = defineEmits<{
  roster: [number]
  inspect: [number]
  info: [number]
  step: [number, number]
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
  const a = landing(i, j)
  if (a) emit('step', i, a)
  else emit('inspect', i)
}
const rows = computed(() => (p.match.me === 0 ? E.indices[p.t] : E.indices[p.t].slice().reverse()))
const ordered = computed(() => (p.s.phase === 'move' ? E.pushTargets(p.s) : [p.s.cmd]))
function loc(i: number) {
  const m = p.s.men[i]
  return m.p > 4
    ? zones[m.p]
    : m.form
      ? formById(m.form)?.tag
      : m.f
        ? 'Lộ'
        : m.known
          ? 'Ẩn lại'
          : 'Ẩn'
}
const seen = (i: number) => known(p.s, p.match.me, i)
const name = (i: number) => identity(p.s, p.match.me, i)
const infoLabel = (i: number) =>
  seen(i) ? 'Xem hồ sơ ' + name(i) : 'Xem đội hình phe ' + sides[p.t]
</script>
<template>
  <section class="dv-bank" :class="t === match.me ? 'dv-local' : 'dv-bot'" :data-phe="t">
    <div class="dv-bankhead">
      <button
        class="dv-teamlabel"
        :aria-label="'Đội hình phe ' + sides[t]"
        @click="$emit('roster', t)"
      >
        <b>{{ sides[t] }}</b>
        <span class="bank-name">{{ t === match.me ? 'Bạn' : botTitle(match) }}</span>
        <Icon name="more" :size="16" />
      </button>
      <span class="dv-level-tag" v-if="!cue && t !== match.me">
        {{ levelNames[match.difficulty] }}
      </span>
      <span class="dd-rule"></span>
      <span
        v-if="(t === match.me ? s.orders : (s.announced ?? s.orders))[t]"
        class="dv-order-mark"
        aria-label="Đã ra Vương Lệnh"
        title="Đã ra Vương Lệnh"
      >
        <Icon name="king" :size="16" />
        ✓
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
    <div class="dv-roads">
      <div
        v-for="i in rows"
        :key="i"
        v-memo="[
          match.me,
          s.teams[t].indexOf(s.men[i].id),
          s.men[i].id,
          s.men[i].form,
          s.men[i].p,
          s.men[i].n,
          s.men[i].f,
          s.men[i].known,
          s.won,
          ordered.includes(i),
          ready.includes(i),
          targets.includes(i),
          picks.indexOf(i),
          landings.get(i),
          hit.includes(i),
          focus === i,
          source === i,
          moves[i],
          cue?.lanes.includes(i),
          cue?.cell,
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
          'dv-gone': s.men[i].p >= 5,
          'dd-source': source === i,
          'dd-valid': targets.includes(i),
          'dd-focus': focus === i || picks.includes(i),
          'field-hit': hit.includes(i),
          'field-locked': picks.includes(i),
          'field-landing': landings.has(i),
        }"
        :data-lane="i"
        :style="{ '--hue': inks[i % 4] }"
        @click.self.stop="$emit('inspect', i)"
      >
        <button
          type="button"
          class="dv-unit"
          aria-haspopup="dialog"
          :title="infoLabel(i)"
          :aria-label="infoLabel(i) + ' · ' + label(i)"
          @click.stop="$emit('info', i)"
        >
          <span class="dv-color">
            <Icon name="eye" :size="14" />
            {{ colors[i % 4] }}
          </span>
          <strong>{{ name(i) }}</strong>
          <span class="dv-mini">
            <Pips :value="s.men[i].n" />
            {{ loc(i) }}
          </span>
          <span class="dv-pos">{{ s.men[i].p <= 4 ? zones[s.men[i].p] : '' }}</span>
        </button>
        <button
          type="button"
          class="dv-road"
          :aria-label="
            [
              label(i),
              name(i),
              zones[s.men[i].p],
              s.men[i].p < 5 ? 'Màu ô ' + colors[tileColor(i, s.men[i].p)] : '',
              s.men[i].n + ' Lực',
              loc(i),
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
          @click.stop="$emit('inspect', i)"
        >
          <span
            v-for="j in levels"
            :key="s.men[i].p === j ? 'piece' : j"
            class="dv-step"
            :class="{
              'study-glow':
                cue?.lanes.includes(i) &&
                (cue.cell === j || (cue.action?.code?.startsWith('HB1-CK:') && j === s.men[i].p)),
              'dv-here': s.men[i].p === j,
              'has-step': landing(i, j),
              'ghost-step': landings.get(i) === j,
            }"
            @click.stop="position(i, j)"
            :style="{ '--tile': inks[tileColor(i, j)] }"
          >
            <i>{{ j }}</i>
            <span v-if="landing(i, j)" class="step-mark">+{{ landing(i, j) }}</span>
            <span v-else-if="landings.get(i) === j" class="step-ghost">
              <Icon name="target" :size="17" />
              {{ j }}
            </span>
            <Figurine
              v-if="s.men[i].p === j"
              :id="seen(i) ? s.teams[t].indexOf(s.men[i].id) + 1 : '?'"
              :is-king="seen(i) && by(s.men[i].id).king"
            />
          </span>
          <span v-if="cue?.tag && cue.lanes.includes(i)" class="study-badge">
            {{ cue.action?.kind === 'cast' && cue.origin === i ? 'Ra chiêu' : cue.tag }}
          </span>
          <span class="lane-count" v-if="picks.includes(i)">{{ picks.indexOf(i) + 1 }}</span>
          <b class="dv-out" :hidden="s.men[i].p < 5">
            {{ s.men[i].p >= 5 ? zones[s.men[i].p] : '' }}
          </b>
        </button>
      </div>
    </div>
  </section>
</template>
