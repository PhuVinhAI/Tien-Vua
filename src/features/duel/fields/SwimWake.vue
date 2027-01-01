<script setup lang="ts">
import { useId } from 'vue'

defineProps<{ still?: boolean }>()
const current = useId()
const foam = useId()
</script>

<template>
  <svg
    class="swim-wake"
    :class="{ still }"
    viewBox="0 0 132 96"
    aria-hidden="true"
    focusable="false"
    fill="none"
  >
    <defs>
      <linearGradient :id="current" x2="1" y2="0.2" gradientUnits="objectBoundingBox">
        <stop stop-color="#15546e" stop-opacity=".07" />
        <stop offset=".54" stop-color="#187e98" stop-opacity=".78" />
        <stop offset="1" stop-color="#83f6e3" stop-opacity=".87" />
      </linearGradient>
      <linearGradient :id="foam">
        <stop stop-color="#48c5da" stop-opacity=".14" />
        <stop offset=".55" stop-color="#7de9e2" />
        <stop offset=".89" stop-color="#eefff5" />
        <stop offset="1" stop-color="#92e8e0" />
      </linearGradient>
    </defs>
    <g class="wake-ripple" stroke-linecap="round">
      <ellipse cx="66" cy="66" rx="43" ry="13" fill="#167389" fill-opacity=".28" />
      <path
        d="M107 69c-4 7-19 12-40 12-24 0-43-7-43-14s18-13 42-13m-24 6c14-4 37-4 48 1m-49 9c7 4 30 6 44 3"
        stroke="#72d8dc"
        stroke-width="2"
      />
    </g>
    <g class="wake-glide" stroke-linecap="round" stroke-linejoin="round">
      <path
        :fill="`url(#${current})`"
        d="M8 78c23-3 39-8 54-24 13-14 20-30 42-33 7-1 14 0 20-4-5 11-15 19-27 23-10 4-13 15-23 25C58 80 35 87 8 78Z"
      />
      <path
        :stroke="`url(#${foam})`"
        d="M9 78c34 1 51-14 64-32 14-20 24-24 42-22M22 82c22 0 42-9 53-21 10-10 13-18 25-22"
        stroke-width="3"
      />
      <path
        d="M53 65c9-5 18-15 24-24 8-11 16-16 28-17m-7 21c6-2 12-6 16-12M34 79l9-2m-1 9 8-2"
        stroke="#e1fff1"
        stroke-width="1.7"
      />
    </g>
    <g class="wake-spray" fill="#d9fff4">
      <path d="M84 33c-3-4-3-10 0-15 3 5 4 10 0 15Zm19-3c2-6 6-10 12-12-1 6-5 10-12 12Z" />
      <circle cx="76" cy="25" r="1.6" />
      <circle cx="90" cy="13" r="2" />
      <circle cx="107" cy="11" r="1.5" />
      <circle cx="119" cy="30" r="1.7" />
    </g>
    <g class="wake-settle" stroke-linecap="round">
      <path
        d="M34 67c0-6 13-11 32-11s32 5 32 11-14 11-32 11-32-5-32-11Z"
        stroke="#a2f9e6"
        stroke-width="2.4"
      />
      <path d="M45 67c5-5 32-7 42 0m3 13c-13 5-34 5-46 0" stroke="#d5fff0" stroke-width="1.4" />
    </g>
  </svg>
</template>

<style scoped>
.swim-wake {
  position: absolute;
  width: var(--swim-art-width, clamp(64px, 160%, 132px));
  top: 49%;
  left: 50%;
  transform: translate(-50%, -50%) scaleX(var(--swim-direction, 1));
  z-index: 2;
  pointer-events: none;
}
.swim-wake > g {
  transform-box: view-box;
  transform-origin: 66px 66px;
  animation-duration: var(--swim-duration, 650ms);
  animation-fill-mode: both;
}
.wake-ripple {
  animation-name: swim-ripple;
}
.wake-glide {
  animation-name: swim-glide;
}
.swim-wake > .wake-spray {
  transform-origin: 94px 33px;
  animation-name: swim-spray;
}
.wake-settle {
  animation-name: swim-settle;
}
@keyframes swim-ripple {
  0% {
    opacity: 0;
    transform: scale(0.48);
  }
  19% {
    opacity: 1;
  }
  40% {
    opacity: 0.56;
  }
  67%,
  100% {
    opacity: 0;
    transform: scale(1.25);
  }
}
@keyframes swim-glide {
  0%,
  9% {
    opacity: 0;
    transform: translate(-15px, 7px) scale(0.66);
  }
  37% {
    opacity: 1;
    transform: translate(0, 0) scale(1);
  }
  53% {
    opacity: 0.94;
  }
  94%,
  100% {
    opacity: 0;
    transform: translate(9px, -5px) scale(1.06);
  }
}
@keyframes swim-spray {
  0%,
  19% {
    opacity: 0;
    transform: translate(-9px, 10px) scale(0.38);
  }
  36% {
    opacity: 1;
  }
  73%,
  100% {
    opacity: 0;
    transform: translate(9px, -8px) scale(1.16);
  }
}
@keyframes swim-settle {
  0%,
  60% {
    opacity: 0;
    transform: scale(0.5);
  }
  76% {
    opacity: 0.8;
  }
  100% {
    opacity: 0;
    transform: scale(1.24);
  }
}
.still > g {
  animation: none;
}
.still .wake-ripple {
  opacity: 0.55;
}
.still :is(.wake-glide, .wake-spray) {
  display: none;
}
@media (prefers-reduced-motion: reduce) {
  .swim-wake > g {
    animation: none;
  }
  .wake-ripple {
    opacity: 0.55;
  }
  .wake-glide,
  .wake-spray {
    display: none;
  }
}
</style>
