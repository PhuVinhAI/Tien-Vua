<script setup lang="ts">
import { onMounted, onBeforeUnmount, provide, ref, useId, watch } from 'vue'
import { createSkyView, skyViewKey } from './skyView'
import PageTurns from './PageTurns.vue'
import Icon from './Icon.vue'
const props = defineProps<{
  title: string
  wide?: boolean
  atlas?: boolean
  previous?: boolean
  bottomSheet?: boolean
}>()
const emit = defineEmits<{ close: []; back: [] }>()
const view = createSkyView()
provide(skyViewKey, view)
const { mode, full } = view
function cancel() {
  if (!props.atlas || !view.back()) emit('close')
}
const id = useId(),
  dialog = ref<HTMLDialogElement>(),
  panel = ref<HTMLElement>()
watch(
  () => [props.title, props.atlas] as const,
  () => {
    mode.value = 'split'
    if (panel.value) panel.value.scrollTop = 0
  },
)
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
function isOutside(e: MouseEvent) {
  const r = dialog.value!.getBoundingClientRect()
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
}
let pressedBackdrop = false
function press(e: PointerEvent) {
  pressedBackdrop = e.target === dialog.value && isOutside(e)
}
function outside(e: MouseEvent) {
  // A sheet may open at pointerup, before the opening touch's native click reaches its backdrop.
  if ((!props.bottomSheet || pressedBackdrop) && isOutside(e)) emit('close')
  pressedBackdrop = false
}
</script>
<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      :class="{
        wide,
        'sky-window': atlas,
        'sky-reading': atlas && mode === 'read',
        'sky-full': atlas && full,
        'bottom-sheet': bottomSheet,
      }"
      :aria-labelledby="id"
      @cancel.prevent="cancel"
      @pointerdown="press"
      @click.self="outside"
    >
      <div class="mbar">
        <div :id="id" class="mt">
          <button class="mini" v-if="previous" aria-label="Trở lại" @click="emit('back')">
            <Icon name="back" />
          </button>
          <Icon v-if="atlas" :name="title === 'Thăng Vị' ? 'tree' : 'pawn'" :size="22" />
          {{ title }}
        </div>
        <button v-if="atlas && full" class="sky-return" type="button" @click="mode = 'split'">
          <Icon name="collapse" :size="17" />
          Thu gọn
        </button>
        <button
          v-else-if="atlas"
          class="sky-toggle"
          type="button"
          :aria-controls="view.mapId"
          :aria-label="
            (mode === 'read' ? 'Hiện ' : 'Ẩn ') +
            (title === 'Thăng Vị' ? 'cây Thăng Vị' : 'sơ đồ chiêu')
          "
          :aria-expanded="mode !== 'read'"
          @click="mode = mode === 'read' ? 'split' : 'read'"
        >
          <Icon :name="mode === 'read' ? 'eye' : 'hide'" :size="17" />
          {{ mode === 'read' ? 'Hiện' : 'Ẩn' }}
          <span>{{ title === 'Thăng Vị' ? 'Thăng Vị' : 'sơ đồ' }}</span>
        </button>
        <button v-if="atlas && previous" class="mini" aria-label="Trở lại" @click="emit('back')">
          <Icon name="back" />
        </button>
        <button class="modal-close" aria-label="Đóng" @click="emit('close')">
          <Icon name="close" :size="20" />
        </button>
      </div>
      <div ref="panel" class="mp" tabindex="0" role="region" :aria-labelledby="id">
        <div class="stack"><slot /></div>
      </div>
      <div v-if="$slots.actions" class="modal-actions"><slot name="actions" /></div>
      <PageTurns v-else-if="!atlas && !bottomSheet" label="Lật nội dung" />
    </dialog>
  </Teleport>
</template>

<style scoped>
dialog.bottom-sheet[open] {
  position: fixed;
  inset: auto 0 0;
  width: 100%;
  max-width: none;
  max-height: min(76dvh, 650px);
  margin: 0;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  border-radius: 15px 15px 0 0;
  box-shadow:
    inset 0 0 0 3px #dcc18226,
    0 -12px 38px #061126b3;
  animation: rise 160ms ease-out both;
}
.bottom-sheet .mp {
  overscroll-behavior: contain;
}
@keyframes rise {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  dialog.bottom-sheet[open] {
    animation: none;
  }
}
</style>
