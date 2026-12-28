<script setup lang="ts">
import { paths } from './paths'
withDefaults(defineProps<{ name: string; size?: number; filled?: boolean }>(), { size: 18 })
</script>
<template>
  <svg
    class="ic"
    aria-hidden="true"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    stroke="currentColor"
    stroke-width="1.8"
    :fill="filled ? 'currentColor' : 'none'"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path :d="paths[name] || paths.data" />
  </svg>
</template>
