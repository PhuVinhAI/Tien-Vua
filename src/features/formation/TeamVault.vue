<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { by, group, norm, sides } from '../../domain/catalog'
import { desk } from '../../domain/desk'
import type { SavedTeam } from '../../domain/types'
import Cover from '../../ui/Cover.vue'
import Icon from '../../ui/Icon.vue'
import Modal from '../../ui/Modal.vue'
import Finder from '../../ui/Finder.vue'
import TeamDraft from './TeamDraft.vue'
import { searchable } from './formation'
import { savedFor, snapshot, nextName, updateSaved } from './savedTeams'

const props = defineProps<{
  playable?: (id: string) => boolean
  current?: string[]
  opponent?: boolean
  currentName?: string
}>()
const emit = defineEmits<{ close: []; use: [team: SavedTeam, t: number] }>()
const screen = ref<HTMLDialogElement>(),
  scroll = ref<HTMLElement>()
const query = ref(''),
  alphabetical = ref(false),
  limit = ref(18)
const removing = ref<SavedTeam>(),
  notice = ref(''),
  problem = ref('')
const edit = ref<{ name: string; ids: string[]; title: string; before?: SavedTeam }>()
const selected = computed(() => desk.slots.map((ids) => savedFor(ids)))
const using = computed(() =>
  props.current ? savedFor(props.current, props.currentName) : undefined,
)
const available = computed(() => {
  const rows = new Map<string, string>()
  function words(id: string) {
    if (!rows.has(id)) rows.set(id, searchable(by(id)).text)
    return rows.get(id)
  }
  return desk.pairs.map((team) => {
    const king = by(team.ids.find((id) => by(id).king)!)
    return {
      team,
      king,
      ready: !props.playable || team.ids.every(props.playable),
      text: norm(team.name + ' ' + team.ids.map(words).join(' ')),
    }
  })
})
const found = computed(() => {
  const term = norm(query.value)
  const list = available.value.filter((row) => row.text.includes(term))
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
  query.value = ''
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
watch([query, alphabetical], top)
watch(query, (value) => {
  if (value) notice.value = ''
})
onMounted(() => screen.value?.showModal())
onBeforeUnmount(() => screen.value?.close())
</script>
<template>
  <Teleport to="body">
    <dialog
      ref="screen"
      class="formation vault"
      :aria-label="opponent ? 'Chọn đội cho máy' : 'Kho đội'"
      @cancel.prevent="emit('close')"
    >
      <div class="draft-shell">
        <div class="draft-bar">
          <button class="draft-icon" aria-label="Đóng kho đội" @click="emit('close')">
            <Icon name="close" :size="22" />
          </button>
          <h2>
            {{ opponent ? 'Đội cho máy' : 'Kho đội' }}
            <span>{{ desk.pairs.length }} đội</span>
          </h2>
          <button class="primary new-team" @click="begin()">
            <Icon name="plus" />
            Tạo đội
          </button>
        </div>
        <div class="vault-content">
          <div class="vault-tools">
            <Finder v-model="query" label="Tìm đội, quân, chiêu" />
            <button
              :aria-pressed="alphabetical"
              title="Đổi thứ tự"
              @click="alphabetical = !alphabetical"
            >
              <Icon :name="alphabetical ? 'roster' : 'clock'" :size="16" />
              {{ alphabetical ? 'A – Z' : 'Gần đây' }}
            </button>
          </div>
          <div class="vault-hint" role="status">
            <span v-if="notice">{{ notice }}</span>
            <span v-else-if="query">{{ found.length }} đội phù hợp</span>
            <span v-else-if="opponent">
              Máy tự trộn màu khi vào trận. Bạn có thể chọn cùng đội với máy.
            </span>
            <span v-else>Dùng chung cho Ghép đội và Đấu máy trên trình duyệt này.</span>
          </div>
          <div
            class="vault-results"
            ref="scroll"
            role="region"
            aria-label="Đội của tôi"
            tabindex="0"
          >
            <div v-if="!found.length" class="vault-empty">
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
              <h3>{{ desk.pairs.length ? 'Không tìm thấy đội' : 'Tạo đội đầu tiên' }}</h3>
              <p>
                {{
                  desk.pairs.length
                    ? 'Thử tên khác hoặc tìm theo một chiêu.'
                    : 'Chọn một Vua và ba tướng, hoặc bắt đầu từ bộ có sẵn. Mỗi đội giữ thứ tự ID 1–4 của riêng mình.'
                }}
              </p>
              <button v-if="desk.pairs.length" @click="query = ''">Xóa tìm kiếm</button>
              <button v-else class="primary" @click="begin()">
                <Icon name="plus" />
                Chọn quân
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
                      <Icon :name="by(id).king ? 'king' : 'pawn'" :size="15" />
                      {{ k + 1 }}
                    </span>
                    {{ by(id).name }}
                  </div>
                </div>
                <div class="vault-actions">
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
                  <button v-if="playable" :disabled="!ready" @click="emit('use', team, 0)">
                    <Icon v-if="ready" name="duel" :size="16" />
                    {{
                      !ready
                        ? 'Chỉ dùng trong Ghép đội'
                        : using === team
                          ? 'Đang chọn'
                          : opponent
                            ? 'Cho máy dùng'
                            : 'Dùng đội này'
                    }}
                  </button>
                  <template v-else>
                    <button v-for="(s, t) in sides" :key="t" @click="emit('use', team, t)">
                      <Icon v-if="selected[t] === team" name="check" :size="16" />
                      Xếp {{ s }}
                    </button>
                  </template>
                </div>
              </article>
            </div>
            <button v-if="limit < found.length" class="draft-more" @click="limit += 18">
              Xem thêm
              <Icon name="plus" />
            </button>
          </div>
        </div>
      </div>
    </dialog>
  </Teleport>
  <TeamDraft
    v-if="edit"
    :ids="edit.ids"
    :context="edit.title"
    :slot="0"
    :editor="edit"
    @cancel="edit = undefined"
    @saved="saved"
  />
  <Modal v-if="removing" title="Xóa đội khỏi kho?" @close="removing = undefined">
    <p>
      Xóa “{{ removing.name }}” khỏi kho chung của cả hai chế độ? Các quân trên bàn và ván đang chơi
      sẽ giữ nguyên.
    </p>
    <p role="alert" class="red" v-if="problem">{{ problem }}</p>
    <div class="save-actions">
      <button @click="removing = undefined">Hủy</button>
      <button class="red" @click="remove">Xóa đội</button>
    </div>
  </Modal>
</template>
