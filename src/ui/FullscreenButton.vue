<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from './Icon.vue'
import Modal from './Modal.vue'

defineOptions({ inheritAttrs: false })
defineProps<{ labelled?: boolean }>()
const emit = defineEmits<{ done: [] }>()

// Keep the document, including all teleported dialogs, in the same fullscreen tree.
const root = document.documentElement as HTMLElement & {
  webkitRequestFullscreen?: () => void | Promise<void>
}
const doc = document as Document & {
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => void | Promise<void>
}
const active = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement)
const expanded = ref(active())
const pending = ref(false)
const help = ref(false)
const appleTouch =
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const handheld = appleTouch || /Android/.test(navigator.userAgent)
const appMode =
  !!(navigator as Navigator & { standalone?: boolean }).standalone ||
  (window.matchMedia?.('(display-mode: standalone), (display-mode: fullscreen)').matches &&
    !active())
const label = computed(() => (expanded.value ? 'Thoát toàn màn hình' : 'Toàn màn hình'))
let timer: number | undefined
function finish() {
  window.clearTimeout(timer)
  pending.value = false
}
function sync() {
  const before = expanded.value
  expanded.value = active()
  if (before !== expanded.value) {
    const initiated = pending.value
    finish()
    help.value = false
    if (initiated) emit('done')
  }
}
function failed() {
  if (!pending.value) return
  sync()
  if (!pending.value) return
  finish()
  help.value = true
}
async function toggle() {
  if (pending.value) return
  expanded.value = active()
  pending.value = true
  // Older WebKit reports completion by event only. A missing event must
  // never leave the button permanently disabled.
  timer = window.setTimeout(failed, 4000)
  try {
    if (expanded.value) {
      if (doc.exitFullscreen) await doc.exitFullscreen()
      else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen()
      else return failed()
    } else if (root.requestFullscreen && doc.fullscreenEnabled !== false) {
      await root.requestFullscreen({ navigationUI: 'hide' })
    } else if (root.webkitRequestFullscreen && !root.requestFullscreen) {
      await root.webkitRequestFullscreen()
    } else return failed()
    sync()
  } catch {
    failed()
  }
}
onMounted(() => {
  sync()
  doc.addEventListener('fullscreenchange', sync)
  doc.addEventListener('webkitfullscreenchange', sync)
  doc.addEventListener('fullscreenerror', failed)
  doc.addEventListener('webkitfullscreenerror', failed)
  window.addEventListener('pageshow', sync)
})
onBeforeUnmount(() => {
  finish()
  doc.removeEventListener('fullscreenchange', sync)
  doc.removeEventListener('webkitfullscreenchange', sync)
  doc.removeEventListener('fullscreenerror', failed)
  doc.removeEventListener('webkitfullscreenerror', failed)
  window.removeEventListener('pageshow', sync)
})
</script>
<template>
  <button
    v-bind="$attrs"
    type="button"
    class="screen-toggle"
    :aria-label="label"
    :title="label"
    :aria-pressed="expanded"
    :disabled="pending"
    @click="toggle"
  >
    <Icon :name="expanded ? 'collapse' : 'expand'" :size="labelled ? 23 : 19" />
    <template v-if="labelled">{{ expanded ? 'Thu nhỏ' : label }}</template>
  </button>
  <Modal v-if="help" title="Toàn màn hình" @close="help = false">
    <div class="screen-guide">
      <p v-if="expanded">Dùng phím Esc hoặc nút thoát toàn màn hình của trình duyệt để thu nhỏ.</p>
      <p v-else-if="appMode">
        Tiễn Vua đang mở dưới dạng ứng dụng. Thiết bị vẫn có thể giữ thanh trạng thái hoặc thanh
        điều hướng.
      </p>
      <template v-else>
        <p>Trình duyệt này chưa cho phép mở toàn màn hình trực tiếp.</p>
        <p v-if="appleTouch">
          Mở trang bằng Safari, chọn
          <b>Chia sẻ → Thêm vào Màn hình chính</b>
          . Bật
          <b>Mở dưới dạng ứng dụng web</b>
          nếu có, rồi mở Tiễn Vua từ biểu tượng mới.
        </p>
        <p v-else-if="handheld">
          Mở trang trong trình duyệt chính rồi thử lại. Bạn cũng có thể chọn
          <b>Thêm vào màn hình chính</b>
          trong menu trình duyệt và mở Tiễn Vua từ biểu tượng mới.
        </p>
        <p v-else>
          Mở trang trong một thẻ trình duyệt riêng. Bạn cũng có thể dùng chế độ toàn màn hình trong
          menu trình duyệt.
        </p>
      </template>
      <button class="primary" @click="help = false">Đã hiểu</button>
    </div>
  </Modal>
</template>
