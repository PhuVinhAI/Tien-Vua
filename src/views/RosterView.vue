<script setup lang="ts">
import OriginFilter from '../ui/OriginFilter.vue'
import { useFolio } from '../ui/useFolio'
import Folio from '../ui/Folio.vue'
import { roster as f, sets, rosterRows as rows, reset } from '../features/library/useFilters'
import { group, units, levels, bname, types, costText } from '../domain/catalog'
import { star, desk } from '../domain/desk'
import { show } from '../domain/navigation'
import { createFromUnit } from '../features/formation/formation'
import Icon from '../ui/Icon.vue'
import Picker from '../ui/Picker.vue'
import Finder from '../ui/Finder.vue'
import Ability from '../ui/Ability.vue'
import Insignia from '../ui/Insignia.vue'
import { ref } from 'vue'
const gallery = ref(!f.table)
function chooseView(mode: 'cards' | 'base' | 'table') {
  gallery.value = mode === 'cards'
  f.table = mode === 'table'
}
const filtersShown = ref(false)
const { sheet, total, visible, turn, swipe } = useFolio(rows, () => 4)
</script>
<template>
  <div class="between heading index-actions" :class="{ 'filters-open': filtersShown }">
    <button
      class="filter-toggle"
      :aria-expanded="filtersShown"
      aria-controls="filter-tray"
      @click="filtersShown = !filtersShown"
    >
      <Icon name="filters" :size="17" />
      {{ filtersShown ? 'Thu gọn' : 'Bộ lọc' }}
      <span v-if="[f.set, f.kind, f.fav, f.origin].some(Boolean)">
        {{ [f.set, f.kind, f.fav, f.origin].filter(Boolean).length }}
      </span>
    </button>
    <Finder v-model="f.q" label="Tìm quân hoặc chiêu…" />
    <button @click="show('compare', units[0].id)">
      <Icon name="compare" />
      So sánh
    </button>
  </div>
  <div class="tools" id="filter-tray">
    <Picker label="Mọi bộ và pack" kind="set" v-model="f.set" :options="sets" />
    <Picker
      label="Vai trò"
      kind="role"
      v-model="f.kind"
      :options="[
        ['', 'Mọi vai'],
        ['1', 'Vua'],
        ['0', 'Tướng'],
      ]"
    />
    <button class="filter" :aria-pressed="f.fav" :class="{ chosen: f.fav }" @click="f.fav = !f.fav">
      <Icon name="star" :filled="f.fav" />
      Yêu thích
    </button>
    <OriginFilter v-model="f.origin" />
    <button class="textbtn filter-reset" @click="reset(f)">
      <Icon name="rotateKey" :size="16" />
      Đặt lại
    </button>
  </div>
  <div class="between sep">
    <b>{{ rows.length }} / {{ units.length }} quân</b>
    <Folio v-if="gallery" :sheet="sheet" :total="total" @turn="turn" />
    <div class="seg">
      <button :aria-pressed="gallery" :class="{ chosen: gallery }" @click="chooseView('cards')">
        Thẻ quân
      </button>
      <button
        v-for="(n, i) in ['Chiêu gốc', 'Bảng chiêu']"
        :key="n"
        :aria-pressed="!gallery && f.table === !!i"
        :class="{ chosen: !gallery && f.table === !!i }"
        @click="chooseView(i ? 'table' : 'base')"
      >
        {{ n }}
      </button>
    </div>
  </div>
  <div v-if="!rows.length" class="empty">
    Không có kết quả phù hợp.
    <button @click="reset(f)">Xóa bộ lọc</button>
  </div>
  <div v-else-if="gallery" class="collect-grid" v-on="swipe">
    <article
      v-for="u in visible"
      :key="u.id"
      :class="['char', 'collect-card', group(u.set).style, { 'king-card': u.king }]"
    >
      <button class="collect-open" :aria-label="'Hồ sơ ' + u.name" @click="show('card', u.id)">
        <small>{{ u.id }}</small>
        <Insignia :id="u.id" :king="u.king" />
        <strong>{{ u.name }}</strong>
        <span>{{ u.role }}</span>
        <small class="collect-family">
          {{ group(u.set).name }} · {{ u.king ? 'Vua' : 'Tướng' }}
        </small>
      </button>
      <button
        aria-label="Yêu thích"
        :title="desk.fav.includes(u.id) ? 'Bỏ yêu thích' : 'Yêu thích'"
        :aria-pressed="desk.fav.includes(u.id)"
        @click="star(u.id)"
      >
        <Icon name="star" :size="17" :filled="desk.fav.includes(u.id)" />
      </button>
      <button class="collect-add" @click="createFromUnit(u.id)">
        <Icon name="plus" :size="15" />
        Tạo đội
      </button>
    </article>
  </div>
  <div v-else-if="f.table" class="scroll">
    <table class="levels">
      <thead>
        <tr>
          <th>Quân</th>
          <th v-for="b in levels" :key="b">{{ b === 0 ? 'VL / L0' : bname(b) }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="u in rows.slice(0, f.limit)" :key="u.id">
          <th>
            <button class="textbtn" @click="show('card', u.id)">{{ u.name }}</button>
            <small>{{ u.id }}</small>
          </th>
          <td v-for="b in levels" :key="b">
            <button class="textbtn" v-if="u.skills[b]" @click="show('skill', u.id, b)">
              <span v-if="u.skills[b].type === 'I'" class="chip decree">VL</span>
              {{ u.skills[b].name }}{{ u.skills[b].reveal ? ' + ' + u.skills[b].reveal?.name : '' }}
              <small>
                {{ types[u.skills[b].type][0] }}{{ u.skills[b].reveal ? ' + Lộ' : '' }} ·
                {{ costText(u.skills[b]) }}
              </small>
            </button>
            <span v-else>—</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <div v-else class="c3">
    <article
      v-for="u in rows.slice(0, f.limit)"
      :key="u.id"
      class="box stack char"
      :class="group(u.set).style"
    >
      <div class="between">
        <div class="row">
          <Insignia :id="u.id" :king="u.king" />
          <div>
            <small>{{ u.id }} · {{ u.king ? 'Vua' : 'Tướng' }} · {{ group(u.set).name }}</small>
            <h3>{{ u.name }}</h3>
          </div>
        </div>
        <button
          class="sm"
          aria-label="Yêu thích"
          :aria-pressed="desk.fav.includes(u.id)"
          @click="star(u.id)"
        >
          <Icon name="star" :filled="desk.fav.includes(u.id)" />
        </button>
      </div>
      <p>
        <b>{{ u.role }}</b>
      </p>
      <div class="grow"><Ability :r="u.skills[0]" :b="0" /></div>
      <div class="between">
        <button class="textbtn" @click="show('card', u.id)">
          {{ u.king ? 'Hồ sơ & Thăng Vị' : 'Hồ sơ' }}
          <Icon name="more" :size="15" />
        </button>
        <button class="sm" @click="createFromUnit(u.id)">
          <Icon name="plus" :size="15" />
          Tạo đội
        </button>
      </div>
    </article>
  </div>
  <div v-if="!gallery" id="more">
    <button v-if="rows.length > f.limit" @click="f.limit += 36">Xem thêm</button>
  </div>
</template>
