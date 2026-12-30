<script setup lang="ts">
import { assisted, toggleAdvisor } from './advisor'
import Relic from '../../ui/Relic.vue'
</script>
<template>
  <button
    type="button"
    role="switch"
    class="opt-setting tutor-switch"
    aria-label="Quân sư"
    aria-description="Gợi ý nước đi cho người mới trong Đấu máy và Đấu người"
    :aria-checked="assisted"
    @click="toggleAdvisor"
  >
    <Relic name="advisor" />
    <span>
      <strong>Quân sư</strong>
      <small>Gợi ý nước đi cho người mới</small>
    </span>
    <span class="opt-switch">
      {{ assisted ? 'Bật' : 'Tắt' }}
      <i></i>
    </span>
  </button>
</template>
