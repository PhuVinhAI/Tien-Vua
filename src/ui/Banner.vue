<template>
  <div aria-hidden="true" class="sky-curtain">
    <div class="valley-moon"></div>
    <div class="throne"></div>
    <div class="wing-shade"></div>
    <svg viewBox="0 0 340 430" class="eave" fill="none">
      <defs>
        <radialGradient id="haze">
          <stop stop-color="#ffae38" />
          <stop offset="1" stop-color="#ff4c11" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="flame" cx=".5" cy=".69" r=".63">
          <stop stop-color="#ffe995" />
          <stop offset=".58" stop-color="#ff762b" />
          <stop offset="1" stop-color="#ac2123" />
        </radialGradient>
        <g id="hanging">
          <path d="M0-132V0M0 60v58" stroke="#e9b96a" stroke-width="2" />
          <path d="M0 87v43m-2-43-2 39m6-39 2 39" stroke="#cd4025" stroke-width="2.5" />
          <circle cy="33" r="78" fill="url(#haze)" opacity=".37" />
          <ellipse cy="34" rx="35" ry="33" fill="url(#flame)" stroke="#b93221" stroke-width="2" />
          <g stroke="#9f261a" stroke-width="1.8">
            <ellipse cy="34" rx="23" ry="32" />
            <ellipse cy="34" rx="8" ry="32" />
          </g>
          <path d="M-16 1h32v7h-32zM-16 60h32v7h-32z" fill="#3c1722" stroke="#f3a646" />
          <path d="M-26 15h52m-52 38h52" stroke="#ffe099" stroke-width="2" />
          <path d="m0 16 16 18L0 52-16 34Z" fill="#bb3727" stroke="#f9bc4a" />
          <path d="m0 22 10 12L0 46-10 34Zm0 51 5 6-5 7-5-7Z" fill="#ffec95" />
        </g>
      </defs>
      <g transform="translate(116 91) scale(.62)"><use href="#hanging" class="sway" /></g>
      <g transform="translate(54 170) scale(1.03)"><use href="#hanging" class="sway slow" /></g>
      <path d="M0 0h314L144 35l-10 14L65 61v15L0 91Z" fill="#061022" />
      <path d="m0 56 156-30M0 64l75-15M86 42l46-9M0 85l52-12" stroke="#be7646" stroke-width="3" />
      <path d="m0 9 69-9h96L0 36Z" fill="#162749" />
    </svg>
    <div class="fireflies">
      <i
        v-for="n in 32"
        :key="n"
        :style="{
          '--x': ((n * 37) % 103) + '%',
          '--y': ((n * n * 17) % 83) + 12 + '%',
          '--t': -n * 2.67 + 's',
          '--d': 6 + (n % 7) + 's',
        }"
      />
    </div>
  </div>
</template>
