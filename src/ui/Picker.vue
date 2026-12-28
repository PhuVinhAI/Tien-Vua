<script setup lang="ts">
import { computed, onBeforeUnmount, ref, nextTick, useId } from 'vue'
import Icon from './Icon.vue'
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
function place() {
  const r = button.value!.getBoundingClientRect(),
    below = innerHeight - r.bottom - 14
  const up = below < 215 && r.top > below,
    w = Math.min(innerWidth - 20, Math.max(215, r.width))
  pos.value = {
    left: Math.max(10, Math.min(innerWidth - w - 10, r.left)) + 'px',
    width: w + 'px',
    maxHeight: Math.min(358, Math.max(90, up ? r.top - 14 : below)) + 'px',
    [up ? 'bottom' : 'top']: (up ? innerHeight - r.top + 5 : r.bottom + 5) + 'px',
  }
}
function focusItem() {
  nextTick(() => menu.value?.children[current.value]?.scrollIntoView?.({ block: 'nearest' }))
}
function outside(e: Event) {
  if (!menu.value?.contains(e.target as Node) && !button.value?.contains(e.target as Node)) hide()
}
function hide() {
  opened.value = false
  document.removeEventListener('pointerdown', outside, true)
  document.removeEventListener('scroll', outside, true)
  window.removeEventListener('resize', place)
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
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Escape', 'Enter', ' '].includes(e.key)) return
  e.preventDefault()
  e.stopPropagation()
  if (e.key === 'Escape') return hide()
  if (e.key === 'Enter' || e.key === ' ') return choose(props.options[current.value][0])
  const len = props.options.length
  current.value =
    e.key === 'Home'
      ? 0
      : e.key === 'End'
        ? len - 1
        : (current.value + (e.key === 'ArrowDown' ? 1 : -1) + len) % len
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
        <span class="pg">
          <Icon
            :name="
              kind === 'unit'
                ? 'pawn'
                : kind === 'team'
                  ? 'mix'
                  : kind === 'level'
                    ? 'flame'
                    : 'library'
            "
            :size="16"
          />
        </span>
        <span class="pname">{{ n }}</span>
        <Icon name="check" />
      </div>
    </div>
  </Teleport>
</template>
