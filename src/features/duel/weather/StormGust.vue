<script setup lang="ts">
defineProps<{ lite?: boolean }>()
</script>

<template>
  <div class="storm-gust" :class="{ lite }" aria-hidden="true">
    <svg
      v-for="bank in ['home', 'away']"
      :key="bank"
      :class="bank"
      viewBox="0 0 180 180"
      preserveAspectRatio="none"
      fill="none"
      focusable="false"
    >
      <g class="storm-flow" stroke-linecap="round" stroke-linejoin="round">
        <g class="gust-trails" stroke="#daffff" stroke-width="1.3">
          <path
            d="M-28 40C21 17 41 29 74 31s48-20 70-19 19 13 7 17M-33 86c39-17 64-13 94-10 25 2 46-15 80-15 19 0 28 7 32 12M-29 131c47-14 70-6 101-11 30-5 48-20 75-19 12 0 24 7 29 13M-20 164c48-22 78 9 127-10 31-12 55-15 83-5"
          />
          <path d="m152 68 17 4-10 8m-16 19 13 4-10 7m-15 36 14 3-9 8" />
        </g>
        <g class="gust-mist" stroke="#92daee" stroke-width="4">
          <path
            d="M-15 43C30 28 53 37 77 33s37-17 62-19M-8 90c25-12 49-7 76-9s45-14 73-14M-13 135c31-11 51-7 79-11 26-4 42-15 67-19m-112 54c34-9 49 10 90-4l29-7"
          />
        </g>
        <path
          class="gust-spray"
          d="m19 56 7-3m59-5 10-3m-67 60 8-2m55-6 8-4m32 31 11-6m12-70 9-2m-96 96 9-1m73 24 10-3"
          stroke="#ffe1a5"
        />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.storm-gust {
  position: absolute;
  inset: 8% 0 2%;
  z-index: 5;
  display: grid;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
  pointer-events: none;
  opacity: 0.55;
}
.storm-gust svg {
  width: 100%;
  height: 100%;
}
.storm-flow {
  transform-origin: center;
}
.away .storm-flow {
  transform: scaleX(-1);
}
.gust-trails {
  stroke-dasharray: 26 5 12 3;
}
.gust-mist {
  opacity: 0.2;
}
.gust-spray {
  opacity: 0.72;
}
.lite :is(.gust-mist, .gust-spray) {
  display: none;
}
@media (max-width: 499px), (max-width: 980px) and (orientation: portrait) {
  .storm-gust {
    inset-block: 1%;
    grid-template-columns: 1fr;
    grid-template-rows: 1fr 1fr;
  }
  .storm-gust .away {
    grid-row: 1;
  }
  .storm-gust .home {
    grid-row: 2;
  }
  .home .storm-flow {
    transform: rotate(-90deg);
  }
  .away .storm-flow {
    transform: rotate(90deg);
  }
}
</style>
