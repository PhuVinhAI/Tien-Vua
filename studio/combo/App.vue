<script setup lang="ts">
import Arena from '../../src/features/duel/Arena.vue'
import { provideCourt } from '../../src/features/duel/useCourt'
import UiArt from '../../src/ui/UiArt.vue'
import { useComboReview } from './review.ts'
import type { Storyboard } from './storyboard.ts'

const { story } = defineProps<{ story: Storyboard }>()
provideCourt(true)
const { match, scripted, capture } = useComboReview(story)
defineExpose({ capture, show: scripted.playback.captureAt })
</script>

<template>
  <UiArt />
  <main id="main" class="shell duel-page" data-page="duel">
    <Arena :match="match" :scripted="scripted" />
  </main>
</template>
