<script setup lang="ts">
import OriginFilter from '../ui/OriginFilter.vue'
import { useFolio } from '../ui/useFolio'
import Folio from '../ui/Folio.vue'
import Insignia from '../ui/Insignia.vue'
import { reactive, ref } from 'vue'
import { branches, formById } from '../core/promotion'
import { skillForce } from '../core/model'
import { search as f, sets, skillRows as rows, reset } from '../features/library/useFilters'
import {
  group,
  skills,
  levels,
  bname,
  rankColor,
  types,
  costText,
  csv,
  uyName,
} from '../domain/catalog'
import { show } from '../domain/navigation'
import Icon from '../ui/Icon.vue'
import Pips from '../ui/Pips.vue'
import Finder from '../ui/Finder.vue'
import Picker from '../ui/Picker.vue'
import Ability from '../ui/Ability.vue'
// Mount the detailed card only when its native disclosure is opened.
const opened = reactive(new Set<string>())
function toggle(e: Event, key: string) {
  if ((e.currentTarget as HTMLDetailsElement).open) opened.add(key)
  else opened.delete(key)
}
const kinds = [['', 'Mọi loại chiêu'], ...Object.entries(types).map(([k, v]) => [k, v[0]])]

const fees = [
  ['', 'Mọi phí'],
  ...levels.slice(0, 4).map((n) => [String(n), n + ' Lực']),
  ['I', 'Vương Lệnh miễn phí'],
  ['V', 'Tự trục xuất'],
  ['A', 'Lộ khi khai'],
]
const formScopes = {
  '': 'Tất cả',
  TV0: 'Gốc',
  TV1: 'Thăng Vị',
  ...Object.fromEntries(
    branches
      .filter(({ tag }) => tag !== 'TV1')
      .map(({ tag }) => [tag, tag.includes('-') ? 'Nhánh ' + tag.slice(4) : tag]),
  ),
}
const filtersShown = ref(false)
const { sheet, total, visible, turn, swipe } = useFolio(
  rows,
  (w, h) => (w >= 795 ? 2 : 1) * (h > 890 ? 4 : h >= 670 ? 3 : 2),
)
</script>
<template>
  <div class="between heading index-actions" :class="{ 'filters-open': filtersShown }">
    <button
      class="filter-toggle"
      :aria-expanded="filtersShown"
      aria-controls="skill-scopes filter-tray"
      @click="filtersShown = !filtersShown"
    >
      <Icon name="filters" :size="17" />
      {{ filtersShown ? 'Thu gọn' : 'Bộ lọc' }}
      <span v-if="[f.form, f.level, f.set, f.kind, f.fee, f.origin].some(Boolean)">
        {{ [f.form, f.level, f.set, f.kind, f.fee, f.origin].filter(Boolean).length }}
      </span>
    </button>
    <Finder v-model="f.q" label="Tìm quân hoặc chiêu…" />
    <button @click="csv(rows)">
      <Icon name="save" />
      Xuất CSV
    </button>
  </div>
  <div id="skill-scopes" class="skill-scopes">
    <div class="scope-forms" role="group" aria-label="Thân phận">
      <button
        v-for="(title, tag) in formScopes"
        :key="tag"
        :aria-pressed="f.form === tag"
        @click="f.form = tag"
      >
        {{ title }}
      </button>
    </div>
    <div class="scope-levels" role="group" aria-label="Bậc chiêu">
      <button
        class="decree"
        title="Vương Lệnh"
        :aria-pressed="f.level === 'VL'"
        @click="f.level = f.level === 'VL' ? '' : 'VL'"
      >
        VL
      </button>
      <button
        v-for="b in levels"
        :key="b"
        :data-rank="b"
        :aria-pressed="f.level === String(b)"
        @click="f.level = f.level === String(b) ? '' : String(b)"
      >
        {{ bname(b) }}
      </button>
      <button
        v-for="[tag, name] in [
          ['TK', 'Tuyệt Kỹ'],
          ['TM', 'Thiên Mệnh'],
        ]"
        :key="tag"
        :title="name"
        :aria-pressed="f.level === tag"
        @click="f.level = f.level === tag ? '' : tag"
      >
        {{ tag }}
      </button>
    </div>
  </div>
  <div class="tools" id="filter-tray">
    <Picker label="Mọi bộ và pack" kind="set" v-model="f.set" :options="sets" />
    <Picker kind="skill" label="Loại chiêu" v-model="f.kind" :options="kinds" />

    <Picker label="Mọi phí" kind="fee" v-model="f.fee" :options="fees" />
    <OriginFilter v-model="f.origin" />
    <button class="textbtn filter-reset" @click="reset(f)">
      <Icon name="rotateKey" :size="16" />
      Đặt lại
    </button>
  </div>
  <div class="between sep">
    <b>{{ rows.length }} / {{ skills.length }} chiêu</b>
    <Folio :sheet="sheet" :total="total" @turn="turn" />
    <button class="textbtn" @click="show('cooldown')">
      <Icon name="clock" />
      Cách hồi chiêu
    </button>
  </div>
  <div v-if="!rows.length" class="empty">
    Không có kết quả phù hợp.
    <button @click="reset(f)">Xóa bộ lọc</button>
  </div>
  <div class="skillList" v-on="swipe">
    <details
      v-for="{ u, r, b } in visible"
      :key="u.id + b + r.type"
      class="record"
      :open="opened.has(u.id + b + r.type)"
      @toggle="toggle($event, u.id + b + r.type)"
      :class="group(u.set).style"
    >
      <summary>
        <span>
          <span class="chip" :class="rankColor(b, r)">{{ bname(b, r, u.name) }}</span>
          <b>{{ r.name }}</b>
        </span>
        <span class="record-owner">
          <Insignia :id="formById(u.id)?.base ?? u.id" :king="u.king" />
          {{ u.name }} {{ formById(u.id)?.tag }}
        </span>
        <span>{{ (r.type === 'B' ? uyName(u.name) : undefined) ?? types[r.type][0] }}</span>
        <span>
          <Pips :value="skillForce(r, b)" />
          Cần {{ skillForce(r, b) }} Lực
        </span>
        <span>Phí · {{ costText(r) }}</span>
      </summary>
      <template v-if="opened.has(u.id + b + r.type)">
        <Ability single :r="r" :b="b" :form="u.name" />
        <button class="textbtn" @click="show('card', u.id, b)">
          Xem {{ u.name }}
          <Icon name="next" :size="14" />
        </button>
      </template>
    </details>
  </div>
</template>
