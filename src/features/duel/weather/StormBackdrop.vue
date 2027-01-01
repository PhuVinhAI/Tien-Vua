<script setup lang="ts">
import storm from '../../../assets/van-hai-storm.svg'

defineProps<{ still?: boolean }>()
</script>

<template>
  <img class="storm-backdrop" :class="{ still }" :src="storm" alt="" draggable="false" />
</template>

<style scoped>
.storm-backdrop {
  position: absolute;
  inset: 0;
  z-index: -1;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  animation: storm-arrive 680ms ease-out both;
}
.storm-backdrop.still {
  animation: none;
}
@keyframes storm-arrive {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .storm-backdrop {
    animation: none;
  }
}
</style>
