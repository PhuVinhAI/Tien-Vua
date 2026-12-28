<script setup lang="ts">
import { paths } from './paths'
defineProps<{ kind: string }>()
</script>
<template>
  <svg class="dv-crest" viewBox="0 0 80 90" fill="none" aria-hidden="true">
    <path fill="var(--paint)" d="M5 3h70v62L40 86 5 65Z" />
    <path d="M10 8h60v54L40 80 10 62Z" stroke="#ffe2a3" stroke-opacity=".65" />
    <path d="M15 15h10m30 0h10M31 67h18" stroke="#fae1ad" />
    <circle cx="40" cy="40" r="23" stroke="#ffe2a3" opacity=".24" />
    <path
      transform="translate(19 19) scale(1.75)"
      :d="paths[kind]"
      stroke="#fff0c4"
      stroke-width="1.65"
      stroke-linejoin="round"
      stroke-linecap="round"
    />
  </svg>
</template>
