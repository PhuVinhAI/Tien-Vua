<script setup lang="ts">
import { ref } from 'vue'
defineProps<{ entry?: boolean }>()
const dismissed = ref(false)
</script>
<template>
  <div
    v-if="!dismissed"
    class="tv-dawn"
    :class="{ entry }"
    :role="entry ? undefined : 'status'"
    :aria-hidden="entry || undefined"
    @animationend.self="dismissed = true"
  >
    <div aria-hidden="true" class="regalia">
      <i></i>
      <svg viewBox="0 0 100 100"><use href="#dawn-crown" /></svg>
    </div>
    <strong class="game-title">Tiễn Vua</strong>
    <div class="lights" aria-hidden="true">
      <i></i>
      <i></i>
      <i></i>
      <i></i>
    </div>
    <small>{{ entry ? 'Vào trận' : 'Đang xếp bàn cờ…' }}</small>
    <a v-if="!entry" class="restore-link" href="">Tải lại trang</a>
  </div>
</template>
