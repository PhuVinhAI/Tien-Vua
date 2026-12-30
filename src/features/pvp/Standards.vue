<script setup lang="ts">
import { useId } from 'vue'
const name = 'flag' + useId()
defineProps<{ t: number; waiting?: boolean }>()
</script>
<template>
  <svg
    class="war-flag"
    :class="{ waiting }"
    viewBox="0 0 184 241"
    aria-hidden="true"
    fill="none"
    stroke="#ffe0a3"
    stroke-linejoin="round"
  >
    <defs>
      <linearGradient :id="name" x1="0" y1="0" x2="1" y2=".17">
        <stop :stop-color="t ? '#441e35' : '#083940'" />
        <stop offset=".28" :stop-color="t ? '#b7524f' : '#18988f'" />
        <stop offset=".54" :stop-color="t ? '#773041' : '#0c575f'" />
        <stop offset=".75" :stop-color="t ? '#913845' : '#106878'" />
        <stop offset="1" :stop-color="t ? '#401832' : '#0f344d'" />
      </linearGradient>
    </defs>
    <path
      d="M23 21h138l-6 158-23 40-1-19-39 34-39-34-1 19-23-40z"
      fill="#071525"
      stroke-width="2"
    />
    <path d="M29 22h126l-6 155-12 24-2-14-43 38-43-38-2 14-12-24z" :fill="'url(#' + name + ')'" />
    <path
      d="M37 24l6 148 49 43 49-43 6-148M38 57l28-26h52l28 26M38 68l37-36m71 36-37-36M57 190l35-17 35 17"
      opacity=".65"
    />
    <path d="M8 20h168M11 25h162" stroke-width="3" />
    <path d="M1 22l13-7 6 7-6 7ZM183 22l-13-7-6 7 6 7ZM73 18L92 2l19 16-19-8Z" fill="#ffe19c" />
    <path
      v-for="i in [37, 60, 119, 142]"
      :key="i"
      :transform="'translate(' + i + ')'"
      d="M0 11h5v21h-5z"
      fill="#cea05e"
    />
    <g transform="translate(92,105)">
      <circle r="45" fill="#081b30" stroke-width="2.5" />
      <circle r="40" stroke-dasharray="2 3" />
      <path
        v-for="i in 4"
        :key="i"
        :transform="'rotate(' + i * 90 + ')'"
        d="M-14-49L0-64l14 15-14-5ZM0-52l5 6-5 7-5-7Z"
        fill="#e9c282"
      />
      <path
        v-if="!t"
        d="M-28-14l16 11 12-20L12-3l16-11L20 14h-40ZM-18 21h36M0-5l5 6-5 6-5-6Z"
        stroke-width="3"
      />
      <path
        v-else
        d="M-21 21L17-20l9-3-2 10-39 39M21 21L-17-20l-9-3 2 10 39 39M-28 9l17 16M28 9 11 25"
        stroke-width="3"
      />
    </g>
    <path d="M72 181l20 18 20-18M83 177l9 8 9-8" />
  </svg>
</template>
