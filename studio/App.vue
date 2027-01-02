<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import {
  engine as E,
  decks,
  presets,
  scenario,
  where,
  describe,
  side,
  type Preset,
} from './scenarios'
import type { Profile } from '../src/core/ai.ts'
import type { Action, State } from '../src/core/engine.ts'
import { formById, branches } from '../src/core/promotion.ts'
import sets from '../src/data/catalog.json' with { type: 'json' }
import { slotsOf } from '../src/core/skills/slots.ts'
import { activeFields, coversSide } from '../src/core/fieldEffects.ts'
import FieldEffectsArt from '../src/features/duel/fields/FieldEffectsArt.vue'
import TerrainBadge from '../src/features/duel/fields/TerrainBadge.vue'
import SwimBadge from '../src/features/duel/fields/SwimBadge.vue'
import SwimWake from '../src/features/duel/fields/SwimWake.vue'
import WorldInfo from '../src/features/duel/WorldInfo.vue'
import StormBackdrop from '../src/features/duel/weather/StormBackdrop.vue'
import { weatherOf } from '../src/core/weather.ts'
import { markColor, relayMark } from '../src/core/tuSac.ts'
import { canRigTide, hasHoiTrieu, tideLine } from '../src/core/hoiTrieu.ts'
import { wakeAt } from '../src/core/lamHai.ts'

const left = ref<Profile>('XP'),
  right = ref<Profile>('LT')
const preset = ref<Preset>('open'),
  current = shallowRef(scenario(preset.value))
const snapshots = shallowRef<{ s: State; label: string; notes: string[]; swimmer?: number }[]>([])
const seat = ref<-1 | 0 | 1>(-1),
  search = ref('')
const filtered = computed(() =>
  entries.filter((e) =>
    (e.name + ' ' + e.skill.name + ' ' + e.code + ' ' + e.skill.text)
      .toLowerCase()
      .includes(search.value.toLowerCase().trim()),
  ),
)
const entries = [...sets.flatMap((c) => c.members), ...branches].flatMap((u) =>
  slotsOf(u).map(({ skill, code }) => ({ name: u.name, skill, code })),
)
const visible = computed(() =>
  seat.value === -1 ? current.value : E.visible(current.value, seat.value),
)
const options = computed(() => E.legal(current.value))
const effects = computed(() => snapshots.value.at(-1)?.notes ?? [])
const fields = computed(() => activeFields(current.value))
const boardSides = [0, 1] as const
const relayLabels = computed(() => {
  const state = visible.value
  const labels = new Map<number, string>()
  for (const owner of boardSides) {
    const mark = relayMark(state, owner)
    if (mark) labels.set(mark.lane, 'Dấu ' + side(owner) + ' · ' + E.colours[markColor(mark)])
  }
  return labels
})
const tides = computed(() => boardSides.map((t) => tideLine(current.value, t)))
const sideFields = computed(() =>
  boardSides.map((t) => fields.value.filter((field) => coversSide(field, t))),
)
const swimmer = computed(() => snapshots.value.at(-1)?.swimmer)
const phase = computed(
  () =>
    ({ open: 'Mở màn', pre: 'Trước cú chính', move: 'Đẩy chính', post: 'Sau cú chính' })[
      current.value.phase
    ],
)
const hand = computed(() =>
  current.value.won === 2
    ? 'Hai phe hòa'
    : current.value.won >= 0
      ? 'Thắng · ' + side(current.value.won)
      : 'Đến quyền ' + side(current.value.at),
)
const fixedTeams = computed(() =>
  [
    'block',
    'xp-bridge',
    'xp-reload',
    'lt-judgment',
    'lt-hold',
    'tc-counter',
    'tc-hold',
    'ts-relay',
    'ts-recover',
    'ts-mandate',
    'ht-rescue',
    'ht-retreat',
    'ht-order',
    'ht-rig',
    'ht-recover',
    'ht-mandate',
    'lh-flood',
    'lh-breaker',
    'lh-mandate',
    'pb-storm',
    'pb-recall',
    'pb-edge',
  ].includes(preset.value),
)
function reset() {
  const f = formById(preset.value)
  if (f) left.value = f.set as Profile
  if (preset.value === 'lt-judgment' || preset.value === 'lt-hold') {
    left.value = 'LT'
    right.value = 'HT'
  }
  if (preset.value === 'tc-counter' || preset.value === 'tc-hold') {
    left.value = 'TC'
    right.value = 'LT'
  }
  if (preset.value === 'ult' || preset.value === 'block') left.value = 'XP'
  if (preset.value === 'ts-missing') left.value = 'TS'
  if (['ts-relay', 'ts-recover', 'ts-mandate'].includes(preset.value)) {
    left.value = 'TS'
    right.value = 'HT'
  }
  if (preset.value.startsWith('ht-')) {
    left.value = 'HT'
    right.value = preset.value === 'ht-retreat' ? 'XP' : 'TC'
  }
  if (preset.value.startsWith('lh-') || f?.set === 'LH') {
    left.value = 'LH'
    right.value = 'LT'
  }
  if (preset.value === 'pb-storm') {
    left.value = 'PB'
    right.value = 'LT'
  }
  if (preset.value === 'pb-recall') left.value = right.value = 'PB'
  if (preset.value === 'pb-edge') {
    left.value = 'LT'
    right.value = 'XP'
  }
  if (preset.value === 'block') right.value = 'TC'
  current.value = scenario(preset.value, left.value, right.value)
  snapshots.value = []
}
function apply(a: Action) {
  const s = current.value
  if (!options.value.some((x) => E.actionKey(x) === E.actionKey(a))) return
  const notes: string[] = []
  const next = E.step(s, a, notes)
  snapshots.value = [
    ...snapshots.value,
    { s, label: describe(s, a), notes, swimmer: a.kind === 'swim' ? a.i : undefined },
  ]
  current.value = next
}
function undo() {
  const prior = snapshots.value.at(-1)
  if (!prior) return
  current.value = prior.s
  snapshots.value = snapshots.value.slice(0, -1)
}
function save() {
  const data = {
    format: 'tien-vua-dev/1',
    preset: preset.value,
    state: current.value,
    actions: options.value,
    trace: snapshots.value.map((x) => x.label),
  }
  const a = document.createElement('a')
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
  )
  a.download = 'the-co-' + preset.value + '.json'
  a.href = url
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
</script>

<template>
  <main>
    <header>
      <div class="identity">
        <svg width="40" viewBox="0 0 40 44" aria-hidden="true">
          <path d="M20 2 38 12V33L20 42 2 33V12Z" stroke="#e9c481" fill="#1e4a44" />
          <path d="M9 16l6 4 5-10 5 10 6-4-3 11H12Zm4 14h14" stroke="#f1ce87" fill="#edc67c" />
        </svg>
        <h1>
          Tiễn Vua
          <span>Phòng thử</span>
        </h1>
      </div>
      <a href="../#dau-may" target="_blank" rel="noopener">Mở bản chơi ↗</a>
    </header>
    <nav aria-label="Chọn thế cờ">
      <button
        v-for="p in presets"
        :key="p.id"
        :aria-pressed="preset === p.id"
        @click="
          () => {
            preset = p.id
            reset()
          }
        "
      >
        {{ p.name }}
      </button>
    </nav>
    <div class="grid">
      <section class="board">
        <div class="row">
          <strong>Lượt {{ current.turn }} · {{ phase }}</strong>
          <WorldInfo :state="current" />
          <select aria-label="Góc nhìn trên cầu" v-model="seat">
            <option :value="-1">Xem cả hai phe</option>
            <option :value="0">Góc nhìn P</option>
            <option :value="1">Góc nhìn Q</option>
          </select>
        </div>
        <div v-for="t in boardSides" :key="t" class="studio-side">
          <div class="row">
            <label>
              Phe {{ side(t) }}
              <select
                v-if="t === 0"
                aria-label="Bộ P"
                v-model="left"
                :disabled="fixedTeams || preset === 'ult'"
                @change="reset"
              >
                <option v-for="d in decks" :value="d.id" :key="d.id">{{ d.name }}</option>
              </select>
              <select
                v-else
                aria-label="Bộ Q"
                v-model="right"
                :disabled="fixedTeams"
                @change="reset"
              >
                <option v-for="d in decks" :value="d.id" :key="d.id">{{ d.name }}</option>
              </select>
            </label>
            <div class="studio-side-tools">
              <b>{{ current.seals[t] }} Ấn{{ current.orders[t] ? ' · Đã ra lệnh' : '' }}</b>
              <TerrainBadge :state="current" :side="t" />
              <small v-if="hasHoiTrieu(current.teams[t])" class="studio-tide">
                {{
                  tides[t]
                    ? tides[t]?.mode === 'rescue'
                      ? 'Dây kéo'
                      : 'Dây rút'
                    : canRigTide(current, t)
                      ? 'Còn lượt dựng dây'
                      : 'Đã dùng lượt dựng dây'
                }}
              </small>
            </div>
          </div>
          <div class="lanes" :class="{ flooded: sideFields[t].length }" :data-side="side(t)">
            <FieldEffectsArt :fields="sideFields[t]" />
            <div
              v-for="i in E.indices[t]"
              :key="i"
              class="studio-lane"
              :class="{
                ordered:
                  current.won < 0 &&
                  (current.phase === 'move'
                    ? E.pushTargets(current).includes(i)
                    : i === current.cmd),
              }"
              :style="{ '--tint': ['#edba56', '#83dec4', '#77aeff', '#ffa5ca'][i % 4] }"
            >
              <div class="studio-lane-label">
                <small>{{ E.colours[i % 4] }}</small>
                <SwimBadge v-if="current.men[i].swam" :arriving="swimmer === i" />
              </div>
              <strong>
                {{
                  visible.men[i].id
                    ? (formById(visible.men[i].form) ?? E.cards[visible.men[i].id!]).name
                    : 'Quân ẩn'
                }}
              </strong>
              <span>{{ where(current.men[i].p) }} · {{ current.men[i].n }} Lực</span>
              <b v-if="relayLabels.has(i)" class="studio-relay">{{ relayLabels.get(i) }}</b>
              <b v-if="current.won < 0 && wakeAt(current, i)" class="studio-tide">
                Vệt Triều · {{ wakeAt(current, i)?.mode === 'glide' ? 'Lướt' : 'Bơi' }}
              </b>
              <b v-if="tides[t]?.anchor === i || tides[t]?.returning === i" class="studio-tide">
                {{ tides[t]?.anchor === i ? 'Đầu giữ' : 'Đầu về' }}
              </b>
              <div class="track">
                <i v-for="n in 5" :key="n" :class="{ on: n - 1 === current.men[i].p }">
                  <SwimWake
                    v-if="swimmer === i && n - 1 === current.men[i].p"
                    :key="snapshots.length"
                  />
                </i>
              </div>
            </div>
          </div>
        </div>
        <div class="row controls">
          <button @click="undo" :disabled="!snapshots.length">↶ Hoàn tác</button>
          <button @click="reset">Đặt lại</button>
          <button @click="save">Xuất thế cờ</button>
        </div>
        <p>
          Góc nhìn che tên quân và dấu chuyền trên cầu. Nhật ký và tệp xuất dùng dữ liệu giả lập của
          hai phe.
        </p>
        <StormBackdrop v-if="weatherOf(current) === 'storm'" />
      </section>
      <section class="moves">
        <div class="row">
          <h2>{{ hand }}</h2>
          <small>{{ options.length }} lựa chọn</small>
        </div>
        <p v-if="current.pending">Đang chờ xử lý {{ current.pending.code }}</p>
        <div class="actions">
          <button v-for="a in options" :key="E.actionKey(a)" @click="apply(a)">
            {{ describe(current, a) }}
          </button>
        </div>
        <h3>Nhịp vừa xử lý</h3>
        <ol v-if="effects.length">
          <li v-for="(s, i) in effects" :key="i">{{ s }}</li>
        </ol>
        <p v-else>Chọn một nước để xem chuỗi hiệu ứng.</p>
      </section>
    </div>
    <section>
      <div class="row">
        <h2>Tra chiêu · {{ filtered.length }}</h2>
        <input
          aria-label="Tra chiêu"
          type="search"
          v-model="search"
          placeholder="Tên, mã hoặc hiệu ứng"
        />
      </div>
      <div class="library">
        <article v-for="e in filtered" :key="e.code">
          <small>{{ e.name }} · {{ e.code }}</small>
          <h3>{{ e.skill.name }}</h3>
          <p>{{ e.skill.text }}</p>
        </article>
      </div>
    </section>
  </main>
</template>
