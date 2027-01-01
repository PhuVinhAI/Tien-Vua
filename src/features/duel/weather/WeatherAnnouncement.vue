<script setup lang="ts">
import { shallowRef, watch } from 'vue'
import { weatherTypes, type WeatherId } from '../../../core/weather'
import WeatherMark from './WeatherMark.vue'

const props = withDefaults(
  defineProps<{ weather: WeatherId; still?: boolean; announceOnMount?: boolean }>(),
  { announceOnMount: true },
)
const duration = 2600
const notice = shallowRef<{ weather: WeatherId; changed: boolean }>()
watch(
  () => props.weather,
  (weather, previous, onCleanup) => {
    notice.value = { weather, changed: previous !== undefined }
    const timer = setTimeout(() => (notice.value = undefined), duration)
    onCleanup(() => clearTimeout(timer))
  },
  { immediate: props.announceOnMount },
)
</script>

<template>
  <div class="weather-notices" role="status" aria-atomic="true">
    <div
      v-if="notice"
      :key="notice.weather"
      class="weather-notice"
      :class="{ still }"
      :data-weather="notice.weather"
      :style="{ '--notice-time': duration + 'ms' }"
    >
      <svg
        class="weather-sky"
        viewBox="0 0 306 86"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <g v-if="notice.weather === 'storm'" class="storm-sky">
          <path
            d="M137 58c31-40 80-53 115-33 19 11 19 32 4 43-15 11-37 6-41-10-2-10 7-20 19-17 7 2 10 7 8 12"
            stroke="#c5eded"
            stroke-width="3"
          />
          <path
            d="M178 65c22-32 59-45 85-31 20 11 19 31-1 45M187 48c25-30 69-38 94-15m-5 34 10-9m-121 17 12-7"
            stroke="#79aeca"
            stroke-width="2"
          />
          <path d="m286 11-15 20h11l-15 22 28-30h-14l9-12Z" fill="#ffe2a7" />
        </g>
        <g v-else>
          <circle cx="234" cy="45" r="29" fill="#f3ce92" fill-opacity=".16" />
          <circle cx="234" cy="45" r="34" stroke="#d9b47a" stroke-opacity=".32" />
        </g>
        <path d="m0 82 43-34 21 18 40-17 42 24 56-36 31 22 26-15 47 22v20H0Z" fill="#203f5c" />
        <path d="m0 75 40-4 36 5 45-14 48 15 29-4 42 6 66-23v30H0Z" fill="#142d4b" />
        <g class="weather-mist" stroke="#b9dcd7" stroke-linecap="round" stroke-opacity=".6">
          <path
            d="M-14 24h24q12-7 26-2l19 2h31m123-7h19q9-6 21-3l18 3h23M69 66h40q14-7 30-3l18 3h23m43-13h22q15-6 31-3l18 3h27"
          />
          <path d="M-17 28h61m166-7h50m-162 50h50m104-13h40" stroke-opacity=".26" />
        </g>
      </svg>
      <WeatherMark :weather="notice.weather" />
      <div class="weather-notice-text">
        <span>{{ notice.changed ? 'Thời tiết thay đổi' : 'Thời tiết' }}</span>
        <strong>{{ weatherTypes[notice.weather].name }}</strong>
      </div>
    </div>
  </div>
</template>

<style scoped>
.weather-notices {
  position: absolute;
  inset-block-start: calc(var(--crown-h, 64px) + 13px);
  inset-inline: 0;
  z-index: 7;
  display: grid;
  justify-items: center;
  pointer-events: none;
}
.weather-notice {
  --weather-mark-size: 51px;
  display: flex;
  align-items: center;
  gap: 13px;
  position: relative;
  isolation: isolate;
  min-width: min(235px, 100%);
  max-width: calc(100% - 28px);
  padding: 10px 19px 10px 13px;
  overflow: hidden;
  border: 1px solid #e3bb7e;
  border-radius: 14px 6px;
  background: radial-gradient(ellipse at 72% 70%, #25566b, #101f38 75%);
  box-shadow:
    inset 0 0 0 3px #111e31,
    inset 0 0 0 4px #ae8c657d,
    0 7px 19px #040c20a8;
  color: #fff0cc;
  animation: weather-notice var(--notice-time) both;
}
.weather-sky {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
}
.weather-notice[data-weather='storm'] {
  background: radial-gradient(ellipse at 77% 45%, #2d5a78, #17233e 73%);
}
.storm-sky {
  opacity: 0.62;
  animation: storm-sky var(--notice-time) ease-out both;
}
.weather-mist {
  animation: weather-mist var(--notice-time) ease-out both;
}
.weather-notice-text {
  display: grid;
  gap: 2px;
  line-height: 1.15;
  text-shadow: 0 2px 4px #081429;
}
.weather-notice-text span {
  color: #c5e9df;
  font-size: 12px;
  font-weight: 750;
}
.weather-notice-text strong {
  font: 700 clamp(20px, 4.6vw, 27px) / 1.15 var(--serif, Georgia, serif);
}
.weather-notice.still,
.still :is(.weather-mist, .storm-sky) {
  animation: none;
}
@keyframes weather-notice {
  0% {
    opacity: 0;
    transform: translateY(-9px) scale(0.96);
  }
  13%,
  84% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-4px) scale(0.985);
  }
}
@keyframes weather-mist {
  from {
    transform: translateX(-13px);
  }
  to {
    transform: translateX(11px);
  }
}
@keyframes storm-sky {
  from {
    opacity: 0.22;
    transform: translate(-20px, 5px);
  }
  26% {
    opacity: 0.75;
  }
  to {
    opacity: 0.62;
    transform: translate(2px, -2px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .weather-notice,
  .weather-mist,
  .storm-sky {
    animation: none;
  }
}
</style>
