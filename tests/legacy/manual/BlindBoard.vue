<script setup lang="ts">
import { computed, ref } from 'vue'
import { shuffle } from '../../../src/features/formation/shuffle'
import { by, four, sides, group } from '../../../src/domain/catalog'
import { blank, seats } from '../desk'
import { valid, setup } from '../../../src/domain/desk'
import { HOST, parseTeamCodes, teamCode } from '../../../src/domain/codes'
import Modal from '../../../src/ui/Modal.vue'
import Icon from '../../../src/ui/Icon.vue'
import TeamDraft from '../../../src/features/formation/TeamDraft.vue'
import TeamLaunch from '../../../src/features/formation/TeamLaunch.vue'
import SealedLineups from '../../../src/features/formation/SealedLineups.vue'
import SecretColors from '../../../src/features/formation/SecretColors.vue'
import { beginBoard } from './manual'
const emit = defineEmits<{ close: [] }>()
type Stage = 'pick' | 'change' | 'open' | 'seat' | 'pass' | 'color' | 'ready'
const stage = ref<Stage>('pick')
const player = ref<0 | 1>(0)
const locked = ref<string[][]>([])
const name = ['Người A', 'Người B']
// Never default to the other seat's team on a shared device.
const startingTeam = () => setup(group('XP'))
const current = ref(startingTeam())
const draft = ref<number>()
const input = ref('')
const first = ref<0 | 1>()
const seat = ref(HOST)
const hue = ref(0)
const marks = ref([blank(), blank()])
const rosters = computed(() =>
  first.value === 1 ? [locked.value[1], locked.value[0]] : locked.value,
)
const holder = computed(() => name[hue.value === 0 ? first.value! : 1 - first.value!])
const title = computed(
  () =>
    ({
      pick: 'Chọn kín · ' + name[player.value],
      change: 'Đã chốt đội A',
      open: 'Công khai hai đội',
      seat: 'Chọn người ghi ván',
      pass: 'Chuẩn bị gán màu',
      color: 'Màu kín · Phe ' + sides[hue.value],
      ready: 'Sẵn sàng mở màn',
    })[stage.value],
)
const code = computed(() => {
  if (!input.value.trim()) return { ids: current.value, error: '' }
  try {
    const entries = parseTeamCodes(input.value, HOST)
    if (entries.length !== 1) throw Error('Nhập riêng một đội mỗi lần.')
    return { ids: entries[0].ids, error: '' }
  } catch (e) {
    return { ids: [], error: (e as Error).message }
  }
})
function seal() {
  if (stage.value !== 'pick' || !valid(code.value.ids)) return
  locked.value.push(code.value.ids.slice())
  input.value = ''
  current.value = startingTeam()
  stage.value = player.value === 0 ? 'change' : 'open'
}
function give() {
  player.value = 1
  stage.value = 'pick'
}
function draw(side: 0 | 1) {
  if (stage.value !== 'open') return
  first.value = side
  stage.value = 'seat'
}
function assign() {
  hue.value = seat.value === 1 ? 1 : 0
  stage.value = 'pass'
}
function startColor() {
  marks.value[hue.value] = shuffle(four)
  stage.value = 'color'
}
function hide() {
  if (seat.value === HOST && hue.value === 0) {
    hue.value = 1
    stage.value = 'pass'
  } else stage.value = 'ready'
}
function begin() {
  if (stage.value === 'ready' && beginBoard(rosters.value, seat.value, marks.value, true))
    emit('close')
}
</script>
<template>
  <Modal :title="title" :key="stage" @close="emit('close')">
    <template v-if="stage === 'pick'">
      <p>
        {{
          player
            ? 'Đội A đã được che. Đội B chốt xong mới mở hai danh sách.'
            : 'Mỗi người tự chọn bốn ID. Giữ kín màn hình đến khi chốt, rồi chuyền máy.'
        }}
      </p>
      <TeamLaunch v-if="!input.trim()" label="Xếp đội kín" :ids="current" @click="draft = -1" />
      <label class="sealed-input">
        Hoặc nhập mã đội riêng
        <input
          v-model="input"
          autocomplete="off"
          autocorrect="off"
          spellcheck="false"
          placeholder="Mã đội trong Ghép đội"
        />
      </label>
      <small>Chỉ đọc ID 1–4. P/Q trên mã cũ không quyết định ai đi trước.</small>
      <p class="red" role="alert" v-if="code.error">{{ code.error }}</p>
      <div v-else class="sealed-selection">
        <button v-for="(id, k) in code.ids" :key="id" :disabled="!!input.trim()" @click="draft = k">
          <b>{{ k + 1 }}</b>
          {{ by(id).name }}
          <Icon v-if="by(id).king" name="king" :size="16" />
        </button>
      </div>
      <button class="primary seal-board" :disabled="!valid(code.ids)" @click="seal">
        <Icon name="lock" />
        Chốt đội {{ player ? 'B' : 'A' }}
      </button>
    </template>
    <template v-else-if="stage === 'change'">
      <div class="covered-choice">
        <Icon name="hide" :size="38" />
        <h2>Chuyền máy cho người B</h2>
        <p>Chủ trò có thể nhập tiếp mã thứ hai. Đội A đã chốt, không thể đổi quân.</p>
      </div>
      <button class="primary next-player" @click="give">Chọn đội B</button>
    </template>
    <SealedLineups
      v-else-if="stage === 'open' || stage === 'seat'"
      :teams="locked"
      :names="name"
      :first="first"
      @draw="draw"
    />
    <template v-if="stage === 'seat'">
      <div class="tv-tabs">
        <button
          v-for="(n, t) in seats"
          :key="t"
          class="tv-tab"
          :class="{ chosen: seat === t }"
          :aria-pressed="seat === t"
          @click="seat = t"
        >
          {{ n }}
        </button>
      </div>
      <small>
        {{
          seat === HOST
            ? 'Máy chủ trò lưu được cả hai bảng kín. Nếu dùng chung máy, nên giữ màu riêng trên đảo.'
            : 'Chỉ lưu màu của phe bạn trên thiết bị này. Đối thủ gán màu riêng trên đảo.'
        }}
      </small>
      <button class="primary assign-bridges" @click="assign">Gán màu kín</button>
      <button class="textbtn" @click="stage = 'ready'">Tự gán màu sau vách trên đảo</button>
    </template>
    <template v-else-if="stage === 'pass'">
      <div class="covered-choice">
        <Icon name="hide" :size="36" />
        <h2>{{ holder }} · Phe {{ sides[hue] }}</h2>
        <p>Chỉ chủ quân hoặc chủ trò xem màn hình khi gán màu.</p>
      </div>
      <button class="primary open-colors" @click="startColor">Mở bảng màu {{ sides[hue] }}</button>
    </template>
    <template v-else-if="stage === 'color'">
      <SecretColors :ids="rosters[hue]" :hues="marks[hue]" @change="marks[hue] = $event" />
      <button class="primary mask-colors" @click="hide">
        <Icon name="lock" />
        Chốt và che màu
      </button>
    </template>
    <template v-else-if="stage === 'ready'">
      <p>Trả máy cho người ghi. Hai đội bắt đầu ở gốc, mỗi phe có 3 Ấn và từng quân có 0 Lực.</p>
      <div v-for="(ids, t) in rosters" :key="t" class="between">
        <strong>{{ name[t === 0 ? first! : 1 - first!] }} · {{ sides[t] }}</strong>
        <code>{{ teamCode(t, ids) }}</code>
      </div>
      <small>Mã sau bốc thăm chỉ chứa phe và ID. Q chỉ màu của P trên Bàn ghi.</small>
      <button class="primary start-record" @click="begin">Vào Bàn ghi</button>
    </template>
  </Modal>
  <TeamDraft
    v-if="draft !== undefined"
    sealed
    :slot="draft"
    :ids="current"
    context="Chọn kín"
    @cancel="draft = undefined"
    @apply="
      (d) => {
        current = d.ids.slice()
        draft = undefined
      }
    "
  />
</template>
<style scoped>
.sealed-input {
  display: grid;
  gap: 7px;
  font-weight: 700;
}
.sealed-input input {
  width: 100%;
  min-width: 0;
}
.sealed-selection {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.sealed-selection button {
  justify-content: flex-start;
  text-align: left;
  min-width: 0;
  overflow-wrap: anywhere;
  padding: 10px;
}
.sealed-selection b {
  color: var(--brass);
}
.sealed-selection button:disabled {
  opacity: 1;
}
.covered-choice {
  text-align: center;
  display: grid;
  gap: 12px;
  justify-items: center;
  padding: 24px 4px;
}
.covered-choice .ic {
  color: var(--brass);
}
code {
  overflow-wrap: anywhere;
}
</style>
