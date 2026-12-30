<script setup lang="ts">
import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue'
import { copy, teamReturn } from '../../domain/navigation'
import Modal from '../../ui/Modal.vue'
import Icon from '../../ui/Icon.vue'
import EmotePicker from './EmotePicker.vue'
import Emote from './Emote.vue'
import { faces, type Reaction } from './protocol'
import { guestLink, type Online } from './useRoom'

const { online, field } = defineProps<{ online: Online; field?: boolean }>()
const { room, social, cooled, offline, muted } = online
const open = ref(false)

const recent = computed(() =>
  social.value.events
    .filter((e) => e.round === room.value?.round && (e.seat !== 1 || !!room.value?.seats[1]))
    .slice(-4)
    .reverse(),
)
const who = (r: Reaction) => {
  if (r.seat === -1) return 'Khán giả'
  const match = room.value
  if (!match) return ''
  const tag = match.first != null ? (match.first === r.seat ? 'P' : 'Q') + ' · ' : ''
  return tag + (match.seat === r.seat ? 'Bạn' : match.seats[r.seat])
}
// Each player has an independent bubble inside their actual board header.
// For spectators the P player is always local, even when the guest moves first.
const targets = {
  lobby: 'body',
  near: '.dv-arena .dv-local .dv-bankhead',
  far: '.dv-arena .dv-bot .dv-bankhead',
  crowd: '.dv-arena .dv-field',
}
type Spot = keyof typeof targets
const notices = reactive(new Map<Spot, Reaction>())
const timers = new Map<Spot, number>()
const eventId = (r: Reaction) => [r.round, r.seat, r.at, r.icon].join(':')
function clearNotice(place: Spot) {
  clearTimeout(timers.get(place))
  timers.delete(place)
  notices.delete(place)
}
function resetNotices() {
  for (const place of timers.keys()) clearNotice(place)
}
watch(
  [
    () => room.value?.code,
    () => room.value?.round,
    () => room.value?.seat,
    () => room.value?.first,
    muted,
    teamReturn,
  ],
  resetNotices,
)
watch(
  () => room.value?.seats[1],
  (_, previousGuest) => {
    if (previousGuest) for (const [place, r] of notices) if (r.seat === 1) clearNotice(place)
  },
)
watch(social, (list, old) => {
  const match = room.value
  if (!match || muted.value || document.hidden || teamReturn.value) return
  const nearSeat = match.seat === -1 ? match.first : match.seat
  for (const item of list.events) {
    if (
      item.round !== match.round ||
      (item.seat === 1 && !match.seats[1]) ||
      list.now - item.at > 5500 ||
      old.events.some((o) => eventId(o) === eventId(item))
    )
      continue
    const place: Spot = !field
      ? 'lobby'
      : item.seat === -1
        ? 'crowd'
        : item.seat === nearSeat
          ? 'near'
          : 'far'
    clearNotice(place)
    notices.set(place, item)
    timers.set(
      place,
      window.setTimeout(() => clearNotice(place), 3000),
    )
  }
})
onBeforeUnmount(resetNotices)
function post(n: number) {
  if (!cooled.value) return
  open.value = false
  void online.react(n)
}
function invite() {
  if (room.value) void copy(guestLink(room.value.code))
}
</script>
<template>
  <button
    class="social-toggle"
    :class="{ 'in-play': field }"
    aria-label="Biểu cảm và khán giả"
    title="Biểu cảm và khán giả"
    aria-haspopup="dialog"
    @click="open = true"
  >
    <svg
      viewBox="0 0 26 26"
      width="23"
      height="23"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M20 5a10.6 10.6 0 0 1 2.4 13L24 23l-6.4-1A11 11 0 1 1 20 5Z" />
      <path d="M8 15q5 7 10 0M9 10v1m8-1v1" />
    </svg>
    <b v-if="social.count" :aria-label="social.count + ' khán giả'">
      {{ social.count > 99 ? '99+' : social.count }}
    </b>
  </button>
  <template v-if="!open && !muted && !teamReturn">
    <Teleport v-for="[place, toast] in notices" :key="place" :to="targets[place]">
      <div
        :key="eventId(toast)"
        role="status"
        class="salute"
        :data-spot="place"
        :class="{ 'from-crowd': toast.seat === -1 }"
      >
        <Emote :icon="toast.icon" />
        <div>
          <small>{{ who(toast) }}</small>
          <strong>{{ faces[toast.icon] }}</strong>
        </div>
      </div>
    </Teleport>
  </template>
  <Modal v-if="open && room" title="Biểu cảm và khán giả" @close="open = false">
    <div class="cheer-panel">
      <div class="cheer-meta">
        <span>
          <Icon name="eye" :size="18" />
          {{ social.count }} khán giả
        </span>
        <button aria-label="Chép mã khán giả" @click="copy(room.code)">
          Mã xem
          <b>{{ room.code }}</b>
          <Icon name="copy" :size="16" />
        </button>
      </div>
      <EmotePicker :online="online" @send="post" />
      <p aria-live="polite" class="cheer-note">
        {{
          room.closed
            ? 'Phòng đã đóng.'
            : offline
              ? 'Đang kết nối lại…'
              : !cooled
                ? 'Đã gửi · Chờ vài giây để gửi tiếp'
                : room.seat === -1
                  ? 'Bạn gửi với tên Khán giả. Cả phòng đều thấy.'
                  : 'Chạm để gửi cho cả phòng · Mỗi 4 giây một lần'
        }}
      </p>
      <div v-if="recent.length" class="cheer-recent" aria-label="Biểu cảm gần đây">
        <div v-for="r in recent" :key="eventId(r)">
          <Emote :icon="r.icon" />
          <span>{{ who(r) }}</span>
          <b>{{ faces[r.icon] }}</b>
        </div>
      </div>
      <div class="cheer-controls">
        <button :aria-pressed="!muted" @click="online.toggleMute">
          <Icon :name="muted ? 'hide' : 'eye'" />
          {{ muted ? 'Hiện biểu cảm' : 'Ẩn biểu cảm' }}
        </button>
        <button :disabled="room.closed" @click="invite">
          <Icon name="copy" />
          Chép link xem
        </button>
      </div>
    </div>
  </Modal>
</template>
