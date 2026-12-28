<script setup lang="ts">
import { roster as f, sets, rosterRows as rows, reset } from '../features/library/useFilters'
import { group, units, sides, levels, bname, types, costText } from '../domain/catalog'
import { star, desk, add } from '../domain/desk'
import { show } from '../domain/navigation'
import { branches } from '../core/promotion'
import Icon from '../ui/Icon.vue'
import Picker from '../ui/Picker.vue'
import Finder from '../ui/Finder.vue'
import Ability from '../ui/Ability.vue'
</script>
<template>
  <div class="between heading">
    <div>
      <h1>Sổ quân</h1>
      <p>Tra theo tên, mã, sở trường hoặc chiêu. Vương Lệnh giữ kín màu Vua.</p>
    </div>
    <button @click="show('compare', units[0].id)">
      <Icon name="compare" />
      So sánh
    </button>
  </div>
  <details class="hint roster-forms">
    <summary>
      <b>Thăng Vị · {{ branches.length }} dạng Vua</b>
    </summary>
    <div class="form-choices">
      <p>Chọn một dạng để xem điều kiện và năm chiêu. Chỉ ghép Vua gốc vào đội.</p>
      <div class="c2">
        <button v-for="f in branches" :key="f.id" class="between" @click="show('card', f.id)">
          <span>{{ f.tag }} · {{ f.name }}</span>
          <span class="chip gold">{{ f.min }} Lực</span>
        </button>
      </div>
    </div>
  </details>
  <div class="tools">
    <Finder v-model="f.q" label="Tìm quân hoặc chiêu…" />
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
    <button class="filter" :class="{ chosen: f.fav }" @click="f.fav = !f.fav">
      <Icon name="star" :filled="f.fav" />
      Yêu thích
    </button>
    <button class="textbtn" @click="reset(f)">Đặt lại</button>
  </div>
  <div class="between sep">
    <b>{{ rows.length }} / {{ units.length }} quân</b>
    <div class="seg">
      <button
        v-for="(n, i) in ['Chiêu gốc', 'Bảng chiêu']"
        :key="n"
        :class="{ chosen: f.table === !!i }"
        @click="f.table = !!i"
      >
        {{ n }}
      </button>
    </div>
  </div>
  <div v-if="!rows.length" class="empty">
    Không có kết quả phù hợp.
    <button @click="reset(f)">Xóa bộ lọc</button>
  </div>
  <div v-else-if="f.table" class="scroll">
    <table class="levels">
      <thead>
        <tr>
          <th>Quân</th>
          <th v-for="b in levels" :key="b">{{ bname(b) }}</th>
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
          <span class="emblem" :class="group(u.set).style">
            <Icon :name="group(u.set).style" :size="23" />
          </span>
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
        <span v-if="u.description">· {{ u.description }}</span>
      </p>
      <div class="grow"><Ability :r="u.skills[0]" :b="0" /></div>
      <div class="between">
        <button class="textbtn" @click="show('card', u.id)">
          Hồ sơ
          <Icon name="more" :size="15" />
        </button>
        <div class="row tight">
          <button class="sm" v-for="(s, t) in sides" :key="s" @click="add(u.id, t)">
            + {{ s }}
          </button>
        </div>
      </div>
    </article>
  </div>
  <div id="more"><button v-if="rows.length > f.limit" @click="f.limit += 36">Xem thêm</button></div>
</template>
