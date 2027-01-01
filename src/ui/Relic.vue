<script setup lang="ts">
defineProps<{ name: string }>()
</script>
<template>
  <svg
    viewBox="0 0 64 64"
    class="relic"
    aria-hidden="true"
    stroke-linejoin="round"
    stroke="#46281b"
    stroke-width="1.8"
  >
    <g v-if="name === 'advisor'">
      <path d="M32 54 3 23Q14 7 32 6 50 7 61 23Z" fill="#ffe0a2" />
      <path d="M32 51 7 23Q16 12 32 11 48 12 57 23Z" fill="#50c6bb" stroke="#207081" />
      <path d="M32 52 15 15 25 11 32 45 39 11 49 15Z" fill="#157486" stroke="none" />
      <path d="M32 50 30 11H34L32 50M32 52 13 18M32 52 51 18" fill="#fff5be" stroke="#fce5a1" />
      <path
        d="M11 32Q32 11 53 32M26 58 61 23M38 58 3 23"
        fill="none"
        stroke="#fcd18a"
        stroke-width="3"
      />
      <circle cx="32" cy="51" r="5" fill="#f3a637" />
      <circle cx="32" cy="51" r="2.5" fill="#d95d33" />
    </g>
    <g v-else-if="name === 'trials'">
      <ellipse cx="32" cy="54" rx="28" ry="6" fill="#0b344a" stroke="#63bdb8" />
      <path d="M9 47H55l5 7H4Z" fill="#4d8990" stroke="#f5c98a" />
      <path d="M14 28h6v20h-6zm30 0h6v20h-6z" fill="#bd744a" stroke="#ffda98" />
      <path d="M6 29Q19 26 32 14q13 12 26 15l-5 5H11Z" fill="#285b6d" stroke="#f2c37f" />
      <path d="M15 17Q25 13 32 4q7 9 17 13l-5 4H20Z" fill="#bc7047" stroke="#ffe5a4" />
      <path d="m32 25 8 8-8 8-8-8Z" fill="#77e4d7" stroke="#fff0b7" />
      <path d="M25 49h14m-11 4h8" fill="none" stroke="#f9dc99" />
      <circle cx="13" cy="38" r="3.2" fill="#ffbe65" />
      <circle cx="51" cy="38" r="3.2" fill="#ffbe65" />
    </g>
    <g v-else-if="name === 'wave'">
      <path
        d="M5 34q13-23 28-6 12 15 26-5v20Q45 58 29 44q-11-11-24 4Z"
        fill="#246680"
        stroke="#f6cc82"
      />
      <path
        d="M5 34q13-23 28-6 12 15 26-5M6 43q11-16 24-4 15 16 28 0"
        fill="none"
        stroke="#8ee3d9"
        stroke-width="2.4"
      />
      <path d="m33 9 7 7-7 7-7-7Z" fill="#f9d783" />
    </g>
    <g v-else-if="name === 'pvp'">
      <g v-for="n of [1, -1]" :key="n" :transform="n === 1 ? '' : 'translate(64 0) scale(-1 1)'">
        <path d="M9 5 22 10 48 41 41 48 10 19Z" fill="#fff6c4" />
        <path d="m9 5 36 40 3-4-26-31Z" fill="#eca64b" stroke="none" />
        <path d="m36 51-4-6q11-3 14-14l6 3-1 6-4-1-9 11z" fill="#ffdd7b" />
        <path d="m42 46 4-5 11 11-6 5Z" fill="#b43724" />
        <circle cx="55" cy="55" r="4.5" fill="#ffdc8a" />
      </g>
    </g>
    <g v-else-if="name === 'duel'">
      <path d="m32 3 24 10v19q-4 19-24 29Q11 51 8 32V13Z" fill="#ffe099" />
      <path d="m32 9 18 8v14Q46 47 32 54 18 46 14 31V17Z" fill="#245278" />
      <path fill="#3f87a1" stroke="none" d="M32 10v43Q18 45 15 31V17Z" />
      <path
        d="m19 23 8 5 5-11 5 11 8-5-4 14H23zM24 41h16"
        fill="#ffde89"
        stroke="#d89441"
        stroke-width="2.2"
      />
    </g>
    <g v-else-if="name === 'watch'">
      <path d="M4 29Q32 -3 60 29Q32 62 4 29Z" fill="#ffdfa0" stroke="#ac6334" stroke-width="3" />
      <circle cx="32" cy="28" r="15" fill="#155478" />
      <circle cx="32" cy="28" r="8" fill="#40c7c5" />
      <circle cx="36" cy="23" r="4" fill="white" stroke="none" />
      <path d="m19 43 5 12h16l5-12-9 5-4-7-4 7Z" fill="#ec994b" stroke="#ffe693" />
    </g>
    <g v-else-if="name === 'replays'">
      <path d="M5 18Q19 15 32 3q13 12 27 15l-8 7H13Z" fill="#1b6473" stroke="#f2c474" />
      <path d="M14 22h36l3 26H11Z" fill="#bc6248" stroke="#ffd790" />
      <path d="M19 24h26v23H19Z" fill="#0b3147" />
      <path d="M9 46h46l5 9-28 6L4 55Z" fill="#1a4855" stroke="#eab56e" />
      <path d="M17 49h30l6 5-21 4-21-4Z" fill="#75cbb5" stroke="#a4eccd" />
      <circle cx="32" cy="34" r="12" fill="#136477" stroke="#f7de90" />
      <path d="M29 28l9 6-9 6Z" fill="#e0fff0" stroke="none" />
      <path d="M13 19q11 1 19-7 8 8 19 7M17 26v17m30-17v17" fill="none" stroke="#ffe1a1" />
    </g>
    <g v-else-if="name === 'rules'">
      <path
        d="M28 8h8l3 12h-14Z M31 17h3v32l16 8H14l17-8Z"
        fill="#e2a54f"
        stroke="#ffda87"
        stroke-width="2"
      />
      <path d="M13 17 4 39h18Zm37 0L40 39h20Z" fill="none" stroke="#ffe7a6" stroke-width="2" />
      <path d="M2 37h22q-10 18-22 0m36 0h24q-12 18-24 0" fill="#e4a244" stroke="#ffdd82" />
      <path d="M5 15q2 5 22-3h10q18 8 22 3l-4 7-23-4-22 4Z" fill="#fff0ac" />
      <path d="M32 7l7 8-7 9-7-9Z" fill="#46c7bc" stroke="#ffce68" />
    </g>
    <g v-else-if="name === 'learn'">
      <path d="M8 12 43 5l3 9 11 38-33 7-9-3Z" fill="#d56738" />
      <path d="M9 13l34-7a6 6 0 0 1 7 9c-12 10-3 29 5 36l-34 6Q4 45 15 24Z" fill="#ffe1a1" />
      <path d="M11 12Q1 13 8 23l31-6q-5-9 6-11Z" fill="#e89845" />
      <path fill="#ffe7a8" d="M17 46q-10 3 0 12l37-6q-10-3-7-11Z" />
      <path d="m20 28 17-4m-15 9 14-3m-12 8 9-2M13 53l29-6" stroke="#995129" stroke-width="2.4" />
      <path fill="#e05530" d="m37 38 4 19 4-6 7 3-6-19Z" />
      <circle cx="41" cy="35" r="7.1" fill="#cb3d27" stroke="#f5ad50" />
      <path d="m41 31 3 4-3 4-3-4Z" fill="#ffd383" stroke="none" />
    </g>
    <g v-else-if="name === 'library'">
      <path d="M5 15q12-4 27 5 14-8 27-5v34q-16-2-27 6-14-8-27-6Z" fill="#ca6c31" />
      <g v-for="n of [1, -1]" :key="n" :transform="n === 1 ? '' : 'translate(64 0) scale(-1 1)'">
        <path d="M10 10q11-2 22 6v34Q20 42 10 44Z" fill="#ffe5a3" />
        <path d="M14 18q7 0 14 5M14 25q7 0 14 4m-14 3q7 0 14 4" fill="none" stroke="#b26b34" />
      </g>
      <path d="M40 12v23l4-6 5 4V9Z" fill="#dc442e" />
    </g>
    <g v-else-if="name === 'roster'">
      <path
        d="M18 17h28v22l11 15-25 6L7 54l11-15Z"
        fill="#1d7280"
        stroke="#f4bf6b"
        stroke-width="2.4"
      />
      <path d="m18 31 14 17 14-17-4 17-10 9-10-9Z" fill="#f6a946" />
      <path d="m32 5 19 11-2 17-17 12-17-12-2-17Z" fill="#ffd581" />
      <path d="m32 11 13 8-1 11-12 9-12-9-1-11Z" fill="#146473" />
      <path d="m23 20 6 4 3-8 3 8 6-4-2 10H25Z" stroke="none" fill="#ffdc84" />
    </g>
    <g v-else-if="name === 'teams'">
      <path d="m4 19 18-7 11 32-18 9Z" fill="#ae352b" stroke="#ffbf6e" />
      <path d="m60 19-18-7-11 32 18 9Z" fill="#244e79" stroke="#ffbf6e" />
      <path d="M17 7h30v41L32 59 17 48Z" fill="#ffc664" />
      <path d="M21 12h22v34l-11 8-11-8Z" fill="#12606a" />
      <path fill="#ffdb81" d="m32 16 8 14-8 14-8-14Z" />
      <path d="m32 24 3 6-3 6-3-6Z" fill="#2c7c79" stroke="none" />
    </g>
    <g v-else-if="name === 'skills'">
      <path
        d="M32 4q5 14 14 17l-2-11q24 23 6 41-14 13-32 3Q1 47 13 24l3 12Q29 26 32 4Z"
        fill="#e86137"
        stroke="#ffc979"
      />
      <path
        d="M32 22q4 11 13 10l1-4q12 17-9 26Q12 55 23 34l2 5q9-6 7-17Z"
        fill="#ffbf4c"
        stroke="none"
      />
      <path d="m33 28 10 15-10 16-10-16Z" fill="#fff3ad" stroke="#a14a22" />
      <path fill="#138b98" stroke="none" d="m33 35 5 8-5 9-5-9Z" />
    </g>
    <g v-else>
      <path fill="#ffe09a" d="M6 16 21 27 32 6l11 21 15-11-7 29H13Zm8 33h36v6H14z" />
      <path fill="#cc462c" d="m32 21 7 12-7 9-7-9Z" />
    </g>
  </svg>
</template>
