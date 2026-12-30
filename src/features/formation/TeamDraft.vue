<script setup lang="ts">
import { matchesOrigin, includesOrigin } from '../../domain/origins'
import OriginFilter from '../../ui/OriginFilter.vue'
import PageTurns from '../../ui/PageTurns.vue'
import Insignia from '../../ui/Insignia.vue'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { books, by, group, norm, units } from '../../domain/catalog'
import { desk, valid } from '../../domain/desk'
import { cleanName, savedFor, updateSaved } from './savedTeams'
import type { SavedTeam } from '../../domain/types'
import Icon from '../../ui/Icon.vue'
import FilterRail from './FilterRail.vue'
import Cover from '../../ui/Cover.vue'
import Finder from '../../ui/Finder.vue'

import Modal from '../../ui/Modal.vue'
import SkillBook from '../../ui/SkillBook.vue'
import {
  fromPreset,
  initial,
  presetList,
  same,
  searchable,
  substitute,
  type Draft,
  type Preset,
} from './formation'
const props = defineProps<{
  ids: string[]
  context: string
  slot: number
  sealed?: boolean
  editor?: { name: string; before?: SavedTeam }
  playable?: (id: string) => boolean
}>()
const emit = defineEmits<{ cancel: []; apply: [value: Draft]; saved: [name: string] }>()
const screen = ref<HTMLDialogElement>(),
  results = ref<HTMLElement>()
const origin = ref('')
const picking = ref(props.slot >= 0),
  active = ref(Math.max(props.slot, 0))
const query = ref(''),
  filter = ref(''),
  preview = ref(''),
  limit = ref(24)
const trail = shallowRef([{ draft: initial(props.ids), key: '' }])
const latest = computed(() => trail.value.at(-1)!)
const draft = computed(() => latest.value.draft)
const current = computed(() => draft.value.ids[active.value])
const king = computed(() => by(current.value)?.king ?? active.value === 0)
const editName = ref(props.editor?.name ?? '')
const saveError = ref('')
const slotLabel = (k: number) =>
  by(draft.value.ids[k])?.name ?? (k === 0 ? 'Chọn Vua' : 'Chọn tướng')
function submit() {
  if (!props.editor) return emit('apply', draft.value)
  if (!valid(draft.value.ids)) return
  const name = cleanName(editName.value)
  saveError.value = updateSaved(props.editor.before, { name, ids: draft.value.ids }, true)
  if (!saveError.value) emit('saved', name)
}
function pick(id: string) {
  const filling = !current.value
  change(substitute(draft.value, active.value, id))
  if (filling) {
    const next = draft.value.ids.indexOf('')
    if (next >= 0) {
      query.value = ''
      focus(next)
    }
  }
}

const pool = computed(() => units.value.filter((u) => !props.playable || props.playable(u.id)))
const playableIds = computed(() => new Set(pool.value.map((u) => u.id)))
const lineups = computed(() =>
  presetList(draft.value.ids).filter((p) => p.ids.every((id) => playableIds.value.has(id))),
)
const lineupWords = computed(
  () =>
    new Map(
      lineups.value.map((p) => [
        p.key,
        [norm(p.name + ' ' + p.caption), ...p.ids.map((id) => searchable(by(id)).text)].join(' '),
      ]),
    ),
)
const selected = computed(() => {
  if (!picking.value && filter.value === 'saved') {
    const team = savedFor(draft.value.ids)
    return lineups.value.find(
      (p) => p.kind === 'saved' && p.name === team?.name && same(p.ids, draft.value.ids),
    )?.key
  }
  if (latest.value.key && lineups.value.some((p) => p.key === latest.value.key))
    return latest.value.key
  return lineups.value.find((p) => same(p.ids, draft.value.ids))?.key
})
const categories = [
  ['saved', 'Đã lưu'],
  ['deck', 'Bộ quân'],
  ['pack', 'Pack'],
]
const candidates = computed(() => pool.value.filter((u) => u.king === king.value))
const filters = computed(() => {
  if (!picking.value)
    return categories.filter(
      ([kind]) => kind === 'saved' || lineups.value.some((p) => p.kind === kind),
    )
  const available = new Set(candidates.value.map((u) => u.set))
  return [
    ['*', 'Yêu thích'],
    ...books.value.filter((b) => available.has(b.id)).map((b) => [b.id, b.name]),
  ]
})
const term = computed(() => norm(query.value).replace(/\s+/g, ' '))
const matches = (text: string) => text.includes(term.value)
function matchedSkill(id: string) {
  if (!term.value) return
  const data = searchable(by(id))
  if (matches(data.title)) return
  return data.entries.find((e) => matches(e.text))
}
const sets = computed(() =>
  lineups.value.filter(
    (p) =>
      includesOrigin(p.ids, origin.value) &&
      (!filter.value || p.kind === filter.value) &&
      (!term.value || matches(lineupWords.value.get(p.key)!)),
  ),
)
const pieces = computed(() =>
  candidates.value.filter(
    (u) =>
      matchesOrigin(u.id, origin.value) &&
      (!filter.value ||
        (filter.value === '*' ? desk.fav.includes(u.id) : u.set === filter.value)) &&
      (!term.value || matches(searchable(u).text)),
  ),
)
const total = computed(() => (picking.value ? pieces.value.length : sets.value.length))
function clear() {
  origin.value = ''
  query.value = ''
  filter.value = ''
}
function tab(unit: boolean) {
  if (unit !== picking.value) {
    picking.value = unit
    clear()
  }
}
function focus(k: number) {
  if ((by(draft.value.ids[k])?.king ?? k === 0) !== king.value) clear()
  active.value = k
  tab(true)
}
function change(value: Draft, key = '') {
  if (value === draft.value || (key === selected.value && same(value.ids, draft.value.ids))) return
  trail.value = [...trail.value, { draft: value, key }]
}
function load(p: Preset) {
  change(fromPreset(p, props.ids), p.key)
}
function choosePreview() {
  pick(preview.value)
  preview.value = ''
}
function undo() {
  if (trail.value.length > 1) trail.value = trail.value.slice(0, -1)
}
watch([picking, king, filter, query, origin], () => {
  limit.value = 24
  if (results.value) results.value.scrollTop = 0
})
watch(king, () => {
  if (!filters.value.some(([k]) => k === filter.value)) filter.value = ''
})
onMounted(() => screen.value?.showModal())
onBeforeUnmount(() => screen.value?.close())
</script>
<template>
  <Teleport to="body">
    <dialog
      ref="screen"
      class="formation muster"
      :aria-label="'Xếp đội · ' + context"
      @cancel.prevent="emit('cancel')"
    >
      <div class="draft-shell">
        <div class="draft-bar">
          <button
            class="draft-icon"
            aria-label="Hủy xếp đội"
            title="Hủy xếp đội"
            @click="emit('cancel')"
          >
            <Icon name="close" :size="22" />
          </button>
          <h2>{{ editor ? context : 'Xếp đội' }}</h2>
          <button
            class="draft-icon"
            title="Hoàn tác"
            aria-label="Hoàn tác"
            :disabled="trail.length === 1"
            @click="undo"
          >
            <Icon name="back" />
          </button>
          <button
            class="primary draft-apply"
            :disabled="!!editor && (!cleanName(editName) || !valid(draft.ids))"
            @click="submit"
          >
            <Icon name="check" />
            {{
              editor
                ? valid(draft.ids)
                  ? 'Lưu đội'
                  : 'Lưu ' + draft.ids.filter(Boolean).length + '/4'
                : 'Áp dụng'
            }}
          </button>
        </div>
        <div class="draft-stage" :class="{ 'is-editing': editor }">
          <section class="draft-team" aria-label="Đội đang xếp">
            <label class="draft-edit-name" v-if="editor">
              <Icon name="quill" :size="17" />
              <input
                v-model="editName"
                aria-label="Tên đội"
                placeholder="Đặt tên đội"
                maxlength="65"
                @input="saveError = ''"
                @focus="($event.target as HTMLInputElement).select()"
              />
            </label>
            <div v-else class="draft-title">{{ context }}</div>
            <div class="draft-slots">
              <button
                v-for="(id, k) in draft.ids"
                :key="k"
                :class="id ? group(by(id).set).style : 'draft-vacant'"
                :aria-pressed="picking && active === k"
                :aria-label="'Đổi ID ' + (k + 1) + ' · ' + slotLabel(k)"
                @click="focus(k)"
              >
                <span class="draft-socket">
                  <Insignia v-if="id" :id="id" :king="by(id).king" />
                  <span v-else class="empty-medal">
                    <Icon :name="k === 0 ? 'king' : 'pawn'" :size="31" />
                    <Icon name="plus" :size="14" />
                  </span>
                  <span class="draft-number">{{ k + 1 }}</span>
                </span>
                <span class="draft-name">{{ slotLabel(k) }}</span>
              </button>
            </div>
            <p>
              <b>{{ draft.ids.filter(Boolean).length }} / 4</b>
              {{ !valid(draft.ids) ? 'Chọn 1 Vua và 3 Tướng' : 'Chọn hai Tướng để đổi chỗ' }}
            </p>
          </section>
          <section class="draft-catalog" aria-label="Kho đội hình và quân">
            <div class="draft-tools">
              <div class="draft-tabs">
                <button :aria-pressed="!picking" @click="tab(false)">
                  <Icon name="home" />
                  Đội hình
                </button>
                <button :aria-pressed="picking" @click="tab(true)">
                  <Icon name="pawn" />
                  Từng quân
                </button>
              </div>
              <div class="origin-lookup">
                <Finder
                  v-model="query"
                  :label="picking ? 'Tên, mã, sở trường hoặc chiêu' : 'Tìm đội, quân hoặc chiêu'"
                />
                <OriginFilter v-model="origin" :collection="picking ? undefined : 'team'" />
              </div>
            </div>
            <FilterRail :key="picking ? 'units' + king : 'teams'">
              <button :aria-pressed="!filter" @click="filter = ''">Tất cả</button>
              <button
                v-for="[code, name] in filters"
                :key="code"
                :aria-pressed="filter === code"
                @click="filter = filter === code ? '' : code"
              >
                <Icon v-if="code === '*'" name="star" :size="15" :filled="filter === code" />
                {{ name }}
              </button>
            </FilterRail>
            <div class="draft-state" role="status">
              <span v-if="picking">ID {{ active + 1 }} · {{ slotLabel(active) }}</span>
              <span v-else>Chọn đội hoặc chạm ID để đổi quân</span>
              <strong>{{ total }} {{ picking ? (king ? 'Vua' : 'tướng') : 'đội' }}</strong>
            </div>
            <div
              class="draft-results"
              ref="results"
              tabindex="0"
              role="region"
              aria-label="Kết quả"
            >
              <div
                v-if="!picking && filter === 'saved' && !total && !term && !origin"
                class="draft-empty"
              >
                <Icon name="star" :size="32" />
                <b>
                  {{
                    playable && desk.pairs.length
                      ? 'Chưa có đội đã lưu dùng được với máy'
                      : 'Chưa lưu đội nào'
                  }}
                </b>
                <small>
                  {{
                    editor
                      ? 'Chọn bộ có sẵn hoặc từng quân để tạo đội đầu tiên.'
                      : playable && desk.pairs.length
                        ? 'Đội có quân tự tạo chưa thể vào trận.'
                        : 'Lưu đội để chọn lại khi Đấu máy hoặc Đấu người.'
                  }}
                </small>
                <button @click="clear">Xem các bộ</button>
              </div>
              <div v-else-if="!total" class="draft-empty">
                <Icon name="search" :size="32" />
                <b>
                  {{
                    filter === '*' && !query && !origin
                      ? 'Chưa có quân yêu thích ở vị trí này'
                      : 'Không tìm thấy kết quả'
                  }}
                </b>
                <button @click="clear">Xóa bộ lọc</button>
              </div>
              <div v-else-if="!picking" class="draft-grid">
                <article
                  v-for="p in sets.slice(0, limit)"
                  :key="p.key"
                  class="draft-deck"
                  :class="[p.style, { 'is-current': selected === p.key }]"
                >
                  <div class="cover">
                    <Cover :kind="p.style" :title="p.name" :subtitle="p.caption" />
                  </div>
                  <div class="draft-members">
                    <span v-for="id in p.ids" :key="id">
                      <Insignia :id="id" :king="by(id).king" :class="group(by(id).set).style" />
                      {{ by(id).name }}
                    </span>
                  </div>
                  <button
                    class="draft-load"
                    :aria-label="'Xếp ' + p.name + ' · ' + p.caption"
                    :aria-pressed="selected === p.key"
                    @click="load(p)"
                  >
                    <Icon v-if="selected === p.key" name="check" :size="18" />
                  </button>
                </article>
              </div>
              <div v-else class="draft-grid draft-pieces" :class="{ sovereigns: king }">
                <article
                  v-for="u in pieces.slice(0, limit)"
                  v-memo="[u, current === u.id, draft.ids.indexOf(u.id), term]"
                  :key="u.id"
                  class="draft-piece"
                  :class="[group(u.set).style, { 'is-current': u.id === current }]"
                >
                  <button
                    class="draft-pick"
                    :aria-pressed="current === u.id"
                    :aria-label="
                      (current === u.id
                        ? 'Đang chọn '
                        : draft.ids.includes(u.id)
                          ? 'Đổi chỗ với '
                          : 'Chọn ') + u.name
                    "
                    @click="pick(u.id)"
                  >
                    <Insignia class="dv-crest" :id="u.id" :king="u.king" />
                    <span>
                      <small>
                        {{ group(u.set).name }}
                        <b v-if="draft.ids.includes(u.id)">
                          · ID {{ draft.ids.indexOf(u.id) + 1 }}
                        </b>
                      </small>
                      <strong>
                        {{ u.name }}
                        <Icon v-if="u.id === current" name="check" :size="16" />
                        <Icon v-else-if="draft.ids.includes(u.id)" name="compare" :size="15" />
                      </strong>
                      <small>{{ matchedSkill(u.id)?.label ?? u.role }}</small>
                    </span>
                  </button>
                  <button
                    class="draft-info"
                    :aria-label="'Xem chiêu ' + u.name"
                    :title="'Xem chiêu ' + u.name"
                    @click="preview = u.id"
                  >
                    <Icon name="rules" :size="20" />
                    <span v-if="king">Xem chiêu</span>
                  </button>
                </article>
              </div>
              <button class="draft-more" v-if="total > limit" @click="limit += 24">
                Xem thêm
                <Icon name="plus" :size="16" />
              </button>
            </div>
            <PageTurns label="Lật danh sách xếp đội" />
          </section>
        </div>
      </div>
    </dialog>
  </Teleport>
  <Modal v-if="saveError" title="Chưa lưu đội" @close="saveError = ''">
    <p role="alert">{{ saveError }}</p>
    <button @click="saveError = ''">Quay lại sửa</button>
  </Modal>
  <Modal
    v-if="preview"
    atlas
    :title="by(preview).king ? 'Thăng Vị' : 'Hồ sơ quân'"
    wide
    @close="preview = ''"
  >
    <SkillBook
      profile
      :id="preview"
      :initial="matchedSkill(preview)?.tier"
      :start-form="matchedSkill(preview)?.form"
    >
      <button v-if="preview !== current" class="primary" @click="choosePreview">
        {{ draft.ids.includes(preview) ? 'Đổi chỗ với' : 'Chọn' }} {{ by(preview).name }} · ID
        {{ active + 1 }}
      </button>
    </SkillBook>
  </Modal>
</template>
