<script setup lang="ts">
import { computed } from 'vue'
import { skillForce } from '../core/model'
import type { Skill, SkillDisplay } from '../domain/types'
import { bname, rankColor, types, cdText, whenText, costText, uyName } from '../domain/catalog'
import Pips from './Pips.vue'
import RoyalEmblem from './RoyalEmblem.vue'
import './royal-skill.css'
const props = defineProps<{
  r: Skill
  b: number
  single?: boolean
  display?: SkillDisplay
  owner?: string
  formId?: string
}>()
const view = computed<SkillDisplay | undefined>(
  () =>
    props.display ??
    (props.r.type === 'M' ? { theme: 'mandate', rank: 'Thiên Mệnh', counter: null } : undefined),
)
const need = computed(() => view.value?.need ?? skillForce(props.r, props.b))
const uy = computed(() =>
  props.b === 4 && props.r.type === 'B' ? uyName(props.formId) : undefined,
)
const counter = computed(() => {
  if (view.value?.counter !== undefined) return view.value.counter
  if (props.r.type === 'B')
    return (
      'Miễn nhiễm Kháng Chỉ và Chặn thường. Chỉ chiêu chuyên khắc chế ' +
      (uy.value ?? 'Vương Uy') +
      ' mới chặn được.'
    )
  if (props.r.type === 'T') return 'Đối thủ có thể phá thế chuẩn bị trước khi Tuyệt Kỹ được khai.'
  if (props.r.blocksBP) return 'Có thể chặn Vương Uy nếu đủ điều kiện ghi trên thẻ.'
})
</script>
<template>
  <section class="ability" :class="{ royal: b === 4 }" :data-royal="view?.theme">
    <div v-if="view?.theme" class="royal-card-heading">
      <RoyalEmblem :theme="view.theme" framed />
      <div class="royal-plaque-copy">
        <span class="chip">{{ view.rank }}</span>
        <h4>{{ r.name }}</h4>
        <small v-if="owner" class="royal-card-owner">{{ owner }}</small>
      </div>
    </div>
    <div v-else class="between">
      <div class="row tight">
        <span class="chip" :class="rankColor(b, r)">{{ view?.rank ?? bname(b, r, formId) }}</span>
        <h4>{{ r.name }}</h4>
      </div>
      <span class="chip">{{ view?.type ?? uy ?? types[r.type][0] }}</span>
    </div>
    <div v-if="!view?.theme" class="row costs">
      <Pips :value="need" />
      Cần {{ need }} Lực
      <i></i>
      <b>Phí · {{ view?.fee ?? costText(r) }}</b>
    </div>
    <dl>
      <dt>
        {{
          view?.theme === 'law'
            ? 'Hiệu lực'
            : view?.theme === 'passive'
              ? 'Khi tác động'
              : 'Khi khai'
        }}
      </dt>
      <dd>{{ view?.when ?? whenText(r) }}</dd>
      <dt>Hiệu ứng</dt>
      <dd>{{ r.text }}</dd>
      <template v-if="counter">
        <dt>Khắc chế</dt>
        <dd>{{ counter }}</dd>
      </template>
      <template v-if="!view?.theme || view.theme === 'mandate'">
        <dt>Dùng lại</dt>
        <dd>{{ view?.cooldown ?? cdText(r, b) }}</dd>
      </template>
    </dl>
    <details class="lightdetail" v-if="r.why">
      <summary>Lý do đặt phí</summary>
      <p>{{ r.why }}</p>
    </details>
  </section>
  <Ability v-if="r.reveal && !single" :r="r.reveal" :b="0" single />
</template>
