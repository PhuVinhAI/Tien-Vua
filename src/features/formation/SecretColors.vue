<script setup lang="ts">
import { by, colors, four } from '../../domain/catalog'
import { exchange } from '../../domain/desk'
import BridgeColorButton from './BridgeColorButton.vue'
const props = defineProps<{ ids: string[]; hues: number[]; fixed?: boolean }>()
const emit = defineEmits<{ change: [number[]] }>()
function pick(k: number, c: number) {
  if (props.fixed) return
  const next = props.hues.slice()
  exchange(next, k, next.indexOf(c))
  emit('change', next)
}
</script>
<template>
  <div class="color-layout">
    <div v-for="(id, k) in ids" :key="id" class="private-id">
      <div class="private-heading">
        <b>{{ k + 1 }} · {{ by(id).name }}</b>
        <small>{{ colors[hues[k]] }}</small>
      </div>
      <div class="private-options" role="group" :aria-label="'Màu của ' + by(id).name">
        <BridgeColorButton
          v-for="c in four"
          :key="c"
          class="private-option"
          :color="c"
          icon-only
          :aria-label="by(id).name + ' · ' + colors[c]"
          :aria-pressed="hues[k] === c"
          :disabled="fixed"
          @click="pick(k, c)"
        />
      </div>
    </div>
    <small v-if="!fixed">Chạm một màu để đổi cầu giữa hai quân. Màu chỉ hiện trong bảng kín.</small>
  </div>
</template>
<style scoped>
.color-layout {
  display: grid;
  container-type: inline-size;
  gap: 5px;
}
.private-id {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 2px 0 5px;
  border-bottom: 1px solid var(--line);
}
.private-heading b {
  display: block;
  font-size: clamp(13px, 1.3vw, 15px);
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.private-heading small {
  color: var(--soft);
  font-size: 12px;
}
.private-options {
  display: grid;
  grid-template-columns: repeat(4, clamp(44px, 10cqw, 54px));
  gap: 7px;
}
@container (max-width: 255px) {
  .private-id {
    grid-template-columns: minmax(0, 1fr);
    gap: 3px;
  }
  .private-heading {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 6px;
  }
  .private-heading small {
    flex: none;
  }
}
</style>
