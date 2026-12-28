<script setup lang="ts">
import { computed } from 'vue'
import { teamCode } from '../../domain/codes'
import { copy } from '../../domain/navigation'
import { sides } from '../../domain/catalog'
import Icon from '../../ui/Icon.vue'
const props = defineProps<{ t: number; ids: string[]; host?: boolean }>()
const code = computed(() => teamCode(props.t, props.ids))
</script>
<template>
  <button
    class="tv-code-copy"
    :class="{ sm: host }"
    @click="copy(code)"
    :title="'Chép mã phe ' + sides[t] + ' · Không kèm màu'"
  >
    <Icon name="copy" :size="16" />
    Chép mã {{ host ? sides[t] : '' }}
    <strong v-if="code.length <= 4" class="tv-code-key">{{ code }}</strong>
  </button>
</template>
