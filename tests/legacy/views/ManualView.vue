<script setup lang="ts">
import BlindBoard from '../manual/BlindBoard.vue'
import { ref } from 'vue'
import Icon from '../../../src/ui/Icon.vue'
import { desk as d, validSeat, gameForSeat } from '../../../src/domain/desk'
import { go } from '../../../src/domain/navigation'
import { seats } from '../../../src/domain/catalog'
import RecordBoard from '../manual/RecordBoard.vue'
const blind = ref(false)
function resume(t: number) {
  if (
    !d.G ||
    (t !== 2 &&
      d.G.marks?.[1 - t]?.some((c) => c >= 0) &&
      !confirm('Chỉ giữ màu kín của phe bạn trong ván này?'))
  )
    return
  d.G = gameForSeat(d.G, t)
  d.past = d.past.map((x) => JSON.stringify(gameForSeat(JSON.parse(x), t)))
}
</script>
<template>
  <BlindBoard v-if="blind" @close="blind = false" />
  <template v-if="!d.G">
    <div class="between heading">
      <h1>Bàn ghi</h1>
      <button class="sm" @click="blind = true">
        <Icon name="lock" />
        Chọn đội kín
      </button>
    </div>
    <div class="empty">
      Chốt kín từng đội trên cùng máy hoặc nhập mã riêng của mỗi người. Nếu đã chốt đội và phân phe,
      mở Ghép đội để ghi ngay.
      <button @click="go('teams')">Ghép đội</button>
    </div>
  </template>
  <section v-else-if="!validSeat(d.G.seat)" class="box stack">
    <div class="between">
      <h1>Tiếp tục ván đã lưu</h1>
      <button class="sm new-blind" @click="blind = true">
        <Icon name="lock" />
        Chọn đội kín
      </button>
    </div>
    <p>Lượt {{ d.G.turn }} · Chọn vai trên máy này.</p>
    <div class="tv-tabs">
      <button class="tv-tab" v-for="(v, t) in seats" :key="v" @click="resume(t)">{{ v }}</button>
    </div>
  </section>
  <template v-else>
    <RecordBoard :game="d.G" />
    <div class="row">
      <button class="sm" @click="blind = true">
        <Icon name="lock" />
        Chọn đội kín
      </button>
    </div>
  </template>
</template>
