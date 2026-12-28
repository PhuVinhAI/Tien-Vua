<script setup lang="ts">
import { by, colors, inks, four } from '../../domain/catalog'
import { exchange } from '../../domain/desk'
import Icon from '../../ui/Icon.vue'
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
      <span>
        {{ k + 1 }} · {{ by(id).name }}
        <small>{{ colors[hues[k]] }}</small>
      </span>
      <button
        v-for="c in four"
        :key="c"
        :title="colors[c]"
        :style="{ '--tone': inks[c] }"
        :aria-label="by(id).name + ' · ' + colors[c]"
        :aria-pressed="hues[k] === c"
        :disabled="fixed"
        @click="pick(k, c)"
      >
        <i><Icon v-if="hues[k] === c" name="check" :size="18" /></i>
      </button>
    </div>
    <small v-if="!fixed">Chạm một màu để đổi cầu giữa hai quân. Màu chỉ hiện trong bảng kín.</small>
  </div>
</template>
<style scoped>
.color-layout {
  display: grid;
  gap: 5px;
}
.private-id {
  display: grid;
  grid-template-columns: minmax(80px, 1fr) repeat(4, minmax(36px, 48px));
  gap: 3px;
  align-items: center;
  border-bottom: 1px solid var(--line);
  padding-bottom: 5px;
}
.private-id span {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.private-id small {
  display: block;
  font-weight: 400;
  margin-top: 3px;
}
.private-id button {
  padding: 0;
  min-height: 44px;
  border-color: transparent;
  background: transparent;
  border-radius: 12px;
  opacity: 1;
}
.private-id button[aria-pressed='true'] {
  background: var(--paper2);
  border-color: var(--edge);
}
.private-id i {
  display: grid;
  place-items: center;
  background: var(--tone);
  color: #122424;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  box-shadow: inset 0 0 0 1px #0002;
}
.private-id button[aria-pressed='true'] i {
  width: 30px;
  height: 30px;
}
.private-id button:hover:not(:disabled) {
  background: var(--mint);
}
@media (max-width: 460px) {
  .private-id {
    grid-template-columns: minmax(70px, 1fr) repeat(4, minmax(34px, 10vw));
    gap: 1px;
  }
  .private-id span {
    font-size: 13px;
  }
}
</style>
