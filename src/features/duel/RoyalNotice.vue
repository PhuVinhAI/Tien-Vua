<script setup lang="ts">
import { royalSkillLabels, type SkillTheme } from '../../domain/types'
import RoyalEmblem from '../../ui/RoyalEmblem.vue'

defineProps<{ theme: SkillTheme; title: string; owner?: string; lite?: boolean }>()
const headlines = {
  mandate: 'Khai Thiên Mệnh',
  ...royalSkillLabels,
}
</script>

<template>
  <div class="royal-notice" :data-royal="theme" :class="{ 'royal-lite': lite }" role="status">
    <svg
      v-if="theme === 'mandate' && !lite"
      class="royal-horizon"
      viewBox="0 0 1040 560"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="mandate-skies">
          <stop stop-color="#111a35" stop-opacity=".66" />
          <stop offset=".76" stop-color="#0c182e" stop-opacity=".86" />
          <stop offset="1" stop-color="#081020" stop-opacity=".97" />
        </radialGradient>
      </defs>
      <rect width="1040" height="560" fill="url(#mandate-skies)" />
      <g class="royal-orbit" stroke="#edc484" fill="none" transform="translate(520 268)">
        <circle r="174" stroke-opacity=".42" />
        <circle r="200" stroke-opacity=".68" stroke-dasharray="2 12" />
        <circle r="235" stroke-opacity=".36" />
        <path d="M-189 0 0-201 189 0 0 201Z" stroke-opacity=".44" />
        <path d="M-480 0h960M0-260v520M-330-240 330 240m0-480-660 480" stroke-opacity=".2" />
      </g>
      <g class="royal-dawn" fill="none" stroke-linecap="round">
        <path
          d="M-20 383Q285 188 520 268t540-113m0 228Q755 188 520 268T-20 155"
          stroke="#e8b96f"
          stroke-width="2"
        />
        <path
          d="M-20 424Q285 267 520 268t540-138m0 294Q755 267 520 268T-20 130"
          stroke="#7bdecb"
          stroke-opacity=".65"
        />
      </g>
    </svg>
    <div class="royal-notice-plaque">
      <RoyalEmblem :theme="theme" framed />
      <div class="royal-notice-copy royal-plaque-copy">
        <span>{{ headlines[theme] }}</span>
        <strong>{{ title }}</strong>
        <small v-if="owner && theme !== 'mandate'">{{ owner }}</small>
      </div>
    </div>
  </div>
</template>

<style scoped>
.royal-notice {
  position: absolute;
  inset: 0;
  z-index: 22;
  display: grid;
  place-items: center;
  overflow: clip;
  pointer-events: none;
  color: var(--royal-ink);
}
.royal-horizon {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.royal-notice-plaque {
  position: relative;
  isolation: isolate;
  display: grid;
  justify-items: center;
  gap: 4px;
  max-width: 95%;
  padding: 12px clamp(18px, 4vw, 48px);
  text-align: center;
  text-shadow: 0 2px 8px #020a1f;
}
.royal-notice:not([data-royal='mandate']) .royal-notice-plaque {
  width: min(94%, 598px);
  min-height: clamp(105px, 20dvh, 144px);
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  justify-items: start;
  padding: 15px 0;
  text-align: left;
}
.royal-notice-plaque .royal-emblem-frame {
  filter: drop-shadow(0 5px 12px #051026c7);
}
.royal-notice-copy {
  display: grid;
  align-content: center;
  gap: 3px;
  min-width: 0;
}
.royal-notice-plaque .royal-emblem {
  font-size: clamp(44px, 12vmin, 79px);
  filter: drop-shadow(0 0 11px color-mix(in srgb, var(--royal-light) 42%, transparent));
}
.royal-notice-plaque span {
  color: var(--royal-light);
  font:
    800 clamp(11px, 2.3vw, 15px) / 1.2 Nunito,
    sans-serif;
}
.royal-notice-plaque strong {
  font: 700 clamp(17px, 4vw, 33px) / 1.14 var(--serif, Georgia, serif);
}
.royal-notice-plaque small {
  color: #dfebed;
  font:
    750 clamp(10px, 2.3vw, 14px) / 1.2 Nunito,
    sans-serif;
}
.royal-notice[data-royal='mandate'] .royal-notice-plaque {
  width: min(92%, 880px);
  padding: 24px 12% 30px;
  border: 0;
  box-shadow: none;
  background: url('../../assets/thien-menh-frame.svg') center / 100% 100% no-repeat;
}
[data-royal='mandate'] .royal-notice-plaque .royal-emblem {
  font-size: clamp(64px, 14vmin, 112px);
  filter: drop-shadow(0 0 17px #fac87792);
}
[data-royal='mandate'] .royal-notice-plaque span {
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: var(--royal-light);
}
[data-royal='mandate'] .royal-notice-plaque strong {
  font-size: clamp(22px, 5.1vw, 59px);
}
.royal-lite .royal-notice-plaque .royal-emblem {
  filter: none;
}
.royal-lite .royal-emblem-frame {
  filter: none;
}
</style>
