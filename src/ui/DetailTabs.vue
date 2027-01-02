<script setup lang="ts">
import { computed, useId } from 'vue'

const props = defineProps<{
  label: string
  tabs: readonly { id: string; label: string; icon?: string; tone?: string; theme?: string }[]
  selected: string
}>()
const emit = defineEmits<{ select: [id: string] }>()
const uid = useId()
const active = computed(() => props.tabs.findIndex((tab) => tab.id === props.selected))

function navigate(e: KeyboardEvent, index: number) {
  const size = props.tabs.length
  const keys: Record<string, number> = {
    ArrowRight: (index + 1) % size,
    ArrowLeft: (index + size - 1) % size,
    Home: 0,
    End: size - 1,
  }
  const next = keys[e.key]
  if (next === undefined) return
  e.preventDefault()
  emit('select', props.tabs[next].id)
  document.getElementById(`${uid}-${next}`)?.focus()
}
</script>

<template>
  <div class="detail-tabs">
    <div class="detail-tab-list" role="tablist" :aria-label="label">
      <button
        v-for="(tab, i) in tabs"
        :id="`${uid}-${i}`"
        :key="tab.id"
        class="detail-tab"
        type="button"
        role="tab"
        :data-tab="tab.id"
        :data-royal="tab.theme"
        :data-tone="tab.tone"
        :tabindex="i === active ? 0 : -1"
        :aria-selected="i === active"
        :aria-controls="uid + '-detail'"
        @click="emit('select', tab.id)"
        @keydown="navigate($event, i)"
      >
        <span class="detail-tab-medallion" aria-hidden="true">
          <slot name="icon" :tab="tab"><img v-if="tab.icon" :src="tab.icon" alt="" /></slot>
        </span>
        <span>{{ tab.label }}</span>
      </button>
    </div>
    <div :id="uid + '-detail'" role="tabpanel" tabindex="0" :aria-labelledby="`${uid}-${active}`">
      <div :key="selected" class="detail-tab-body"><slot /></div>
    </div>
  </div>
</template>

<style>
.detail-tab-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(118px, 100%), 1fr));
  gap: 6px;
  margin-block-end: 10px;
}
dialog .detail-tab-list button.detail-tab {
  --tab-rim: var(--royal-rim, #c6ae7e);
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 9px;
  min-height: 44px;
  min-width: 0;
  border: 1px solid #486480;
  border-radius: 4px 13px;
  background: linear-gradient(144deg, #1a3450, #0c1b31 76%);
  color: #d6e6f2;
  font:
    800 clamp(13px, 3.3vw, 16px) / 1.15 Nunito,
    sans-serif;
  text-align: start;
  transition:
    background-color 160ms,
    border-color 160ms;
}
dialog .detail-tab-list .detail-tab[data-tone='harm'] {
  --tab-rim: #f2a48f;
  --royal-stone: #522a42;
}
dialog .detail-tab-list .detail-tab[aria-selected='true'] {
  border-color: var(--tab-rim);
  background: linear-gradient(144deg, var(--royal-stone, #264b59), #0e1f36 72%);
  color: var(--royal-ink, #ffe8b5);
  box-shadow:
    inset 0 0 0 2px #0a172d,
    0 3px 12px #030a1866;
}
.detail-tab-medallion {
  --weather-mark-size: 24px;
  flex: 0 0 29px;
  display: grid;
  place-items: center;
  height: 29px;
  border: 1px solid color-mix(in srgb, var(--tab-rim) 67%, #15223b);
  border-radius: 50%;
  background: radial-gradient(circle at 38% 25%, #2b5661, #0d172d 75%);
  box-shadow: inset 0 0 0 2px #102039;
}
.detail-tab-medallion img {
  display: block;
  width: 24px;
  height: 24px;
  object-fit: contain;
}
.detail-tab-body {
  animation: detail-tab-enter 180ms ease-out both;
}
@keyframes detail-tab-enter {
  from {
    opacity: 0.62;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .detail-tab-body {
    animation: none;
  }
}
@media (max-width: 440px) {
  dialog:has(.detail-tabs) .mbar .mt {
    display: block;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: clamp(16px, 4.7vw, 20px);
  }
  dialog:has(.detail-tabs) .mbar .mt::after {
    display: none;
  }
}
</style>
