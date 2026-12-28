<script setup lang="ts">
import Icon from './Icon.vue'
defineProps<{ label: string }>()
const q = defineModel<string>()
</script>
<template>
  <label class="finder">
    <Icon name="search" />
    <input type="search" :placeholder="label" :aria-label="label" v-model="q" />
  </label>
</template>
