<script setup lang="ts">
import { useId } from 'vue'

defineProps<{ still?: boolean }>()

const level = useId()
const depth = useId()
const reflection = useId()
const current = useId()
const foam = useId()
const surface = 'M-55 13C16 31 61 31 124 13S240-8 306 12 407 36 476 16 572-4 643 13 748 31 855 1'
</script>

<template>
  <svg
    :class="{ still }"
    viewBox="0 0 800 456"
    preserveAspectRatio="none"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <clipPath :id="level">
        <path class="flood-level" :d="surface + 'V520H-55Z'" />
      </clipPath>
      <linearGradient :id="depth" x1=".18" y1="0" x2=".71" y2="1">
        <stop stop-color="#0e344f" stop-opacity=".67" />
        <stop offset=".32" stop-color="#156b83" stop-opacity=".57" />
        <stop offset=".66" stop-color="#165975" stop-opacity=".63" />
        <stop offset="1" stop-color="#071f3c" stop-opacity=".74" />
      </linearGradient>
      <radialGradient :id="reflection" cx=".48" cy=".33" r=".69">
        <stop stop-color="#7fe8d0" stop-opacity=".24" />
        <stop offset=".48" stop-color="#37b6b5" stop-opacity=".16" />
        <stop offset="1" stop-color="#1b5985" stop-opacity="0" />
      </radialGradient>
      <linearGradient :id="current">
        <stop stop-color="#70dcef" stop-opacity=".06" />
        <stop offset=".27" stop-color="#60d9d1" stop-opacity=".24" />
        <stop offset=".58" stop-color="#a0f2d5" stop-opacity=".18" />
        <stop offset="1" stop-color="#3393be" stop-opacity=".08" />
      </linearGradient>
      <linearGradient :id="foam">
        <stop stop-color="#86d2ee" />
        <stop offset=".32" stop-color="#cbfff1" />
        <stop offset=".57" stop-color="#edffe1" />
        <stop offset="1" stop-color="#77e3d9" />
      </linearGradient>
    </defs>

    <g class="flood-plane" :clip-path="`url(#${level})`">
      <path :fill="`url(#${depth})`" d="M0 0h800v456H0z" />
      <path :fill="`url(#${reflection})`" d="M0 0h800v456H0z" />
      <g class="flood-currents">
        <g :fill="`url(#${current})`">
          <path
            d="M-55 72c128 49 230-57 367-50 82 4 125 51 211 48 113-4 164-72 332-48v22c-171-23-223 55-337 61-91 4-148-55-229-50C145 65 86 145-55 102Z"
          />
          <path
            d="M-55 164c107-62 179 34 297 15 112-19 181-77 302-34 118 42 208 20 311-13v26c-85 40-201 67-326 23-127-41-187 20-291 40-115 23-203-78-293-28Z"
          />
          <path
            d="M-55 297c126 25 168-38 298-45 128-8 198 56 314 44 121-12 144-65 298-49v27c-156-9-190 48-313 57-133 10-189-62-311-50C103 293 55 352-55 323Z"
          />
          <path
            d="M-55 402c113-46 205 31 323 14s165-63 292-46 209 25 295-37v26c-80 66-186 58-302 43-112-15-167 33-282 51S51 410-55 431Z"
          />
        </g>
        <path
          d="M-60 112c137 24 212-57 337-62 96-4 154 53 248 48 121-7 191-72 334-55M-62 224c100-36 178 41 290 17 110-24 183-81 297-41 119 42 221 36 334-15M-56 348c126 29 189-48 302-44 100 3 200 63 313 51 94-10 190-66 298-56"
          stroke="#0b3454"
          stroke-width="12"
          opacity=".23"
          fill="none"
        />
        <g :stroke="`url(#${foam})`" stroke-linecap="round" fill="none">
          <path
            d="M-15 93c56 7 91-2 153-24m18-6c35-12 71-23 114-24m33 1c41 4 66 17 98 28m119 20c53-2 86-15 124-29m83-18 44-5M-7 173c36-5 71 10 112 25m94 13q33 1 68-9m118-40c45-13 89-20 138-6m40 15c53 17 94 19 139 14m42-7 29-7m-783 152c43 2 70-4 108-17m46-16c49-17 88-24 135-20m106 27c55 17 99 24 151 18m27-4c42-8 82-29 130-40m-665 132c62-10 111 9 153 18m103 7c50-5 104-26 151-36m112-6c43 7 78 8 118 8m66-8q28-6 50-17"
            stroke-width="2.1"
            opacity=".55"
          />
          <path
            d="M24 105l13 1m118-35 14-6m170-15 15 4m74 28 13 3m122 11 22-4m86-35 15-5M64 184l17 5m49 18 14 4m143-10 18-6m108-35 11-2m120 10 20 7m142 17 15-3M24 332l19-2m105-32 16-5m121-19 21 3m120 34 22 5m174-19 18-7m96-24 13-1m-706 149 19 1m131 21 19 1m118-23 24-8m174-10 21 2m135 4 21-3"
            stroke-width="1.25"
            opacity=".56"
          />
        </g>
      </g>
      <g class="flood-light" fill="none" stroke="#d7f9e0" stroke-linecap="round" stroke-width="1.1">
        <path
          d="M42 123q25-2 52-10m79-7q39-9 65-10m177 22 31 6m127-16q38-7 62-17m82 18 41-7M32 257l33-6m73-7q37 4 63 0m136-22 22-7m120 17 35 9m122-11 26-4M95 367q33-10 64-16m98-12 35 2m106 28 27 5m129-5 36-8m80-11q22-6 45-4"
        />
        <path
          d="M213 83l16-2m273 25 17-1m83-13 13-5M104 255l16 3m203-26 10-4m223 4 14 2m145-19 20-5M224 358l17-2m71-2l15 3m140 23 19 1m118-14 20-5m42-10 16-3"
        />
      </g>
    </g>

    <g class="flood-edge" fill="none" stroke-linecap="round">
      <path :d="surface" stroke="#4babbd" stroke-width="17" opacity=".31" />
      <path :d="surface" :stroke="`url(#${foam})`" stroke-width="4.2" />
      <path :d="surface" stroke="#f4fff2" stroke-width="1.7" stroke-dasharray="44 18 15 27" />
      <path
        :d="surface"
        transform="translate(-8 12)"
        stroke="#c8fbef"
        stroke-width="1.5"
        stroke-dasharray="72 36 12 51"
        opacity=".7"
      />
    </g>
  </svg>
</template>

<style scoped>
.flood-level,
.flood-edge {
  transform: translateY(-25px);
}
.flood-edge {
  opacity: 0;
}
.flood-currents {
  animation: flood-current 9s ease-in-out infinite alternate;
}
.flood-light {
  animation: flood-light 6s ease-in-out infinite alternate;
}

.flood-enter-active {
  animation: flood-appear 660ms ease-out both;
}
.flood-enter-active .flood-level {
  animation: flood-rise 660ms cubic-bezier(0.2, 0.72, 0.32, 1) both;
}
.flood-enter-active .flood-edge {
  animation:
    flood-rise 660ms cubic-bezier(0.2, 0.72, 0.32, 1) both,
    flood-foam 660ms ease-out both;
}
.flood-leave-active {
  animation: flood-fade 460ms ease-in both;
}
.flood-leave-active .flood-level {
  animation: flood-recede 460ms ease-in both;
}
.flood-leave-active .flood-edge {
  animation:
    flood-recede 460ms ease-in both,
    flood-foam 460ms ease-out both;
}

@keyframes flood-rise {
  from {
    transform: translateY(476px);
  }
  to {
    transform: translateY(-25px);
  }
}
@keyframes flood-recede {
  from {
    transform: translateY(-25px);
  }
  to {
    transform: translateY(476px);
  }
}
@keyframes flood-appear {
  from {
    opacity: 0.44;
  }
  to {
    opacity: 1;
  }
}
@keyframes flood-fade {
  0%,
  70% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@keyframes flood-foam {
  0%,
  100% {
    opacity: 0;
  }
  14%,
  72% {
    opacity: 1;
  }
}
@keyframes flood-current {
  from {
    transform: translate(-17px, -6px);
  }
  to {
    transform: translate(19px, 7px);
  }
}
@keyframes flood-light {
  from {
    opacity: 0.32;
    transform: translate(-6px, 3px);
  }
  to {
    opacity: 0.64;
    transform: translate(15px, -5px);
  }
}

.still:is(.flood-enter-active, .flood-leave-active),
.still :is(.flood-level, .flood-edge) {
  animation: none;
}
.still :is(.flood-currents, .flood-light) {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  .flood-enter-active,
  .flood-leave-active,
  .flood-enter-active :is(.flood-level, .flood-edge),
  .flood-leave-active :is(.flood-level, .flood-edge),
  .flood-currents,
  .flood-light {
    animation: none;
  }
  .flood-light {
    opacity: 0.46;
  }
}
</style>
