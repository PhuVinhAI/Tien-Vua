<script setup lang="ts">
import { formById } from '../core/promotion'
import { search as f, sets, skillRows as rows, reset } from '../features/library/useFilters'
import { group, skills, levels, bname, types, costText, csv } from '../domain/catalog'
import { show } from '../domain/navigation'
import Icon from '../ui/Icon.vue'
import Pips from '../ui/Pips.vue'
import Finder from '../ui/Finder.vue'
import Picker from '../ui/Picker.vue'
import Ability from '../ui/Ability.vue'
const kinds = [['', 'Mọi loại chiêu'], ...Object.entries(types).map(([k, v]) => [k, v[0]])]

const fees = [
  ['', 'Mọi phí'],
  ...levels.slice(0, 4).map((n) => [String(n), n + ' Lực']),
  ['I', 'Vương Lệnh miễn phí'],
  ['V', 'Tự trục xuất'],
  ['A', 'Lộ khi khai'],
]
</script>
<template>
  <div class="between heading">
    <div>
      <h1>Tra chiêu</h1>
      <p>Tìm theo tên chiêu, quân hoặc nhánh Thăng Vị. Lực cần có và phí được ghi riêng.</p>
    </div>
    <button @click="csv(rows)">
      <Icon name="save" />
      Xuất CSV
    </button>
  </div>
  <div class="skill-scopes">
    <b>Thân phận</b>
    <button
      v-for="(title, tag) in {
        '': 'Tất cả',
        TV0: 'Gốc',
        TV1: 'Thăng Vị',
        'TV1-A': 'Nhánh A',
        'TV1-B': 'Nhánh B',
      }"
      :key="tag"
      :aria-pressed="f.form === tag"
      @click="f.form = tag"
    >
      {{ title }}
    </button>
    <span class="rule"></span>
    <button
      v-for="b in levels"
      :key="b"
      :aria-pressed="f.level === String(b)"
      @click="f.level = f.level === String(b) ? '' : String(b)"
    >
      {{ bname(b) }}
    </button>
  </div>
  <div class="tools">
    <Finder v-model="f.q" label="Tìm quân hoặc chiêu…" />
    <Picker label="Mọi bộ và pack" kind="set" v-model="f.set" :options="sets" />
    <Picker label="Loại chiêu" v-model="f.kind" :options="kinds" />

    <Picker label="Mọi phí" kind="fee" v-model="f.fee" :options="fees" />
    <button class="textbtn" @click="reset(f)">Đặt lại</button>
  </div>
  <div class="between sep">
    <b>{{ rows.length }} / {{ skills.length }} chiêu</b>
    <button class="textbtn" @click="show('cooldown')">
      <Icon name="clock" />
      Cách hồi chiêu
    </button>
  </div>
  <div v-if="!rows.length" class="empty">
    Không có kết quả phù hợp.
    <button @click="reset(f)">Xóa bộ lọc</button>
  </div>
  <div class="skillList">
    <details
      v-for="{ u, r, b } in rows.slice(0, f.limit)"
      :key="u.id + b + r.type"
      class="record"
      :class="group(u.set).style"
    >
      <summary>
        <span>
          <span class="chip" :class="b === 4 ? 'gold' : 'jade'">{{ bname(b) }}</span>
          <b>{{ r.name }}</b>
        </span>
        <span>{{ u.name }} {{ formById(u.id)?.tag }}</span>
        <span>{{ types[r.type][0] }}</span>
        <span>
          <Pips :value="Math.min(b, 3)" />
          Cần {{ Math.min(b, 3) }} Lực
        </span>
        <span>Phí · {{ costText(r) }}</span>
      </summary>
      <Ability single :r="r" :b="b" />
      <button class="textbtn" @click="show('card', u.id, b)">
        Xem {{ u.name }}
        <Icon name="next" :size="14" />
      </button>
    </details>
  </div>
  <div id="more"><button v-if="rows.length > f.limit" @click="f.limit += 36">Xem thêm</button></div>
</template>
