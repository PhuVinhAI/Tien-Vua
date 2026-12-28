<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { go, lessonId, page, sections, type Page } from '../domain/navigation'
import Icon from './Icon.vue'
import Modal from './Modal.vue'

const pages = Object.keys(sections) as Page[]
const primary: Page[] = ['home', 'learn', 'mix', 'duel']
// Future screens go under Thêm until deliberately promoted to the compact bar.
const extras = pages.filter((key) => !primary.includes(key))
const media = window.matchMedia('(max-width: 980px)')
const compact = ref(media.matches)
const visible = computed(() => (compact.value ? primary : pages))
const open = ref(false)
const extraActive = computed(() => extras.includes(page.value))

function close() {
  open.value = false
}
function changeLayout() {
  close()
  compact.value = media.matches
}
function choose(key: Page) {
  close()
  go(key)
}
watch([page, lessonId], close)
media.addEventListener('change', changeLayout)
onBeforeUnmount(() => media.removeEventListener('change', changeLayout))
</script>

<template>
  <nav id="nav" aria-label="Mục chính">
    <button
      v-for="key in visible"
      :key="key"
      type="button"
      :class="{ chosen: page === key }"
      :aria-current="page === key ? 'page' : undefined"
      @click="choose(key)"
    >
      <Icon :name="key" :size="17" />
      {{ sections[key] }}
    </button>
    <button
      v-if="compact"
      type="button"
      class="nav-more"
      :class="{ chosen: open || extraActive }"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-label="extraActive ? 'Thêm · Đang xem ' + sections[page] : 'Thêm'"
      @click="open = true"
    >
      <Icon name="ellipsis" :size="17" />
      Thêm
    </button>
  </nav>
  <Modal v-if="compact && open" title="Mục khác" @close="close">
    <nav class="nav-extras" aria-label="Mục khác">
      <button
        v-for="key in extras"
        :key="key"
        type="button"
        :aria-current="page === key ? 'page' : undefined"
        @click="choose(key)"
      >
        <Icon :name="key" :size="23" />
        {{ sections[key] }}
        <Icon v-if="page === key" name="check" :size="16" class="nav-check" />
      </button>
    </nav>
  </Modal>
</template>
