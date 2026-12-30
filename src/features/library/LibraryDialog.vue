<script setup lang="ts">
import { ref } from 'vue'
import { page, modal, show, close, back, go } from '../../domain/navigation'
import { group, by, units, levels, full, squad, reserves, recall } from '../../domain/catalog'
import { createFromBook, createFromUnit } from '../formation/formation'
import { desk, star } from '../../domain/desk'
import { ideas } from '../../data/rulesData.json'
import Modal from '../../ui/Modal.vue'
import Icon from '../../ui/Icon.vue'
import Ability from '../../ui/Ability.vue'
import UnitLine from '../../ui/UnitLine.vue'
import Cover from '../../ui/Cover.vue'
import Picker from '../../ui/Picker.vue'
import Cooldown from '../../ui/Cooldown.vue'
import { formById } from '../../core/promotion'
import type { Unit } from '../../domain/types'
import SkillBook from '../../ui/SkillBook.vue'
import DataManager from './DataManager.vue'
const props = defineProps<{ entry: (typeof modal.value)[number]; previous: boolean }>()
const { kind, id, index } = props.entry
const titles = {
  card: 'Hồ sơ quân',
  book: 'Bộ quân và pack',
  basics: 'Chiêu gốc',
  compare: 'So sánh chiêu',
  skill: 'Chi tiết chiêu',
  ideas: 'Ý tưởng mở rộng',
  pack: group(id)?.name || 'Chiêu cả pack',
  data: 'Quản lý dữ liệu',
  cooldown: 'Hồi theo đúng mốc Lực',
  copy: 'Sao chép thủ công',
}
const atlas = kind === 'card' || kind === 'skill'
const branch = formById(id)
const u: Unit = branch ?? by(id),
  c = group(id)
const reserve = ref(kind === 'book' ? reserves(c)[0] : '')
const ids = ref([
  id,
  units.value.find((x) => x.id !== id && x.set === u?.set)?.id ?? units.value[0].id,
])
</script>
<template>
  <Modal
    :title="atlas && u?.king ? 'Thăng Vị' : titles[kind]"
    :wide="['card', 'skill', 'compare', 'data'].includes(kind)"
    :previous="previous"
    :atlas="atlas"
    @close="close"
    @back="back"
  >
    <DataManager v-if="kind === 'data'" />
    <template v-else-if="kind === 'ideas'">
      <p>Những hướng thử sau này, chưa áp dụng vào luật đang chơi.</p>
      <details v-for="[n, t] in ideas" :key="n">
        <summary>{{ n }}</summary>
        <p>{{ t }}</p>
      </details>
    </template>
    <Cooldown v-else-if="kind === 'cooldown'" />
    <textarea
      v-else-if="kind === 'copy'"
      rows="8"
      readonly
      :value="id"
      @focus="($event.target as HTMLTextAreaElement).select()"
    ></textarea>
    <template v-else-if="kind === 'card'">
      <SkillBook profile :id="id" :initial="index">
        <div v-if="!branch" class="row card-actions">
          <button v-if="page !== 'duel' && page !== 'pvp'" class="sm" @click="createFromUnit(id)">
            <Icon name="plus" :size="16" />
            Tạo đội
          </button>
          <button
            class="sm"
            aria-label="Yêu thích"
            :aria-pressed="desk.fav.includes(id)"
            @click="star(id)"
          >
            <Icon name="star" :filled="desk.fav.includes(id)" />
          </button>
          <button class="sm" @click="show('compare', id)">
            <Icon name="compare" :size="16" />
            So sánh
          </button>
        </div>
      </SkillBook>
    </template>
    <template v-else-if="kind === 'skill'">
      <SkillBook :id="id" :initial="index">
        <button @click="show('card', id, index)">Mở hồ sơ {{ u.name }}</button>
      </SkillBook>
    </template>
    <div v-else-if="kind === 'compare'" class="c2 compare">
      <Picker
        v-for="(_, k) in ids"
        :key="k"
        :label="'Quân ' + (k + 1)"
        kind="unit"
        :options="units.map((x) => [x.id, x.name + ' · ' + x.id])"
        v-model="ids[k]"
      />
      <b v-for="(x, i) in ids" :key="'r' + i">{{ by(x).role }}</b>
      <template v-for="b in levels" :key="b">
        <div v-for="(x, i) in ids" :key="i">
          <Ability v-if="by(x).skills[b]" :r="by(x).skills[b]" :b="b" />
        </div>
      </template>
    </div>
    <template v-else-if="kind === 'book'">
      <div class="cover" :class="c.style">
        <Cover :kind="c.style" :title="c.name" :subtitle="c.tagline" />
      </div>
      <div class="between">
        <b>
          {{ c.members.length }} quân ·
          {{ c.members.reduce((n, x) => n + x.skills.length + Number(!!x.skills[0].reveal), 0) }}
          chiêu
        </b>
        <div class="row" v-if="full(c) || squad(c)">
          <Picker
            v-if="reserve"
            label="Tướng dự bị"
            kind="unit"
            v-model="reserve"
            :options="reserves(c).map((k) => [k, 'Dự bị · ' + by(k).name])"
          />
          <button class="sm" @click="createFromBook(id, reserve)">
            <Icon name="plus" :size="16" />
            Tạo đội
          </button>
        </div>
      </div>
      <div><UnitLine v-for="x in c.members" :key="x.id" :u="x" /></div>
      <div class="row">
        <button class="sm" @click="show('basics', id)">Đọc chiêu gốc</button>
        <button
          class="sm"
          @click="
            () => {
              recall = id
              go('roster')
            }
          "
        >
          Lọc trong sổ
        </button>
        <template v-if="c.kind === 'pack'">
          <button class="sm" @click="show('pack', id)">Đọc chiêu cả pack</button>
        </template>
      </div>
    </template>
    <template v-else-if="kind === 'basics' || kind === 'pack'">
      <template v-for="x in c.members" :key="x.id">
        <h3>{{ x.name }}</h3>
        <Ability
          v-for="(r, b) in kind === 'pack' ? x.skills : x.skills.slice(0, 1)"
          :key="b"
          :r="r"
          :b="b"
        />
      </template>
    </template>
  </Modal>
</template>
