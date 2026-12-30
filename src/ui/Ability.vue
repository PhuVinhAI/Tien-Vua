<script setup lang="ts">
import type { Skill } from '../domain/types'
import { bname, rankColor, types, cdText, whenText, costText } from '../domain/catalog'
import Pips from './Pips.vue'
defineProps<{ r: Skill; b: number; single?: boolean }>()
</script>
<template>
  <section class="ability" :class="{ royal: b === 4 }">
    <div class="between">
      <div class="row tight">
        <span class="chip" :class="rankColor(b, r)">{{ bname(b, r) }}</span>
        <h4>{{ r.name }}</h4>
      </div>
      <span class="chip">{{ types[r.type][0] }}</span>
    </div>
    <div class="row costs">
      <Pips :value="Math.min(3, b)" />
      Cần {{ Math.min(3, b) }} Lực
      <i></i>
      <b>Phí · {{ costText(r) }}</b>
    </div>
    <dl>
      <dt>Khi khai</dt>
      <dd>{{ whenText(r) }}</dd>
      <dt>Hiệu ứng</dt>
      <dd>{{ r.text }}</dd>
      <template v-if="b === 4 || r.blocksBP">
        <dt>Khắc chế</dt>
        <dd>
          {{
            b === 4
              ? 'Miễn nhiễm Kháng Chỉ và Chặn thường. Chỉ chiêu chuyên khắc chế Vương Uy mới chặn được.'
              : 'Có thể chặn Vương Uy nếu đủ điều kiện ghi trên thẻ.'
          }}
        </dd>
      </template>
      <dt>Dùng lại</dt>
      <dd>{{ cdText(r, b) }}</dd>
    </dl>
    <details class="lightdetail" v-if="r.why">
      <summary>Lý do đặt phí</summary>
      <p>{{ r.why }}</p>
    </details>
  </section>
  <Ability v-if="r.reveal && !single" :r="r.reveal" :b="0" single />
</template>
