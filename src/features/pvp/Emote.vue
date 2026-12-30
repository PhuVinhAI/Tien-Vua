<script setup lang="ts">
import { computed, useId } from 'vue'
const { icon } = defineProps<{ icon: number }>()
const id = 'moon' + useId()
const colors = [
  ['#fff4b3', '#ffac48'],
  ['#fffac0', '#ffba3e'],
  ['#ffe9b3', '#ff915d'],
  ['#d6fffc', '#5ad9cb'],
  ['#dff4ff', '#82aeed'],
  ['#ddf4ff', '#91e2ed'],
  ['#ffdc97', '#ff8063'],
  ['#ffefd3', '#ffa5ad'],
  ['#fff79f', '#ffa642'],
  ['#ffe4b0', '#ff7787'],
  ['#ede7ff', '#aca0ec'],
  ['#defce7', '#65c6a6'],
  ['#e0faff', '#56bbfb'],
  ['#fffac5', '#ffb13d'],
  ['#ffebfc', '#cf95ed'],
  ['#f8c8ff', '#bc6bea'],
  ['#fff0ac', '#ffa650'],
  ['#fff5cc', '#f9b659'],
  ['#ede2ff', '#928ede'],
  ['#ecffb0', '#59d7ad'],
  ['#ffddb1', '#fb8155'],
  ['#cdfff1', '#58d7ca'],
  ['#d2ecff', '#9982e0'],
  ['#ffefaa', '#ff8957'],
  ['#fff6ae', '#ffb858'],
  ['#ffeeb6', '#ff9469'],
  ['#ffe2ec', '#ffa9ae'],
  ['#fff2e1', '#ffbd8b'],
  ['#eaf7ff', '#83c4fb'],
  ['#fff9bf', '#ffbf4d'],
  ['#ffe7b5', '#ffac65'],
  ['#eeffb3', '#5addc8'],
]
const tone = computed(() => colors[icon] ?? colors[0])
</script>
<template>
  <svg
    class="emote-art"
    viewBox="0 0 88 84"
    aria-hidden="true"
    fill="none"
    stroke="#311f3c"
    stroke-width="3"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <defs>
      <radialGradient :id="id" cx=".36" cy=".28" r=".75">
        <stop :stop-color="tone[0]" />
        <stop offset="1" :stop-color="tone[1]" />
      </radialGradient>
    </defs>
    <path
      v-if="icon === 6"
      d="M14 67Q1 55 11 33L14 44Q19 22 28 17L27 31 50 3Q46 30 65 34L75 18Q75 39 82 48L73 68"
      fill="#ff6538"
      stroke="#ffbc53"
    />
    <circle cx="43" cy="46" r="31" stroke="#ffe5a6" stroke-width="5" fill="#33254a" />
    <circle cx="43" cy="46" r="29" :fill="'url(#' + id + ')'" stroke-width="2" />
    <path d="M21 38Q24 29 34 26" stroke="#fff" opacity=".63" stroke-width="4" />
    <g fill="#cf454b" opacity=".38" stroke="none">
      <ellipse cx="24" cy="55" rx="6" ry="3" />
      <ellipse cx="62" cy="55" rx="6" ry="3" />
    </g>
    <g
      :transform="
        icon === 2 ? 'rotate(11 43 20)' : icon === 5 ? 'rotate(-24 43 20)' : 'rotate(-8 43 20)'
      "
    >
      <path
        d="M27 22 23 7 36 14 43 3 51 14 63 7 59 22Q43 18 27 22Z"
        fill="#f6a634"
        stroke="#fff0a0"
        stroke-width="2"
      />
      <path d="M27 18Q42 14 59 18L58 24Q43 21 28 24Z" fill="#ffd866" stroke-width="2" />
      <path d="m43 11 5 6-5 6-5-6Z" fill="#18aa9d" stroke-width="1.8" />
    </g>
    <g v-if="icon === 0">
      <path d="M26 46q5-10 11 0m11 0q6-10 12 0M34 55q10 13 19 0" />
      <path
        d="M65 66q-10-1-11-11-3-8 2-7l5 5-4-13q1-5 5-1l4 10-1-16q3-4 5 0l2 15 3-10q4-2 4 3l-2 15q-2 10-12 10"
        stroke-width="2.4"
        fill="#ffda80"
      />
      <path d="M73 25q8 1 10 8M7 45l-4 4m2-14 5 3" stroke="#ffe997" />
    </g>
    <g v-else-if="icon === 1">
      <path
        v-for="x in [31, 55]"
        :key="x"
        :transform="'translate(' + x + ' 44)'"
        d="M0-11 4-4 11-3 6 2 7 10 0 6-7 10-6 2-11-3-4-4Z"
        fill="#fff9b3"
        stroke-width="2.3"
      />
      <path d="M36 58q7 12 14 0Z" fill="#b94564" />
      <path d="M77 17v13m-6-6h12M10 25v10m-5-5h10" stroke="#fff2a2" />
    </g>
    <g v-else-if="icon === 2">
      <!-- A shy giggle, with fingertips across the smile. -->
      <path d="M23 44Q29 33 36 43M49 43Q56 33 62 44" stroke-width="4.2" />
      <path d="M26 49l-3 4m9-4-3 4m28-4-3 4m9-4-3 4" stroke="#e07965" stroke-width="2.6" />
      <path d="M30 50Q42 55 54 50C54 63 32 67 30 50Z" fill="#63263b" stroke-width="2.5" />
      <path d="M37 57Q42 55 47 58L42 61Z" fill="#ff96a2" stroke="none" />
      <g transform="translate(3 3)">
        <path
          d="M47 76C40 75 37 70 34 65L30 61C27 57 31 54 35 57L40 61L35 54C32 50 36 47 40 50L46 56L43 51C41 47 45 45 48 48L54 55L53 52C52 49 56 48 58 51L62 59C66 69 59 77 47 76Z"
          fill="#ffe39a"
          stroke-width="2.6"
        />
        <path d="M42 71Q54 77 60 65" stroke="#f3ac54" stroke-width="3.5" />
      </g>
      <path
        d="M10 22Q3 25 5 32M15 28Q10 30 11 34M75 20Q80 23 79 27M80 14Q87 18 85 25"
        stroke="#fff5bb"
        stroke-width="3.4"
      />
    </g>
    <g v-else-if="icon === 3">
      <g v-for="x in [30, 56]" :key="x">
        <circle :cx="x" cy="44" r="9" fill="white" stroke-width="2" />
        <circle :cx="x" cy="44" r="3" fill="#332535" />
      </g>
      <ellipse cx="43" cy="60" rx="6" ry="8" fill="#833651" />
      <path d="m70 10 4 12m-2 7h.5M13 15l-6 12 8-1-4 10" stroke="#ffe79e" stroke-width="4" />
    </g>
    <g v-else-if="icon === 4">
      <path d="m24 43 12-6m13 0 12 6M30 46v3m25-3v3m-22 9 5-3 5 3 5-3 5 3" />
      <path d="M68 25q-17 22 0 22 13 0 0-22Z" fill="#62dbff" stroke-width="2" />
      <path d="m17 25-5-11m11 7 1-11" stroke="#dceefe" />
    </g>
    <g v-else-if="icon === 5">
      <path d="M24 38q7 0 11-5m16 0q4 5 11 5m-37 8q5 5 12 0m12 0q6 5 12 0M36 62q6-8 14 0" />
      <path
        d="M26 49Q16 65 25 67 35 68 31 51M58 49q11 16 2 18-11 0-7-16"
        fill="#57cafe"
        stroke="#e2ffff"
        stroke-width="2"
      />
    </g>
    <g v-else-if="icon === 6">
      <path d="m24 37 13 7m12 0 13-7m-32 8v3m26-3v3M35 62q8-19 16 0Z" fill="#923749" />
      <path
        d="M10 53q9-4 13 0l4 9-3 7H11Q3 58 10 53ZM76 53q-9-4-13 0l-4 9 3 7h13q8-11 1-16Z"
        stroke-width="2"
        fill="#ffd898"
      />
    </g>
    <g v-else-if="icon === 7">
      <path
        v-for="x in [30, 56]"
        :key="x"
        :transform="'translate(' + x + ' 43)'"
        d="M0 10C-21-4-6-13 0-5 6-13 21-4 0 10Z"
        fill="#ec476e"
        stroke-width="2"
      />
      <path d="M35 56q8 20 16 0Z" fill="#b44565" />
      <path
        d="M71 33c-15-9-6-18 0-12 6-6 15 3 0 12ZM12 65C-3 56 6 47 12 53 18 47 27 56 12 65Z"
        stroke="#fff5d4"
        stroke-width="2"
        fill="#ff688c"
      />
    </g>
    <!-- Cảm xúc -->
    <g v-else-if="icon === 8">
      <path d="M23 46q6-14 14-3m12 0q8-11 14 3" stroke-width="4" />
      <path d="M26 50q17 6 34 0C58 77 28 77 26 50Z" fill="#632440" />
      <path d="M34 63q8-8 18 0-9 8-18 0Z" fill="#ff8ba0" stroke="none" />
      <path
        d="M19 46Q0 49 6 58t13-12Zm48 0q19 3 13 12T67 46Z"
        fill="#44bfff"
        stroke="#d3fdff"
        stroke-width="2"
      />
    </g>
    <g v-else-if="icon === 9">
      <path d="m22 36 12 6m28-6-12 6M24 46h9m19 0h9" stroke-width="4" />
      <path d="M32 55q-6 4 0 8m21-8q6 4 0 8M38 60q5-5 10 0" />
      <path
        d="M68 14q0 8-7 8m21 0q-8 0-8-8M61 29q7 0 7 8m6 0q0-8 8-8"
        stroke="#bf344a"
        stroke-width="5"
      />
      <path
        d="M68 14q0 8-7 8m21 0q-8 0-8-8M61 29q7 0 7 8m6 0q0-8 8-8"
        stroke="#ffe7b2"
        stroke-width="2"
      />
    </g>
    <g v-else-if="icon === 10">
      <path d="M22 44q7 9 15 0m12 0q7 9 15 0" stroke-width="4" />
      <ellipse cx="43" cy="59" rx="5" ry="7" fill="#6e415e" />
      <path d="M46 60Q60 43 66 62T46 60" fill="#c2f4ff" stroke="#3d7386" stroke-width="2" />
      <path d="M58 57q4 0 4 5" stroke="white" />
      <path d="M6 24h11L6 36h12M66 9h14L66 24h15" stroke="#e1f9ff" stroke-width="4" />
    </g>
    <g v-else-if="icon === 11">
      <circle cx="30" cy="45" r="9" fill="#fff" />
      <circle cx="56" cy="45" r="6" fill="#fff" />
      <path d="M33 44v1m25-2v1" stroke-width="6" />
      <path d="m24 30 11-2m3 33 11-2" />
      <path d="M64 19c0-14 21-12 17 0-2 5-9 4-9 11m0 8v.3" stroke="#473059" stroke-width="9" />
      <path d="M64 19c0-14 21-12 17 0-2 5-9 4-9 11m0 8v.3" stroke="#fff6a5" stroke-width="5" />
    </g>
    <g v-else-if="icon === 12">
      <path d="M24 39l12 6-12 4m38-10-12 6 12 4" />
      <rect x="28" y="54" width="30" height="11" rx="4" fill="#fff" stroke-width="2" />
      <path d="M35 55v9m8-9v9m8-9v9m-21-4h26" stroke-width="1.7" />
      <path
        d="m17 61 7 5 9 1 2 12 5-7 8-1 2 10 5-12 10-6-4 11-15 4-20-4Z"
        fill="#8ccaff"
        stroke="#d7ffff"
        stroke-width="1.5"
      />
      <path d="M72 11v26m-11-19 22 12m-22 0 22-12M11 21v16M4 25l14 8M4 33l14-8" stroke="#d4ffff" />
    </g>
    <g v-else-if="icon === 13">
      <path
        d="M13 38q12-3 27 0l-3 13q-17 8-21-3ZM73 38q-12-3-27 0l3 13q17 8 21-3Z"
        fill="#27233b"
      />
      <path d="M38 41h10M35 60q10 6 18-3" />
      <path d="m25 40-5 7m13-7-7 10m35-10-6 9" stroke="#86e7ec" />
      <path d="M71 24v19m-9-10h18" stroke="#fff8bf" stroke-width="4" />
    </g>
    <g v-else-if="icon === 14">
      <path
        v-for="x in [30, 56]"
        :key="x"
        :transform="'translate(' + x + ' 44)'"
        d="M0 0q1 4 4 0C8-6-4-9-7-2-12 11 8 14 10 2q1-10-8-12"
      />
      <path d="M35 62q3-8 8-2t9-2" />
      <path
        d="M13 17l3 6 7 1-5 5 1 7-6-3-7 3 2-7-5-5 7-1Z M74 11l3 6 7 1-5 5 1 7-6-3-7 3 2-7-5-5 7-1Z"
        fill="#ffd66e"
        stroke="#fffaac"
        stroke-width="1.5"
      />
    </g>
    <g v-else-if="icon === 15">
      <!-- Lavender horns, glancing eyes and an off-centre grin. -->
      <path
        d="M24 25Q9 28 8 10Q-2 34 15 39Z M62 25Q77 28 78 10Q88 34 71 39Z"
        fill="#903bc0"
        stroke="#ffcbff"
        stroke-width="2.6"
      />
      <path d="M8 24L14 31M78 24L72 31" stroke="#d997ff" stroke-width="3" />
      <path d="M22 34Q28 40 37 40M49 40Q59 39 63 32" stroke-width="4" />
      <path d="M25 37C24 49 35 52 37 40M50 41C50 51 62 49 61 36" fill="#402044" stroke-width="3" />
      <path
        d="M27 53Q40 59 60 49C57 63 48 69 38 65Q31 62 27 53Z"
        fill="#52224e"
        stroke-width="2.8"
      />
      <path d="M34 56L38 62L41 56M49 55L53 60L56 52" fill="#fffbe8" stroke="none" />
      <path d="M39 64Q45 59 51 62Q46 66 39 64" fill="#ff8eb4" stroke="none" />
      <path
        d="M75 44L78 51L84 53L78 56L75 63L72 56L66 53L72 51Z"
        fill="#ffe37d"
        stroke="#fff9cc"
        stroke-width="2"
      />
    </g>
    <!-- Đấu trí -->
    <g v-else-if="icon === 16">
      <path d="M22 38l13-4m15 6h12M31 42v4m26-1v4m-23 8 14-2" stroke-width="4" />
      <path
        d="M38 76q-9-6-7-13t6-3l3 5 22-12q7-2 5 4l-12 8q10-1 7 6l-8 7Z"
        fill="#ffd592"
        stroke-width="2.4"
      />
      <path d="M61 14h1m7-2h1m7-2h1" stroke-width="5" stroke="#fff6bb" />
    </g>
    <g v-else-if="icon === 17">
      <path d="M22 39l13 4-13 4M33 56q8 7 16 1" />
      <circle cx="55" cy="43" r="15" fill="#a5f5f4" stroke-width="6" />
      <circle cx="55" cy="43" r="15" stroke="#ffc367" />
      <circle cx="55" cy="43" r="6" fill="#373453" />
      <path d="m66 55 13 14" stroke-width="10" />
      <path d="m67 56 12 13" stroke="#e59a48" stroke-width="5" />
      <path d="m47 39 6-5" stroke="white" />
    </g>
    <g v-else-if="icon === 18">
      <path d="M22 39q8 5 14-3m14 0q6 8 14 3M29 46v2m27-2v2M34 60q9-8 18 0" stroke-width="4" />
      <path d="M25 29v7m8-8v5m8-6v5" stroke="#5f63ad" />
      <path
        d="M8 65q-6-10-2-20 4-4 6 1l1 6 5-13q4-5 6 1l-3 14 5-4q7-1 1 9l-6 11ZM78 65q6-10 2-20-4-4-6 1l-1 6-5-13q-4-5-6 1l3 14-5-4q-7-1-1 9l6 11Z"
        fill="#c9c8ff"
        stroke-width="2.3"
      />
    </g>
    <g v-else-if="icon === 19">
      <path d="M25 37l12 6m11 0 12-6m-29 9v3m23-3v3M34 55q8 16 17 0Z" fill="#80364b" />
      <path
        d="M8 45q2-14 12-20L8 24m12 1-3 11M74 39q11 36-32 37"
        stroke="#fff4b1"
        stroke-width="5"
      />
      <path d="M60 51L73 25l12 26-12-5Z" fill="#47d7aa" stroke="#faffca" />
    </g>
    <g v-else-if="icon === 20">
      <path d="M23 38l13 5m11 0 13-5m-30 7v4m24-4v4m-22 9 13 1" stroke-width="4" />
      <path d="M55 46l14-7 14 7v20l-14 9-14-9Z" stroke="#ffda87" fill="#b5313f" stroke-width="3" />
      <path d="M64 53l6-4v15m-5 0h10" stroke="#ffeebb" stroke-width="4" />
      <path d="M14 29 4 35m9 3-9 6" stroke="#ffceb1" />
    </g>
    <g v-else-if="icon === 21">
      <path d="m22 38 13 5m12 0 13-5m-31 8v4m24-4v4m-23 8q7-5 14-1" stroke-width="4" />
      <path
        d="M45 47Q58 46 64 39q9 7 19 8-1 23-19 31-17-8-19-31Z"
        fill="#107b77"
        stroke="#fff0ac"
      />
      <path
        d="m54 53 6 4 4-8 5 8 6-4-3 12H57Z"
        fill="#ffcf62"
        stroke="#ffed9d"
        stroke-width="1.8"
      />
    </g>
    <g v-else-if="icon === 22">
      <path d="m24 37 12 12m0-12L24 49m26-12 12 12m0-12L50 49" stroke-width="4" />
      <ellipse cx="43" cy="59" rx="7" ry="6" fill="#752955" />
      <path
        d="M26 61C-10 63 2 81 44 80s54-17 17-19q23 10-17 10T26 61Z"
        fill="#433172"
        stroke="#d3a4ff"
        stroke-width="2"
      />
      <path d="M10 11v23m-5-5 5 7 5-7m62-18v23m-5-5 5 7 5-7" stroke="#d7eaff" stroke-width="4" />
    </g>
    <g v-else-if="icon === 23">
      <path d="M22 36l13 7m12 0 13-7m-32 7v4m25-4v4M29 61q6-14 13 0Z" fill="#872848" />
      <path
        d="M52 58l-6-9q-5-12 5-7l6 7-2-19q3-6 6 0l3 15V24q4-6 7 0v20l3-15q5-5 6 2l-2 17 3-8q6-3 4 6l-4 16q-5 15-22 9Z"
        fill="#ffe3ae"
        stroke-width="2.5"
      />
      <circle cx="67" cy="56" r="11" stroke="#de364b" stroke-width="4" />
      <path d="M60 49l14 14" stroke="#de364b" stroke-width="4" />
    </g>
    <!-- Giao lưu -->
    <g v-else-if="icon === 24">
      <!-- Two palms meet below the smile, thumbs facing outward. -->
      <path d="M23 40Q29 29 36 40M50 40Q57 29 63 40" stroke-width="4" />
      <path d="M33 45Q43 48 53 45C52 57 34 57 33 45Z" stroke-width="2.5" fill="#742545" />
      <path d="M38 52Q43 48 48 52Q43 56 38 52" fill="#ff93a3" stroke="none" />
      <g
        v-for="side in [0, 1]"
        :key="side"
        :transform="side ? 'translate(86 0) scale(-1 1)' : undefined"
        stroke-width="2.5"
      >
        <g transform="translate(11 16) scale(.76 .80)">
          <path
            d="M12 65Q10 57 14 49Q17 45 20 48L20 54L28 44Q32 42 33 47Q37 45 38 50Q42 50 41 54L36 62L39 60Q43 59 42 63L33 73Q28 78 20 75Z"
            :fill="side ? '#ffcd70' : '#ffe297'"
          />
          <path
            d="M33 47L26 55M38 50L30 59M36 62L34 64M20 54L18 58"
            stroke="#bd6b3b"
            stroke-width="1.9"
          />
          <path d="M13 62L25 74Q26 76 24 78L20 81L6 68Z" fill="#39c6b3" />
          <path d="M12 67L16 71" stroke="#a8ffec" stroke-width="2" />
        </g>
        <path d="M3 42L10 45M4 30L13 37M12 21L18 28" stroke="#fff3a3" stroke-width="3.8" />
      </g>
    </g>
    <g v-else-if="icon === 25">
      <!-- A clear thumbs-up silhouette, wink and gold glints. -->
      <ellipse cx="29" cy="43" rx="5.6" ry="7.5" fill="#35223c" stroke="none" />
      <circle cx="30.5" cy="40" r="2.1" fill="white" stroke="none" />
      <path d="M46 45Q51 35 58 41" stroke-width="4.2" />
      <path d="M27 52Q38 56 50 50C48 68 30 69 27 52Z" fill="#742645" stroke-width="2.5" />
      <path d="M33 60Q38 56 44 60Q39 65 33 60" stroke="none" fill="#ff92a6" />
      <path
        d="M56 55Q64 50 66 38C67 32 73 33 75 38Q77 42 74 50L80 50Q87 51 84 58Q87 62 83 66Q83 75 76 76H65Q61 76 56 73Z"
        fill="#ffdd82"
        stroke-width="2.7"
      />
      <path d="M83 58H77M82 65H76M80 71H75" stroke="#c77b41" stroke-width="2" />
      <path d="M68 41Q67 48 63 52" stroke="#fff4b9" stroke-width="2.7" />
      <rect x="48" y="53" width="11" height="24" rx="3.5" fill="#27bcae" stroke-width="2.6" />
      <circle cx="53.5" cy="70.5" r="2" fill="#fff4bc" stroke="none" />
      <path
        d="M11 13L14 22L21 25L14 28L11 37L8 28L1 25L8 22Z M74 10L76 16L82 19L76 21L74 28L71 21L65 19L71 16Z"
        fill="#ffd558"
        stroke="#fff9d3"
        stroke-width="2"
      />
    </g>
    <g v-else-if="icon === 26">
      <path d="M21 44q7 10 15 0m14 0q7 10 15 0" />
      <path
        d="M18 73q12-4 20-21 4-6 5 0v16l-13 9Z M68 73q-12-4-20-21-4-6-5 0v16l13 9Z"
        fill="#ffe5a6"
        stroke-width="2.3"
      />
      <path
        d="M73 35C51 23 65 10 73 20c7-10 20 3 0 15Z"
        fill="#fa537d"
        stroke="#ffe4b3"
        stroke-width="2"
      />
      <path d="M11 21v16M4 29h14" stroke="#fff1b5" />
    </g>
    <g v-else-if="icon === 27">
      <path d="M22 39q7 2 14-5m14 0q7 7 14 5M36 62q7-8 14 0" />
      <g v-for="x in [30, 56]" :key="x">
        <circle :cx="x" cy="49" r="8" fill="#46334e" />
        <circle :cx="x - 2" cy="46" r="3.6" fill="#fff" stroke="none" />
        <path :d="'M' + (x - 5) + ' 53q5 3 10 0'" stroke="#8ecdff" />
      </g>
      <path d="M69 13q-12 17 1 17 11-1-1-17Z" fill="#71cfff" stroke="#dffaff" stroke-width="2" />
    </g>
    <g v-else-if="icon === 28">
      <path d="M21 42q5-7 13 0m14 0q5-7 13 0m-32 4v3m27-3v3M34 58h8" />
      <circle cx="64" cy="59" r="19" fill="#f8fbec" stroke="#39546d" stroke-width="4" />
      <circle cx="64" cy="59" r="16.5" stroke="#f1ab37" />
      <path d="M64 47v12l9 5" stroke-width="4" />
      <path d="M61 35h7M13 28l-7-6m5 15H4" stroke="#fff8b8" stroke-width="4" />
    </g>
    <g v-else-if="icon === 29">
      <path d="M23 36l13 6m13 0 13-6m-32 8v4m24-4v4M31 56q7 11 15 1" stroke-width="4" />
      <path d="M4 39q38-16 78 0l-1-9q-37-16-76-1Z" fill="#de4b52" stroke-width="2" />
      <circle cx="42" cy="29" r="4" fill="#ffe7a8" stroke="none" />
      <circle cx="66" cy="61" r="16" fill="#20996e" stroke="#e1ffb7" />
      <path d="m57 61 6 6 12-14" stroke="#fffada" stroke-width="5" />
    </g>
    <g v-else-if="icon === 30">
      <path d="M24 41q6-11 12 0m14 0q6-11 12 0M36 45q7 8 14 0" stroke-width="3.5" />
      <path
        d="M11 56q31-7 64-2l-2 24q-29-4-60 1Z"
        fill="#6b3b90"
        stroke="#ffe494"
        stroke-width="2.8"
      />
      <path
        d="M39 59c-16-7-21 18 0 12v-6h-5m25-6c-16-7-21 18 0 12v-6h-5"
        stroke="#fff6bd"
        stroke-width="4"
      />
      <path d="M7 23v12m-5-6h11m63-12v15m-7-8h14" stroke="#ffeaa0" />
    </g>
    <g v-else-if="icon === 31">
      <path d="m23 37 13 6m13 0 13-6m-32 8v3m24-3v3M32 54q11 7 22-1-9 23-22 1Z" fill="#883952" />
      <path d="M20 19Q-2 40 17 65M65 70Q88 51 70 26" stroke="#16475f" stroke-width="10" />
      <path d="M20 19Q-2 40 17 65M65 70Q88 51 70 26" stroke="#89ffe2" stroke-width="5" />
      <path
        d="m5 64 16 6 1-17ZM81 26l-16-6-1 17Z"
        fill="#89ffe2"
        stroke="#16475f"
        stroke-width="2"
      />
    </g>
  </svg>
</template>
