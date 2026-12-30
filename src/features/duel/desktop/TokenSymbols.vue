<script setup lang="ts">
import { inject } from 'vue'
import { tokenKey } from '../useCourt'
const key = inject(tokenKey)!
const paint = (name: string) => 'url(#' + key + name + ')'
</script>
<template>
  <svg
    width="0"
    height="0"
    aria-hidden="true"
    style="position: absolute; pointer-events: none"
    v-once
  >
    <defs>
      <linearGradient :id="key + 'rim'" x1=".2" y1="0" x2=".73" y2="1">
        <stop stop-color="#fff2b5" />
        <stop offset=".13" stop-color="#c78331" />
        <stop offset=".27" stop-color="#ffe3a2" />
        <stop offset=".45" stop-color="#875024" />
        <stop offset=".68" stop-color="#f7bb5f" />
        <stop offset=".8" stop-color="#ffebb0" />
        <stop offset="1" stop-color="#80522b" />
      </linearGradient>
      <linearGradient :id="key + 'edge'">
        <stop stop-color="#472513" />
        <stop offset=".1" stop-color="#c18738" />
        <stop offset=".24" stop-color="#ffe9ad" />
        <stop offset=".4" stop-color="#9a5e27" />
        <stop offset=".54" stop-color="#5f361f" />
        <stop offset=".7" stop-color="#ce9549" />
        <stop offset=".9" stop-color="#ffdc8a" />
        <stop offset="1" stop-color="#572815" />
      </linearGradient>
      <radialGradient :id="key + 'gem'" cx=".38" cy=".29" r=".78">
        <stop stop-color="#fff" stop-opacity=".52" />
        <stop offset=".55" stop-color="#fff" stop-opacity=".03" />
        <stop offset=".87" stop-color="#121433" stop-opacity=".36" />
        <stop offset="1" stop-color="#020a22" stop-opacity=".72" />
      </radialGradient>

      <g :id="key + 'base'">
        <ellipse cx="46" cy="90" rx="44" ry="12" fill="#000411" opacity=".8" />
        <path
          d="M6 80v7a40 12 0 0 0 80 0v-7"
          :fill="paint('edge')"
          stroke="#120e0e"
          stroke-width="2"
        />
        <ellipse
          cx="46"
          cy="80"
          rx="40"
          ry="12.5"
          fill="#0c1725"
          :stroke="paint('rim')"
          stroke-width="2"
        />
        <path d="M13 75v5a33 9 0 0 0 66 0v-5Z" :fill="paint('edge')" />
        <ellipse
          cx="46"
          cy="75"
          rx="33"
          ry="10"
          fill="#261f21"
          :stroke="paint('rim')"
          stroke-width="2"
        />
        <path d="M15 80q30 12 62 0" stroke="var(--hue)" fill="none" stroke-width="2" />
      </g>
      <g :id="key + 'face'">
        <path
          d="M46 6l25 8 11 16v25L70 71l-24 8-24-8-12-16V30l12-16Z"
          :fill="paint('edge')"
          stroke="#130f18"
          stroke-width="2.5"
        />
        <circle cx="46" cy="41" r="34.5" :fill="paint('rim')" stroke="#3c2618" />
        <circle cx="46" cy="41" r="30.5" fill="#152134" stroke="#ffda83" stroke-width=".9" />
        <circle
          cx="46"
          cy="41"
          r="28"
          fill="var(--hue)"
          :stroke="paint('rim')"
          stroke-width="2.3"
        />
        <circle cx="46" cy="41" r="28" :fill="paint('gem')" />
        <path d="M22 42Q23 14 51 18Q29 24 22 42Z" fill="#fff" opacity=".6" />
        <path
          d="M22 34l14-13H56l14 13v13L56 62H36L22 47Z"
          opacity=".46"
          fill="none"
          stroke="#fff8dc"
        />
        <path
          d="M17 35l4 6-4 6-4-6zm58 0 4 6-4 6-4-6zM46 66l6 4-6 4-6-4Z"
          :fill="paint('rim')"
          stroke="#56351e"
        />
      </g>
      <g :id="key + 'crown'">
        <path
          d="M23 6l12 8L46 1l11 13 12-8-6 20H29Z"
          :fill="paint('rim')"
          stroke="#38201d"
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path
          d="M31 21h30M29 17l-4-9 10 7L46 3l11 12 10-7-3 9"
          stroke="#fff2ae"
          stroke-width="2"
          fill="none"
        />
        <path d="M46 8l5 6-5 6-5-6z" fill="#b12f23" stroke="#71341f" />
        <path d="M46 9l4 5h-8Z" fill="#ff855b" />
      </g>
    </defs>
  </svg>
</template>
