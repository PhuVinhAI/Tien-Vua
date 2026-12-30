<script setup lang="ts">
import { computed, onBeforeUnmount, ref, nextTick, useId } from 'vue'
import Icon from './Icon.vue'
import PickerMark from './PickerMark.vue'
const props = defineProps<{
  label: string
  options: string[][]
  modelValue: string
  kind?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const button = ref<HTMLButtonElement>(),
  menu = ref<HTMLElement>(),
  opened = ref(false),
  current = ref(0)
const parent = ref<Element>(),
  id = useId(),
  pos = ref<Record<string, string>>({})
const selected = computed(
  () => props.options.find(([v]) => v === props.modelValue) ?? props.options[0] ?? ['', ''],
)
const columns = ref(1),
  side = ref('down')
function place() {
  const r = button.value!.getBoundingClientRect()
  const gutter = 12
  // Stay inside the visible screen, including after the search keyboard hides.
  const view = window.visualViewport
  const width = view?.width || innerWidth,
    height = view?.height || innerHeight
  const x = view?.offsetLeft ?? 0,
    y = view?.offsetTop ?? 0
  const topSpace = r.top - y - gutter - 6
  const bottomSpace = y + height - r.bottom - gutter - 6
  columns.value = props.options.length >= 7 && width >= 384 ? 2 : 1
  const rows = Math.ceil(props.options.length / columns.value)
  const up = bottomSpace < Math.min(360, rows * 52 + 22) && topSpace > bottomSpace
  side.value = up ? 'up' : 'down'
  const w = Math.min(width - 2 * gutter, Math.max(columns.value === 2 ? 460 : 262, r.width))
  pos.value = {
    left: Math.max(x + gutter, Math.min(x + width - w - gutter, r.left + (r.width - w) / 2)) + 'px',
    width: w + 'px',
    maxHeight: Math.max(72, Math.min(414, up ? topSpace : bottomSpace)) + 'px',
    [up ? 'bottom' : 'top']: (up ? innerHeight - r.top + 6 : r.bottom + 6) + 'px',
  }
}
function focusItem() {
  nextTick(() => {
    const list = menu.value,
      item = list?.children[current.value] as HTMLElement | undefined
    if (!list || !item) return
    const top = item.offsetTop - 10,
      bottom = item.offsetTop + item.offsetHeight + 10
    if (top < list.scrollTop) list.scrollTop = top
    else if (bottom > list.scrollTop + list.clientHeight)
      list.scrollTop = bottom - list.clientHeight
  })
}
function outside(e: Event) {
  if (!menu.value?.contains(e.target as Node) && !button.value?.contains(e.target as Node)) hide()
}
function hide() {
  opened.value = false
  document.removeEventListener('pointerdown', outside, true)
  document.removeEventListener('scroll', outside, true)
  window.removeEventListener('resize', place)
  window.visualViewport?.removeEventListener('resize', place)
}
function toggle() {
  if (opened.value) return hide()
  parent.value = button.value!.closest('dialog') || document.body
  current.value = Math.max(
    0,
    props.options.findIndex(([v]) => v === props.modelValue),
  )
  place()
  opened.value = true
  document.addEventListener('pointerdown', outside, true)
  document.addEventListener('scroll', outside, true)
  window.addEventListener('resize', place)
  window.visualViewport?.addEventListener('resize', place)
  focusItem()
}
function choose(v: string) {
  hide()
  button.value?.focus({ preventScroll: true })
  emit('update:modelValue', v)
}
function key(e: KeyboardEvent) {
  if (!opened.value && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault()
    toggle()
    return
  }
  if (!opened.value) return
  if (e.key === 'Tab') return hide()
  if (
    ![
      'ArrowDown',
      'ArrowUp',
      'ArrowLeft',
      'ArrowRight',
      'Home',
      'End',
      'Escape',
      'Enter',
      ' ',
    ].includes(e.key)
  )
    return
  e.preventDefault()
  e.stopPropagation()
  if (e.key === 'Escape') return hide()
  const len = props.options.length
  if (!len) return hide()
  if (e.key === 'Enter' || e.key === ' ') return choose(props.options[current.value][0])
  const step =
    e.key === 'ArrowRight'
      ? 1
      : e.key === 'ArrowLeft'
        ? -1
        : e.key === 'ArrowDown'
          ? columns.value
          : -columns.value
  const next = current.value + step
  current.value =
    e.key === 'Home'
      ? 0
      : e.key === 'End'
        ? len - 1
        : next < 0
          ? current.value === 0
            ? len - 1
            : 0
          : next >= len
            ? current.value === len - 1
              ? 0
              : len - 1
            : next
  focusItem()
}
onBeforeUnmount(hide)
</script>
<template>
  <button
    ref="button"
    class="picker"
    type="button"
    role="combobox"
    aria-haspopup="listbox"
    :aria-label="label"
    :aria-expanded="opened"
    :aria-controls="opened ? id : undefined"
    :aria-activedescendant="opened ? id + current : undefined"
    :value="modelValue"
    :data-kind="kind"
    @click="toggle"
    @keydown="key"
  >
    <PickerMark :kind="kind" :value="selected[0]" />
    <span class="pvalue">{{ selected[1] }}</span>
    <svg class="pcaret" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
      <path
        d="m4 6.75 5 5 5-5"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>
  <Teleport v-if="opened && parent" :to="parent">
    <div
      :id="id"
      ref="menu"
      class="pickMenu"
      :data-kind="kind"
      role="listbox"
      :aria-label="label"
      :data-side="side"
      :data-columns="columns"
      :style="pos"
      @mousedown.prevent
    >
      <div
        v-for="([v, n], i) in options"
        :id="id + i"
        :key="v"
        role="option"
        :aria-selected="v === modelValue"
        class="pickItem"
        :class="{ pactive: current === i }"
        @click="choose(v)"
      >
        <PickerMark :kind="kind" :value="v" />
        <span class="pname">{{ n }}</span>
        <Icon name="check" />
      </div>
    </div>
  </Teleport>
</template>
