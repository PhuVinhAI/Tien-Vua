<template>
  <svg class="storm-wake" viewBox="0 0 100 45" fill="none" aria-hidden="true" focusable="false">
    <path
      d="M5 27c18-13 31-1 47-5 14-4 22-15 36-12-11 3-17 11-24 15-17 10-40 3-59 2Z"
      fill="#80dfec"
      opacity=".28"
    />
    <path
      d="M4 24c21-12 35 3 52-5 15-7 24-17 34-13 6 3 3 8-2 8M13 34c20-7 30 3 50-3 10-3 18-10 30-8M27 12c14-1 17 2 27-1"
      stroke="#d5ffff"
      stroke-width="2"
      stroke-linecap="round"
    />
    <path
      d="m71 38 10-4m-65-15 6-1m62-1 9-3"
      stroke="#ffe0a0"
      stroke-width="1.25"
      stroke-linecap="round"
    />
  </svg>
</template>

<style scoped>
.storm-wake {
  position: absolute;
  inset: 50% auto auto 50%;
  z-index: 1;
  width: clamp(61px, 7vw, 102px);
  height: auto;
  transform: translate(-50%, -50%);
  transform-origin: 0 0;
  pointer-events: none;
  opacity: 0.72;
}
</style>
