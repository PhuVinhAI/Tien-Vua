<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { assign, desk, mayMark } from '../../../src/domain/desk'
import { manual } from '../manual/manual'
import { swatches, inks, colors, sides, by } from '../../../src/domain/catalog'
import Modal from '../../../src/ui/Modal.vue'
import Icon from '../../../src/ui/Icon.vue'
const p = defineProps<{ t: number; k: number; live?: boolean; masked?: boolean }>()
const opened = ref(false)
const g = computed(() => (p.live ? desk.G : null)),
  board = computed(() => (g.value ? manual(g.value) : null))
const own = computed(() => mayMark(g.value?.seat ?? desk.seat, p.t))
const row = computed(
  () => board.value?.matchMarks(p.t) ?? (own.value ? desk.marks[p.t] : desk.observed[p.t]),
)
const color = computed(() => row.value[p.k])
const unit = computed(() => by((g.value?.ids ?? desk.slots)[p.t][p.k]))
const text = computed(() =>
  color.value < 0
    ? own.value
      ? 'Gán màu'
      : 'Chưa lộ'
    : p.masked
      ? 'Sửa màu'
      : colors[color.value],
)
const frozen = (k: number) => k >= 0 && !!board.value?.frozenMark(p.t, k, row.value)
function pick(c: number) {
  if (frozen(p.k) || (c >= 0 && frozen(row.value.indexOf(c)))) return
  if (g.value) {
    if (!own.value) return
    board.value!.save(false)
    const next = row.value.slice()
    assign(next, p.k, c)
    g.value.marks[p.t] = next
    g.value.note = 'Đã cập nhật bảng kín của phe ' + sides[p.t] + '.'
  } else {
    assign(row.value, p.k, c)
    if (own.value && row.value.every((c) => c < 0)) desk.openMarks[p.t] = true
  }
  opened.value = false
}
function hide() {
  if (document.hidden) opened.value = false
}
onMounted(() => document.addEventListener('visibilitychange', hide))
onBeforeUnmount(() => document.removeEventListener('visibilitychange', hide))
</script>
<template>
  <button
    class="tv-hue"
    :class="{ 'tv-blank': color < 0, 'tv-fixed': frozen(k), 'tv-masked': masked }"
    :disabled="frozen(k)"
    :aria-label="'Phe ' + sides[t] + ' · ID ' + (k + 1) + ' · ' + unit.name + ' · ' + text"
    :style="color >= 0 && !masked ? { '--hue': inks[color] } : {}"
    @click="opened = true"
  >
    <Icon v-if="masked && color >= 0" name="hide" :size="16" />
    <i v-else-if="color < 0" class="tv-hole"></i>
    <i v-else class="dot" :style="{ background: inks[color] }"></i>
    {{ text }}
    <Icon v-if="frozen(k)" name="lock" :size="14" />
  </button>
  <Modal v-if="opened" :title="own ? 'Gán màu kín' : 'Ghi màu đã lộ'" @close="opened = false">
    <div class="row">
      <span class="chip jade">ID {{ k + 1 }}</span>
      <h3>{{ unit.name }}</h3>
    </div>
    <div class="tv-options">
      <button
        class="tv-option"
        :class="{ 'tv-picked': color === c }"
        v-for="c in swatches"
        :key="c"
        :disabled="frozen(row.indexOf(c))"
        @click="pick(c)"
      >
        <i class="tv-orb" :style="{ '--hue': inks[c] }"></i>
        <span>
          {{ colors[c] }}
          <small>
            {{
              color === c
                ? 'Đang chọn'
                : row.includes(c)
                  ? (frozen(row.indexOf(c)) ? 'Cố định ở ID ' : 'Đổi với ID ') +
                    (row.indexOf(c) + 1)
                  : 'Còn trống'
            }}
          </small>
        </span>
        <Icon v-if="c === color" name="check" />
      </button>
    </div>
    <div class="between">
      <button class="sm" @click="opened = false">Quay lại</button>
      <button class="sm" v-if="color >= 0" @click="pick(-1)">Bỏ màu</button>
    </div>
  </Modal>
</template>
