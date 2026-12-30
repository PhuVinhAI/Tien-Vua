<script setup lang="ts">
defineProps<{ kind: 'seat' | 'lock' | 'turn' | 'clock' }>()
</script>

<template>
  <svg
    class="van-hai-mark"
    :data-mark="kind"
    viewBox="0 0 40 40"
    aria-hidden="true"
    focusable="false"
    stroke-linejoin="round"
    stroke-linecap="round"
  >
    <path
      d="M20 1.7 26 4.8l6.8 1.4 1.4 6.8 4 7-4 7-1.4 6.8-6.8 1.4-6 3.1-6-3.1-6.8-1.4L5.8 27l-4-7 4-7 1.4-6.8L14 4.8Z"
      fill="#3e291f"
      stroke="var(--mark-rim, #efc683)"
      stroke-width="1.5"
    />
    <circle cx="20" cy="20" r="14.6" fill="var(--mark-stone, #17465f)" stroke="#d7a55e" />
    <path d="M8.8 17.5a11.5 11.5 0 0 1 16.8-7.9Q14.2 9.8 8.8 17.5Z" fill="#fff2c9" opacity=".27" />
    <path
      d="M10 28q2.5-3.5 5 0t5 0 5 0 5 0M13.5 31q1.6-2.4 3.2 0t3.3 0 3.3 0 3.2 0"
      fill="none"
      stroke="var(--mark-water, #78d1cf)"
      stroke-width="1.1"
      opacity=".63"
    />
    <path d="M20 4.2l2.3 2.2L20 8.7l-2.3-2.3Z" fill="#ffde94" />
    <g v-if="kind === 'lock'">
      <path
        d="M16.5 18v-2.8a3.5 3.5 0 0 1 7 0V18"
        fill="none"
        stroke="#ffe6a6"
        stroke-width="1.7"
      />
      <path d="M14.6 18h10.8v6.4L20 27l-5.4-2.6Z" fill="#f1b866" stroke="#ffecb3" />
      <path d="M20 20.7v3.2" stroke="#674021" stroke-width="1.6" />
    </g>
    <g v-else-if="kind === 'turn'">
      <path
        d="M13 26V12m0 1q3-3 7-1t7-.5l-1.5 4.2 2 3.3q-4 2.5-8.2.4-3-1.6-6.3.8"
        fill="#eab36c"
        stroke="#fff0bd"
        stroke-width="1.5"
      />
      <path d="m20.3 13.9 2.2 2.6-2.2 2.6-2.2-2.6Z" fill="#236779" />
    </g>
    <g v-else-if="kind === 'clock'">
      <path
        d="M15 12h10m-10 15h10m-8.6-14.7c0 4.4 3.6 4.2 3.6 7.2 0-3 3.6-2.8 3.6-7.2m-7.2 14.4c0-4.4 3.6-4.2 3.6-7.2 0 3 3.6 2.8 3.6 7.2"
        fill="none"
        stroke="#ffe6a6"
        stroke-width="1.65"
      />
      <path d="M17.4 16h5.2L20 19Zm0 10 2.6-3.5 2.6 3.5Z" fill="#8de6dc" />
    </g>
  </svg>
</template>

<style scoped>
.van-hai-mark {
  display: block;
  flex: none;
  width: 1.5em;
  height: 1.5em;
}
</style>
