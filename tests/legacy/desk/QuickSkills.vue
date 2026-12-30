<script setup lang="ts">
import { by } from '../../../src/domain/catalog'
import Ability from '../../../src/ui/Ability.vue'
defineProps<{ ids: string[] }>()
</script>
<template>
  <template v-for="(id, i) in ids" :key="id">
    <h3>{{ i + 1 }} · {{ by(id).name }}</h3>
    <Ability :r="by(id).skills[0]" :b="0" />
  </template>
</template>
