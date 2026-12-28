<script setup lang="ts">
import { computed } from 'vue'
import type { State } from '../../core/model'
import { label } from '../../domain/catalog'
import { skillOf, caption, identity } from './match'
import Icon from '../../ui/Icon.vue'
const p = defineProps<{ s: State; me: number }>()
defineEmits<{ details: [] }>()
const incoming = computed(() => p.s.pending)
</script>
<template>
  <button v-if="incoming" class="board-note incoming-spell" @click="$emit('details')">
    <Icon name="wall" />
    <b>
      {{ skillOf(incoming).name }}
      <small>{{ incoming.i === -1 ? 'Vương Lệnh' : identity(s, me, incoming.i) }}</small>
    </b>
    <span>
      {{
        incoming.code === 'HB1-QS:3' && incoming.hits.length
          ? 'Chịu đẩy · ' + label(incoming.hits[0])
          : caption(s, me, incoming) || 'Xem hiệu ứng'
      }}
    </span>
    <Icon name="more" :size="16" />
  </button>
</template>
