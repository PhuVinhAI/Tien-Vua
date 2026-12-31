<script setup lang="ts">
import AdvisorToggle from '../duel/AdvisorToggle.vue'
import MainNav from '../../ui/MainNav.vue'
import Relic from '../../ui/Relic.vue'
import Insignia from '../../ui/Insignia.vue'
import VanHaiMark from '../../ui/VanHaiMark.vue'
import { scrollStage } from '../../domain/navigation'
import { computed, ref, watch } from 'vue'
import { by, group, sides } from '../../domain/catalog'
import { copy, go, say, show, manageTeams, teamReturn } from '../../domain/navigation'
import { E, decks, list, recognised, shuffle } from '../duel/match'
import { useScreenFlag } from '../duel/useCourt'
import TeamVault from '../formation/TeamVault.vue'
import SecretColors from '../formation/SecretColors.vue'
import { lineup } from '../formation/formation'
import Social from './Social.vue'
import { guestLink, playerLink, watchingLink, inviteCode, type Online } from './useRoom'
import { cleanName, codePattern, playerCodePattern, toSide } from './protocol'
import Standards from './Standards.vue'
import FullscreenButton from '../../ui/FullscreenButton.vue'
import Icon from '../../ui/Icon.vue'
import Crest from '../../ui/Crest.vue'
import Modal from '../../ui/Modal.vue'
useScreenFlag('in-lobby')
const { online } = defineProps<{ online: Online }>()
const { room, saved, issue, offline, busy, peer, enter, resume, send } = online
const code = ref(inviteCode()),
  name = ref('')
const ids = ref(list('XP')),
  hues = ref(shuffle([0, 1, 2, 3]))
const vault = ref(false),
  confirm = ref(false),
  freshKey = ref(false),
  help = ref(false)
const codeText = computed(() => code.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase())
const spectator = ref(watchingLink() || code.value.startsWith('X'))
const valid = computed(() =>
  (spectator.value ? codePattern : playerCodePattern).test(codeText.value),
)
const showKey = ref(false)
type HostAction = 'rotate' | 'kick'
const pending = ref<{ op: HostAction; rev: number; guest?: string }>()
const canManage = computed(() => room.value?.seat === 0 && !room.value.battle && !room.value.closed)
function askHost(op: HostAction) {
  const r = room.value
  if (!canManage.value || !r || busy.value || offline.value) return
  showKey.value = false
  pending.value = { op, rev: r.rev, guest: r.seats[1] }
}
async function manage() {
  const change = pending.value
  pending.value = undefined
  if (!change || !canManage.value || busy.value || offline.value || change.rev !== room.value?.rev)
    return
  const result = await send({ op: change.op })
  if (result?.error || !result?.room?.playCode) return
  say(
    change.op === 'kick'
      ? 'Đã mời kỳ thủ ra và đổi mã K.'
      : 'Đã đổi mã K. Link đấu cũ đã hết hiệu lực.',
  )
}
watch(room, (r, old) => {
  if (!r && old) {
    joining.value = old.seat === 1
    spectator.value = false
  }
  if (r?.playCode !== old?.playCode) {
    showKey.value = false
    freshKey.value = !!(r?.playCode && old?.seat === 0 && old.code === r.code)
  }
  if (confirm.value && old?.rev !== r?.rev) {
    confirm.value = false
    if (r) say('Phòng vừa thay đổi. Hãy kiểm tra lại trước khi rời.')
  }
  if (pending.value && pending.value.rev !== r?.rev) {
    pending.value = undefined
    if (r) say('Phòng vừa thay đổi. Hãy kiểm tra lại ghế đấu.')
  }
  // A short visit may begin and end between two polls. Keep an unlocked draft
  // in that case too, without resetting it on a manual key rotation.
  if (r?.seat === 0 && old?.seat === 0 && !r.seats[1] && (old.seats[1] || (old.ids && !r.ids))) {
    if (old.seats[1]) say(old.seats[1] + ' đã rời phòng. Mã K đã đổi.')
    if (old.ids) ids.value = old.ids.slice()
    hues.value = shuffle([0, 1, 2, 3])
  }
})
const invitations = computed(() => {
  const r = room.value
  if (!r) return []
  const watch = { code: r.code, role: 'khán giả', url: guestLink(r.code), play: false }
  if (r.seat !== 0 || r.seats[1] || !r.playCode) return [watch]
  return [
    {
      code: r.playCode,
      role: 'kỳ thủ',
      url: playerLink(r.playCode),
      play: true,
    },
    watch,
  ]
})
async function copyInvite(text: string, play: boolean, link = false) {
  if (!play) return copy(text)
  try {
    await navigator.clipboard.writeText(text)
    say(link ? 'Đã chép link đấu. Chỉ gửi cho bạn đấu.' : 'Đã chép mã kỳ thủ. Chỉ gửi cho bạn đấu.')
  } catch {
    say('Chưa chép được. Hãy hiện mã K và chép thủ công khi riêng tư.')
  }
}
const me = computed(() => room.value?.seat ?? 0)
const opp = computed(() => 1 - me.value)
const opposingSide = computed(() => (room.value?.first === opp.value ? 'P' : 'Q'))
const opposingTeam = computed(() => room.value?.teams?.[opp.value]?.map(by) ?? [])
const team = computed(() => room.value?.ids ?? ids.value)
const locked = computed(() => !!room.value?.locked[me.value])
const ready = computed(() => !!room.value?.ready[me.value])
const colorStage = computed(() => room.value?.first != null)
const playable = (id: string) => Object.hasOwn(E.cards, id)
const title = computed(() =>
  online.watching.value
    ? 'Khán đài'
    : !room.value
      ? spectator.value
        ? 'Xem đấu'
        : 'Đấu người'
      : colorStage.value
        ? 'Gán màu kín'
        : 'Chọn đội kín',
)
const joining = ref(!!code.value || spectator.value)
const playerName = computed(() => cleanName(name.value))
const canEnter = computed(
  () =>
    !busy.value &&
    (!joining.value || valid.value) &&
    (spectator.value || (playerName.value.length > 0 && playerName.value.length <= 20)),
)
const phase = (t: number) => {
  const r = room.value
  if (!r?.seats[t]) return 'Chờ vào phòng'
  if (me.value !== -1 && t !== me.value && !peer.value) return 'Mất kết nối'
  return r.ready[t]
    ? 'Sẵn sàng'
    : r.first != null
      ? 'Đang chọn màu'
      : r.locked[t]
        ? 'Đã chốt đội'
        : 'Đang chọn đội'
}
function switchMode(join: boolean, watch = false) {
  spectator.value = watch
  joining.value = join
  issue.value = ''
}
function begin() {
  if (!canEnter.value) return
  if (spectator.value) return online.observe(codeText.value)
  enter(playerName.value, joining.value ? codeText.value : undefined)
}
function leave() {
  confirm.value = false
  void send({ op: 'leave' })
}
function choose(team: { ids: string[] }) {
  if (!room.value || locked.value || colorStage.value || online.watching.value) return
  if (!recognised(team.ids)) {
    say('Chọn một Vua và ba tướng khác nhau có thể đấu trực tuyến.')
    return
  }
  const king = team.ids.find((id) => E.cards[id].king)!
  ids.value = [king, ...team.ids.filter((id) => id !== king)]
  vault.value = false
}
watch(
  () => room.value?.code,
  (c, old) => {
    showKey.value = false
    if (c) {
      code.value = c
      scrollStage()
    } else if (old) {
      confirm.value = false
      pending.value = undefined
      vault.value = false
      help.value = false
      code.value = ''
      hues.value = shuffle([0, 1, 2, 3])
    }
  },
)
watch(colorStage, () => scrollStage())
</script>
<template>
  <div class="wharf" :class="{ paired: !!room }">
    <header class="quay-nav">
      <button
        class="quay-brand brand"
        aria-label="Về sảnh chính"
        title="Về sảnh chính"
        @click="go('home')"
      >
        <img src="../../assets/crown.svg" width="34" height="38" alt="" />
        Tiễn Vua
      </button>
      <div>
        <FullscreenButton />
        <Social v-if="room" :online="online" />
        <button v-if="online.watching.value" @click="online.lobby()" aria-label="Rời khán đài">
          <Icon name="depart" />
          Rời phòng
        </button>
        <button v-else-if="room" :disabled="busy" @click="confirm = true">
          <Icon name="depart" />
          {{ me === 0 ? 'Đóng phòng' : 'Rời phòng' }}
        </button>
        <MainNav v-else-if="!teamReturn" />
        <button class="quay-rules" aria-label="Luật phòng" title="Luật phòng" @click="help = true">
          <Relic name="rules" />
          <span>Luật phòng</span>
        </button>
      </div>
    </header>
    <div class="quay-content">
      <section class="pair-view" aria-label="Hai kỳ thủ">
        <div class="quay-head" v-if="room">
          <div class="wharf-caption">Phòng riêng · Ván {{ room.round }}</div>
          <div class="passes">
            <section
              v-for="item in invitations"
              :key="item.role"
              class="pass"
              :class="{ private: item.play }"
              :aria-label="'Mã ' + item.role"
            >
              <div class="pass-title">
                <Icon :name="item.play ? 'king' : 'eye'" :size="18" />
                Mã {{ item.role }}
              </div>
              <div class="pass-key">
                <strong>{{ item.play && !showKey ? 'K•••••' : item.code }}</strong>
                <button
                  v-if="item.play"
                  :aria-label="showKey ? 'Ẩn mã kỳ thủ' : 'Hiện mã kỳ thủ'"
                  :aria-pressed="showKey"
                  :disabled="busy || offline"
                  @click="showKey = !showKey"
                >
                  <Icon :name="showKey ? 'hide' : 'eye'" :size="19" />
                </button>
                <button
                  :aria-label="'Chép mã ' + item.role"
                  :title="'Chép mã ' + item.role"
                  :disabled="item.play && (busy || offline)"
                  @click="copyInvite(item.code, item.play)"
                >
                  <Icon name="copy" :size="18" />
                </button>
              </div>
              <button
                class="pass-link"
                :disabled="item.play && (busy || offline)"
                @click="copyInvite(item.url, item.play, true)"
              >
                <Icon name="invite" :size="17" />
                {{ item.play ? 'Chép link đấu' : 'Chép link xem' }}
              </button>
            </section>
          </div>
          <div class="network-row">
            <span v-if="!room.seats[1] && room.seat === 0" class="network">
              {{
                offline
                  ? 'Đang kết nối lại…'
                  : room.playCode
                    ? freshKey
                      ? 'Mã K đã đổi. Gửi mã mới cho bạn đấu.'
                      : 'Chỉ gửi mã K cho bạn đấu.'
                    : 'Tải lại trang để nhận mã kỳ thủ.'
              }}
            </span>
            <span v-else class="network">
              {{
                offline
                  ? 'Đang kết nối lại…'
                  : online.watching.value
                    ? room.seats[1]
                      ? 'Hai kỳ thủ'
                      : 'Đang chờ'
                    : peer
                      ? 'Đã đủ hai người'
                      : 'Đang chờ đối thủ kết nối lại'
              }}
            </span>
            <button
              v-if="canManage && !room.seats[1]"
              :disabled="busy || offline"
              class="manage-seat"
              @click="askHost('rotate')"
            >
              <Icon name="rotateKey" :size="17" />
              Đổi mã K
            </button>
            <button
              v-else-if="canManage"
              :disabled="busy || offline"
              class="manage-seat remove"
              @click="askHost('kick')"
            >
              <Icon name="removeGuest" :size="18" />
              Mời ra
            </button>
          </div>
        </div>
        <div v-else class="quay-head">
          <div class="wharf-caption">Vân Hải</div>
          <h1>Song đấu</h1>
        </div>
        <div class="standards">
          <div v-for="t in [0, 1]" :key="t" class="quay-side">
            <Standards :t="t" :waiting="!!room && !room.seats[t]" />
            <template v-if="room">
              <div class="seat-label">
                <b>
                  {{ room.first != null ? (room.first === t ? 'P' : 'Q') + ' · ' : ''
                  }}{{ room.seats[t] || (t ? 'Khách' : 'Chủ phòng') }}
                </b>
                <small>{{ t === me ? 'Bạn · ' : '' }}{{ phase(t) }}</small>
              </div>
            </template>
          </div>
        </div>
        <p v-if="!room" class="pair-slogan">Hai kỳ thủ · Tám cây cầu · Một ngai vàng</p>
        <button v-if="room && online.muted.value" class="lobby-unmute" @click="online.toggleMute">
          <Icon name="hide" :size="18" />
          Đang ẩn biểu cảm · Bật lại
        </button>
      </section>
      <section class="quay-desk">
        <div class="desk-motif" aria-hidden="true">
          <Relic v-if="!room && !spectator" name="pvp" />
          <Icon
            v-else
            :name="
              online.watching.value || (!room && spectator)
                ? 'eye'
                : room
                  ? colorStage
                    ? 'hide'
                    : 'decks'
                  : 'pvp'
            "
            :size="28"
          />
        </div>
        <h2>{{ title }}</h2>
        <template v-if="!room">
          <button v-if="saved && !spectator" class="resume-room" :disabled="busy" @click="resume()">
            <Icon name="resume" />
            Vào lại {{ saved.code }} · {{ saved.name }}
          </button>
          <div class="net-tabs" role="group" aria-label="Cách vào phòng">
            <button :aria-pressed="!joining" @click="switchMode(false)">Tạo phòng</button>
            <button :aria-pressed="joining && !spectator" @click="switchMode(true)">Nhập mã</button>
            <button :aria-pressed="spectator" @click="switchMode(true, true)">Xem đấu</button>
          </div>
          <form @submit.prevent="begin">
            <label v-if="!spectator">
              <span class="player-field">
                Tên kỳ thủ
                <small>{{ joining ? 'Khách' : 'Chủ phòng' }}</small>
              </span>
              <input
                v-model="name"
                name="nickname"
                aria-label="Tên kỳ thủ"
                autocomplete="nickname"
                placeholder="Nhập tên của bạn"
                maxlength="20"
                :disabled="busy"
                required
                @input="issue = ''"
              />
            </label>
            <label v-if="joining">
              {{ spectator ? 'Mã khán giả' : 'Mã kỳ thủ' }}
              <input
                class="join-input"
                v-model="code"
                maxlength="12"
                spellcheck="false"
                autocomplete="off"
                autocapitalize="characters"
                :placeholder="spectator ? 'X•••••' : 'K•••••'"
                @input="issue = ''"
              />
              <small v-if="code && !valid" aria-live="polite">
                {{
                  !spectator && codePattern.test(codeText)
                    ? 'Mã này chỉ để xem. Chọn Xem đấu hoặc xin mã K.'
                    : 'Nhập đủ 6 chữ hoặc số, không dùng I, O, 0, 1.'
                }}
              </small>
            </label>
            <AdvisorToggle v-if="!spectator" />
            <button class="seal-action" type="submit" :disabled="!canEnter">
              <Icon :name="spectator ? 'eye' : joining ? 'duel' : 'plus'" :size="21" />
              {{
                busy
                  ? 'Đang kết nối…'
                  : spectator
                    ? 'Vào khán đài'
                    : joining
                      ? 'Vào phòng'
                      : 'Tạo phòng riêng'
              }}
            </button>
          </form>
          <p v-if="saved && !busy && !spectator">
            Tạo hoặc vào phòng khác sẽ thay ghế lưu gần nhất.
          </p>
          <p>
            {{
              spectator
                ? 'Dùng mã X để xem trực tiếp. Chỉ quân đã lộ mới hiện danh tính.'
                : joining
                  ? 'Dùng mã K do chủ phòng gửi riêng để nhận ghế thứ hai.'
                  : 'Bạn sẽ nhận hai mã riêng. Mã K mời bạn đấu, mã X mời khán giả.'
            }}
          </p>
        </template>
        <template v-else-if="online.watching.value">
          <div class="waiting-eye" aria-hidden="true"><Icon name="eye" :size="45" /></div>
          <h3>
            {{
              !room.seats[1]
                ? 'Đang chờ kỳ thủ thứ hai'
                : colorStage
                  ? 'Hai bên đang gán màu'
                  : 'Hai bên đang chốt đội'
            }}
          </h3>
          <p>
            Ván đấu sẽ tự mở khi hai bên sẵn sàng. Danh tính của quân còn ẩn được giữ kín cả khi xem
            lại.
          </p>
        </template>
        <template v-else-if="!colorStage">
          <p>Chốt 1 Vua và 3 tướng. Hai danh sách chỉ mở sau khi cả hai cùng chốt.</p>
          <div class="pick-deck" v-if="!locked">
            <button
              v-for="d in decks"
              :class="group(d.id).style"
              :key="d.id"
              :aria-pressed="ids.join() === list(d.id).join()"
              @click="ids = list(d.id)"
            >
              <Crest :kind="group(d.id).style" />
              {{ group(d.id).name }}
            </button>
          </div>
          <div class="draft-line">
            <button v-for="(id, i) in team" :key="id" @click="show('card', id)">
              <small>{{ i + 1 }}</small>
              <Insignia :id="id" :king="by(id).king" :class="group(by(id).set).style" />
              <b>{{ by(id).name }}</b>
              <Icon :name="locked ? 'lock' : i ? 'more' : 'king'" :size="17" />
            </button>
          </div>
          <template v-if="!locked">
            <div class="team-tools">
              <button class="manage-roster" @click="manageTeams(choose)">
                <Icon name="teams" />
                Quản lý đội hình
              </button>
              <button @click="vault = true">
                <Icon name="decks" />
                Chọn đội
              </button>
            </div>
            <button
              class="seal-action"
              :disabled="busy || offline || !recognised(ids)"
              @click="send({ op: 'team', ids })"
            >
              <Icon name="lock" />
              Chốt đội
            </button>
          </template>
          <p v-else class="seal-wait">
            <Icon name="check" />
            Đã chốt {{ lineup(team).name }}. Chờ đối thủ…
          </p>
        </template>
        <template v-else>
          <p>
            Bạn là phe
            <b>{{ sides[toSide(room)] }}</b>
            . P đi trước, Q chọn màu mở màn của P.
          </p>
          <section
            v-if="opposingTeam.length"
            class="opposing"
            :data-team="opposingSide"
            aria-labelledby="opposing-title"
          >
            <div class="opposing-head">
              <h3 id="opposing-title">
                <Relic name="teams" />
                Đội đối thủ
              </h3>
              <span
                class="opposing-seat van-hai-seat"
                role="img"
                :aria-label="'Phe ' + opposingSide"
              >
                <VanHaiMark kind="seat" />
                {{ opposingSide }}
              </span>
            </div>
            <ol class="opposing-list" role="list" aria-labelledby="opposing-title">
              <li v-for="(unit, i) in opposingTeam" :key="unit.id">
                <span class="opposing-id">{{ i + 1 }}</span>
                <Insignia :id="unit.id" :king="unit.king" :class="group(unit.set).style" />
                <strong>{{ unit.name }}</strong>
              </li>
            </ol>
          </section>
          <SecretColors
            :ids="team"
            :hues="room.hues ?? hues"
            :fixed="ready"
            @change="hues = $event"
          />
          <template v-if="!ready">
            <button class="change-colors" @click="hues = shuffle(hues)">
              <Icon name="mix" />
              Trộn màu
            </button>
            <button
              class="seal-action"
              :disabled="busy || offline"
              @click="send({ op: 'ready', hues })"
            >
              <Icon name="duel" />
              Sẵn sàng
            </button>
          </template>
          <p class="seal-wait" v-else>
            <Icon name="check" />
            Đã khóa màu. Chờ đối thủ sẵn sàng…
          </p>
        </template>
        <p role="alert" v-if="issue" class="net-error">{{ issue }}</p>
        <button v-if="offline" @click="online.refresh()">Kết nối lại</button>
      </section>
    </div>
  </div>
  <TeamVault
    v-if="vault && !teamReturn"
    :current="ids"
    :playable="playable"
    @close="vault = false"
    @use="choose"
    @manage="manageTeams(choose)"
  />
  <Modal
    v-if="pending && canManage"
    :title="pending.op === 'kick' ? 'Mời kỳ thủ ra khỏi phòng?' : 'Đổi mã kỳ thủ?'"
    @close="pending = undefined"
  >
    <div class="host-confirm">
      <p v-if="pending.op === 'kick'">
        <strong>{{ pending.guest }}</strong>
        sẽ mất ghế ngay. Bạn có thể sửa lại đội hình. Hai bên sẽ bốc phe và gán màu lại khi có đối
        thủ mới.
      </p>
      <p v-else>Chủ phòng sẽ nhận mã K và link đấu mới. Hãy gửi lại lời mời cho bạn đấu.</p>
      <p>Mã K và link đấu cũ sẽ hết hiệu lực. Mã X và khán đài vẫn giữ nguyên.</p>
      <div class="row">
        <button @click="pending = undefined">Hủy</button>
        <button
          :class="pending.op === 'kick' ? 'danger' : 'primary'"
          :disabled="busy || offline"
          @click="manage"
        >
          <Icon :name="pending.op === 'kick' ? 'removeGuest' : 'rotateKey'" :size="18" />
          {{ pending.op === 'kick' ? 'Mời ra và đổi mã K' : 'Đổi mã K' }}
        </button>
      </div>
    </div>
  </Modal>
  <Modal
    v-if="confirm && room"
    :title="me === 0 ? 'Đóng phòng?' : 'Rời phòng?'"
    @close="confirm = false"
  >
    <div class="host-confirm">
      <p v-if="me === 0">
        Bạn là chủ phòng. Đóng phòng sẽ kết thúc phiên của tất cả kỳ thủ và khán giả.
      </p>
      <p v-else>
        Bạn sẽ trả lại ghế. Chủ phòng và khán giả vẫn ở lại. Muốn vào đấu lại, hãy xin mã K mới.
      </p>
      <p>Chọn Về Thư viện nếu muốn giữ ghế.</p>
      <div class="row">
        <button @click="confirm = false">Ở lại</button>
        <button @click="go('library')">Về Thư viện</button>
        <button class="danger" :disabled="busy || offline" @click="leave">
          {{ me === 0 ? 'Đóng phòng' : 'Rời phòng' }}
        </button>
      </div>
    </div>
  </Modal>
  <Modal v-if="help" title="Luật phòng" @close="help = false">
    <p>
      Chia sẻ mã khán giả (X) hoặc link xem ngay khi tạo phòng. Chọn Xem đấu rồi nhập mã X để lên
      khán đài. Mã xem không thể nhận ghế, kể cả khi phòng còn trống. Khán giả chỉ thấy các quân đã
      lộ. Sau Quy Nguyên, quân ẩn lại. Kết thúc trận cũng không mở các quân còn ẩn cho khán giả.
    </p>
    <p>
      Chạm biểu cảm dưới tên hai kỳ thủ để gửi ngay trong sảnh. Nút mặt cười ở sảnh và trên sân mở
      bảng biểu cảm, tùy chọn ẩn và link xem. Kỳ thủ và khán giả đều có thể gửi mỗi 4 giây.
    </p>
    <p>
      Mã kỳ thủ (K) được che sẵn. Chỉ gửi riêng mã K hoặc link đấu cho bạn đấu. Người đầu tiên nhập
      đúng mã K sẽ nhận ghế còn lại. Trong phòng cũ, mã cũ chỉ dùng để xem. Chủ phòng có thể tải lại
      trang để nhận mã K nếu còn ghế trống.
    </p>
    <p>
      Chủ phòng nhập tên khi tạo phòng. Khách nhập tên khi vào bằng mã K hoặc link đấu. Hai bên giữ
      tên đó khi tái đấu.
    </p>
    <p>
      Trước trận, nếu khách tự rời hoặc được mời ra, chủ phòng nhận mã K mới và có thể chọn lại đội.
      Khán giả vẫn ở lại với mã X cũ. Khi ghế trống, chủ phòng có thể tự đổi mã K. Chỉ chủ phòng có
      thể đóng phòng.
    </p>
    <p>
      Hai bên chốt đội kín. Khi hai danh sách cùng mở, hệ thống bốc P/Q. Mỗi người gán màu rồi bấm
      Sẵn sàng. Q chỉ định cầu của P để bắt đầu.
    </p>
    <p>
      Trọng tài trực tuyến xử lý nước đi và giữ màu kín cho từng phe. Nút Tạm dừng chỉ dừng hoạt ảnh
      trên thiết bị của bạn.
    </p>
    <p>
      Để vào lại, dùng cùng trình duyệt trên thiết bị cũ và giữ dữ liệu trang. Mỗi trình duyệt nhớ
      phòng gần nhất. Phòng hết hạn sau 24 giờ không có thay đổi.
    </p>
    <p>
      Trong Tùy chọn trận, chọn nhận thua hoặc đề nghị hòa khi đã giải quyết xong chiêu. Đi nước mới
      sẽ hủy đề nghị. Sau ván đấu, cả hai bấm Tái đấu để chọn đội từ đầu.
    </p>
  </Modal>
</template>
