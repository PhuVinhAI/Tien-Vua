<script setup lang="ts">
defineProps<{ position: number }>()
</script>
<template>
  <svg
    class="zone-mark"
    viewBox="0 0 84 76"
    fill="none"
    stroke-linejoin="round"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <g v-if="position === 5">
      <!-- Broken spans above the whirlpool. -->
      <ellipse cx="42" cy="51" rx="39" ry="17" fill="#031122" />
      <path
        d="M6 46q8-15 49-11c18 1 25 7 26 13M3 53q11 19 55 12m3-3 11-4"
        stroke="#489cc2"
        stroke-width="2"
      />
      <path
        d="M11 48c-4 10 30 17 53 9 20-7 3-17-22-16-25 0-33 11-12 14 24 4 39-6 18-8-10-1-18 2-11 4"
        stroke="#7af8ea"
        stroke-width="3"
      />
      <path d="M5 49q7-13 32-13M60 60q16-3 18-9M9 59l6 3" stroke="#dcfff9" stroke-width="2" />
      <path
        d="M9 22v-12h5v14m54 0V10h5v12M1 17l23 5 6 8-5 7-7-7L2 27ZM82 17l-22 6-5 8 4 5 7-7 16-2Z"
        fill="#214363"
        stroke="#9bdbfa"
        stroke-width="2"
      />
      <path
        d="m2 18 22 5m58-5-21 6M2 10q12 1 21 5M82 10q-14 2-21 6"
        stroke="#ffe2ac"
        stroke-width="2"
      />
      <path d="m41 12 6 7-6 8-6-8Z" fill="#ffdfa0" stroke="#fff3c9" />
      <path d="m36 31 5 4 6-5m-5-28v5m-14 33-2 3m30-5 1 3" stroke="#8dfbf8" stroke-width="2" />
    </g>
    <g v-else>
      <!-- Gate sealed with a golden writ. -->
      <circle cx="42" cy="40" r="29" fill="#400e29" stroke="#bf5561" />
      <circle cx="42" cy="40" r="25" stroke="#fdaf76" stroke-dasharray="1 5" stroke-width="2" />
      <path
        d="M15 62h8V19h-6l-7-9q30 12 64 0l-7 9h-6v43h8v5H15Z"
        fill="#7b2330"
        stroke="#ffbb7e"
        stroke-width="2"
      />
      <path d="M29 23h26v39H29Z" fill="#1e1027" />
      <path d="M16 28h52M15 63h54M22 18h39M42 11V6" stroke="#ffdc9e" stroke-width="2" />
      <path d="m6 32 72 24M6 56l72-24" stroke="#370f1b" stroke-width="5" />
      <path d="m6 32 72 24M6 56l72-24" stroke="#fbae73" stroke-dasharray="4 3" stroke-width="3" />
      <path d="m42 20 15 21-15 21-15-21Z" fill="#be373a" stroke="#ffe095" stroke-width="2" />
      <path d="m42 27 10 14-10 14-10-14Z" fill="#7a1727" stroke="#ffad5f" />
      <path d="m38 37 8 8m0-8-8 8" stroke="#fff5ca" stroke-width="3" />
    </g>
  </svg>
</template>
