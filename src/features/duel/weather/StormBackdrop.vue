<script setup lang="ts">
import { useId } from 'vue'

defineProps<{ still?: boolean }>()
const id = useId()
</script>

<template>
  <svg
    class="storm-backdrop"
    :class="{ still }"
    viewBox="0 0 1200 720"
    preserveAspectRatio="xMidYMid slice"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient :id="id + '-sky'" x1="0" y1="0" x2=".2" y2="1">
        <stop stop-color="#0c162c" />
        <stop offset=".45" stop-color="#2c4864" />
        <stop offset=".78" stop-color="#173950" />
        <stop offset="1" stop-color="#091a32" />
      </linearGradient>
      <radialGradient :id="id + '-glow'" cx=".5" cy=".38" r=".58">
        <stop stop-color="#8bbed0" stop-opacity=".34" />
        <stop offset=".58" stop-color="#426889" stop-opacity=".16" />
        <stop offset="1" stop-color="#0a1930" stop-opacity="0" />
      </radialGradient>
      <pattern :id="id + '-rain'" width="78" height="85" patternUnits="userSpaceOnUse">
        <path
          d="m18 12-10 24m48-20L42 51m34 8-8 19m-26-13-5 12"
          stroke="#d6edf4"
          stroke-width="1.3"
          stroke-linecap="round"
        />
      </pattern>
    </defs>
    <path d="M0 0h1200v720H0Z" :fill="'url(#' + id + '-sky)'" />
    <path d="M0 0h1200v720H0Z" :fill="'url(#' + id + '-glow)'" />
    <path
      d="M0 121c136-81 243 26 342-15 89-36 154-78 268-49C729 85 818-13 956 5c89 11 154 38 244 23v91c-154 37-242-34-355 12-94 39-148 56-230 16-89-43-127 24-218 44C228 229 181 142 0 214Z"
      fill="#162642"
    />
    <path
      d="M0 95c112-9 155 35 246 43 156 16 231-112 374-60 63 23 123-11 169-40m-568 169c103 21 159 22 258-27 74-37 117-43 187-27 72 17 139-41 218-44 111-5 155 46 250 24"
      stroke="#7994ad"
      stroke-opacity=".43"
      stroke-width="2.7"
      stroke-linecap="round"
    />
    <path
      d="M-68 313c177-66 278 54 454 0 124-38 145-108 285-61 149 50 218-14 274-40 88-40 176 9 304-10M-22 458c151-116 322-50 426-79 166-46 147-148 288-93 61 24 98 43 173 30 132-23 162-93 364-46"
      stroke="#8fb4c4"
      stroke-opacity=".21"
      stroke-width="29"
    />
    <path
      d="m648 174-30 50 21 1-34 55 57-64h-23l28-42M314 247l-21 41h15l-23 37 41-44h-16l20-34m582-106-14 28h11l-16 28 27-33h-11l10-23"
      fill="#e8e1bd"
      opacity=".7"
    />
    <path
      d="m0 574 134-88 69 20 91-70 110 42 86-29 119 61 107-48 98 47 138-68 151 31 97-39v287H0Z"
      fill="#193850"
    />
    <path
      d="M0 607c144-73 224-23 350-51 114-24 178-55 276-32 182 44 289-8 574-41v237H0Z"
      fill="#102940"
    />
    <path
      d="M0 628c114-30 176-2 281-21 120-23 181-57 310-38 188 27 322 21 518-42m-1067 161c137-21 217 8 353-22 93-21 166-66 301-52 159 17 275 13 479-38"
      stroke="#78a8b7"
      stroke-opacity=".34"
      stroke-width="2"
      stroke-linecap="round"
    />
    <path d="M0 0h1200v720H0Z" :fill="'url(#' + id + '-rain)'" opacity=".3" />
  </svg>
</template>

<style scoped>
.storm-backdrop {
  position: absolute;
  inset: 0;
  z-index: -1;
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  animation: storm-arrive 680ms ease-out both;
}
.storm-backdrop.still {
  animation: none;
}
@keyframes storm-arrive {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .storm-backdrop {
    animation: none;
  }
}
</style>
