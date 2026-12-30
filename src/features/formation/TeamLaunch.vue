<script setup lang="ts">
import { computed } from 'vue'
import { savedFor } from './savedTeams'
import { lineup } from './formation'
import Icon from '../../ui/Icon.vue'
import Crest from '../../ui/Crest.vue'
const props = defineProps<{ ids: string[]; label: string }>()
const team = computed(() => lineup(props.ids))
const name = computed(() => savedFor(props.ids)?.name ?? team.value.name)
</script>
<template>
  <button class="lineup-launch" :class="team.style" :aria-label="label + ' · ' + name">
    <Crest :kind="team.style" />
    <strong :title="name">{{ name }}</strong>
    <span>
      Chọn đội
      <Icon name="more" :size="16" />
    </span>
  </button>
</template>
