<script setup lang="ts">
import OriginFilter from '../../ui/OriginFilter.vue'
import { includesOrigin } from '../../domain/origins'
import PageTurns from '../../ui/PageTurns.vue'
import Insignia from '../../ui/Insignia.vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { by, group, norm, books, full } from '../../domain/catalog'
import { teamReturn } from '../../domain/navigation'
import { desk, setup, valid } from '../../domain/desk'
import type { SavedTeam } from '../../domain/types'
import Cover from '../../ui/Cover.vue'
import Icon from '../../ui/Icon.vue'
import Modal from '../../ui/Modal.vue'
import Finder from '../../ui/Finder.vue'
import TeamDraft from './TeamDraft.vue'
import { searchable } from './formation'
import { savedFor, snapshot, nextName, updateSaved } from './savedTeams'

const props = defineProps<{
  manager?: boolean
  seed?: SavedTeam
  playable?: (id: string) => boolean
  current?: string[]
  opponent?: boolean
  currentName?: string
}>()
const emit = defineEmits<{ close: []; manage: []; use: [team: SavedTeam] }>()
const screen = ref<HTMLDialogElement>(),
  scroll = ref<HTMLElement>()
const origin = ref('')
function clearSearch() {
  query.value = ''
  origin.value = ''
}
const query = ref(''),
  alphabetical = ref(false),
  limit = ref(18)
const removing = ref<SavedTeam>(),
  notice = ref(''),
  problem = ref('')
const edit = ref<{ name: string; ids: string[]; title: string; before?: SavedTeam }>()
const templates = computed(() => books.value.filter(full))
const choices = computed(() =>
  templates.value.filter((book) => !props.playable || setup(book).every(props.playable)),
)
function startFrom(seed: SavedTeam) {
  notice.value = ''
  edit.value = { name: nextName(seed.name), ids: seed.ids.slice(), title: 'Tạo đội' }
}
if (props.seed) startFrom(props.seed)
const using = computed(() =>
  props.current ? savedFor(props.current, props.currentName) : undefined,
)
const available = computed(() =>
  desk.pairs
    .filter((team) => valid(team.ids))
    .map((team) => ({
      team,
      king: by(team.ids.find((id) => by(id).king)!),
      ready: !props.playable || team.ids.every(props.playable),
    })),
)
const teamWords = computed(() =>
  available.value.map(({ team }) =>
    [norm(team.name), ...team.ids.map((id) => searchable(by(id)).text)].join(' '),
  ),
)
const found = computed(() => {
  const term = norm(query.value)
  const list = available.value.filter(
    ({ team }, i) =>
      includesOrigin(team.ids, origin.value) && (!term || teamWords.value[i].includes(term)),
  )
  if (alphabetical.value)
    list.sort((a, b) => a.team.name.localeCompare(b.team.name, 'vi', { numeric: true }))
  return list
})
function begin(from?: SavedTeam, copy = false) {
  notice.value = ''
  edit.value = from
    ? {
        name: copy ? nextName(from.name.slice(0, 48) + ' · Bản sao') : from.name,
        ids: from.ids.slice(),
        title: copy ? 'Nhân bản đội' : 'Sửa đội',
        before: copy ? undefined : snapshot(from),
      }
    : { name: nextName('Đội mới'), ids: ['', '', '', ''], title: 'Tạo đội' }
}
function top() {
  limit.value = 18
  if (scroll.value) scroll.value.scrollTop = 0
}
function saved(name: string) {
  edit.value = undefined
  clearSearch()
  alphabetical.value = false
  top()
  notice.value = 'Đã lưu “' + name + '”'
}
function remove() {
  if (!removing.value) return
  problem.value = updateSaved(removing.value, undefined)
  if (problem.value) return
  removing.value = undefined
  notice.value = 'Đã xóa khỏi kho'
}
watch([query, alphabetical, origin], top)
watch([query, origin], ([term, place]) => {
  if (term || place) notice.value = ''
})
onMounted(() => {
  if (!props.manager) screen.value?.showModal()
})
onBeforeUnmount(() => {
  if (!props.manager) screen.value?.close()
})
</script>
<template>
  <div v-if="manager" class="between heading team-heading">
    <div>
      <p>{{ desk.pairs.length }} đội đã lưu</p>
    </div>
    <button class="primary new-team" @click="begin()">
      <Icon name="plus" />
      Tạo đội
    </button>
  </div>
  <Teleport to="body" :disabled="manager">
    <component
      :is="manager ? 'section' : 'dialog'"
      ref="screen"
      :class="manager ? 'team-manager' : 'formation vault'"
      :aria-label="opponent ? 'Chọn đội cho máy' : 'Kho đội'"
      @cancel.prevent="emit('close')"
    >
      <div :class="manager ? 'team-page' : 'draft-shell'">
        <div v-if="!manager" class="draft-bar">
          <button class="draft-icon" aria-label="Đóng kho đội" @click="emit('close')">
            <Icon name="close" :size="22" />
          </button>
          <h2>
            {{ opponent ? 'Đội cho máy' : 'Kho đội' }}
            <span>{{ desk.pairs.length }} đội</span>
          </h2>
          <button class="manage-roster" @click="emit('manage')">
            <Icon name="teams" />
            Quản lý đội hình
          </button>
        </div>
        <section v-if="manager" class="team-templates" aria-label="Tạo nhanh từ bộ quân">
          <h2>Tạo từ bộ có sẵn</h2>
          <div class="team-presets">
            <button
              v-for="book in templates"
              :key="book.id"
              :class="['cover', book.style]"
              :aria-label="'Tạo đội từ ' + book.name"
              @click="startFrom({ name: book.name, ids: setup(book) })"
            >
              <Cover
                :kind="book.style"
                :title="book.name"
                :subtitle="book.members.find((m) => m.king)?.name"
              />
              <span class="squad-line" aria-hidden="true">
                <Insignia
                  v-for="u in book.members.slice(0, 4)"
                  :key="u.id"
                  :id="u.id"
                  :king="u.king"
                />
              </span>
              <span class="raise-flag">
                <Icon name="plus" :size="19" />
                Tạo đội
              </span>
            </button>
          </div>
        </section>
        <div class="vault-content">
          <div
            class="vault-defaults"
            v-if="!manager && !opponent"
            role="group"
            aria-label="Bộ quân có sẵn"
          >
            <button
              v-for="book in choices"
              type="button"
              :key="book.id"
              :class="book.style"
              :aria-pressed="current?.join() === setup(book).join()"
              @click="emit('use', { name: book.name, ids: setup(book) })"
            >
              <Icon :name="book.style" />
              {{ book.name }}
            </button>
          </div>
          <h2 v-if="manager">Đội của tôi</h2>
          <div v-if="!manager || desk.pairs.length || query" class="vault-tools">
            <Finder v-model="query" label="Tìm đội, quân, chiêu" />
            <OriginFilter v-if="desk.pairs.length" v-model="origin" collection="saved" />
            <button
              :aria-pressed="alphabetical"
              title="Đổi thứ tự"
              @click="alphabetical = !alphabetical"
            >
              <Icon :name="alphabetical ? 'roster' : 'clock'" :size="16" />
              {{ alphabetical ? 'A – Z' : 'Gần đây' }}
            </button>
          </div>
          <div v-if="!manager || desk.pairs.length || notice" class="vault-hint" role="status">
            <span v-if="notice">{{ notice }}</span>
            <span v-else-if="query || origin">{{ found.length }} đội phù hợp</span>
            <span v-else-if="opponent">
              Máy tự trộn màu khi vào trận. Bạn có thể chọn cùng đội với máy.
            </span>
            <span v-else>Chọn đội đã lưu từ Kho đội khi Đấu máy hoặc Đấu người.</span>
          </div>
          <div
            class="vault-results"
            ref="scroll"
            role="region"
            aria-label="Đội của tôi"
            tabindex="0"
          >
            <div v-if="!found.length && !manager" class="vault-empty">
              <Icon name="decks" :size="44" />
              <h3>{{ query || origin ? 'Không tìm thấy đội' : 'Chưa có đội đã lưu' }}</h3>
              <p>
                {{
                  query || origin
                    ? 'Thử tìm tên khác hoặc xóa bộ lọc.'
                    : 'Vào Quản lý đội hình để tạo đội, sau đó quay lại chọn.'
                }}
              </p>
              <button v-if="query || origin" @click="clearSearch">
                {{ origin ? 'Xóa bộ lọc' : 'Xóa tìm kiếm' }}
              </button>
            </div>
            <div v-else-if="!found.length" class="vault-empty">
              <svg
                viewBox="0 0 160 108"
                width="146"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linejoin="round"
              >
                <g
                  v-for="(angle, i) in [-20, 20, 0]"
                  :key="i"
                  :transform="'rotate(' + angle + ' 80 114)'"
                >
                  <rect
                    x="46"
                    y="7"
                    width="68"
                    height="92"
                    rx="9"
                    :fill="i === 2 ? 'var(--mint)' : 'var(--paper2)'"
                  />
                  <path d="M54 22 61 15h38l7 7v61l-7 8H61l-7-8Z" opacity=".6" />
                </g>
                <path d="m61 41 12 8 7-14 8 14 11-8-6 22H67zM69 69h22m-13 11 2-2 2 2-2 2z" />
              </svg>
              <h3 v-if="desk.pairs.length">Không tìm thấy đội</h3>
              <button v-else class="primary" @click="begin()">
                <Icon name="plus" />
                Tạo đội đầu tiên
              </button>
              <p>
                {{
                  desk.pairs.length
                    ? 'Thử tên khác hoặc tìm theo một chiêu.'
                    : 'Chọn một Vua và ba tướng hoặc bắt đầu từ bộ có sẵn.'
                }}
              </p>
              <button v-if="desk.pairs.length" @click="clearSearch">
                {{ origin ? 'Xóa bộ lọc' : 'Xóa tìm kiếm' }}
              </button>
            </div>
            <div v-else class="vault-grid">
              <article
                class="vault-card"
                v-for="{ team, king, ready } in found.slice(0, limit)"
                :key="team.name + '|' + team.ids.join('|')"
                :class="group(king.set).style"
              >
                <div class="cover">
                  <Cover
                    :kind="group(king.set).style"
                    :title="team.name"
                    :subtitle="king.name + ' · ' + group(king.set).name"
                  />
                </div>
                <div class="save-grid">
                  <div v-for="(id, k) in team.ids" :key="id" :class="group(by(id).set).style">
                    <span class="draft-number">
                      <Insignia :id="id" :king="by(id).king" />
                      {{ k + 1 }}
                    </span>
                    {{ by(id).name }}
                  </div>
                </div>
                <div v-if="manager" class="vault-actions">
                  <button :aria-label="'Sửa ' + team.name" @click="begin(team)">
                    <Icon name="quill" :size="16" />
                    Sửa
                  </button>
                  <button :aria-label="'Nhân bản ' + team.name" @click="begin(team, true)">
                    <Icon name="copy" :size="16" />
                    Nhân bản
                  </button>
                  <button
                    class="red"
                    :aria-label="'Xóa ' + team.name"
                    title="Xóa đội"
                    @click="
                      () => {
                        removing = snapshot(team)
                        problem = ''
                      }
                    "
                  >
                    <Icon name="trash" />
                  </button>
                </div>
                <div class="vault-use">
                  <button :disabled="!ready" @click="emit('use', team)">
                    <Icon v-if="ready" name="duel" :size="16" />
                    {{
                      !ready
                        ? 'Quân tự tạo chưa thể vào trận'
                        : manager
                          ? teamReturn
                            ? 'Chọn và quay lại'
                            : 'Đấu máy'
                          : using === team
                            ? 'Đang chọn'
                            : opponent
                              ? 'Cho máy dùng'
                              : 'Dùng đội này'
                    }}
                  </button>
                </div>
              </article>
            </div>
            <button v-if="limit < found.length" class="draft-more" @click="limit += 18">
              Xem thêm
              <Icon name="plus" />
            </button>
          </div>
          <PageTurns v-if="!manager" label="Lật danh sách đội" />
        </div>
      </div>
    </component>
  </Teleport>
  <TeamDraft
    v-if="manager && edit"
    :ids="edit.ids"
    :context="edit.title"
    :slot="Math.max(0, edit.ids.indexOf(''))"
    :editor="edit"
    @cancel="edit = undefined"
    @saved="saved"
  />
  <Modal v-if="manager && removing" title="Xóa đội khỏi kho?" @close="removing = undefined">
    <p>Xóa “{{ removing.name }}” khỏi Kho đội? Ván đang chơi vẫn giữ nguyên.</p>
    <p role="alert" class="red" v-if="problem">{{ problem }}</p>
    <div class="save-actions">
      <button @click="removing = undefined">Hủy</button>
      <button class="red" @click="remove">Xóa đội</button>
    </div>
  </Modal>
</template>
