<script setup lang="ts">
defineProps<{ on: boolean }>()
</script>
<template>
  <svg
    class="tv-sign"
    width="25"
    height="27"
    viewBox="0 0 26 28"
    aria-hidden="true"
    fill="none"
    stroke-linejoin="round"
  >
    <path
      d="M13 1.8 24 8v12l-11 6.2L2 20V8Z"
      :fill="on ? 'currentColor' : 'none'"
      stroke="currentColor"
      stroke-width="1.6"
    />
    <path
      d="m6.6 10.6 3.6 2.5 2.8-5 2.8 5 3.6-2.5-1.8 6.3H8.4ZM9.9 19.8h6.2"
      :stroke="on ? 'var(--paper)' : 'currentColor'"
      stroke-width="1.65"
      stroke-linecap="round"
    />
  </svg>
</template>
