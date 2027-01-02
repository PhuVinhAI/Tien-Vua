<script setup lang="ts">
import { computed } from 'vue'
import Icon from './Icon.vue'

const props = defineProps<{ role: string; compact?: boolean }>()
const roles: Record<string, { key: string; icon: string }> = {
  'Mở thế': { key: 'open', icon: 'rush' },
  'Nối đòn': { key: 'link', icon: 'link' },
  'Chốt đòn': { key: 'finish', icon: 'flame' },
  'Giữ thế': { key: 'guard', icon: 'wall' },
}
const badge = computed(() => roles[props.role])
</script>

<template>
  <span v-if="badge" class="van-hai-role" :class="{ compact }" :data-role="badge.key">
    <Icon :name="badge.icon" :size="compact ? 12 : 16" />
    <b>{{ role }}</b>
  </span>
  <span v-else-if="!compact && role">{{ role }}</span>
</template>

<style scoped>
.van-hai-role {
  --role-ink: #9ce6dc;
  display: inline-flex;
  align-items: center;
  justify-self: start;
  width: max-content;
  gap: 5px;
  padding: 3px 8px;
  border: 1px solid color-mix(in srgb, var(--role-ink) 62%, #10273c);
  border-radius: 3px 10px 3px 10px;
  background: linear-gradient(120deg, #102e45, #0a182d 70%);
  box-shadow: inset 0 0 0 1px #081524;
  color: var(--role-ink);
  white-space: nowrap;
}
.van-hai-role[data-role='link'] {
  --role-ink: #b5cdfd;
}
.van-hai-role[data-role='finish'] {
  --role-ink: #ffd48d;
}
.van-hai-role[data-role='guard'] {
  --role-ink: #c4e5a8;
}
.van-hai-role b {
  color: var(--role-ink);
  font:
    800 13px/1.2 Nunito,
    sans-serif;
}
.van-hai-role.compact {
  gap: 3px;
  padding: 1px 5px;
}
.van-hai-role.compact b {
  font-size: 10px;
}
@media (max-width: 720px), (max-height: 559px) {
  .van-hai-role.compact {
    gap: 2px;
    padding: 0 3px;
  }
  .van-hai-role.compact svg {
    width: 10px;
    height: 10px;
  }
  .van-hai-role.compact b {
    font-size: 9px;
  }
}
</style>
