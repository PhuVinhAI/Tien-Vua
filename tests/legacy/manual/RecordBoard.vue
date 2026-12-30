<script setup lang="ts">
import { tileColor } from '../../../src/core/orders.ts'
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { boardCommand, manual, zones, lanes } from './manual'
import type { ForwardKind, ManualGame } from '../../../src/domain/types'
import { desk, mayMark } from '../../../src/domain/desk'
import { by, colors, inks, label, orderLabel, seats, sides, four } from '../../../src/domain/catalog'
import { show, go, copy, close } from '../../../src/domain/navigation'
import { publicSheet } from '../../../src/domain/codes'
import Icon from '../../../src/ui/Icon.vue'
import ZoneMark from '../../../src/ui/ZoneMark.vue'
import Modal from '../../../src/ui/Modal.vue'
import Lamp from '../../../src/ui/Lamp.vue'
import Ability from '../../../src/ui/Ability.vue'
import QuickSkills from '../desk/QuickSkills.vue'
import PrivateList from '../desk/PrivateList.vue'
import TeamCode from '../desk/TeamCode.vue'
import SkillBook from '../../../src/ui/SkillBook.vue'
import { formsOf } from '../../../src/core/promotion'
import BoardHelp from './BoardHelp.vue'
const props = defineProps<{ game: ManualGame }>()
const g = computed(() => props.game),
  m = computed(() => manual(g.value))
const over = computed(() => g.value.win !== -1),
  live = computed(() => !over.value && g.value.q >= 0 && g.value.q !== 8)
const turn = computed(() => (g.value.turn - 1) % 2)
const command = computed(() => (g.value.after ? g.value.q : boardCommand(g.value)))
const motion = ref<ForwardKind>('up')
const moves = [
  ['up', 'Tiến / đặt'],
  ['hit', 'Đẩy đơn'],
  ['pushed', 'Đẩy khác'],
  ['swap', 'Đổi chỗ'],
] as const
function recordPosition(i: number, j: number) {
  const forward = j > g.value.p[i] && j < 5
  m.value.selectPosition(i, j, motion.value)
  if (forward) motion.value = 'up'
}
const mode = ref(''),
  pick = ref(0),
  allow = ref(false),
  flip = computed(() => m.value.dialog.value)
const log = computed(() => [
  g.value,
  ...desk.past
    .slice()
    .reverse()
    .map((x) => JSON.parse(x) as ManualGame),
])
function open(name: string, i = 0) {
  mode.value = name
  pick.value = i
}
function startTV(t: number) {
  open(
    'Thăng Vị',
    lanes.find((x) => x >> 2 === t && m.value.shown(x)?.king) ??
      lanes.find((x) => x >> 2 === t && !g.value.show[x] && g.value.p[x] < 5) ??
      4 * t,
  )
}
function acceptDraw() {
  if (m.value.draw(true)) dismiss()
}
function dismiss() {
  mode.value = ''
  m.value.dialog.value = null
  allow.value = false
}
function hide() {
  if (document.hidden && (mode.value === 'Bảng kín' || flip.value)) {
    dismiss()
    close()
  }
}
onMounted(() => document.addEventListener('visibilitychange', hide))
onBeforeUnmount(() => document.removeEventListener('visibilitychange', hide))
function expose(k: number, skill = false) {
  const v = flip.value!
  m.value.flip(v.i, k + 1, v.n, v.main, v.dest, skill)
  allow.value = false
}
</script>
<template>
  <div class="boardTop">
    <div class="between">
      <h2>
        {{
          g.win === 2
            ? 'Hòa ván'
            : over
              ? 'Phe ' + sides[g.win] + ' thắng'
              : 'Lượt ' + g.turn + ' · Phe ' + sides[turn]
        }}
      </h2>
      <div class="row tight">
        <button class="sm" :disabled="!desk.past.length" @click="m.undo">Hoàn tác</button>
        <button v-if="live && !g.bp && !m.owesReward()" class="sm" @click="open('Hòa thỏa thuận')">
          Hòa
        </button>
        <button class="sm" aria-label="Nhật ký" @click="open('Nhật ký')">
          <Icon name="clock" />
        </button>
        <button
          v-if="g.after && live && !g.bp"
          :disabled="m.owesReward()"
          @click="m.next"
          class="sm primary"
        >
          Sang lượt
        </button>
      </div>
    </div>
    <div v-if="g.q === -1" class="row">
      <b>Q chọn màu mở màn của P</b>
      <button class="sm" v-for="(v, i) in colors" :key="v" @click="m.order(i)">
        <i class="dot" :style="{ background: inks[i] }"></i>
        {{ v }}
      </button>
    </div>
    <div class="row" v-else-if="g.q === 8 && !over">
      <b>Ván cũ · Cú chính trước làm quân phe nào rơi?</b>
      <button v-for="(s, t) in sides" :key="s" @click="m.resumeFall(t)">Phe {{ s }}</button>
    </div>
    <div class="between" v-else-if="!over">
      <div class="row tight">
        <span class="chip jade">{{ g.after ? 'Sau' : 'Trước' }} cú chính</span>
        <b>{{ g.after ? 'Lệnh kế' : 'Đẩy chính' }} · {{ orderLabel(command) }}</b>
      </div>
      <button class="textbtn" @click="open('Cách ghi')">Cách ghi</button>
    </div>
    <small v-if="live && command !== g.q">
      {{ label(g.q) }} chưa thể đẩy. Nếu quân này về kịp, phải đẩy chính quân đó.
    </small>
  </div>
  <div class="status" role="status">{{ g.note }}</div>
  <div v-if="live && g.drawWindow" class="hint warm">
    <b>Thế đầu lượt xuất hiện lần {{ g.drawWindow }}</b>
    <p>Một bên có thể yêu cầu hòa ngay. Đi tiếp sẽ khép quyền này.</p>
    <button class="sm primary" @click="m.draw()">Ghi hòa do lặp thế</button>
  </div>
  <div v-if="live" class="hint">
    <b>Ghi lần tăng ô tiếp theo do chiêu</b>
    <div class="row tight">
      <button
        v-for="[key, title] in moves"
        :key="key"
        class="sm"
        :aria-pressed="motion === key"
        :class="{ primary: motion === key }"
        @click="motion = key"
      >
        {{ title }}
      </button>
    </div>
    <small>
      Chọn trước khi chạm ô. Đẩy khác gồm tự đẩy và đẩy nhiều đích. Cú chính dùng nút riêng. Khi
      lùi, chỉ cần chạm ô thấp hơn.
    </small>
  </div>
  <div v-if="g.bp && !over" class="hint warm">
    <b>{{ g.bp.name }} · Vương Uy</b>
    <p>
      {{
        g.bp.resolving
          ? 'Ghi kết quả trước khi hoàn tất.'
          : 'Chỉ chiêu chuyên khắc chế Vương Uy mới được chặn.'
      }}
    </p>
    <button class="sm primary" @click="g.bp.resolving ? m.finishBP() : m.startBPResolution()">
      {{ g.bp.resolving ? 'Hoàn tất' : 'Thực hiện' }} Vương Uy
    </button>
  </div>
  <template v-for="(v, t) in g.reward" :key="t">
    <div v-if="v && !over" class="hint warm">
      <b>Phe {{ sides[t] }} · Còn {{ v }} Lực thưởng</b>
      <p>Giải quyết chiêu và Chặn trước. Trao xong thưởng mới được đẩy chính hoặc sang lượt.</p>
      <div class="row">
        <button class="sm" v-for="i in m.rewardable(t)" :key="i" @click="m.grant(t, i)">
          {{ colors[i % 4] }}
        </button>
        <button v-if="!m.rewardable(t).length" @click="m.grant(t, -1)">
          Không còn chỗ · Bỏ Lực
        </button>
      </div>
    </div>
  </template>
  <div class="c2 game">
    <section class="side" v-for="(s, t) in sides" :key="s">
      <div class="sidehead">
        <div class="between">
          <h3>
            Phe {{ s }} {{ t === g.seat ? '· Bạn' : '' }}
            <span class="chip jade" v-if="turn === t && !over">Chủ lượt</span>
          </h3>
          <span class="seals">
            <i v-for="n in 3" :key="n" :class="{ full: n <= g.hp[t] }"></i>
            {{ g.hp[t] }} Ấn
          </span>
        </div>
        <div class="four">
          <button v-for="(id, k) in g.ids[t]" :key="k" class="minicard" @click="show('card', id)">
            <b>{{ k + 1 }}</b>
            {{ by(id).name }}
          </button>
        </div>
        <div class="between">
          <div class="row">
            <button class="textbtn" @click="open('Chiêu gốc', t)">Chiêu gốc</button>
            <button v-if="mayMark(g.seat, t)" class="textbtn" @click="open('Bảng kín', t)">
              <Icon name="lock" />
              Bảng kín {{ g.seat === 2 ? s : 'của tôi' }}
            </button>
            <small v-else>Ghi theo màu</small>
          </div>
          <span class="chip gold">{{ g.ult[t] ? 'Đã dùng VU' : 'Còn VU' }}</span>
        </div>
        <div v-if="live && turn === t && !m.throne(t)" class="row tight">
          <button class="sm" v-if="formsOf(m.commander(t).id).length" @click="startTV(t)">
            Thăng Vị
          </button>
          <button class="sm qnopen" :disabled="!!m.orderOff(t)" @click="m.command(t)">
            Vương Lệnh · {{ m.commander(t).skills[0].name }}
          </button>
          <small>
            {{
              m.orderOff(t) ||
              (g.observedReset?.[t]
                ? 'Chỉ ghi nếu đối thủ công bố lệnh mới sau QN Vua.'
                : 'Miễn phí · Giữ kín màu Vua')
            }}
          </small>
        </div>
        <div v-if="live" class="sealactions">
          <button
            v-if="turn === t"
            class="sm qnopen"
            :disabled="!!m.qnOff(t)"
            :title="m.qnOff(t)"
            @click="open('Quy Nguyên', t)"
          >
            Quy Nguyên −1 Ấn
          </button>
          <button class="sm" :disabled="!!m.payOff(t)" :title="m.payOff(t)" @click="m.pay(t)">
            Kháng Chỉ −1 Ấn
          </button>
        </div>
        <b v-if="!g.hp[t] && !over" class="red">Vua rơi thêm một lần sẽ thua.</b>
      </div>
      <div
        v-for="i in four.map((x) => x + 4 * t)"
        :key="i"
        class="lane"
        :class="{ ordered: m.canMain(i), 'in-exile': g.p[i] === 6, 'at-rift': g.p[i] === 5 }"
      >
        <div class="between">
          <div class="row tight">
            <b>
              <i class="dot" :style="{ background: inks[i % 4] }"></i>
              {{ colors[i % 4] }}
            </b>
            <button v-if="g.show[i]" class="textbtn" @click="show('card', m.shown(i)!.id)">
              {{ g.show[i] }} · {{ m.shown(i)?.name }}
            </button>
            <span v-else class="chip">Ẩn</span>
            <span v-if="g.p[i] >= 5" class="zone-chip">
              <ZoneMark :position="g.p[i]" />
              {{ zones[g.p[i]] }}
            </span>
            <span v-if="g.after && g.last === i" class="chip gold">
              Cú chính {{ g.steps }} bước
            </span>
            <span
              v-if="
                g.exposed[i] && (m.shown(i)?.skills[0].reveal || m.shown(i)?.skills[0].type === 'L')
              "
              class="chip gold"
            >
              L0 · Vừa lộ
            </span>
            <span class="chip jade" v-if="g.retreat?.[i]">Vừa lùi</span>
            <span v-if="g.forms?.[i]" class="chip gold">TV1</span>
            <span v-if="g.used[i][0]" class="chip rose">L0 đã dùng</span>
            <template v-for="b in 3" :key="b">
              <span class="chip rose" v-if="g.used[i][b]">L{{ b }} đã dùng</span>
            </template>
          </div>
          <button
            v-if="live && g.p[i] !== 6"
            class="sm"
            @click="g.show[i] ? open('Khai chiêu', i) : m.reveal(i)"
          >
            {{ g.show[i] ? 'Khai chiêu' : 'Lật số' }}
          </button>
        </div>
        <div class="trackrow" v-if="g.p[i] !== 6">
          <div v-if="g.p[i] === 5">
            <button
              class="sm"
              v-if="turn === t && live && !g.bp && !m.owesReward()"
              @click="m.banish(i)"
            >
              Tiễn tướng
            </button>
            <span v-else>Trong Vực</span>
          </div>
          <div class="track" v-else>
            <button
              v-for="j in [0, 1, 2, 3, 4, 5]"
              :key="j"
              :class="{ here: g.p[i] === j }"
              :aria-label="label(i) + ' · ' + zones[j]"
              :aria-pressed="g.p[i] === j"
              :disabled="!live"
              :style="{ '--floor': j === 5 ? 'transparent' : inks[tileColor(i, j)] }"
              @click="recordPosition(i, j)"
            >
              {{ j === 5 ? 'Vực' : j }}
            </button>
          </div>
          <div class="lanterns">
            <button
              v-for="j in 3"
              :key="j"
              class="lamp"
              :aria-pressed="j <= g.lv[i]"
              :aria-label="label(i) + ' · Đèn ' + j"
              :disabled="!live"
              @click="m.adjust('lv', i, g.lv[i] === j ? j - 1 : j)"
            >
              <Lamp :on="j <= g.lv[i]" />
            </button>
          </div>
        </div>
        <div class="row mainact" v-if="m.canMain(i)">
          <button
            v-for="n in g.p[i] === 4 ? [1] : [1, 2]"
            :key="n"
            class="primary sm"
            @click="m.mainMove(i, n)"
          >
            Đẩy chính {{ n }}
            <Icon name="next" :size="14" />
            {{ g.p[i] + n >= 5 ? 'Vực' : 'Ô ' + (g.p[i] + n) }}
          </button>
        </div>
      </div>
    </section>
  </div>
  <div class="footerline">
    <span class="chip jade">{{ seats[g.seat] }}</span>
    <button class="textbtn" @click="open('Cách ghi')">Cách ghi</button>
    <TeamCode v-if="g.seat !== 2" :t="g.seat" :ids="g.ids[g.seat]" />
    <button class="textbtn" @click="copy(publicSheet(g.ids))">Chép bảng số</button>
    <button class="sm" @click="go('teams')">Xếp ván mới</button>
  </div>
  <PrivateList v-if="mode === 'Bảng kín'" live :view="pick" @close="dismiss" />
  <Modal v-else-if="mode" :atlas="mode === 'Thăng Vị'" :title="mode" @close="dismiss">
    <template v-if="mode === 'Hòa thỏa thuận'">
      <p>Chỉ ghi khi cả hai phe đã đồng ý hòa và hoàn tất hành động đang xử lý.</p>
      <div class="row">
        <button @click="dismiss">Trở lại</button>
        <button class="primary" @click="acceptDraw">Hai bên đồng ý hòa</button>
      </div>
    </template>
    <BoardHelp v-if="mode === 'Cách ghi'" />
    <QuickSkills v-if="mode === 'Chiêu gốc'" :ids="g.ids[pick]" />
    <template v-if="mode === 'Nhật ký'">
      <div class="event" v-for="(e, j) in log" :key="j">
        <small>Lượt {{ e.turn }} · {{ sides[(e.turn - 1) % 2] }}</small>
        <p>{{ e.note }}</p>
      </div>
    </template>
    <template v-if="mode === 'Quy Nguyên'">
      <p>
        Chọn một quân về gốc. Quân giữ màu và ID, trở lại trạng thái ẩn với 0 Lực. Đặt lại các
        chiêu, kể cả Vương Uy của Vua.
      </p>
      <div class="qnlist">
        <button
          v-for="i in lanes.filter(m.qnTarget)"
          :key="i"
          class="qnrow"
          @click="open('Xác nhận Quy Nguyên', i)"
        >
          <b>{{ label(i) }} · {{ m.shown(i)?.name || 'Ẩn' }}</b>
          <small>{{ zones[g.p[i]] }} · {{ g.lv[i] }} Lực</small>
        </button>
      </div>
    </template>
    <template v-if="mode === 'Thăng Vị'">
      <div class="row tight sky-colors">
        <b>
          Màu Vua {{ sides[turn] }}
          <span>{{ colors[pick % 4] }}</span>
        </b>
        <button
          class="sm"
          v-for="c in four"
          :key="c"
          :disabled="
            g.p[4 * turn + c] >= 5 || (!!g.show[4 * turn + c] && !m.shown(4 * turn + c)?.king)
          "
          :class="{ primary: pick === 4 * turn + c }"
          :aria-pressed="pick === 4 * turn + c"
          :aria-label="colors[c]"
          :title="colors[c]"
          @click="pick = 4 * turn + c"
        >
          <i class="dot" :style="{ background: inks[c] }" />
          <span>{{ colors[c] }}</span>
        </button>
      </div>
      <SkillBook
        :id="m.commander(turn).id"
        live
        :start-form="
          formsOf(m.commander(turn).id).find((f) => !m.tvOff(pick, f.id))?.id ??
          formsOf(m.commander(turn).id)[0]?.id
        "
        :check="(id) => m.tvOff(pick, id)"
        :force="g.lv[pick]"
        @promote="
          (id) => {
            if (m.promote(pick, id)) dismiss()
          }
        "
      />
    </template>
    <template v-if="mode === 'Xác nhận Quy Nguyên'">
      <h3>{{ label(pick) }} · {{ m.shown(pick)?.name || 'Ẩn' }}</h3>
      <p>
        Đưa về gốc và che lại bảng số. Giữ lệnh đẩy và sự kiện hợp lệ của quân khác. Sau khi trả phí
        còn {{ g.hp[turn] - 1 }} Ấn. QN Vua trả về TV0 và hồi cả Vương Lệnh lẫn Vương Uy.
      </p>
      <p v-if="m.askKing(pick)">
        Chỉ chủ quân hoặc chủ trò xác nhận kín. Chọn Vua sẽ cố định màu này suốt ván, không mở Lộ.
      </p>
      <b class="red" v-if="g.hp[turn] === 1">Đây là Ấn cuối. Vua rơi lần tới sẽ thua.</b>
      <div class="between">
        <button @click="open('Quy Nguyên', turn)">Chọn lại</button>
        <button
          class="primary"
          @click="
            () => {
              m.quyNguyen(pick)
              dismiss()
            }
          "
        >
          {{ m.askKing(pick) ? 'QN Tướng' : 'Quy Nguyên' }} · Trả 1 Ấn
        </button>
        <button
          v-if="m.askKing(pick)"
          class="primary"
          @click="
            () => {
              if (m.quyNguyen(pick, true)) dismiss()
            }
          "
        >
          QN Vua ẩn · Trả 1 Ấn
        </button>
      </div>
    </template>
    <template v-if="mode === 'Khai chiêu'">
      <h3>{{ m.shown(pick)?.name }} · {{ g.lv[pick] }} Lực</h3>
      <small>Bàn tự trừ phí. Hai phe kiểm tra mục tiêu, quyền chen rồi ghi tay hiệu ứng.</small>
      <template v-for="(r, b) in m.shown(pick)?.skills.map((a) => a.reveal ?? a)" :key="b">
        <div class="cast">
          <Ability :r="r" :b="b" />
          <small v-if="r.type === 'C'">
            Tự kiểm chiêu đang chờ. Tuyệt lộ xét cả đoạn lùi sau đòn có thể kết thúc ván.
          </small>
          <small v-if="m.reasonOff(pick, b)">{{ m.reasonOff(pick, b) }}</small>
          <button
            v-else
            class="primary"
            @click="
              () => {
                m.cast(pick, b)
                dismiss()
              }
            "
          >
            Khai {{ r.name }}
          </button>
        </div>
      </template>
    </template>
  </Modal>
  <Modal v-if="flip" :title="label(flip.i) + ' · Lật số'" @close="dismiss">
    <template v-if="!allow && m.fixedNumber(flip.i) && !m.remembered(flip.i)">
      <p>Mở ID đã gán cho quân {{ label(flip.i) }} trên màn hình này?</p>
      <button class="primary" @click="allow = true">Mở ID đã gán</button>
    </template>
    <template v-else>
      <p>{{ flip.dest === 5 ? 'Quân vừa rơi. ' : '' }}Chọn đúng ID vừa công khai.</p>
      <template v-for="(id, k) in g.ids[flip.i >> 2]" :key="k">
        <div class="hint" v-if="m.offerNumber(flip.i, k + 1)">
          <h4>{{ k + 1 }} · {{ by(id).name }}</h4>
          <p v-if="flip.dest === -1 && !by(id).king">
            {{ by(id).skills[0].text }} {{ m.eventOff(flip.i, by(id), 0) }}
          </p>
          <div class="row">
            <button class="sm" @click="expose(k)">
              {{ flip.dest === 5 ? 'Xác nhận rơi' : 'Bị ép lộ hoặc khai chiêu cần Lực' }}
            </button>
            <button
              v-if="flip.dest === -1 && m.eligible0(flip.i, by(id))"
              class="sm primary"
              @click="expose(k, true)"
            >
              Khai {{ by(id).skills[0].name }}
            </button>
          </div>
        </div>
      </template>
    </template>
  </Modal>
</template>
