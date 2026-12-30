<script setup lang="ts">
import { ref } from 'vue'
import Icon from './Icon.vue'
defineProps<{ label: string }>()
const q = defineModel<string>()
const input = ref<HTMLInputElement>()
function clear() {
  q.value = ''
  input.value?.focus({ preventScroll: true })
}
</script>
<template>
  <span class="finder" role="search">
    <label class="finder-field">
      <Icon name="search" :size="18" />
      <input ref="input" type="search" :placeholder="label" :aria-label="label" v-model="q" />
    </label>
    <button
      v-if="q"
      type="button"
      class="finder-clear"
      aria-label="Xóa tìm kiếm"
      title="Xóa tìm kiếm"
      @click="clear"
    >
      <Icon name="close" :size="15" />
    </button>
  </span>
</template>
