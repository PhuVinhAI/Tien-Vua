<script setup lang="ts">
import Icon from '../../../ui/Icon.vue'

defineProps<{ arriving?: boolean }>()
</script>

<template>
  <span class="swim-mark" :class="{ arriving }" title="Vừa Bơi né" aria-hidden="true">
    <Icon name="swim" />
  </span>
</template>

<style scoped>
.swim-mark {
  display: inline-grid;
  place-items: center;
  flex: none;
  pointer-events: none;
  width: var(--swim-mark-size, 24px);
  height: var(--swim-mark-size, 24px);
  box-sizing: border-box;
  color: #e1fff7;
  background: radial-gradient(ellipse at 35% 14%, #327c88, #164455 58%, #0a2638);
  border: 1px solid #b0e9d9;
  border-radius: 50%;
  box-shadow:
    0 0 0 1px #10283a,
    0 2px 5px #061323bd,
    inset 0 0 0 1px #b4f5e52e;
}
.swim-mark svg {
  width: 75%;
  height: 75%;
  stroke-width: 2;
}
.arriving {
  animation: swim-mark-arrive var(--swim-duration, 650ms) linear both;
}
@keyframes swim-mark-arrive {
  0%,
  64% {
    opacity: 0;
    scale: 0.68;
  }
  84% {
    opacity: 1;
    scale: 1.1;
  }
  100% {
    opacity: 1;
    scale: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .arriving {
    animation: none;
  }
}
</style>
