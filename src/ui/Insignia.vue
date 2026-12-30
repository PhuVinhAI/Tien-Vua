<script setup lang="ts">
import { identityOf } from '../domain/identities'
defineProps<{ id: string; king?: boolean }>()
</script>
<template>
  <svg class="insignia" viewBox="0 0 84 96" aria-hidden="true">
    <use href="#tv-piece-base" />
    <path
      :d="identityOf(id)?.mark || 'm16 3 12 13-12 13L4 16Zm0 7 5 6-5 6-5-6Z'"
      transform="translate(19 20)scale(1.44)"
      stroke="#fff2bb"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      fill="none"
    />
    <use v-if="king" href="#tv-piece-crown" />
  </svg>
</template>
