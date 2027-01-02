<script setup lang="ts">
import { computed } from 'vue'
import { formById, promotionRank } from '../core/promotion'
import { skillForce } from '../core/model'
import { types, costText, whenText, bname, uyName } from '../domain/catalog'
import type { Unit } from '../domain/types'
import { glyph } from './skillGlyph'
import Icon from './Icon.vue'

const props = defineProps<{ units: Unit[]; tier: number; selected: string; profile?: boolean }>()
defineEmits<{ choose: [id: string] }>()
// Keep the rules text intact, picking out distances and costs without rendering HTML.
const rows = computed(() =>
  props.units.map((unit) => {
    const skill = unit.skills[props.tier]
    const form = formById(unit.id)
    return {
      unit,
      rank: form ? (promotionRank(form)?.label ?? form.tag) : 'TV0',
      skill,
      uy: skill?.type === 'B' ? uyName(unit.id) : undefined,
      need: skill && skillForce(skill, props.tier),
      timing: skill && whenText(skill),
      effect: skill?.text.split(/(\d+(?:[–-]\d+)? (?:bước|Lực|ô|hàng|Ấn)|ô \d+(?:[–-]\d+)?)/gu),
    }
  }),
)
const commonTiming = computed(() => {
  const first = rows.value[0]?.timing
  return first && rows.value.every((row) => row.timing === first) ? first : ''
})
const commonNeed = computed(() => {
  const needs = new Set(rows.value.flatMap(({ need }) => (need === undefined ? [] : [need])))
  return needs.size === 1 ? [...needs][0] : undefined
})
</script>
<template>
  <div v-if="commonNeed !== undefined || commonTiming" class="compare-rule">
    <span v-if="commonNeed !== undefined">
      <Icon name="bolt" :size="16" />
      Cần {{ commonNeed }} Lực
    </span>
    <span v-if="commonTiming">{{ commonTiming }}</span>
  </div>
  <div class="codex-compare">
    <article
      v-for="row in rows"
      :key="row.unit.id"
      :class="{ 'form-selected': row.unit.id === selected }"
    >
      <button
        class="form-link"
        type="button"
        :aria-current="row.unit.id === selected ? 'true' : undefined"
        :aria-label="'Xem kỹ năng ' + row.unit.name"
        @click="$emit('choose', row.unit.id)"
      >
        <span v-if="profile">{{ row.rank }}</span>
        <strong>{{ row.unit.name }}</strong>
        <Icon name="more" :size="16" />
      </button>
      <template v-if="row.skill">
        <h4 class="form-skill">
          <Icon :name="glyph(row.skill, tier)" :size="18" />
          {{ row.skill.name }}
        </h4>
        <div class="form-cost">
          <b>{{ row.uy ?? `${bname(tier, row.skill)} · ${types[row.skill.type][0]}` }}</b>
          <span>
            Phí
            <strong>{{ costText(row.skill) }}</strong>
          </span>
        </div>
        <dl>
          <div v-if="commonNeed === undefined">
            <dt>Ngưỡng</dt>
            <dd>{{ row.need }} Lực</dd>
          </div>
          <div v-if="!commonTiming">
            <dt>Khi khai</dt>
            <dd>{{ row.timing }}</dd>
          </div>
          <div>
            <dt>Hiệu ứng</dt>
            <dd>
              <template v-for="(part, i) in row.effect" :key="i">
                <strong v-if="i % 2">{{ part }}</strong>
                <template v-else>{{ part }}</template>
              </template>
            </dd>
          </div>
        </dl>
      </template>
      <p v-else>Không có chiêu ở bậc này.</p>
    </article>
  </div>
</template>
