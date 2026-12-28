<script setup lang="ts">
import { computed, ref } from 'vue'
import { by, group } from '../../domain/catalog'
import type { SavedTeam } from '../../domain/types'
import { cleanName, named, savedFor, snapshot, suggested, updateSaved } from './savedTeams'
import { remember, same } from './formation'
import Modal from '../../ui/Modal.vue'
import Icon from '../../ui/Icon.vue'

const props = defineProps<{ ids: string[]; variant?: 'header' | 'manage'; entry?: string }>()
const saved = computed(() => savedFor(props.ids, props.entry))
const mode = ref<'' | 'edit' | 'delete' | 'replace'>('')
const existing = ref<SavedTeam>(),
  target = ref<SavedTeam>()
const roster = ref<string[]>([]),
  name = ref(''),
  error = ref('')
const title = computed(() =>
  mode.value === 'delete'
    ? 'Bỏ lưu đội?'
    : mode.value === 'replace'
      ? 'Thay đội đã lưu?'
      : existing.value
        ? 'Sửa đội đã lưu'
        : 'Lưu đội',
)
const conflict = computed(() => {
  const other = named(name.value)
  return other && !same(other.ids, roster.value) ? other : undefined
})
const label = computed(() => (saved.value ? 'Sửa đội đã lưu · ' + saved.value.name : 'Lưu đội'))
function open() {
  existing.value = saved.value ? snapshot(saved.value) : undefined
  roster.value = props.ids.slice()
  name.value = existing.value?.name ?? suggested(roster.value)
  edit()
}
function edit() {
  mode.value = 'edit'
  error.value = ''
  target.value = undefined
}
function submit() {
  if (mode.value === 'edit' && conflict.value) {
    if (existing.value) return
    target.value = snapshot(conflict.value)
    mode.value = 'replace'
    error.value = ''
    return
  }
  const previous = target.value ?? existing.value
  const next = mode.value === 'delete' ? undefined : { name: name.value, ids: roster.value }
  error.value = updateSaved(previous, next)
  if (!error.value) {
    if (next) remember(props.ids, cleanName(next.name))
    mode.value = ''
  }
}
</script>
<template>
  <button
    type="button"
    class="sm save-team"
    :class="[variant && 'save-' + variant, { 'is-saved': !!saved }]"
    :aria-label="label"
    :title="label"
    @click="open"
  >
    <Icon
      :name="variant === 'manage' ? 'quill' : 'star'"
      :filled="!!saved && variant !== 'manage'"
      :size="17"
    />
    <span v-if="variant !== 'manage'">
      {{ saved ? 'Đã lưu' : 'Lưu đội' }}
    </span>
  </button>
  <Modal v-if="mode" :title="title" @close="mode = ''">
    <form class="save-team-form" @submit.prevent="submit">
      <template v-if="mode === 'edit'">
        <label>
          Tên đội
          <input
            v-model="name"
            type="text"
            maxlength="65"
            autocomplete="off"
            required
            @focus="($event.target as HTMLInputElement).select()"
            @input="error = ''"
          />
        </label>
        <small v-if="conflict" :class="{ red: existing }">
          {{
            existing
              ? 'Tên này đã dùng cho đội khác.'
              : 'Đã có đội cùng tên. Đặt tên khác để lưu riêng hoặc xem hai đội trước khi thay.'
          }}
        </small>
      </template>
      <p v-else-if="mode === 'delete'">
        Bỏ “{{ existing?.name }}” khỏi kho chung của Ghép đội và Đấu máy? Đội đang xếp và ván đang
        chơi vẫn giữ nguyên.
      </p>
      <template v-else-if="target">
        <p>Thay bốn ID của “{{ target.name }}” trong kho chung?</p>
        <small>Đội cũ · {{ target.ids.map((id) => by(id).name).join(' · ') }}</small>
        <b>Đội mới</b>
      </template>
      <div class="save-grid">
        <div v-for="(id, k) in roster" :key="id" :class="group(by(id).set).style">
          <span class="draft-number">
            <Icon :name="by(id).king ? 'king' : 'pawn'" :size="16" />
            {{ k + 1 }}
          </span>
          {{ by(id).name }}
        </div>
      </div>
      <small v-if="mode === 'edit'">
        Dùng chung trong Ghép đội và Đấu máy trên trình duyệt này. Chỉ lưu tên và thứ tự ID 1–4.
      </small>
      <p class="red" role="alert" v-if="error">{{ error }}</p>
      <div class="save-actions">
        <button
          v-if="mode === 'edit' && existing"
          type="button"
          class="red"
          @click="
            () => {
              mode = 'delete'
              error = ''
            }
          "
        >
          <Icon name="trash" :size="16" />
          Bỏ lưu
        </button>
        <button v-else-if="mode !== 'edit'" type="button" @click="edit">Quay lại</button>
        <button v-else type="button" @click="mode = ''">Hủy</button>
        <button
          type="submit"
          :class="mode === 'delete' ? 'red' : 'primary'"
          :disabled="
            mode === 'edit' &&
            (!cleanName(name) || (!!existing && (!!conflict || cleanName(name) === existing.name)))
          "
        >
          {{
            mode === 'delete'
              ? 'Xác nhận bỏ lưu'
              : mode === 'replace'
                ? 'Thay đội'
                : existing
                  ? 'Đổi tên'
                  : conflict
                    ? 'So sánh'
                    : 'Lưu đội'
          }}
        </button>
      </div>
    </form>
  </Modal>
</template>
