<script setup lang="ts">
defineProps<{ on: boolean }>()
</script>
<template>
  <svg
    width="17"
    height="24"
    viewBox="0 0 18 26"
    aria-hidden="true"
    class="lantern"
    :class="{ lit: on }"
    stroke="currentColor"
    fill="none"
  >
    <path d="M9 1v4m-4 0h8M5 20h8m-4 0v5" stroke-width="2" />
    <rect
      x="2"
      y="6"
      width="14"
      height="13"
      rx="5"
      :fill="on ? 'currentColor' : 'none'"
      stroke-width="1.45"
    />
    <path d="M7 6q-3 6 0 13m4-13q3 6 0 13" :stroke="on ? 'var(--wick)' : 'currentColor'" />
  </svg>
</template>
