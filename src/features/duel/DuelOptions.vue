<script setup lang="ts">
import AdvisorToggle from './AdvisorToggle.vue'
import { computed, type ShallowUnwrapRef } from 'vue'
import type { Online } from '../pvp/useRoom'
import { type Match, botTitle } from './match'
import { pilotAt } from './watch'
import { playSpeeds, type useMatch } from './useMatch'
import { levelNames } from '../../core/difficulty'
import { sides } from '../../domain/catalog'
import { go, spectate } from '../../domain/navigation'
import FullscreenButton from '../../ui/FullscreenButton.vue'
import Icon from '../../ui/Icon.vue'
import Relic from '../../ui/Relic.vue'
import Seal from '../../ui/Seal.vue'

type Controls = Pick<
  ShallowUnwrapRef<ReturnType<typeof useMatch>>,
  | 'state'
  | 'speed'
  | 'setSpeed'
  | 'silent'
  | 'audioToggle'
  | 'lite'
  | 'toggleLite'
  | 'last'
  | 'frame'
  | 'pause'
>
const p = defineProps<{
  duel: Controls
  online?: Online
  match: Match
  palace: boolean
  publicOnly: boolean
}>()
defineEmits<{
  resign: []
  draw: []
  view: []
  hold: []
  replay: []
  fullscreen: []
  court: []
  help: []
  prepare: []
}>()
const teams = computed(() =>
  [p.match.me, 1 - p.match.me].map((t) => {
    const pilot = pilotAt(p.match, t)
    return {
      t,
      name: p.match.audience?.[t] ?? (pilot ? botTitle(pilot) : 'Bạn'),
      level: p.online ? 'PvP' : pilot && !p.match.trial ? levelNames[pilot.difficulty] : '',
    }
  }),
)
const replayHint = computed(() =>
  p.duel.frame
    ? 'Có thể xem lại sau khi phát xong nước này'
    : !p.duel.last.length
      ? 'Chưa có nước để xem lại'
      : 'Xem lại nước vừa rồi',
)
</script>
<template>
  <div class="match-options">
    <div class="opt-duel">
      <div v-for="{ t, name, level } in teams" :key="t" class="opt-side">
        <span class="opt-flag">{{ sides[t] }}</span>
        <div>
          <strong :title="name">{{ name }}</strong>
          <div class="opt-seals" :aria-label="duel.state.seals[t] + ' Ấn'">
            <Seal v-for="n in 3" :key="n" :on="n <= duel.state.seals[t]" />
            <small v-if="level">{{ level }}</small>
          </div>
        </div>
      </div>
      <div class="opt-turn">
        <small>Lượt</small>
        <b>{{ duel.state.turn }}</b>
      </div>
    </div>
    <div class="opt-columns">
      <section class="opt-settings" aria-label="Thiết lập">
        <div class="opt-setting">
          <span>
            <Icon name="pace" :size="20" />
            Tốc độ
          </span>
          <div role="group" class="opt-speed" aria-label="Tốc độ diễn biến">
            <button
              v-for="speed in playSpeeds"
              :key="speed"
              :aria-pressed="duel.speed === speed"
              @click="duel.setSpeed(speed)"
            >
              ×{{ String(speed).replace('.', ',') }}
            </button>
          </div>
        </div>
        <button
          class="opt-setting"
          role="switch"
          aria-label="Âm thanh"
          :aria-checked="!duel.silent"
          @click="duel.audioToggle"
        >
          <span>
            <Icon :name="duel.silent ? 'mute' : 'volume'" :size="20" />
            Âm thanh
          </span>
          <span class="opt-switch">
            {{ duel.silent ? 'Tắt' : 'Bật' }}
            <i></i>
          </span>
        </button>
        <button
          class="opt-setting"
          role="switch"
          aria-label="Hiệu ứng nhẹ"
          :aria-checked="duel.lite"
          @click="duel.toggleLite"
        >
          <span>
            <Icon name="light" :size="20" />
            Hiệu ứng nhẹ
          </span>
          <span class="opt-switch">
            {{ duel.lite ? 'Bật' : 'Tắt' }}
            <i></i>
          </span>
        </button>
        <AdvisorToggle v-if="!match.audience && !match.nearBot" />
      </section>
      <section class="opt-shortcuts" aria-label="Tiện ích">
        <button
          :disabled="!!duel.frame || !duel.last.length"
          aria-label="Xem lại nước vừa rồi"
          :title="replayHint"
          @click="$emit('replay')"
        >
          <Icon name="history" :size="23" />
          Xem lại
        </button>
        <FullscreenButton labelled @done="$emit('fullscreen')" />
        <button @click="$emit('help')">
          <Relic name="rules" />
          Cách chơi
        </button>
        <button v-if="match.audience" @click="online?.lobby()">
          <Icon name="depart" />
          Rời khán đài
        </button>
        <button v-else-if="match.nearBot" :aria-pressed="publicOnly" @click="$emit('view')">
          <Icon :name="publicOnly ? 'eye' : 'hide'" :size="23" />
          {{ publicOnly ? 'Xem cả tám quân' : 'Chỉ xem thông tin công khai' }}
        </button>
      </section>
    </div>
    <button class="opt-court" @click="$emit('court')">
      <Icon name="peaks" :size="21" />
      Đổi sang sân {{ palace ? 'cổ điển' : 'Vân Hải' }}
      <Icon name="more" :size="16" />
    </button>
    <template v-if="online && match.audience">
      <p class="net-summary">
        Khán đài · {{ online.room.value?.code }} · {{ online.social.value.count }} người xem. Chỉ
        hiển thị quân đã lộ. Tạm dừng và xem lại chỉ ảnh hưởng thiết bị này.
      </p>
      <button class="opt-court" @click="$emit('hold')">
        <Icon :name="duel.pause ? 'resume' : 'hold'" />
        {{ duel.pause ? 'Tiếp tục' : 'Tạm dừng' }}
      </button>
    </template>
    <template v-else-if="online">
      <p class="net-summary">
        Mã xem {{ online.room.value?.code }} ·
        {{ online.peer.value ? 'Đối thủ đã kết nối' : 'Đang chờ kết nối' }}. Rời sân vẫn giữ ghế
        trên trình duyệt này.
      </p>
      <footer class="opt-exit">
        <button class="opt-leave" @click="online.lobby()">
          <Icon name="depart" />
          Rời sân
        </button>
        <template v-if="duel.state.won < 0">
          <button
            :disabled="
              !!duel.frame || !!duel.state.ask || !!duel.state.drawWindow || online.busy.value
            "
            @click="$emit('draw')"
          >
            <Icon name="compare" />
            {{ online.battle.value?.offered === match.me ? 'Rút lời hòa' : 'Đề nghị hòa' }}
          </button>
          <button class="danger" @click="$emit('resign')">
            <Icon name="king" />
            Nhận thua
          </button>
        </template>
        <button class="opt-hold" @click="$emit('hold')">
          <Icon :name="duel.pause ? 'resume' : 'hold'" />
          {{ duel.pause ? 'Tiếp tục' : 'Tạm dừng' }}
        </button>
      </footer>
    </template>
    <footer v-else-if="match.trial" class="opt-exit">
      <button class="opt-leave" @click="$emit('prepare')">
        <Icon name="back" />
        Về bản đồ
      </button>
      <button class="opt-hold" @click="$emit('hold')">
        <Icon :name="duel.pause ? 'resume' : 'hold'" />
        {{ duel.pause ? 'Tiếp tục' : 'Tạm dừng' }}
      </button>
    </footer>
    <footer v-else class="opt-exit">
      <button class="opt-leave" @click="go('home')">
        <Icon name="depart" />
        Rời sân
      </button>
      <button @click="$emit('prepare')">
        <Icon :name="match.nearBot ? 'mix' : 'plus'" />
        {{ match.nearBot ? 'Đổi cặp đấu' : 'Ván mới' }}
      </button>
      <button v-if="!match.nearBot" @click="spectate">
        <Icon name="eye" />
        Máy đấu máy
      </button>
      <button v-else @click="go('duel')">
        <Icon name="duel" />
        Đấu với máy
      </button>
      <button class="opt-hold" @click="$emit('hold')">
        <Icon :name="duel.pause ? 'resume' : 'hold'" />
        {{ duel.pause ? 'Tiếp tục' : 'Tạm dừng' }}
      </button>
    </footer>
  </div>
</template>
