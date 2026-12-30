<script lang="ts">
import { ref, computed } from 'vue'
import type { Book, Piece, Skill } from '../../domain/types'
const draft = ref<Book>(),
  at = ref(-1)
</script>
<script setup lang="ts">
import {
  types,
  books,
  skills,
  checkSet,
  register,
  jsonFile,
  csv,
  modes,
  bname,
} from '../../domain/catalog'
import { read } from '../../domain/storage'
const legacy = read<Book[]>('additions-legacy', [])
import { show, go, say } from '../../domain/navigation'
import Picker from '../../ui/Picker.vue'
const editing = ref(false),
  upload = ref<HTMLInputElement>(),
  error = ref(''),
  pending = ref<Book[]>([])
const u = computed(() => draft.value?.members[at.value])
function updateRank() {
  const unit = u.value
  if (!unit) return
  changeType(unit.skills[0], unit.king ? 'I' : 'A')
  if (!unit.king) unit.skills.length = 4
}
function removeUnit() {
  if (!draft.value || !u.value || draft.value.members.length <= 1) return
  draft.value.members.splice(at.value, 1)
  at.value = -1
}
function togglePower() {
  const unit = u.value
  if (!unit?.king) return
  if (unit.skills.length === 5) unit.skills.pop()
  else unit.skills.push({ type: 'B', name: '', text: '', cost: 3 })
}
function blank(king: boolean): Piece {
  return {
    name: '',
    id: '',
    king,
    role: '',
    description: '',
    skills: [0, 1, 2, 3].map((b) => ({
      type: b ? 'X' : king ? 'I' : 'A',
      name: '',
      when: '',
      text: '',
      cost: 0,
      why: '',
    })),
  }
}
function start() {
  if (draft.value && !confirm('Bỏ bản nháp hiện tại?')) return
  draft.value = {
    id: '',
    name: '',
    kind: 'deck',
    style: 'wave',
    members: [true, false, false, false].map(blank),
  }
  at.value = -1
  editing.value = true
  pending.value = []
  error.value = ''
}
function kind(v: string) {
  const d = draft.value!
  if (
    v !== d.kind &&
    (!d.members.some((x) => x.id || x.name || x.skills.some((s) => s.name || s.text)) ||
      confirm('Đặt lại quân khi đổi loại?'))
  ) {
    d.kind = v
    d.members = (v === 'deck' ? [true, false, false, false] : [false]).map(blank)
  }
}
function changeType(s: Skill, type: string) {
  s.type = type
  if (!'ASN'.includes(type)) delete s.reveal
  if (!'NC'.includes(type)) delete s.blocksBP
  if (type === 'V') s.cost = 0
}
function commit(list: Book[]) {
  try {
    register(list)
    if (editing.value) draft.value = undefined
    go('library')
    say('Đã thêm vào thư viện.')
  } catch (e) {
    error.value = String(e)
  }
}
async function readFile() {
  const file = upload.value?.files?.[0]
  if (!file) return
  upload.value!.value = ''
  pending.value = []
  error.value = ''
  try {
    const o = JSON.parse((await file.text()).replace(/^\uFEFF/, '')),
      items: Book[] = Array.isArray(o) ? o : o.collections || [o]
    const existing = books.value.slice(),
      fresh: Book[] = []
    for (const item of items) {
      if (existing.some((b) => JSON.stringify(b) === JSON.stringify(item))) continue
      checkSet(item, existing)
      existing.push(item)
      fresh.push(item)
    }
    if (!fresh.length) throw Error('Không có bộ mới trong tệp.')
    pending.value = fresh
  } catch (e) {
    error.value = String(e)
  }
}
</script>
<template>
  <template v-if="!editing">
    <div class="row">
      <button @click="start" class="primary">Thêm bộ hoặc pack</button>
      <button
        v-if="draft"
        @click="
          () => {
            editing = true
            error = ''
          }
        "
      >
        Tiếp tục bản nháp
      </button>
      <button @click="upload?.click()">Nhập JSON</button>
      <input type="file" hidden ref="upload" accept=".json" @change="readFile" />
      <button @click="jsonFile()">Tải JSON</button>
      <button @click="csv(skills)">Xuất CSV</button>
    </div>
    <small>
      Bộ tự tạo dùng trong Thư viện và Đội hình. Để vào trận cần lập trình hiệu ứng riêng. JSON lưu
      bộ quân và pack, không chứa màu kín hay ván chơi.
    </small>
    <section v-if="legacy.length" class="hint">
      <p>
        Một số bộ đã lưu dùng cấu trúc chiêu cũ. Tải bản gốc để chỉnh các chiêu Lộ về L0 trước khi
        nhập lại.
      </p>
      <button @click="jsonFile(legacy, 'Tien-Vua-Bo-Cu.json')">Tải bản sao bộ cũ</button>
    </section>
    <section class="hint" v-if="pending.length">
      <h3>Xác nhận nhập</h3>
      <p v-for="c in pending" :key="c.id">
        {{ c.name }} · {{ c.members.map((x) => x.name).join(', ') }}
      </p>
      <button class="primary" @click="commit(pending)">Thêm vào thư viện</button>
    </section>
    <details>
      <summary>Quy ước nhập dữ liệu</summary>
      <p>
        Tải JSON từng bộ bên dưới để lấy mẫu. Có thể nhập một bộ, danh sách bộ hoặc trường
        collections. Đổi mã bộ và mã quân để tránh trùng. L0–L3 là ngưỡng Lực, cost là lượng Lực
        thực trả. VL là Vương Lệnh (I) của Vua gốc. Từ TV1, L0 là chiêu thường. L0 tướng là Sân (A,
        S, N) hoặc Lộ (L). Với L0 kép, thêm trường reveal chứa chiêu Lộ phí 0 bên trong chiêu Sân.
        Chỉ đánh dấu blocksBP cho chiêu chuyên chặn Vương Uy.
      </p>
      <p v-for="([name, desc], k) in types" :key="k">{{ k }} · {{ name }} · {{ desc }}</p>
    </details>
    <div>
      <div class="between saved" v-for="c in books" :key="c.id">
        <div>
          <b>{{ c.name }}</b>
          <small>{{ c.id }} · {{ c.members.length }} quân</small>
        </div>
        <button class="sm" @click="jsonFile([c], 'Tien-Vua-' + c.id + '.json')">JSON</button>
      </div>
    </div>
    <button class="textbtn" @click="show('ideas')">Sổ ý tưởng mở rộng</button>
  </template>
  <template v-else-if="draft">
    <div class="row tight">
      <button class="sm" @click="at = -1" :class="{ chosen: at === -1 }">Thông tin</button>
      <button
        v-for="(x, i) in draft.members"
        :key="i"
        class="sm"
        :class="{ chosen: at === i }"
        @click="at = i"
      >
        {{ x.king ? 'Vua' : 'Quân' }} {{ i + 1 }}
      </button>
      <button v-if="draft.kind === 'pack'" @click="at = draft.members.push(blank(false)) - 1">
        + Quân
      </button>
    </div>
    <div class="form stack">
      <template v-if="!u">
        <div class="c2">
          <label>
            Loại
            <Picker
              label="Loại"
              kind="team"
              :model-value="draft.kind"
              @update:model-value="kind"
              :options="[
                ['deck', 'Bộ hoàn chỉnh'],
                ['pack', 'Pack bổ trợ'],
              ]"
            />
          </label>
          <label>
            Huy hiệu
            <Picker
              label="Huy hiệu"
              kind="style"
              v-model="draft.style"
              :options="Object.entries(modes)"
            />
          </label>
          <label>
            Mã bộ / pack
            <input v-model.trim="draft.id" />
          </label>
          <label>
            Tên hiển thị
            <input v-model.trim="draft.name" />
          </label>
        </div>
        <label>
          Phụ đề trên bìa
          <input v-model="draft.tagline" />
        </label>
      </template>
      <template v-else>
        <div class="c2">
          <label>
            Mã hồ sơ
            <input v-model.trim="u.id" />
          </label>
          <label>
            Tên quân
            <input v-model="u.name" />
          </label>
          <label>
            Sở trường
            <input v-model="u.role" />
          </label>
          <label>
            Mô tả
            <input v-model="u.description" />
          </label>
        </div>
        <div class="between" v-if="draft.kind === 'pack'">
          <label>
            <input type="checkbox" v-model="u.king" @change="updateRank" />
            Vua
          </label>
          <button v-if="draft.members.length > 1" @click="removeUnit">Bỏ quân này</button>
        </div>
        <div class="ability form" v-for="(s, b) in u.skills" :key="b">
          <h4 :class="{ decree: s.type === 'I' }">
            {{ bname(b, s) }} · Cần {{ Math.min(3, b) }} Lực
          </h4>
          <label>
            Tên chiêu
            <input v-model="s.name" />
          </label>
          <div class="c2">
            <label>
              Loại chiêu
              <Picker
                label="Loại chiêu"
                kind="skill"
                :model-value="s.type"
                @update:model-value="changeType(s, $event)"
                :options="
                  (b === 4 ? 'B' : b === 0 ? (u.king ? 'I' : 'ASNL') : 'XUCRV')
                    .split('')
                    .map((x) => [x, types[x][0]])
                "
              />
            </label>
            <label v-if="b > 0 && b < 4 && s.type !== 'V'">
              Phí Lực
              <Picker
                label="Phí Lực"
                kind="fee"
                :model-value="String(s.cost)"
                @update:model-value="s.cost = +$event"
                :options="Array.from({ length: b + 1 }, (_, i) => [String(i), i + ' Lực'])"
              />
            </label>
          </div>
          <label>
            Điều kiện
            <input v-model="s.when" />
          </label>
          <Picker
            label="Cú chính"
            kind="push"
            :model-value="s.trigger || ''"
            @update:model-value="s.trigger = $event || undefined"
            :options="[
              ['', 'Không xét cú chính'],
              ['last', 'Địch vừa đi'],
              ['one', 'Một bước'],
              ['two', 'Hai bước'],
              ['ahead', 'Đứng trước'],
            ]"
          />
          <label>
            Hiệu ứng
            <textarea v-model="s.text" />
          </label>
          <label>
            Lý do đặt phí
            <input v-model="s.why" />
          </label>
          <template v-if="b === 0 && !u.king && 'ASN'.includes(s.type)">
            <button
              type="button"
              class="sm"
              @click="s.reveal = s.reveal ? undefined : { type: 'L', name: '', text: '', cost: 0 }"
            >
              {{ s.reveal ? 'Bỏ nhánh Lộ' : 'Thêm Lộ cùng L0' }}
            </button>
            <div v-if="s.reveal" class="hint stack">
              <b>L0 · Lộ khi tướng vừa lật trên cầu</b>
              <label>
                Tên chiêu Lộ
                <input v-model="s.reveal.name" />
              </label>
              <label>
                Điều kiện
                <input v-model="s.reveal.when" />
              </label>
              <label>
                Hiệu ứng
                <textarea v-model="s.reveal.text" />
              </label>
              <label>
                Lý do đặt phí
                <input v-model="s.reveal.why" />
              </label>
            </div>
          </template>
          <label v-if="'NC'.includes(s.type)">
            <input type="checkbox" v-model="s.blocksBP" />
            Chuyên chặn Vương Uy
          </label>
        </div>
        <button v-if="u.king" @click="togglePower">
          {{ u.skills.length === 5 ? 'Bỏ' : 'Thêm' }} Vương Uy
        </button>
      </template>
    </div>
    <div class="row">
      <button @click="editing = false">Giữ bản nháp</button>
      <button v-if="at + 1 < draft.members.length" @click="at++">Tiếp</button>
      <button class="primary" @click="commit([draft])">Lưu vào thư viện</button>
    </div>
  </template>
  <p class="red" v-if="error" role="alert">{{ error }}</p>
</template>
