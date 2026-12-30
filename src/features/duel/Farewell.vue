<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, useId } from 'vue'
import { label, inks, sides } from '../../domain/catalog'
import Icon from '../../ui/Icon.vue'

const p = defineProps<{
  own: boolean
  lane: number
  turn: number
  lite: boolean
  actor?: number
  watching?: boolean
  online?: boolean
}>()
const auto = p.actor !== undefined
const from = p.online ? 'Đối thủ' : auto && p.watching ? 'Máy ' + sides[p.actor!] : 'Máy'
const to = auto && p.watching ? 'phe ' + sides[p.lane >> 2] : 'của bạn'
const emit = defineEmits<{ send: []; back: [] }>()
const id = useId(),
  pane = ref<HTMLDialogElement>()
onMounted(() => {
  if (!auto) pane.value?.showModal()
})
onBeforeUnmount(() => {
  if (!auto) pane.value?.close()
})
</script>
<template>
  <Teleport to="body" :disabled="auto">
    <component
      :is="auto ? 'div' : 'dialog'"
      :role="auto ? 'status' : undefined"
      ref="pane"
      :class="[{ own, lite }, auto ? 'auto-farewell' : 'farewell']"
      :aria-labelledby="id"
      :aria-describedby="auto ? undefined : id + '-why'"
      @cancel.prevent="emit('back')"
    >
      <div class="last-sky" aria-hidden="true">
        <div class="last-moon"></div>
        <svg viewBox="0 0 480 158" preserveAspectRatio="xMidYMax slice" fill="none">
          <path
            d="M0 26 48 58 71 51 110 91 129 72 171 110 207 97 246 121 275 112 313 85 338 98 366 64 390 78 425 40 480 73V158H0Z"
            fill="currentColor"
            opacity=".21"
          />
          <path
            fill="#15253a"
            d="m0 46 47 20 41 40 13-11 51 22 28-9 40 19h48l40-17 12 8 60-29 27 8 73-44v105H0Z"
          />
          <path
            fill="currentColor"
            opacity=".55"
            d="M21 38h79l14-3h17l8 3h36l-45 2H68zm264 21h73l10-4h15l9 4h77l-58 2H301ZM142 124h190l-52 3h-90zm43 7h98l-26 3h-49zm20 8h82l-30 3h-36z"
          />
          <g stroke="currentColor" stroke-linecap="round" stroke-width="1.4">
            <path
              d="M118 56q9-1 14 5 3-7 13-8m-7 19q8-1 11 3 3-5 9-6m162-37q7-2 11 4 4-7 13-6M309 44q6 0 9 3 2-5 7-6"
            />
          </g>
          <g fill="#081326">
            <path
              d="M0 56 49 97 79 88 101 105 124 100 166 132 233 158H0ZM480 68 434 88 417 83 391 105 359 98 319 132 265 158H480Z"
            />
            <path
              d="m0 101 165-2 20 6 15 8-20-2-4 12-8-4-9 21-7-14Q92 108 0 123ZM480 101l-165-2-20 6-15 8 20-2 4 12 8-4 9 21 7-14q60-18 152-3Z"
            />
          </g>
          <g stroke="currentColor" stroke-width="1.6">
            <path
              d="M0 98h164l32 13M480 98H316l-32 13M170 96v-18m140 18v-18M0 89l170-3m140 0 170 3M137 97V83m206 14V83M92 97V83m296 14V83"
            />
            <path stroke-width="6" stroke-linecap="round" d="M170 74v3m140-3v3" />
          </g>
        </svg>
        <div class="last-crown">
          <i></i>
          <i></i>
        </div>
      </div>
      <div class="last-body">
        <div class="last-turn">
          Lượt {{ turn }}  ·  {{ auto ? from : own ? 'Vua của bạn' : 'Vua đối thủ' }}
        </div>
        <h2 :id="id">{{ auto && own ? 'Tự tiễn Vua' : 'Tiễn Vua' }}</h2>
        <div class="last-path">
          <i :style="{ background: inks[lane % 4] }"></i>
          {{ label(lane) }}
          <span>Ô 4</span>
          <Icon name="next" :size="15" />
          Vực
        </div>
        <p v-if="auto" class="auto-outcome">
          {{ own ? from + ' phải đẩy Vua của mình.' : from + ' đẩy Vua ' + to + '.' }}
          <b>Hết Ấn.</b>
        </p>
        <template v-else>
          <p :id="id + '-why'">
            Chỉ còn một nước đẩy. {{ own ? 'Bạn đã hết Ấn.' : 'Đối thủ đã hết Ấn.' }}
            <br />
            {{ own ? 'Đẩy Vua xuống Vực, bạn sẽ thua.' : 'Đẩy Vua xuống Vực, bạn sẽ thắng.' }}
          </p>
          <button class="last-send" @click.once="emit('send')">
            <Icon name="king" :size="21" />
            {{ own ? 'Tự tiễn Vua' : 'Tiễn Vua đối thủ' }}
          </button>
          <button class="last-back" @click="emit('back')">Xem lại sân</button>
        </template>
      </div>
    </component>
  </Teleport>
</template>
<style scoped>
body.in-match dialog.farewell[open] {
  --metal: #ffdc92;
  --zenith: #112a46;
  --horizon: #ad6836;
  overflow: auto;
  overscroll-behavior: contain;
  margin: auto;
  padding: 0;
  display: block;
  width: min(436px, 92vw);
  max-height: 92dvh;
  border: 1px solid var(--metal);
  border-radius: 18px;
  background: #081326;
  color: #fdf2d9;
  box-shadow:
    0 16px 50px #0009,
    inset 0 0 0 4px #081326,
    inset 0 0 0 5px #e8bb6647;
  text-align: center;
}
body.in-match dialog.farewell.own {
  --metal: #fcbba2;
  --zenith: #281b39;
  --horizon: #ab423a;
}
body.in-match dialog.farewell::backdrop {
  background: #020717b8;
  backdrop-filter: none;
}
.last-sky {
  overflow: hidden;
  isolation: isolate;
  position: relative;
  margin: 6px 6px 0;
  border-radius: 12px 12px 0 0;
  height: clamp(102px, 22dvh, 152px);
  color: var(--metal);
  background: linear-gradient(var(--zenith), var(--horizon) 80%, #081326);
}
.last-sky > svg,
.last-sky:after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.last-sky:after {
  content: '';
  background: linear-gradient(transparent 80%, #081326);
}
.last-moon,
.last-crown {
  position: absolute;
  top: 45%;
  left: 50%;
  translate: -50% -50%;
  height: 64%;
  aspect-ratio: 1;
}
.last-moon {
  border-radius: 50%;
  background: linear-gradient(165deg, #fffadd, var(--metal) 38%, transparent);
  box-shadow: 0 0 32px #ffbf7caa;
  outline: 1px solid var(--metal);
  outline-offset: 7px;
}
.last-crown {
  height: 50%;
  z-index: 1;
  background: #081b32;
  border-radius: 50%;
  border: 2px solid #ffe097;
  box-shadow:
    0 4px 8px #16112388,
    inset 0 0 0 3px #0a1728,
    inset 0 0 0 4px #cc9d58;
}
.last-crown i {
  position: absolute;
  inset: 12%;
  background: url('../../assets/fx-crest.svg') center/contain no-repeat;
}
.last-crown i + i {
  display: none;
}
.own .last-moon {
  background: linear-gradient(#ffbf9d, #d1564980);
}
.own .last-crown {
  background: #4e1927;
  border-color: #ffa881;
  rotate: -11deg;
}
.own .last-crown i:first-child {
  clip-path: polygon(0 0, 59% 0, 38% 50%, 54% 50%, 35% 100%, 0 100%);
  translate: -4% 3%;
}
.own .last-crown i + i {
  display: block;
  clip-path: polygon(59% 0, 100% 0, 100% 100%, 35% 100%, 54% 50%, 38% 50%);
  translate: 5% -3%;
}
.last-body {
  padding: 0 7% 14px;
  display: grid;
  justify-items: center;
  gap: 10px;
}
.last-turn {
  letter-spacing: 2px;
  text-transform: uppercase;
  font:
    700 11px/1.4 Nunito,
    sans-serif;
  color: var(--metal);
}
.last-body h2 {
  margin: 0;
  font: 700 clamp(35px, 6dvh, 51px) / 1.15 var(--serif);
  color: #fff1cb;
}
.last-path {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  color: var(--metal);
}
.last-path i {
  width: 10px;
  height: 10px;
  rotate: 45deg;
  border: 1px solid #fff7;
}
.last-path span {
  padding-left: 10px;
  color: #e3ebfd;
}
.last-body p {
  margin: 2px 0 8px;
  color: #d4dff0;
  font:
    400 clamp(14px, 3.8vw, 16px) / 1.5 Nunito,
    sans-serif;
}
button.last-send,
button.last-back {
  width: 100%;
  justify-content: center;
}
button.last-send {
  display: flex;
  gap: 9px;
  border: 1px solid #fff0b8;
  color: #301906;
  min-height: 50px;
  font-size: 17px;
  background: linear-gradient(#fff0b7, #f2bc61);
  box-shadow:
    0 3px #9b6126,
    inset 0 0 0 3px #ebad5344;
}
.own button.last-send {
  background: linear-gradient(#b04444, #792539);
  color: #fff3d7;
  border-color: #ffbc9f;
  box-shadow:
    0 3px #4c1420,
    inset 0 0 0 3px #ff98521c;
}
button.last-back {
  border: 0;
  background: transparent;
  box-shadow: none;
  color: #ccdcf1;
  min-height: 40px;
}
button.last-send:hover,
button.last-back:hover {
  filter: brightness(1.1);
  text-decoration: underline;
  text-underline-offset: 4px;
}
@media (prefers-reduced-motion: no-preference) {
  .farewell:not(.lite)[open] {
    animation: rise 0.34s ease-out;
  }
  .farewell:not(.lite) .last-crown {
    animation: unseal 0.64s ease-out;
  }
  .farewell.own:not(.lite) .last-crown {
    animation: crack 0.68s ease-out;
  }
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
}
@keyframes unseal {
  from {
    opacity: 0;
    scale: 0.3;
    rotate: -50deg;
  }
  70% {
    scale: 1.09;
    rotate: 4deg;
  }
}
@keyframes crack {
  from {
    opacity: 0;
    translate: -50% -80%;
    rotate: 4deg;
  }
  65% {
    translate: -50% -38%;
    rotate: -17deg;
  }
}
@media (max-height: 550px) {
  .last-sky {
    height: 81px;
  }
  .last-body {
    gap: 5px;
    padding-bottom: 6px;
  }
  .last-body h2 {
    font-size: 30px;
  }
  .last-body p {
    margin: 0;
    font-size: 14px;
  }
}
.auto-farewell {
  --metal: #ffdc92;
  --zenith: #112a46;
  --horizon: #ad6836;
  position: absolute;
  inset: 0;
  z-index: 29;
  pointer-events: none;
  margin: auto;
  width: min(396px, 88%);
  height: fit-content;
  border: 1px solid var(--metal);
  border-radius: 17px;
  background: #081326;
  color: #fdf2d9;
  box-shadow:
    0 8px 26px #02061caa,
    inset 0 0 0 4px #081326,
    inset 0 0 0 5px #e8bb6647;
  text-align: center;
}
.auto-farewell.own {
  --metal: #fcbba2;
  --zenith: #281b39;
  --horizon: #ab423a;
}
.auto-farewell .last-sky {
  height: clamp(74px, 15dvh, 125px);
}
.auto-farewell .last-body {
  padding: 0 12px 16px;
  gap: 6px;
}
.auto-farewell h2 {
  font-size: clamp(26px, 4.9dvh, 40px);
}
.auto-farewell p.auto-outcome {
  margin: 2px 0 0;
  font-size: clamp(13px, 3.6vw, 15px);
  text-wrap: balance;
}
.auto-outcome b {
  color: var(--metal);
  white-space: nowrap;
}
@media (max-height: 455px) {
  .auto-farewell {
    width: min(390px, 87%);
  }
  .auto-farewell .last-sky {
    display: none;
  }
  .auto-farewell .last-body {
    padding: 12px;
    gap: 4px;
  }
  .auto-farewell h2 {
    font-size: 23px;
  }
}
</style>
