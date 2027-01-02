<script setup lang="ts">
import { computed } from 'vue'
import type { State, Action } from '../../../core/model'
import { activeUnit, known } from '../match'
import { quickSkills } from '../quickSkills'
import { bname, inks, costText } from '../../../domain/catalog'
import { glyph } from '../../../ui/skillGlyph'
import Icon from '../../../ui/Icon.vue'
const p = defineProps<{
  s: State
  peek: { lane?: number }
  enabled: boolean
  me: number
  viewer: number
  choices?: Action[]
}>()
const i = computed(() => (p.enabled ? p.peek.lane : undefined))
const list = computed(() =>
  quickSkills(p.s, i.value!, i.value! >> 2 === p.me && p.choices ? p.choices : []),
)
</script>
<template>
  <div
    v-if="i != null && known(s, viewer, i)"
    class="court-readout"
    :style="{ '--hue': inks[i % 4] }"
  >
    <div class="court-subject">
      <strong>{{ activeUnit(s, i).name }}</strong>
      <small>
        {{ s.men[i].n }} Lực ·
        {{ list.some((item) => item.a) ? 'Chiêu sáng dùng được' : 'Kỹ năng' }}
      </small>
    </div>
    <div v-for="{ r, b, a } in list" :key="b" class="court-skill" :class="{ live: !!a }">
      <Icon :name="glyph(r, b)" :size="23" />
      <div>
        <strong>{{ r.name }}</strong>
        <small :class="{ decree: r.type === 'I' }">
          {{ bname(b, r, activeUnit(s, i).name) }} · {{ costText(r) }}
        </small>
      </div>
    </div>
  </div>
  <slot v-else />
</template>
