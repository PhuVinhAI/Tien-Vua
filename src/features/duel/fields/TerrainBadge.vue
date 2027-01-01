<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  activeFields,
  coversSide,
  fieldEffects,
  terrainOf,
  terrains,
  type FieldEffectId,
  type FieldState,
} from '../../../core/fieldEffects'
import type { Side } from '../../../core/model'
import Icon from '../../../ui/Icon.vue'
import Modal from '../../../ui/Modal.vue'
import TerrainMark from './TerrainMark.vue'

const props = defineProps<{
  state: FieldState
  side: Side
  compact?: boolean
  highlight?: boolean
}>()
const open = ref(false)
const sides = ['P', 'Q']
const glyphs = { flood: 'wave' } satisfies Record<FieldEffectId, string>
const title = computed(() => 'Phe ' + sides[props.side] + ' · ' + terrains[terrain.value].name)
const terrain = computed(() => terrainOf(props.state, props.side))
const fields = computed(() =>
  activeFields(props.state).filter((field) => coversSide(field, props.side)),
)
</script>

<template>
  <button
    type="button"
    class="terrain-badge"
    :class="{ compact, 'study-glow': highlight }"
    :data-terrain="terrain"
    :aria-label="title + ' · Xem hiệu ứng sân'"
    :title="title + ' · Xem hiệu ứng sân'"
    aria-haspopup="dialog"
    :aria-expanded="open"
    @click.stop="open = true"
  >
    <TerrainMark :terrain="terrain" />
    <span>{{ terrains[terrain].name }}</span>
  </button>
  <Modal v-if="open" :title="title" @close="open = false">
    <div class="field-effects-panel">
      <p v-if="!fields.length">Sân này chưa có hiệu ứng.</p>
      <ul v-else>
        <li v-for="effect in fields" :key="effect.owner + '/' + effect.id">
          <Icon :name="glyphs[effect.id]" :size="24" />
          <div>
            <strong>{{ fieldEffects[effect.id].name }}</strong>
            <small>
              Phe {{ sides[effect.owner] }} tạo ·
              {{ effect.scope === 'both' ? 'Cả hai phe' : 'Phe ' + sides[side] }} · Đến hết lượt
              {{ effect.expires - 1 }}
            </small>
            <p>{{ fieldEffects[effect.id].description }}</p>
          </div>
        </li>
      </ul>
    </div>
  </Modal>
</template>

<style scoped>
.terrain-badge {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 44px;
  min-width: 44px;
  padding: 3px 7px;
  border: 1px solid #73849b80;
  border-radius: 8px;
  background: #162e42;
  color: #f7dfac;
  font-weight: 650;
  white-space: nowrap;
  cursor: pointer;
}
.terrain-badge[data-terrain='water'] {
  border-color: #69b5aa;
  background: #163c4a;
  color: #b6f4e6;
}
.terrain-badge.compact {
  padding: 0;
  min-height: 44px;
  border-color: transparent;
  background: transparent;
}
.terrain-badge.compact span {
  display: none;
}
.field-effects-panel ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.field-effects-panel li {
  display: flex;
  align-items: start;
  gap: 10px;
  padding-block: 6px;
}
.field-effects-panel li + li {
  border-top: 1px solid color-mix(in srgb, currentColor 20%, transparent);
}
.field-effects-panel li svg {
  flex: none;
  color: #72cabc;
}
.field-effects-panel small {
  display: block;
  margin-top: 3px;
}
.field-effects-panel p {
  margin: 3px 0 0;
  line-height: 1.45;
}
</style>
