<script setup lang="ts">
import { ref } from 'vue'
import { modal, show, close, back, theme, themes, setTheme, go } from '../../domain/navigation'
import {
  group,
  by,
  units,
  sides,
  levels,
  full,
  squad,
  reserves,
  recall,
} from '../../domain/catalog'
import { desk, add, replace, star, choose } from '../../domain/desk'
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
  theme: 'Giao diện',
  card: 'Hồ sơ quân',
  book: 'Bộ quân và pack',
  basics: 'Chiêu gốc',
  compare: 'So sánh chiêu',
  skill: 'Chi tiết chiêu',
  duo: 'Ghép vào phe ' + sides[index],
  ideas: 'Ý tưởng mở rộng',
  pack: 'Hợp Binh',
  data: 'Quản lý dữ liệu',
  cooldown: 'Hồi theo đúng mốc Lực',
  copy: 'Sao chép thủ công',
}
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
    :title="titles[kind]"
    :wide="['card', 'skill', 'compare', 'data'].includes(kind)"
    :previous="previous"
    @close="close"
    @back="back"
  >
    <template v-if="kind === 'theme'">
      <button
        v-for="(n, k) in themes"
        :key="k"
        class="mode"
        :class="{ chosen: k === theme }"
        @click="setTheme(String(k))"
      >
        <Icon :name="String(k)" />
        {{ n }}
        <Icon v-if="k === theme" name="check" />
      </button>
    </template>
    <DataManager v-else-if="kind === 'data'" />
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
    <template v-else-if="kind === 'duo'">
      <h3>{{ u.name }}</h3>
      <p>Chọn tướng rời đội. Vị trí của Vua được giữ nguyên.</p>
      <template v-for="(x, k) in desk.slots[index]" :key="x">
        <button
          v-if="!by(x).king"
          @click="
            () => {
              replace(id, index, k)
              go('mix')
            }
          "
        >
          Thay số {{ k + 1 }} · {{ by(x).name }}
        </button>
      </template>
    </template>
    <template v-else-if="kind === 'card'">
      <SkillBook :id="id" :initial="index" />
      <div v-if="!branch" class="row">
        <button class="sm" v-for="(s, t) in sides" :key="s" @click="add(id, t)">
          Ghép vào {{ s }}
        </button>
        <button
          class="sm"
          aria-label="Yêu thích"
          :aria-pressed="desk.fav.includes(id)"
          @click="star(id)"
        >
          <Icon name="star" :filled="desk.fav.includes(id)" />
        </button>
        <button class="sm" @click="show('compare', id)">So sánh</button>
      </div>
    </template>
    <template v-else-if="kind === 'skill'">
      <SkillBook :id="id" :initial="index" />
      <button @click="show('card', id, index)">Mở hồ sơ {{ u.name }}</button>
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
            v-model="reserve"
            :options="reserves(c).map((k) => [k, 'Dự bị · ' + by(k).name])"
          />
          <button v-for="(s, t) in sides" :key="s" class="sm" @click="choose(id, t, reserve)">
            {{ full(c) ? 'Xếp phe ' : 'Giữ Vua phe ' }}{{ s }}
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
        <template v-if="id === 'HB1'">
          <button class="sm" @click="show('pack', id)">Đọc chiêu cả pack</button>
        </template>
      </div>
    </template>
    <template v-else-if="kind === 'basics' || kind === 'pack'">
      <template v-for="x in c.members" :key="x.id">
        <h3>{{ x.name }}</h3>
        <Ability
          v-for="(r, b) in x.skills.slice(0, kind === 'pack' ? 4 : 1)"
          :key="b"
          :r="r"
          :b="b"
        />
      </template>
    </template>
  </Modal>
</template>
