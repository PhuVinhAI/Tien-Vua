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
import sets from '../src/data/catalog.json'

const left = ref<Profile>('XP'),
  right = ref<Profile>('LT')
const preset = ref<Preset>('open'),
  current = shallowRef(scenario(preset.value))
const snapshots = shallowRef<{ s: State; label: string; notes: string[] }[]>([])
const seat = ref<-1 | 0 | 1>(-1),
  search = ref('')
const filtered = computed(() =>
  entries.filter((e) =>
    (e.name + ' ' + e.skill.name + ' ' + e.code + ' ' + e.skill.text)
      .toLowerCase()
      .includes(search.value.toLowerCase().trim()),
  ),
)
const entries: { name: string; skill: import('../src/core/model.ts').Skill; code: string }[] =
  sets.flatMap((c) =>
    c.members.flatMap((u) =>
      u.skills.flatMap((skill, b) => [
        { name: u.name, skill, code: u.id + ':' + b },
        ...('reveal' in skill && skill.reveal
          ? [{ name: u.name, skill: skill.reveal, code: u.id + ':0L' }]
          : []),
      ]),
    ),
  )
for (const branch of branches)
  branch.skills.forEach((skill, b) =>
    entries.push({ name: branch.name, skill, code: branch.id + ':' + b }),
  )
const visible = computed(() =>
  seat.value === -1 ? current.value : E.visible(current.value, seat.value),
)
const options = computed(() => E.legal(current.value))
const effects = computed(() => snapshots.value.at(-1)?.notes ?? [])
const phase = computed(
  () =>
    ({ open: 'Mở màn', pre: 'Trước cú chính', move: 'Đẩy chính', post: 'Sau cú chính' })[
      current.value.phase
    ],
)
const hand = computed(() =>
  current.value.won >= 0
    ? 'Thắng · ' + side(current.value.won)
    : 'Đến quyền ' + side(current.value.at),
)
function reset() {
  const f = formById(preset.value)
  if (f) left.value = f.set as Profile
  if (preset.value === 'ult' || preset.value === 'block') left.value = 'XP'
  if (preset.value === 'ts-missing') left.value = 'TS'
  if (preset.value === 'ht-rescue' || preset.value === 'ht-retreat') left.value = 'HT'
  if (preset.value === 'ht-rescue') right.value = 'TC'
  if (preset.value === 'ht-retreat') right.value = 'XP'
  if (preset.value === 'block') right.value = 'TC'
  current.value = scenario(preset.value, left.value, right.value)
  snapshots.value = []
}
function apply(a: Action) {
  const s = current.value
  if (!options.value.some((x) => E.actionKey(x) === E.actionKey(a))) return
  const notes: string[] = []
  const next = E.step(s, a, notes)
  snapshots.value = [...snapshots.value, { s, label: describe(s, a), notes }]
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
          <select aria-label="Góc nhìn trên cầu" v-model="seat">
            <option :value="-1">Xem cả hai phe</option>
            <option :value="0">Góc nhìn P</option>
            <option :value="1">Góc nhìn Q</option>
          </select>
        </div>
        <template v-for="t in [0, 1]" :key="t">
          <div class="row">
            <label>
              Phe {{ side(t) }}
              <select
                v-if="t === 0"
                aria-label="Bộ P"
                v-model="left"
                :disabled="['ult', 'block'].includes(preset)"
                @change="reset"
              >
                <option v-for="d in decks" :value="d.id" :key="d.id">{{ d.name }}</option>
              </select>
              <select
                v-else
                aria-label="Bộ Q"
                v-model="right"
                :disabled="preset === 'block'"
                @change="reset"
              >
                <option v-for="d in decks" :value="d.id" :key="d.id">{{ d.name }}</option>
              </select>
            </label>
            <b>{{ current.seals[t] }} Ấn{{ current.orders[t] ? ' · Đã ra lệnh' : '' }}</b>
          </div>
          <div class="lanes">
            <div
              v-for="i in E.indices[t]"
              :key="i"
              :class="{
                ordered:
                  current.won < 0 &&
                  (current.phase === 'move'
                    ? E.pushTargets(current).includes(i)
                    : i === current.cmd),
              }"
              :style="{ '--tint': ['#edba56', '#83dec4', '#77aeff', '#ffa5ca'][i % 4] }"
            >
              <small>{{ E.colours[i % 4] }}</small>
              <strong>
                {{
                  visible.men[i].id
                    ? (formById(visible.men[i].form) ?? E.cards[visible.men[i].id!]).name
                    : 'Quân ẩn'
                }}
              </strong>
              <span>{{ where(current.men[i].p) }} · {{ current.men[i].n }} Lực</span>
              <div class="track">
                <i v-for="n in 5" :key="n" :class="{ on: n - 1 === current.men[i].p }"></i>
              </div>
            </div>
          </div>
        </template>
        <div class="row controls">
          <button @click="undo" :disabled="!snapshots.length">↶ Hoàn tác</button>
          <button @click="reset">Đặt lại</button>
          <button @click="save">Xuất thế cờ</button>
        </div>
        <p>
          Góc nhìn chỉ che tên quân trên cầu. Nhật ký và tệp xuất chứa dữ liệu giả lập của cả hai
          phe.
        </p>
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
