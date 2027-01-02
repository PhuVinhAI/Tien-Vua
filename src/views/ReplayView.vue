<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { download } from '../domain/catalog'
import { say, scrollStage, stageY } from '../domain/navigation'
import Arena from '../features/duel/Arena.vue'
import type { Match } from '../features/duel/match'
import { clockText } from '../features/duel/matchTime'
import { provideCourt } from '../features/duel/useCourt'
import { restoreMatch } from '../features/duel/useMatch'
import { recoverReplay } from '../features/replay/fromMatch'
import {
  decodeReplays,
  displayBoard,
  encodeReplays,
  outdatedReplay,
  outdatedReplayText,
  replayFileLimit,
  type ReplayArchive,
} from '../features/replay/format'
import {
  addReplays,
  getReplay,
  listReplays,
  removeReplays,
  watchReplays,
  type ReplaySummary,
} from '../features/replay/vault'
import Icon from '../ui/Icon.vue'
import Modal from '../ui/Modal.vue'
import Relic from '../ui/Relic.vue'
import Seal from '../ui/Seal.vue'
import gallery from '../assets/tang-anh-cac.svg'
import '../features/replay/archive.css'

provideCourt(true)
const rows = shallowRef<ReplaySummary[]>([])
const loading = ref(true)
const busy = ref(false)
const issue = ref('')
const input = ref<HTMLInputElement>()
const heading = ref<HTMLElement>()
const filters = [
  ['all', 'Tất cả'],
  ['bot', 'Đấu máy'],
  ['pvp', 'PvP'],
  ['imported', 'Đã nhập'],
  ['outdated', 'Lỗi thời'],
] as const
const filter = ref<(typeof filters)[number][0]>('all')
const filtered = computed(() =>
  rows.value.filter(
    (r) =>
      filter.value === 'all' ||
      r.mode === filter.value ||
      (filter.value === 'imported' && r.mine === undefined) ||
      (filter.value === 'outdated' && outdatedReplay(r)),
  ),
)
const personal = computed(() => rows.value.filter((r) => r.mine !== undefined))
const totals = computed(
  () =>
    [
      [rows.value.length, 'Ván đã lưu'],
      [personal.value.filter((r) => r.won === r.mine).length, 'Thắng'],
      [personal.value.filter((r) => r.won !== r.mine && r.won !== 2).length, 'Thua'],
      [personal.value.filter((r) => r.won === 2).length, 'Hòa'],
    ] as const,
)
const picking = ref(false)
const picked = shallowRef(new Set<string>())
const confirmation = shallowRef<{ ids: string[]; all: boolean }>()
const viewing = shallowRef<{ archive: ReplayArchive; match: Match; y: number }>()
const visible = ref(12)
const dates = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
  hourCycle: 'h23',
})
let refreshVersion = 0
let stopWatching: (() => void) | undefined

function result(r: ReplaySummary) {
  if (outdatedReplay(r)) return { tone: 'outdated', text: 'Lỗi thời' }
  if (r.won === 2) return { tone: 'draw', text: 'Hòa' }
  if (r.mine === undefined)
    return { tone: r.won ? 'loss' : 'win', text: r.won ? 'Q thắng' : 'P thắng' }
  return r.won === r.mine ? { tone: 'win', text: 'Thắng' } : { tone: 'loss', text: 'Thua' }
}
function name(r: ReplaySummary, t: number) {
  return r.mine === t ? (r.mode === 'bot' ? 'Bạn' : r.names[t]) : r.names[t]
}
async function refresh() {
  const version = ++refreshVersion
  try {
    const entries = await listReplays()
    if (version !== refreshVersion) return
    rows.value = entries
    const fresh = new Set(entries.map((r) => r.id))
    picked.value = new Set([...picked.value].filter((id) => fresh.has(id)))
    if (!entries.length) picking.value = false
  } catch {
    if (version === refreshVersion) issue.value = 'Chưa mở được kho replay trên thiết bị này.'
  } finally {
    if (version === refreshVersion) loading.value = false
  }
}
onMounted(async () => {
  stopWatching = watchReplays(() => void refresh())
  await refresh()
  const match = restoreMatch()
  if (match) await recoverReplay(match)
})
onBeforeUnmount(() => {
  refreshVersion++
  stopWatching?.()
})

function pickFilter(next: typeof filter.value) {
  filter.value = next
  visible.value = 12
}
function togglePick(id: string) {
  const ids = new Set(picked.value)
  if (ids.has(id)) ids.delete(id)
  else ids.add(id)
  picked.value = ids
}
function togglePicking() {
  picking.value = !picking.value
  picked.value = new Set()
}
function selectFiltered() {
  picked.value = new Set([...picked.value, ...filtered.value.map((r) => r.id)])
}
function askDelete(ids: string[], all = false) {
  if (ids.length) confirmation.value = { ids, all }
}
async function erase() {
  const request = confirmation.value
  if (!request || busy.value) return
  busy.value = true
  try {
    await removeReplays(request.ids)
    confirmation.value = undefined
    say('Đã xóa ' + request.ids.length + ' replay.')
    void nextTick(() => heading.value?.focus({ preventScroll: true }))
  } catch {
    issue.value = 'Chưa xóa được replay. Bạn có thể thử lại.'
    confirmation.value = undefined
  } finally {
    busy.value = false
  }
}
async function importFiles(event: Event) {
  const field = event.target as HTMLInputElement
  const files = Array.from(field.files ?? [])
  field.value = ''
  if (!files.length || busy.value) return
  busy.value = true
  issue.value = ''
  try {
    if (files.reduce((total, f) => total + f.size, 0) > replayFileLimit)
      throw Error('Hãy nhập tối đa 32 MB mỗi lần.')
    const replays: (ReplayArchive | ReplaySummary)[] = []
    for (const file of files) replays.push(...decodeReplays(await file.text(), true))
    const imported = await addReplays(replays)
    say(
      imported.length
        ? 'Đã nhập ' + imported.length + ' replay.'
        : 'Các replay này đã có trong kho.',
    )
    if (imported.length) pickFilter('all')
  } catch (error) {
    issue.value = error instanceof Error ? error.message : 'Chưa nhập được replay.'
  } finally {
    busy.value = false
  }
}
async function exportFiles(ids: string[]) {
  if (!ids.length || busy.value) return
  busy.value = true
  issue.value = ''
  try {
    const playable = new Set(rows.value.filter((row) => !outdatedReplay(row)).map((row) => row.id))
    const replays = (await Promise.all(ids.filter((id) => playable.has(id)).map(getReplay))).filter(
      (item) => item !== undefined,
    )
    if (!replays.length) throw Error('Replay đã được xóa khỏi kho.')
    const json = encodeReplays(replays)
    if (new Blob([json]).size > replayFileLimit)
      throw Error('Hãy chọn ít replay hơn để xuất mỗi lần.')
    const label = replays.length === 1 ? replays[0].id.slice(0, 8) : replays.length + '-van'
    download('Tien-Vua-Replay-' + label + '.json', json, 'application/json')
  } catch (error) {
    issue.value = error instanceof Error ? error.message : 'Chưa xuất được replay.'
  } finally {
    busy.value = false
  }
}
async function openReplay(row: ReplaySummary) {
  if (outdatedReplay(row)) {
    issue.value = outdatedReplayText
    return
  }
  if (busy.value) return
  busy.value = true
  issue.value = ''
  try {
    const archive = await getReplay(row.id)
    if (!archive) throw Error('Replay đã được xóa khỏi kho.')
    viewing.value = {
      archive,
      y: stageY(),
      match: {
        me: row.mine ?? 0,
        bot: 'custom',
        audience: archive.names,
        difficulty: 'normal',
        s: displayBoard(archive.beats[0].board, archive),
        history: [],
      },
    }
    scrollStage()
    void nextTick(() =>
      document.querySelector<HTMLButtonElement>('.replay-crown .battle-tools button')?.focus(),
    )
  } catch (error) {
    issue.value = error instanceof Error ? error.message : 'Chưa mở được replay.'
  } finally {
    busy.value = false
  }
}
function closeReplay() {
  const replay = viewing.value
  viewing.value = undefined
  void nextTick(() => {
    scrollStage(replay?.y)
    document.getElementById('watch-' + replay?.archive.id)?.focus({ preventScroll: true })
  })
}
</script>

<template>
  <Arena
    v-if="viewing"
    :match="viewing.match"
    :archive="viewing.archive"
    @close-replay="closeReplay"
  />
  <div v-else class="archive">
    <header class="archive-hall">
      <img :src="gallery" width="960" height="420" alt="" />
      <div class="archive-intro">
        <h1 ref="heading" tabindex="-1">Tàng Ảnh Các</h1>
        <p>Lưu và xem lại các ván Đấu máy, PvP đã kết thúc trên thiết bị này.</p>
        <dl class="archive-totals" aria-label="Thống kê trong kho">
          <div v-for="[n, label] in totals" :key="label">
            <dt>{{ label }}</dt>
            <dd>{{ n }}</dd>
          </div>
        </dl>
      </div>
    </header>

    <section class="archive-ledger" aria-label="Replay đã lưu">
      <div class="archive-bar">
        <div class="archive-filters" role="group" aria-label="Lọc replay">
          <button
            v-for="[value, label] in filters"
            :key="value"
            type="button"
            :aria-pressed="filter === value"
            @click="pickFilter(value)"
          >
            {{ label }}
          </button>
        </div>
        <div class="archive-actions">
          <input
            ref="input"
            type="file"
            accept=".json,application/json"
            multiple
            hidden
            @change="importFiles"
          />
          <button type="button" class="archive-gold" :disabled="busy" @click="input?.click()">
            <Icon name="upload" :size="17" />
            Nhập replay
          </button>
          <button
            v-if="rows.length"
            type="button"
            :aria-pressed="picking"
            :disabled="busy"
            @click="togglePicking"
          >
            <Icon name="check" :size="17" />
            {{ picking ? 'Xong' : 'Chọn replay' }}
          </button>
          <button
            v-if="rows.length"
            type="button"
            class="archive-danger"
            :disabled="busy"
            @click="
              askDelete(
                rows.map((r) => r.id),
                true,
              )
            "
          >
            <Icon name="trash" :size="17" />
            Xóa tất cả
          </button>
        </div>
      </div>
      <div v-if="picking" class="archive-picks">
        <strong>{{ picked.size }} đã chọn</strong>
        <button type="button" :disabled="busy || !filtered.length" @click="selectFiltered">
          Chọn cả mục này
        </button>
        <button
          type="button"
          :disabled="busy || !rows.some((row) => picked.has(row.id) && !outdatedReplay(row))"
          @click="exportFiles([...picked])"
        >
          <Icon name="save" :size="17" />
          Xuất đã chọn
        </button>
        <button
          type="button"
          class="archive-danger"
          :disabled="busy || !picked.size"
          @click="askDelete([...picked])"
        >
          <Icon name="trash" :size="17" />
          Xóa đã chọn
        </button>
      </div>
      <p v-if="issue" role="alert" class="archive-issue">{{ issue }}</p>
      <div v-if="loading || !filtered.length" class="archive-empty">
        <Relic name="replays" />
        <strong>
          {{
            loading
              ? 'Đang mở sổ trận…'
              : rows.length
                ? 'Chưa có replay trong mục này'
                : 'Sổ trận còn trống'
          }}
        </strong>
        <p v-if="!loading && !rows.length && !issue">
          Hoàn thành một ván hoặc nhập replay từ kỳ thủ khác.
        </p>
      </div>
      <ul v-else class="archive-shelves">
        <li
          v-for="row in filtered.slice(0, visible)"
          :key="row.id"
          class="archive-record"
          :data-selected="picked.has(row.id) || undefined"
        >
          <div class="archive-record-head">
            <label v-if="picking" class="archive-pick">
              <input type="checkbox" :checked="picked.has(row.id)" @change="togglePick(row.id)" />
              <span class="archive-sr">Chọn {{ row.names.join(' gặp ') }}</span>
            </label>
            <Relic v-else :name="row.mode === 'pvp' ? 'pvp' : 'duel'" />
            <span>
              {{ row.mode === 'pvp' ? 'PvP' : 'Đấu máy' }}
              <template v-if="row.mine === undefined">· Đã nhập</template>
            </span>
            <b class="archive-result" :data-result="result(row).tone">{{ result(row).text }}</b>
          </div>
          <div class="archive-versus">
            <div v-for="t in [0, 1]" :key="t" class="archive-seat" :data-seat="t">
              <span class="archive-side">{{ t ? 'Q' : 'P' }}</span>
              <div>
                <strong>{{ name(row, t) }}</strong>
                <span class="archive-seals" role="img" :aria-label="row.seals[t] + ' Ấn'">
                  <Seal v-for="n in 3" :key="n" :on="n <= row.seals[t]" />
                </span>
              </div>
            </div>
          </div>
          <div class="archive-record-info">
            <span>
              <Icon name="history" :size="15" />
              {{ row.turn }} lượt
            </span>
            <span v-if="row.elapsedMs != null">
              <Icon name="clock" :size="15" />
              {{ clockText(Math.floor(row.elapsedMs / 1000)) }}
            </span>
            <time v-if="row.endedAt != null" :datetime="new Date(row.endedAt).toISOString()">
              {{ dates.format(row.endedAt) }}
            </time>
            <span v-if="row.partial" class="archive-partial">
              Bản ghi một phần · từ lượt {{ row.firstTurn }}
            </span>
          </div>
          <div class="archive-card-actions">
            <span v-if="outdatedReplay(row)" class="archive-partial">
              Dùng phiên bản luật khác · Không thể phát
            </span>
            <button
              v-else
              :id="'watch-' + row.id"
              type="button"
              class="archive-gold"
              :disabled="busy"
              @click="openReplay(row)"
            >
              <Icon name="resume" :size="17" />
              Xem lại
            </button>
            <button
              v-if="!outdatedReplay(row)"
              type="button"
              :disabled="busy"
              @click="exportFiles([row.id])"
            >
              <Icon name="save" :size="17" />
              Xuất
            </button>
            <button
              type="button"
              class="archive-danger"
              :aria-label="'Xóa replay ' + row.names.join(' gặp ')"
              :disabled="busy"
              @click="askDelete([row.id])"
            >
              <Icon name="trash" :size="18" />
            </button>
          </div>
        </li>
      </ul>
      <button
        v-if="visible < filtered.length"
        class="archive-more"
        type="button"
        @click="visible += 12"
      >
        Xem thêm
      </button>
    </section>
  </div>
  <Modal
    v-if="confirmation"
    :title="
      confirmation.all
        ? 'Xóa toàn bộ replay'
        : confirmation.ids.length === 1
          ? 'Xóa replay'
          : 'Xóa các replay đã chọn'
    "
    @close="!busy && (confirmation = undefined)"
  >
    <p>
      Bạn muốn xóa {{ confirmation.all ? 'toàn bộ ' : '' }}{{ confirmation.ids.length }} replay khỏi
      thiết bị này? Thao tác này không thể hoàn tác.
    </p>
    <div class="row archive-confirm">
      <button type="button" autofocus :disabled="busy" @click="confirmation = undefined">
        Giữ lại
      </button>
      <button type="button" class="danger" :disabled="busy" @click="erase">
        <Icon name="trash" :size="18" />
        Xác nhận xóa
      </button>
    </div>
  </Modal>
</template>
