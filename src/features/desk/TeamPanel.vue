<script setup lang="ts">
import { computed, ref } from 'vue'
import { group, sides, by } from '../../domain/catalog'
import { blank, desk as d, mayMark, swap, validSeat } from '../../domain/desk'
import { teamCode } from '../../domain/codes'
import { show } from '../../domain/navigation'
import Icon from '../../ui/Icon.vue'
import SaveTeam from '../formation/SaveTeam.vue'
import TeamDraft from '../formation/TeamDraft.vue'
import TeamLaunch from '../formation/TeamLaunch.vue'
import { commitDesk, type Draft } from '../formation/formation'
import Modal from '../../ui/Modal.vue'
import Meter from './Meter.vue'
import ColorTag from './ColorTag.vue'
import TeamCode from './TeamCode.vue'
import QuickSkills from './QuickSkills.vue'
const { t } = defineProps<{ t: number }>()
const a = computed(() => d.slots[t]),
  own = computed(() => mayMark(d.seat, t))
const count = computed(() => (own.value ? d.marks[t] : d.observed[t]).filter((c) => c >= 0).length)
const slot = ref<number>()
function apply(draft: Draft) {
  commitDesk(t, draft)
  slot.value = undefined
}
const k = ref(0),
  mode = ref('')
function shuffle() {
  for (let j = 3; j > 0; j--) swap(t, j, Math.floor(Math.random() * (j + 1)))
  mode.value = ''
}
function king() {
  swap(
    t,
    0,
    a.value.findIndex((id) => by(id).king),
  )
  mode.value = ''
}
</script>
<template>
  <section class="box stack tv-team">
    <div class="between tv-teamtop">
      <div class="row tight">
        <h3>Phe {{ sides[t] }}</h3>
        <span class="chip" :class="t ? 'gold' : 'jade'">{{ t ? 'Đi sau' : 'Đi trước' }}</span>
        <span v-if="teamCode(t, a) === d.receivedCodes[t]" class="tv-side-label">Đã nhập mã</span>
      </div>
      <div v-if="validSeat(d.seat)" class="row tight">
        <small>{{ count }}/4 {{ own ? 'màu' : 'đã lộ' }}</small>
        <button v-if="count && own" class="sm tv-veil" @click="d.openMarks[t] = !d.openMarks[t]">
          {{ d.openMarks[t] ? 'Che màu' : 'Hiện màu' }}
        </button>
        <button v-else-if="count" class="sm" @click="mode = 'Xóa dấu màu'">Xóa dấu</button>
      </div>
    </div>
    <div class="tv-roster-controls">
      <TeamLaunch :label="'Xếp đội phe ' + sides[t]" :ids="a" @click="slot = -1" />
      <Meter :t="t" />
    </div>
    <div>
      <div class="tv-grid tv-head">
        <span>ID</span>
        <span>Quân cờ</span>
        <span class="tv-force-title">Lực</span>
        <span>{{ own ? 'Màu kín' : 'Màu đã lộ' }}</span>
        <span></span>
      </div>
      <div v-for="(id, j) in a" :key="id" class="tv-grid tv-line" :class="group(by(id).set).style">
        <button
          class="tv-id"
          :aria-label="'Phe ' + sides[t] + ' · Đổi ID ' + (j + 1)"
          @click="
            () => {
              k = j
              mode = 'Đổi ID'
            }
          "
        >
          <span class="number">{{ j + 1 }}</span>
        </button>
        <button class="slotname" :title="id" @click="show('card', id)">
          <span>
            <Icon :name="by(id).king ? 'king' : 'pawn'" />
            {{ by(id).name }}
          </span>
          <small>{{ by(id).role }}</small>
        </button>
        <Meter :t="t" :k="j" />
        <ColorTag v-if="validSeat(d.seat)" :t="t" :k="j" :masked="own && !d.openMarks[t]" />
        <span v-else></span>
        <button
          class="sm tv-choose"
          :aria-label="'Đổi ' + by(id).name + ' · Phe ' + sides[t]"
          @click="slot = j"
        >
          Đổi
        </button>
      </div>
    </div>
    <div class="between tv-bottom">
      <button class="textbtn" @click="mode = 'Chiêu gốc'">Chiêu gốc</button>
      <button v-if="!by(a[0]).king" class="textbtn" @click="king">Vua về ID 1</button>
      <TeamCode v-if="d.seat === 2" :t="t" :ids="a" host />
      <SaveTeam :ids="a" />
    </div>
  </section>
  <TeamDraft
    v-if="slot !== undefined"
    :slot="slot"
    :ids="a"
    :context="'Phe ' + sides[t]"
    @cancel="slot = undefined"
    @apply="apply"
  />
  <Modal v-if="mode" :title="'Phe ' + sides[t] + ' · ' + mode" @close="mode = ''">
    <template v-if="mode === 'Đổi ID'">
      <p>Chọn ID mới cho {{ by(a[k]).name }}. Hai quân đổi số và giữ nguyên màu cùng Lực.</p>
      <div class="tv-options">
        <button
          v-for="(x, j) in a"
          :key="j"
          class="tv-option"
          :class="{ 'tv-picked': k === j }"
          @click="
            () => {
              swap(t, k, j)
              mode = ''
            }
          "
        >
          <span class="number">{{ j + 1 }}</span>
          {{ by(x).name }}
        </button>
      </div>
      <div class="between">
        <button @click="shuffle">Trộn số</button>
        <button @click="king">Đặt Vua ở ID 1</button>
      </div>
    </template>
    <QuickSkills v-else-if="mode === 'Chiêu gốc'" :ids="a" />
    <template v-else>
      <p>Xóa dấu màu đã lộ của đối thủ? Đội hình và các đèn giữ nguyên.</p>
      <button
        @click="
          () => {
            d.observed[t] = blank()
            mode = ''
          }
        "
      >
        Xóa dấu màu
      </button>
    </template>
  </Modal>
</template>
