<script setup lang="ts">
import TokenSymbols from './TokenSymbols.vue'
import { onMounted, onBeforeUnmount } from 'vue'
const props = defineProps<{ setupScreen?: boolean }>()
const flag = props.setupScreen ? 'palace-active' : 'court-active'
onMounted(() => document.body.classList.add(flag))
onBeforeUnmount(() => document.body.classList.remove(flag))
</script>
<template>
  <!-- The setup screen already uses App's Vân Hải stage. Only the arena
       needs the second set of mountains, banners and piece symbols. -->
  <div v-if="!setupScreen" aria-hidden="true" class="cloud-pass" v-once>
    <div class="mountains"></div>
    <div v-for="n in 2" :key="n" class="silk">
      <svg viewBox="0 0 118 296" fill="none" preserveAspectRatio="xMinYMin meet">
        <path d="M7 0v242l32 36 33-36V0" fill="currentColor" />
        <path
          d="M12 0v240l27 30 28-30V0M15 0v237l24 27 25-27V0M11 217l28 28 28-28M11 211l28 28 28-28"
          stroke="#ffcc7c"
          opacity=".57"
        />
        <path d="M38 25v174m0 30-12-13 13-17 13 17-13 13Z" stroke="#ffdca3" opacity=".65" />
      </svg>
    </div>
    <TokenSymbols />
  </div>
</template>
