<script setup lang="ts">
import { ref } from 'vue'
import { go, spectate } from '../domain/navigation'
import { read } from '../domain/storage'
import MainNav from '../ui/MainNav.vue'
import Relic from '../ui/Relic.vue'
import Icon from '../ui/Icon.vue'
import Banner from '../ui/Banner.vue'
const match = read<{ s?: { won: number; turn: number } } | null>('duel.v1', null)
const turn = match?.s?.won === -1 ? match.s.turn : 0
const menu = ref<HTMLElement>()
function step(event: KeyboardEvent) {
  if (!menu.value || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key))
    return
  const buttons = Array.from(menu.value.querySelectorAll('button'))
  const index = buttons.indexOf(event.target as HTMLButtonElement)
  if (index < 0 || event.altKey || event.metaKey || event.ctrlKey) return
  event.preventDefault()
  const backward = event.key === 'ArrowUp' || event.key === 'ArrowLeft'
  buttons[(index + buttons.length + (backward ? -1 : 1)) % buttons.length].focus()
}
</script>
<template>
  <Banner />
  <nav ref="menu" @keydown="step" id="nav" class="game-menu" aria-label="Sảnh chính">
    <div class="menu-core">
      <h1 class="wordmark" aria-label="Tiễn Vua">
        <svg viewBox="0 -16 540 218" aria-hidden="true">
          <defs>
            <linearGradient id="gold-title" x2="0" y2="1">
              <stop stop-color="#fffbd4" />
              <stop offset=".42" stop-color="#ffe4a3" />
              <stop offset=".68" stop-color="#ffcc69" />
              <stop offset="1" stop-color="#f8b052" />
            </linearGradient>
            <g id="cloud-wings" fill="none" stroke="#ffd77a" stroke-linejoin="round">
              <path
                d="M243 49Q198 12 155 26q38-4 64 18-40-21-83-8t-72-2q42 30 104 10 24-6 48 7"
                fill="#eaac55"
                stroke="none"
              />
              <path d="M89 57q26 8 67-4t60 2m-83 2q72 18 104-1" stroke-width="2" />
              <path d="M214 51q-15 3-12-8t18-2q11 10-6 10m7 6q8 9 19-4" stroke-width="3" />
            </g>
          </defs>
          <g transform="translate(0 -15)">
            <use href="#cloud-wings" />
            <use href="#cloud-wings" transform="translate(540 0)scale(-1 1)" />
            <path
              d="M242 19 259 32 270 6 281 32 298 19l-8 31q-20 5-40 0zm8 36q20 6 40 0l-2 6q-18 6-36 0Z"
              fill="url(#gold-title)"
              stroke="#754425"
              stroke-width="2"
            />
            <path d="m270 25 7 14-7 9-7-9Z" fill="#ae2d23" />
          </g>
          <g
            font-size="114"
            font-weight="700"
            text-anchor="middle"
            stroke-linejoin="round"
            paint-order="stroke"
            letter-spacing="-5"
          >
            <text
              x="270"
              y="169"
              stroke="#211422"
              stroke-width="13"
              textLength="492"
              lengthAdjust="spacingAndGlyphs"
            >
              Tiễn Vua
            </text>
            <text
              x="270"
              y="166"
              stroke="#854320"
              stroke-width="7"
              textLength="492"
              lengthAdjust="spacingAndGlyphs"
            >
              Tiễn Vua
            </text>
            <text
              x="270"
              y="162"
              fill="url(#gold-title)"
              stroke="#fff2c7"
              stroke-width="1.4"
              textLength="492"
              lengthAdjust="spacingAndGlyphs"
            >
              Tiễn Vua
            </text>
          </g>
          <path
            fill="#f7c674"
            d="m270 177 9 9-9 9-9-9Zm-14 9-17 4-168-4 168-3zm28 0 17-3 168 3-168 4z"
          />
        </svg>
      </h1>
      <div class="menu-duels">
        <button class="tablet sun-tablet" @click="go('pvp')">
          <Relic name="pvp" />
          <span>Đấu người</span>
        </button>
        <button class="tablet" @click="go('duel')">
          <Relic name="duel" />
          <span>
            {{ turn ? 'Vào lại trận' : 'Đấu máy' }}
            <small v-if="turn">Đấu máy · Lượt {{ turn }}</small>
          </span>
        </button>
        <button class="tablet" @click="go('learn')">
          <Relic name="learn" />
          <span>Học chơi</span>
        </button>
      </div>
      <div class="menu-side-trails">
        <button class="watch-match" @click="spectate">
          <Icon name="eye" :size="19" />
          Máy đấu máy
        </button>
        <button class="watch-match" @click="go('replays')">
          <Relic name="replays" />
          Tàng Ảnh Các
        </button>
      </div>
    </div>
    <MainNav />
  </nav>
</template>
<style scoped>
.menu-side-trails {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px 12px;
  width: 100%;
}
#nav .menu-side-trails .watch-match {
  font-size: clamp(13px, 1.2vw, 18px);
  margin: 0;
  padding: 4px 2px;
  min-height: 40px;
  white-space: nowrap;
}
.menu-side-trails .relic {
  width: 24px;
  height: 24px;
}
@media (orientation: landscape) and (max-height: 500px) {
  #nav .menu-side-trails .watch-match {
    min-height: 32px;
  }
}
</style>
