<script setup lang="ts">
import type { SkillTheme } from '../domain/types'
import mandate from '../assets/thien-menh.svg'
import law from '../assets/than-luat.svg'
import passive from '../assets/thanh-tinh.svg'

defineProps<{ theme: SkillTheme; framed?: boolean }>()
const symbols = { mandate, law, passive }
</script>

<template>
  <span v-if="framed && theme !== 'mandate'" class="royal-emblem-frame" aria-hidden="true">
    <img class="royal-emblem" :src="symbols[theme]" alt="" draggable="false" />
  </span>
  <img
    v-else
    class="royal-emblem"
    :src="symbols[theme]"
    alt=""
    aria-hidden="true"
    draggable="false"
  />
</template>
