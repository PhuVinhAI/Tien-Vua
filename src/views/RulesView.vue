<script setup lang="ts">
import { computed, ref } from 'vue'
import data from '../data/rulesData.json'
import { colors, inks, levels, types, hit } from '../domain/catalog'
import { go, show } from '../domain/navigation'
import Finder from '../ui/Finder.vue'
import Cooldown from '../ui/Cooldown.vue'
const q = ref(''),
  kinds = 'Loại chiêu và cách đọc thẻ'
const demos: Record<string, [string, string][]> = {
  'Mục tiêu và 3 Ấn': [
    ['ho-gia', 'Ấn cuối'],
    ['ket-tran', 'Thắng ván'],
  ],
  'Quy Nguyên (QN) · 1 Ấn': [
    ['lenh-vua', 'Quy Nguyên Vua'],
    ['hai-phat-ten', 'Giữ sự kiện của đồng đội'],
  ],
  'Xếp hai đội và giữ bí mật': [
    ['chot-doi', 'Chọn đội kín'],
    ['mo-man', 'Mở màn'],
  ],
  'Một lượt và màu lệnh': [
    ['nuoc-dau', 'Một lượt đầy đủ'],
    ['mau-lenh', 'Màu lệnh'],
    ['mat-dich', 'Cầu trống'],
  ],
  'Đường cầu và từ khóa': [
    ['mau-lenh', 'Đọc ô đáp'],
    ['tu-day', 'Tự đẩy và Kề gót'],
    ['doi-gac', 'Đổi chỗ'],
  ],
  'Đến quyền thì làm ngay': [
    ['khang-chi', 'Kháng Chỉ'],
    ['tuyet-lo', 'Chặn đòn quyết định'],
    ['the-vai', 'Lùi khi đổi chỗ'],
    ['dan-chan', 'Ghép hàng muộn'],
    ['chan-don', 'Chặn bằng chiêu'],
  ],
  'Vương Lệnh · L0 của Vua TV0': [['lenh-vua', 'Ra lệnh lần hai']],
  'Sân và Lộ ở L0': [['san-lo', 'Từ Sân đến Lộ']],
  'Hồi chiêu theo mốc Lực': [['hoi-chieu', 'Hồi chiêu trong lượt']],
  'Rơi, Vực và trục xuất': [
    ['roi', 'Kích hoạt Rơi'],
    ['vuc', 'Trục xuất và trao Lực'],
  ],
  'Hòa và lặp thế đầu lượt': [['lap-the', 'Hai Nhân Vương']],
  'Vương Uy (VU)': [
    ['thien-kinh', 'Khai Thiên kính'],
    ['van-ma-kep', 'Hai lần Vạn mã'],
  ],
  'Quy ước ký hiệu': [['truy-kich', 'L0 và L2']],
  'Thăng Vị (TV) · Hai nhánh cho mỗi Vua': [
    ['thang-vi', 'Thăng Vị'],
    ['thoai-vi', 'Thoái Vị'],
    ['doi-nhanh', 'Đổi nhánh ngay'],
    ['giu-luc', 'Giữ 3 Lực'],
    ['van-ma-kep', 'Chuyển quyền VU'],
  ],
  [kinds]: [
    ['san-lo', 'Chiêu L0'],
    ['truy-kich', 'Điều kiện và phí'],
  ],
}
const guide = [...data.guide, [kinds, ...Object.values(types).flat()]]
const found = computed(() => guide.filter((row) => hit(row.join(' '), q.value)))
</script>
<template>
  <div class="between heading">
    <div>
      <h1>Luật chơi</h1>
      <p>Một Vua, ba tướng và ba Ấn mỗi phe.</p>
    </div>
    <button class="primary" @click="go('learn')">Học chơi trên sân</button>
  </div>
  <div class="shelfbar">
    <h2>Tra luật</h2>
    <Finder label="Tìm trong luật" v-model="q" />
  </div>
  <div class="stack" id="rulelist">
    <details v-for="[n, ...texts] in found" :key="n" :open="!!q.trim()">
      <summary>{{ n }}</summary>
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
    </details>
  </div>
  <div v-if="!found.length" class="empty">Không tìm thấy mục phù hợp.</div>
  <div class="footerline">
    <button class="textbtn" @click="show('ideas')">Ý tưởng mở rộng</button>
  </div>
</template>
