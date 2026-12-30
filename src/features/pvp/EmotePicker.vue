<script setup lang="ts">
import { computed } from 'vue'
import Emote from './Emote.vue'
import { faceGroups } from './protocol'
import type { Online } from './useRoom'

const { online } = defineProps<{ online: Online }>()
const emit = defineEmits<{ send: [icon: number] }>()
const { faceGroup, cooled, offline, room } = online
const pack = computed(() => faceGroups[faceGroup.value])
</script>
<template>
  <div class="emote-picker">
    <div class="emote-groups" role="group" aria-label="Nhóm biểu cảm">
      <button
        type="button"
        v-for="(group, i) in faceGroups"
        :key="group.title"
        :aria-pressed="i === faceGroup"
        @click="faceGroup = i"
      >
        {{ group.title }}
      </button>
    </div>
    <div class="cheer-grid" role="group" :aria-label="'Biểu cảm · ' + pack.title">
      <button
        v-for="(label, i) in pack.labels"
        :key="pack.start + i"
        type="button"
        :title="label"
        :aria-label="'Gửi ' + label"
        :disabled="!cooled || offline || room?.closed"
        @click="emit('send', pack.start + i)"
      >
        <Emote :icon="pack.start + i" />
        <span>{{ label }}</span>
      </button>
    </div>
  </div>
</template>
