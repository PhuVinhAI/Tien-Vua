<script setup lang="ts">
defineProps<{ value: number }>()
</script>
<template>
  <span class="pips" :aria-label="value + ' Lực'">
    <i v-for="n in 3" :key="n" :class="{ on: n <= value }"></i>
  </span>
</template>
