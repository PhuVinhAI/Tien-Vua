<script setup lang="ts">
import { show } from '../domain/navigation'
import type { Piece } from '../domain/types'
import Icon from './Icon.vue'
defineProps<{ u: Piece }>()
</script>
<template>
  <button class="unitline" @click="show('card', u.id)">
    <span class="row tight">
      <Icon :name="u.king ? 'king' : 'pawn'" />
      <b>{{ u.name }}</b>
    </span>
    <span class="row tight">
      {{ u.role }}
      <Icon name="more" :size="15" />
    </span>
  </button>
</template>
