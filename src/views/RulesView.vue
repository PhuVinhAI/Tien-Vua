<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import Folio from '../ui/Folio.vue'
import Icon from '../ui/Icon.vue'
import { scrollStage } from '../domain/navigation'
import data from '../data/rulesData.json'
import { colors, inks, levels, types, searchable } from '../domain/catalog'
import { go, show } from '../domain/navigation'
import Finder from '../ui/Finder.vue'
import Cooldown from '../ui/Cooldown.vue'
const q = ref(''),
  kinds = 'Loại chiêu và cách đọc thẻ'
const demos: Record<string, [string, string][]> = {
  'Mục tiêu và 3 Ấn': [
    ['nuoc-dau', 'Qua mép và Hộ Giá'],
    ['ket-tran', 'Hộ Giá và Thoái Vị'],
  ],
  'Quy Nguyên (QN) · 1 Ấn': [
    ['quy-nguyen-hay-thoai-vi', 'Quy Nguyên hay Thoái Vị?'],
    ['ho-gia', 'Quy Nguyên để ra lại Vương Lệnh'],
    ['vuc', 'Quy Nguyên Tướng'],
  ],
  'Xếp hai đội và giữ bí mật': [['chot-doi', 'Chọn đội kín']],
  'Một lượt và màu lệnh': [
    ['nuoc-dau', 'Cú chính và lệnh kế'],
    ['day-mep-chon-mau', 'Đẩy mép để chọn màu'],
  ],
  'Đường cầu và từ khóa': [
    ['mo-man', 'Nhận diện sân'],
    ['nuoc-dau', 'Đọc ô đáp'],
  ],
  'Loại sân và Bơi né': [['san-va-thoi-tiet', 'Loại sân, thời tiết và bị động']],
  'Thời tiết': [['san-va-thoi-tiet', 'Loại sân, thời tiết và bị động']],
  'Đến quyền thì làm ngay': [
    ['bo-quan-quanh-cu-chinh', 'Bố quân quanh cú chính'],
    ['ho-gia', 'Kháng Chỉ Vương Lệnh'],
  ],
  'VL · Vương Lệnh của Vua TV0': [['ho-gia', 'Vương Lệnh và Vương Uy']],
  'Sân và Lộ ở L0': [['mau-lenh', 'Chiêu Sân và Lộ']],
  'Hồi chiêu theo mốc Lực': [
    ['mat-dich', 'Lực và hồi chiêu'],
    ['hoi-chieu-vo-tan', 'Hồi chiêu vô tận?'],
  ],
  'Rơi, Vực và trục xuất': [['vuc', 'Tướng rơi, Vực và Trục xuất']],
  'Vương Uy (VU)': [
    ['ho-gia', 'Vương Lệnh và Vương Uy'],
    ['bo-quan-quanh-cu-chinh', 'Bố thế cho Thiên kính'],
    ['quy-nguyen-hay-thoai-vi', 'Giữ Lực hay cấp lại Vương Uy'],
  ],
  'Quy ước ký hiệu': [['mat-dich', 'Ngưỡng và phí L1–L3']],
  'Thăng Vị (TV) · Hai nhánh cho mỗi Vua': [
    ['ket-tran', 'Thăng Vị và Thoái Vị'],
    ['doi-nhanh', 'Thoái Vị rồi đổi nhánh'],
    ['quy-nguyen-hay-thoai-vi', 'Quy Nguyên hay Thoái Vị?'],
  ],
  [kinds]: [
    ['mau-lenh', 'Chiêu L0'],
    ['mat-dich', 'Ngưỡng và phí L1–L3'],
  ],
}
const guide = [...data.guide, [kinds, ...Object.values(types).flat()]]
const numbers = new Map(guide.map(([name], i) => [name, String(i + 1).padStart(2, '0')]))
const found = searchable(
  () => guide,
  (row) => row.join(' '),
  () => q.value,
)
const index = ref(0)
const browsing = ref(false)
const paper = ref<HTMLElement>()
const chapters = ref<HTMLElement>()
watch(found, () => {
  index.value = 0
  if (paper.value) paper.value.scrollTop = 0
  if (chapters.value) chapters.value.scrollTop = 0
})
function read(i: number) {
  const n = found.value.length
  if (!n) return
  index.value = (i + n) % n
  browsing.value = false
  scrollStage()
  if (paper.value) paper.value.scrollTop = 0
  void nextTick(() =>
    chapters.value?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' }),
  )
}
</script>
<template>
  <div class="law-bar">
    <button
      class="law-index-toggle"
      aria-controls="law-index"
      :aria-expanded="browsing"
      @click="browsing = !browsing"
    >
      <Icon name="roster" />
      Mục lục
    </button>
    <Finder label="Tìm trong luật" v-model="q" />
    <Folio :sheet="index" :total="found.length" @turn="read(index + $event)" />
    <button class="primary" @click="go('learn')">Học chơi trên sân</button>
  </div>
  <section class="law-book" v-if="found.length" :class="{ 'law-browsing': browsing }">
    <div class="law-index" ref="chapters" id="law-index">
      <h2>Mục lục</h2>
      <button
        v-for="([n], i) of found"
        :key="n"
        @click="read(i)"
        :aria-current="index === i ? 'page' : undefined"
      >
        <b>{{ numbers.get(n) }}</b>
        <span>{{ n }}</span>
      </button>
    </div>
    <div class="stack" id="rulelist" ref="paper">
      <article v-for="[n, ...texts] in found.slice(index, index + 1)" :key="n">
        <h2>
          <span class="rule-no" aria-hidden="true">
            {{ numbers.get(n) }}
          </span>
          {{ n }}
        </h2>
        <template v-if="n === kinds">
          <p v-for="[title, t] in Object.values(types)" :key="title">
            <b>{{ title }}</b>
            · {{ t }}
          </p>
        </template>
        <template v-else>
          <p v-for="t in texts" :key="t">{{ t }}</p>
        </template>
        <div v-if="n === 'Đường cầu và từ khóa'" class="scroll">
          <table>
            <thead>
              <tr>
                <th>Cầu</th>
                <th v-for="n in levels" :key="n">Ô {{ n }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(c, i) in colors" :key="c">
                <th>{{ c }}</th>
                <td v-for="j in levels" :key="j">
                  <i class="dot" :style="{ background: inks[(i + j) % 4] }"></i>
                  {{ colors[(i + j) % 4] }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <Cooldown v-if="n === 'Hồi chiêu theo mốc Lực'" />
        <div v-if="demos[n]" class="row demo-links">
          <button
            v-for="[id, title] in demos[n]"
            :key="id"
            class="sm"
            :data-lesson="id"
            @click="go('learn', false, id)"
          >
            Xem trên sân · {{ title }}
          </button>
        </div>
      </article>
    </div>
  </section>
  <div v-else class="empty">
    Không tìm thấy mục phù hợp.
    <button @click="q = ''">Xóa tìm kiếm</button>
  </div>
  <div class="footerline">
    <button class="textbtn" @click="show('ideas')">Ý tưởng mở rộng</button>
  </div>
</template>
