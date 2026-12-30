<script setup lang="ts">
import Icon from './Icon.vue'
defineProps<{ sheet: number; total: number }>()
defineEmits<{ turn: [delta: number] }>()
</script>
<template>
  <div class="folio" role="group" aria-label="Lật trang" v-if="total > 1">
    <button aria-label="Trang trước" @click="$emit('turn', -1)">
      <Icon name="more" class="prev-page" />
    </button>
    <b aria-live="polite" aria-atomic="true">{{ sheet + 1 }} / {{ total }}</b>
    <button aria-label="Trang sau" @click="$emit('turn', 1)"><Icon name="more" /></button>
  </div>
</template>
