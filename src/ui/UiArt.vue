<script setup lang="ts">
import { places } from '../domain/navigation'
import Relic from './Relic.vue'
</script>
<template>
  <!-- Shared vector layers live once, outside the changing view and every dialog. -->
  <svg
    v-once
    width="0"
    height="0"
    aria-hidden="true"
    focusable="false"
    style="position: absolute; pointer-events: none"
  >
    <defs>
      <linearGradient id="tv-piece-rim" x2=".37" y2="1">
        <stop stop-color="#fff2b4" />
        <stop offset=".22" stop-color="#ca853a" />
        <stop offset=".45" stop-color="#ffe49b" />
        <stop offset=".77" stop-color="#a36329" />
        <stop offset="1" stop-color="#fbd78a" />
      </linearGradient>
      <radialGradient id="tv-piece-gem" cx=".28" cy=".18" r=".85">
        <stop stop-color="white" stop-opacity=".35" />
        <stop offset=".44" stop-color="white" stop-opacity="0" />
        <stop offset="1" stop-color="#031226" stop-opacity=".57" />
      </radialGradient>
      <g id="tv-piece-base">
        <ellipse cx="42" cy="86" rx="37" ry="8" fill="#020c1c" opacity=".68" />
        <path
          d="M23 58h38l12 22q-30 18-62 0Z"
          fill="#17233c"
          stroke="url(#tv-piece-rim)"
          stroke-width="3"
        />
        <path d="M14 76q28 14 56 0" fill="none" stroke="url(#tv-piece-rim)" stroke-width="3" />
        <path
          d="M42 7 70 19 78 44 66 68 42 78 18 68 6 44 14 19Z"
          fill="url(#tv-piece-rim)"
          stroke="#372421"
          stroke-width="2"
        />
        <circle cx="42" cy="43" r="31" fill="#0b1a30" stroke="#633121" />
        <circle
          cx="42"
          cy="43"
          r="28"
          fill="var(--paint,#2b7588)"
          stroke="url(#tv-piece-rim)"
          stroke-width="2"
        />
        <circle cx="42" cy="43" r="27" fill="url(#tv-piece-gem)" />
      </g>
      <g id="tv-piece-crown">
        <path
          d="M22 4 35 10 42 1 49 10 62 4 57 19H27Z"
          fill="url(#tv-piece-rim)"
          stroke="#512c18"
          stroke-width="1.5"
        />
        <path d="m42 7 4 6-4 4-4-4Z" fill="#bf1d22" />
      </g>
    </defs>
    <!-- The stars, orbit and landmarks only render through <use>. Keep
         gradients visible to browsers that resolve paint servers separately. -->
    <defs style="display: none">
      <symbol id="tv-profile-stars" width="100%" height="100%">
        <circle
          v-for="n in 74"
          :key="n"
          :cx="((n * 13.793) % 100) + '%'"
          :cy="((n * n * 19.218) % 75) + '%'"
          :r="n % 7 === 0 ? 1.55 : 0.76"
          :opacity="n % 3 === 0 ? 0.74 : 0.42"
          fill="#ffe8ba"
        />
      </symbol>
      <g id="tv-profile-orbit">
        <circle cx="350" cy="350" r="333" stroke-dasharray="2 9" />
        <circle cx="350" cy="350" r="323" />
        <circle cx="350" cy="350" r="311" stroke-dasharray="89 7 4 7" />
        <path
          v-for="i in 24"
          :key="i"
          d="M350 22v26M346 37l4 6 4-6"
          :transform="'rotate(' + i * 15 + ' 350 350)'"
        />
      </g>
      <g v-for="item in places" :key="item" :id="'tv-place-' + item">
        <Relic :name="item" style="width: 64px; height: 64px; filter: none" />
      </g>
    </defs>
  </svg>
</template>
