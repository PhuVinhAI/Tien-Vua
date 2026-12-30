<script setup lang="ts">
import { paths, detail } from './paths'
const images = import.meta.glob<string>('../assets/book-*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})
const art = (kind: string) =>
  images['../assets/book-' + kind + '.svg'] ?? images['../assets/book-wave.svg']
defineProps<{ kind: string; title: string; subtitle?: string }>()
</script>
<template>
  <img class="book-art" :src="art(kind)" alt="" decoding="async" draggable="false" />
  <svg
    width="64"
    height="64"
    viewBox="0 0 76 76"
    fill="none"
    stroke="currentColor"
    aria-hidden="true"
    class="crest"
  >
    <circle cx="38" cy="38" r="36" stroke-width=".9" />
    <circle cx="38" cy="38" r="33" stroke-dasharray="1 3" opacity=".75" />
    <path
      :d="detail[kind]"
      v-if="detail[kind]"
      transform="translate(9 9) scale(.91)"
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path transform="translate(14 14) scale(2)" :d="paths[kind]" v-else stroke-width="1.6" />
  </svg>
  <div>
    <h3>{{ title }}</h3>
    <span>{{ subtitle }}</span>
  </div>
</template>
