<script setup lang="ts">
import OriginFilter from '../ui/OriginFilter.vue'
import { matchesOrigin, profileOf } from '../domain/origins'
import { useFolio } from '../ui/useFolio'
import Folio from '../ui/Folio.vue'
import { computed, ref } from 'vue'
import { books, units, skills, full, searchable, recall } from '../domain/catalog'

import { createFromBook } from '../features/formation/formation'
import { go, show } from '../domain/navigation'
import Icon from '../ui/Icon.vue'
import UnitLine from '../ui/UnitLine.vue'

import Finder from '../ui/Finder.vue'
import Cover from '../ui/Cover.vue'
const origin = ref(''),
  filter = ref('all'),
  q = ref('')
const decks = computed(() => books.value.filter(full).length)
const packs = computed(() => books.value.filter((book) => book.kind === 'pack').length)
const matching = searchable(
  () => books.value,
  (c) =>
    [
      c.id,
      c.name,
      c.tagline,
      ...c.members.map((u) => [u.id, u.name, u.role, profileOf(u.id)?.path.join(' ')]),
    ].join(' '),
  () => q.value,
)
const found = computed(() =>
  matching.value.filter(
    (c) =>
      (!packs.value || filter.value === 'all' || filter.value === c.kind) &&
      (!origin.value || c.members.some((u) => matchesOrigin(u.id, origin.value))),
  ),
)
const { sheet, total, visible, turn, swipe } = useFolio(found, (w) =>
  w >= 1110 ? 4 : w >= 780 ? 3 : w >= 510 ? 2 : 1,
)
</script>
<template>
  <div class="shelfbar library-bar">
    <div>
      <h2>Bộ quân</h2>
      <small>
        {{ decks }} bộ quân ·
        <template v-if="packs">{{ packs }} pack ·</template>
        {{ units.length }} quân · {{ skills.length }} chiêu
      </small>
    </div>
    <div class="row">
      <div v-if="packs" class="seg">
        <button
          v-for="(title, k) in { all: 'Tất cả', deck: 'Bộ quân', pack: 'Pack' }"
          :key="k"
          :class="{ chosen: filter === k }"
          :aria-pressed="filter === k"
          @click="filter = k"
        >
          {{ title }}
        </button>
      </div>
      <div class="origin-lookup">
        <Finder v-model="q" label="Tìm bộ hoặc quân" />
        <OriginFilter v-model="origin" collection="book" />
      </div>
    </div>
  </div>
  <Folio :sheet="sheet" :total="total" @turn="turn" />
  <div id="shelf" class="c3" v-on="swipe">
    <article v-for="c in visible" :key="c.id" class="book" :class="c.style">
      <button class="cover" :aria-label="'Mở ' + c.name" @click="show('book', c.id)">
        <Cover :kind="c.style" :title="c.name" :subtitle="c.tagline || c.id" />
      </button>
      <div class="members">
        <UnitLine v-for="u in c.members.slice(0, 4)" :key="u.id" :u="u" />
        <button v-if="c.members.length > 4" class="sm ghost" @click="show('book', c.id)">
          Xem thêm {{ c.members.length - 4 }} quân
        </button>
      </div>
      <div class="between bookbar">
        <button class="textbtn" @click="show('book', c.id)">
          {{ full(c) ? 'Xem bộ' : 'Xem pack' }}
          <Icon name="more" :size="16" />
        </button>
        <div class="row tight">
          <button v-if="full(c)" class="sm" @click="createFromBook(c.id)">
            <Icon name="plus" :size="16" />
            Tạo đội
          </button>
          <button
            v-else
            class="sm"
            @click="
              () => {
                recall = c.id
                go('roster')
              }
            "
          >
            Xem trong sổ
          </button>
        </div>
      </div>
    </article>
    <div class="empty" v-if="!found.length">
      Không tìm thấy bộ phù hợp.
      <button
        @click="
          () => {
            q = ''
            filter = 'all'
            origin = ''
          }
        "
      >
        Xóa bộ lọc
      </button>
    </div>
  </div>
  <div class="footerline">
    <button class="textbtn" @click="show('data')">
      <Icon name="plus" />
      Thêm bộ hoặc pack
    </button>
  </div>
</template>
