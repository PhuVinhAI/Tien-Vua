<script setup lang="ts">
import { computed, ref } from 'vue'
import { books, units, skills, full, sides, hit, recall } from '../domain/catalog'
import { read } from '../domain/storage'
import { desk, choose } from '../domain/desk'
import { go, show } from '../domain/navigation'
import Icon from '../ui/Icon.vue'
import UnitLine from '../ui/UnitLine.vue'
import Banner from '../ui/Banner.vue'
import Finder from '../ui/Finder.vue'
import Cover from '../ui/Cover.vue'
const filter = ref('all'),
  q = ref('')
const duelSave = read<{ s?: { won: number; turn: number } } | null>('duel.v1', null)
const duelTurn = duelSave?.s?.won === -1 ? duelSave.s.turn : 0
const decks = computed(() => books.value.filter(full).length)
const active = computed(() => (desk.G && desk.G.win < 0 ? desk.G : null))
const found = computed(() =>
  books.value.filter(
    (c) =>
      (filter.value === 'all' || filter.value === c.kind) &&
      hit(
        [c.id, c.name, c.tagline, ...c.members.map((u) => [u.id, u.name, u.role])].join(' '),
        q.value,
      ),
  ),
)
</script>
<template>
  <section class="banner">
    <Banner />
    <div class="heroText">
      <div class="kicker">
        <i></i>
        {{ decks }} bộ quân · {{ books.length - decks }} pack · {{ units.length }} quân ·
        {{ skills.length }} chiêu
      </div>
      <h1>{{ duelTurn ? 'Tiếp tục trận đấu' : 'Tiễn Vua' }}</h1>
      <p>
        {{
          duelTurn
            ? 'Đấu máy · Lượt ' + duelTurn
            : 'Giấu thân phận. Giữ Ấn. Tiễn Vua đối thủ xuống vực.'
        }}
      </p>
      <div class="row">
        <button class="accent" @click="go('duel')">
          <Icon :name="duelTurn ? 'resume' : 'duel'" :size="20" />
          {{ duelTurn ? 'Vào lại trận' : 'Đấu máy' }}
        </button>
        <button class="onink" @click="go('mix')">
          <Icon name="mix" />
          Ghép đội
        </button>
        <button class="onink" @click="go('learn')">
          <Icon name="learn" />
          Học chơi
        </button>
        <button v-if="active" class="onink" @click="go('board')">
          Bàn ghi · {{ active.turn }}
        </button>
      </div>
    </div>
  </section>
  <div class="shelfbar">
    <h2>Bộ quân &amp; pack</h2>
    <div class="row">
      <div class="seg">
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
      <Finder v-model="q" label="Tìm bộ hoặc quân" />
    </div>
  </div>
  <div id="shelf" class="c3">
    <article v-for="c in found" :key="c.id" class="book" :class="c.style">
      <button class="cover" @click="show('book', c.id)">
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
          <template v-if="full(c)">
            <button v-for="(s, t) in sides" :key="s" class="sm" @click="choose(c.id, t)">
              Xếp phe {{ s }}
            </button>
          </template>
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
    <button class="textbtn" @click="show('ideas')">Ý tưởng mở rộng</button>
  </div>
</template>
