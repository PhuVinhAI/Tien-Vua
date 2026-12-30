<script setup lang="ts">
import Insignia from './Insignia.vue'
import { show } from '../domain/navigation'
import type { Piece } from '../domain/types'
import Icon from './Icon.vue'
defineProps<{ u: Piece }>()
</script>
<template>
  <button class="unitline" @click="show('card', u.id)">
    <span class="row tight">
      <Insignia :id="u.id" :king="u.king" />
      <b>{{ u.name }}</b>
    </span>
    <span class="row tight">
      {{ u.role }}
      <Icon name="more" :size="15" />
    </span>
  </button>
</template>
