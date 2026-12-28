<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, useId, watch } from 'vue'
import Icon from './Icon.vue'
const props = defineProps<{ title: string; wide?: boolean; previous?: boolean }>()
const emit = defineEmits<{ close: []; back: [] }>()
const id = useId(),
  dialog = ref<HTMLDialogElement>(),
  panel = ref<HTMLElement>()
watch(
  () => props.title,
  () => {
    if (panel.value) panel.value.scrollTop = 0
  },
)
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
function outside(e: MouseEvent) {
  const r = dialog.value!.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    emit('close')
}
</script>
<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      :class="{ wide }"
      :aria-labelledby="id"
      @cancel.prevent="emit('close')"
      @click.self="outside"
    >
      <div class="mbar">
        <div :id="id" class="mt">
          <button class="mini" v-if="previous" aria-label="Trở lại" @click="emit('back')">
            <Icon name="back" />
          </button>
          {{ title }}
        </div>
        <button class="modal-close" aria-label="Đóng" @click="emit('close')">
          <Icon name="close" :size="20" />
        </button>
      </div>
      <div ref="panel" class="mp" tabindex="0" role="region" :aria-labelledby="id">
        <div class="stack"><slot /></div>
      </div>
    </dialog>
  </Teleport>
</template>
