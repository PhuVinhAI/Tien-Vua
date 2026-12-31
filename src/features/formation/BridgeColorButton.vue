<script setup lang="ts">
import { colors, inks } from '../../domain/catalog'

defineProps<{ color: number; iconOnly?: boolean }>()
</script>

<template>
  <button
    type="button"
    class="bridge-color"
    :class="{ 'bridge-color-icon': iconOnly }"
    :style="{ '--bridge-ink': inks[color] }"
    :title="iconOnly ? colors[color] : undefined"
  >
    <span class="bridge-color-content">
      <svg class="bridge-color-stone" viewBox="0 0 26 26" aria-hidden="true">
        <path d="M13 1.5 20 5l4.5 8-4.5 8-7 3.5L6 21l-4.5-8L6 5Z" fill="#09182b" stroke="#f6d499" />
        <path d="m13 4 8 9-8 9-8-9Z" fill="currentColor" />
        <path d="m13 4 8 9-8-3-8 3Z" fill="#fffae6" opacity=".55" />
        <path d="m13 22 8-9-8 3-8-3Z" fill="#081323" opacity=".28" />
      </svg>
      <span v-if="!iconOnly" class="bridge-color-name">{{ colors[color] }}</span>
    </span>
    <svg class="bridge-color-seal" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M6 1h8l5 5v8l-5 5H6l-5-5V6Z" fill="currentColor" stroke="#10243a" />
      <path
        d="m5.5 10 3 3 6-6"
        stroke="#0a2034"
        stroke-width="2.3"
        stroke-linecap="round"
        stroke-linejoin="round"
        fill="none"
      />
    </svg>
  </button>
</template>

<style scoped>
.bridge-color {
  --enamel: color-mix(in srgb, var(--bridge-ink) 22%, #102841);
  --shine: color-mix(in srgb, var(--bridge-ink) 25%, transparent);
  --shade: #08182d;
  --highlight: color-mix(in srgb, var(--bridge-ink) 32%, #fff4d4);
  position: relative;
  isolation: isolate;
  container-type: inline-size;
  display: grid;
  place-items: center;
  width: 100%;
  min-height: 46px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: none;
  color: #fff0d4;
  font-size: clamp(13px, 1.15vw, 16px);
  font-weight: 800;
  line-height: 1.15;
  white-space: normal;
  text-shadow: 0 1px 2px #020b1a;
}
.bridge-color::before,
.bridge-color::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}
.bridge-color::before {
  clip-path: polygon(
    9px 2px,
    calc(100% - 9px) 2px,
    calc(100% - 2px) 9px,
    calc(100% - 2px) calc(100% - 9px),
    calc(100% - 9px) calc(100% - 2px),
    9px calc(100% - 2px),
    2px calc(100% - 9px),
    2px 9px
  );
  background:
    radial-gradient(ellipse at 50% 0, var(--shine), transparent 76%),
    linear-gradient(180deg, var(--enamel), var(--shade) 94%);
}
.bridge-color::after {
  border: 1px solid transparent;
  border-image: url('../../assets/bridge-color-frame.svg') 20 24 fill / 16px 18px stretch;
}
.bridge-color-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 100%;
  padding: 6px 8px;
}
.bridge-color-stone {
  display: block;
  width: 22px;
  height: 22px;
  flex: none;
  color: var(--bridge-ink);
  filter: drop-shadow(0 2px 1px #020b1a);
}
.bridge-color-name {
  text-wrap: balance;
  overflow-wrap: normal;
}
.bridge-color-seal {
  position: absolute;
  top: 1px;
  right: 1px;
  width: 16px;
  height: 16px;
  display: none;
  color: var(--highlight);
  pointer-events: none;
}
.bridge-color[aria-pressed='false'] {
  --enamel: color-mix(in srgb, var(--bridge-ink) 12%, #102841);
  --shine: color-mix(in srgb, var(--bridge-ink) 15%, transparent);
}
.bridge-color[aria-pressed='false']::after {
  opacity: 0.72;
}
.bridge-color[aria-pressed='true'] {
  --enamel: color-mix(in srgb, var(--bridge-ink) 75%, #1c3150);
  --shine: color-mix(in srgb, var(--highlight) 48%, transparent);
  --shade: color-mix(in srgb, var(--bridge-ink) 35%, #08182d);
  color: #fff8e8;
  opacity: 1;
  z-index: 1;
  box-shadow:
    0 0 0 2px var(--highlight),
    0 0 10px color-mix(in srgb, var(--bridge-ink) 54%, transparent);
}
.bridge-color[aria-pressed='true']::after {
  filter: brightness(1.15);
}
.bridge-color[aria-pressed='true'] .bridge-color-stone {
  transform: scale(1.18);
  filter: drop-shadow(0 1px 2px #070f25) drop-shadow(0 0 4px var(--highlight));
}
.bridge-color[aria-pressed='true'] .bridge-color-name {
  text-shadow:
    0 1px 2px #020b1a,
    0 0 5px #020b1a;
}
.bridge-color[aria-pressed='true'] .bridge-color-seal {
  display: block;
}
.bridge-color:enabled:focus-visible {
  outline: 2px solid #aaffea;
  outline-offset: 3px;
}
@media (hover: hover) {
  .bridge-color:enabled:not([aria-pressed='true']):hover {
    --enamel: color-mix(in srgb, var(--bridge-ink) 29%, #102841);
  }
  .bridge-color:enabled:hover::after {
    opacity: 1;
  }
}
@container (max-width: 104px) {
  .bridge-color:not(.bridge-color-icon) .bridge-color-content {
    flex-direction: column;
    gap: 2px;
    min-height: 56px;
    padding: 5px 6px;
    font-size: 12px;
  }
  .bridge-color:not(.bridge-color-icon) .bridge-color-stone {
    width: 19px;
    height: 19px;
  }
}
@media (forced-colors: active) {
  .bridge-color {
    border: 1px solid ButtonText;
  }
  .bridge-color[aria-pressed='true'] {
    border: 3px solid Highlight;
  }
  .bridge-color:enabled:focus-visible {
    outline-color: ButtonText;
  }
}
</style>
