<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from '../../ui/Icon.vue'
const rail = ref<HTMLElement>(),
  track = ref<HTMLElement>(),
  items = ref<HTMLElement>()
const overflow = ref(false),
  start = ref(true),
  end = ref(false)
let observer: ResizeObserver | undefined
function edges() {
  const el = track.value!
  start.value = el.scrollLeft <= 1
  end.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
}
function slide(dir: number) {
  const el = track.value!
  el.scrollBy({
    left: dir * el.clientWidth * 0.76,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
onMounted(() => {
  observer = new ResizeObserver(() => {
    if (!items.value || !rail.value) return
    overflow.value = items.value.offsetWidth > rail.value.clientWidth
    edges()
  })
  for (const el of [rail, track, items]) observer.observe(el.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>
<template>
  <div class="draft-rail" ref="rail" role="group" aria-label="Lọc danh sách">
    <button
      v-if="overflow"
      class="draft-shift"
      :disabled="start"
      aria-label="Bộ lọc trước"
      @click="slide(-1)"
    >
      <Icon name="more" />
    </button>
    <div class="draft-track" ref="track" @scroll.passive="edges">
      <div class="draft-filters" ref="items"><slot /></div>
    </div>
    <button
      v-if="overflow"
      class="draft-shift"
      :disabled="end"
      aria-label="Bộ lọc tiếp theo"
      @click="slide(1)"
    >
      <Icon name="more" />
    </button>
  </div>
</template>
