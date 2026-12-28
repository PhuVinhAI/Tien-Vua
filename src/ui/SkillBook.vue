<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { by, group, bname, costText, types } from '../domain/catalog'
import { formsOf, formById } from '../core/promotion'
import type { Unit } from '../domain/types'
import Ability from './Ability.vue'
import Icon from './Icon.vue'
import Pips from './Pips.vue'
import { glyph } from './skillGlyph'
const props = defineProps<{
  id: string
  initial?: number
  startForm?: string
  force?: number
  check?: (id: string) => string
  status?: (b: number) => string
  live?: boolean
  readyName?: (b: number) => string
}>()
defineEmits<{ promote: [id: string]; cast: [b: number] }>()
const base = computed(() => by(formById(props.id)?.base ?? props.id))
const options = computed<Unit[]>(() => [base.value, ...formsOf(base.value.id)])
const index = ref(props.startForm ?? props.id)
const tier = ref(props.initial ?? 0),
  compare = ref(false)
const viewing = computed(() => options.value.find((u) => u.id === index.value) ?? base.value)
const branch = computed(() => formById(viewing.value.id))
const state = computed(() => (branch.value && props.check ? props.check(branch.value.id) : ''))
const active = computed(() => viewing.value.id === props.id)
const display = computed(() => viewing.value.skills[tier.value])
watch(
  () => [props.id, props.startForm, props.initial] as const,
  ([id, start, n]) => {
    index.value = start ?? id
    tier.value = n ?? 0
    compare.value = false
  },
)
function change(id: string) {
  index.value = id
  compare.value = false
}
function shift(e: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
  const n = viewing.value.skills.length
  tier.value = (tier.value + (e.key === 'ArrowLeft' ? -1 : 1) + n) % n
  const el = (e.currentTarget as HTMLElement).querySelectorAll('button')[tier.value]
  el?.focus()
  e.preventDefault()
}
</script>
<template>
  <section class="codex tv-tree" :class="group(base.set).style">
    <div class="codex-head">
      <div class="codex-mark">
        <Icon :name="base.king ? 'king' : group(base.set).style" :size="31" />
      </div>
      <div class="codex-title">
        <small>
          {{ group(base.set).name }} · {{ base.king ? 'Vua' : 'Tướng' }} ·
          <span style="white-space: nowrap">{{ viewing.id }}</span>
        </small>
        <h2>{{ viewing.name }}</h2>
        <span>{{ viewing.role }}</span>
      </div>
      <div v-if="force != null" class="codex-fuel">
        <Pips :value="force" />
        <small>{{ force }} Lực</small>
      </div>
      <button
        class="sm"
        v-if="options.length > 1"
        :aria-pressed="compare"
        @click="compare = !compare"
      >
        <Icon name="compare" :size="16" />
        {{ compare ? 'Chi tiết' : 'Đối chiếu' }}
      </button>
    </div>
    <div v-if="options.length > 1" class="branch-tabs" aria-label="Nhánh Thăng Vị">
      <button
        v-for="(u, j) in options"
        :key="u.id"
        :aria-pressed="!compare && viewing.id === u.id"
        @click="change(u.id)"
      >
        <small>
          {{ formById(u.id)?.tag ?? 'TV0' }}
          <template v-if="j">· {{ formById(u.id)?.min }} Lực</template>
        </small>
        <b>{{ u.name }}</b>
        <span v-if="live && u.id === id">Hiện tại</span>
        <span v-else-if="j && check && !check(u.id)">Đủ điều kiện</span>
      </button>
    </div>
    <div v-if="!compare && branch" class="tv-info">
      <div class="codex-require">
        <b>Điều kiện Thăng Vị</b>
        <span>Tối thiểu {{ branch.min }} Lực</span>
        <p>{{ branch.condition }}</p>
      </div>
      <template v-if="check">
        <div class="rank-bar">
          <i v-for="n in 3" :key="n" :class="{ lit: n <= (force ?? 0), need: n <= branch.min }"></i>
        </div>
        <div class="codex-fee">
          {{
            state ? (state === branch.condition ? 'Chưa đúng thế cờ.' : state) : 'Đã đủ điều kiện.'
          }}
          Vua lộ, tiêu hết {{ force }} Lực, giữ ô và Ấn. Đối thủ nhận quyền.
        </div>
        <button class="primary" v-if="!state" @click="$emit('promote', branch.id)">
          Thăng Vị thành {{ branch.name }}
          <Icon name="next" />
        </button>
      </template>
      <small v-else-if="!live">
        Khi thăng vị, Vua lộ và đổi cả bộ chiêu. Giữ ô, giữ Ấn, về 0 Lực.
      </small>
      <small v-else-if="!active && formById(id)">
        Thoái Vị giữ nguyên Lực, Vua về TV0 và vẫn lộ. Đến quyền trong lượt mình, có thể chọn lại
        nhánh cũ hoặc đổi nhánh khi đủ điều kiện. Quy Nguyên đưa Vua về TV0, ẩn và 0 Lực.
      </small>
    </div>
    <p v-else-if="!compare && viewing.description && !live" class="codex-desc">
      {{ viewing.description }}
    </p>
    <div class="rune-row" role="group" aria-label="Chọn bậc chiêu" @keydown="shift">
      <button
        v-for="(r, b) in viewing.skills"
        :key="b"
        :aria-pressed="tier === b"
        :class="{ ultimate: b === 4, available: active && status && !status(b) }"
        @click="tier = b"
      >
        <span>
          <Icon :name="glyph(r, b)" :size="20" />
          <b>{{ bname(b) }}</b>
        </span>
        <small v-if="!compare">
          {{ r.name }}
          <template v-if="r.reveal">+ Lộ</template>
        </small>
      </button>
    </div>
    <div class="codex-compare" v-if="compare">
      <article v-for="u in options" :key="u.id">
        <button class="textbtn" @click="change(u.id)">
          {{ u.name }}
          <Icon name="more" :size="14" />
        </button>
        <small>
          {{ formById(u.id)?.tag ?? 'TV0' }} · {{ types[u.skills[tier].type][0] }} ·
          {{ costText(u.skills[tier]) }}
        </small>
        <b>{{ u.skills[tier].name }}</b>
        <p>{{ u.skills[tier].text }}</p>
      </article>
    </div>
    <div v-else class="codex-read">
      <div class="codex-live" v-if="active && status">
        <b v-if="status(tier)">
          <Icon name="lock" :size="14" />
          {{ status(tier) }}
        </b>
        <button v-else class="primary" @click="$emit('cast', tier)">
          <Icon name="duel" />
          Dùng {{ readyName?.(tier) }} trên sân
          <Icon name="next" />
        </button>
      </div>
      <div v-for="(r, b) in viewing.skills" :key="viewing.id + b" v-show="tier === b">
        <Ability :r="r" :b="b" />
      </div>
      <small v-if="display?.reveal">
        Sân và Lộ dùng chung L0. Mỗi chiêu có thời điểm khai riêng.
      </small>
    </div>
  </section>
</template>
