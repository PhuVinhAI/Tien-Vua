<script setup lang="ts">
import AdvisorToggle from './AdvisorToggle.vue'
import Insignia from '../../ui/Insignia.vue'
import { scrollStage } from '../../domain/navigation'
import { useScreenFlag } from './useCourt'
useScreenFlag('in-lobby')
import { computed, reactive, ref } from 'vue'
import { difficulties, defaultDifficulty, levelNames, levelHints } from '../../core/difficulty'
import { isProfile } from '../../core/strategies'
import { by, four, group, colors, swatches } from '../../domain/catalog'
import { desk, exchange } from '../../domain/desk'
import { say, show, spectate, manageTeams, teamReturn } from '../../domain/navigation'
import SecretColors from '../formation/SecretColors.vue'
import SealedLineups from '../formation/SealedLineups.vue'
import BridgeColorButton from '../formation/BridgeColorButton.vue'
import OpposingLineup from '../formation/OpposingLineup.vue'
import type { TrialEncounter } from '../../core/trials/encounters'
import {
  sealedBot,
  decks,
  E,
  list,
  recognised,
  shuffle,
  savedOpponent,
  type Setup,
  type Match,
} from './match'
import Icon from '../../ui/Icon.vue'
import Relic from '../../ui/Relic.vue'
import VanHaiMark from '../../ui/VanHaiMark.vue'
import Modal from '../../ui/Modal.vue'
import TeamVault from '../formation/TeamVault.vue'
import type { SavedTeam } from '../../domain/types'
import { snapshot } from '../formation/savedTeams'
import TeamLaunch from '../formation/TeamLaunch.vue'
import { remember } from '../formation/formation'
const props = defineProps<{ match: Match | null; requested?: SavedTeam; trial?: TrialEncounter }>()
const emit = defineEmits<{ start: [x: Setup]; resume: []; exit: [] }>()
const trial = props.trial
const trialOpponent = trial
  ? { bot: 'custom' as const, opponent: { name: trial.opponent, ids: [...trial.team] } }
  : undefined
const vault = ref<false | 'player' | 'bot'>(false)
function useTeam(team: SavedTeam) {
  if (!recognised(team.ids)) return
  if (vault.value === 'bot') {
    x.opponent = snapshot(team)
    x.bot = 'custom'
    vault.value = false
    return
  }
  x.ids = remember(team.ids.slice(), team.name)
  x.origin = 'custom'
  vault.value = false
  say('Đã chọn ' + team.name + '.')
}
function openTeams() {
  manageTeams(useTeam, trial?.title)
}
const blind = ref(true)
const formatTip = computed(() =>
  blind.value
    ? 'Chốt đội kín, mở hai danh sách rồi bốc thăm thứ tự.'
    : 'Chủ động chọn đội của máy, phe và màu để luyện tập.',
)
const hidden = ref(trialOpponent ?? sealedBot(desk.pairs))
const sealed = ref<Setup>()
const drawn = ref(false)
const publicTeams = computed(() => {
  const y = sealed.value
  return y ? [y.ids, y.bot === 'custom' ? y.opponent!.ids : list(y.bot)] : []
})
function lock() {
  if (sealed.value || !recognised(x.ids)) return
  const opponent = hidden.value
  sealed.value = {
    ...x,
    blind: true,
    bot: opponent.bot,
    opponent: opponent.opponent,
    ids: x.ids.slice(),
    hues: [],
  }
  drawn.value = false
  scrollStage()
}
function draw(first: 0 | 1) {
  if (!sealed.value || drawn.value) return
  sealed.value.me = first
  sealed.value.hues = shuffle(four)
  drawn.value = true
}
function restart() {
  hidden.value = trialOpponent ?? sealedBot(desk.pairs)
  sealed.value = undefined
  drawn.value = false
  if (trial) scrollStage()
}
const playable = (id: string) => Object.hasOwn(E.cards, id)
const x = reactive<Setup>({
  me: 0,
  bot: 'XP',
  ids: list('XP'),
  hues: shuffle(four),
  difficulty: trial?.difficulty ?? defaultDifficulty,
  origin: 'XP',
})
const rival = computed(() => (x.bot === 'custom' ? x.opponent : undefined))
const pick = ref(-1),
  confirming = ref(false)
function changeColor(color: number) {
  exchange(x.hues, pick.value, x.hues.indexOf(color))
  pick.value = -1
}
if (props.requested) useTeam(props.requested)
else if (props.match) {
  const { me, s, bot } = props.match
  Object.assign(x, {
    me,
    bot,
    opponent: savedOpponent(props.match),
    ids: s.teams[me].slice(),
    hues: s.teams[me].map((id) => E.indices[me].find((i) => s.men[i].id === id)! % 4),
    difficulty: defaultDifficulty,
    origin: 'custom',
  })
}
function begin() {
  if (blind.value && (!sealed.value || !drawn.value)) return
  if (props.match && props.match.s.won < 0 && !confirming.value) {
    confirming.value = true
    return
  }
  emit('start', JSON.parse(JSON.stringify(sealed.value ?? x)) as Setup)
}
</script>
<template>
  <div v-if="trial" class="between heading duel-intro trial-intro">
    <div class="trial-title">
      <Relic name="trials" />
      <h2>{{ trial.title }}</h2>
    </div>
    <button class="sm resume-duel" aria-label="Về bản đồ" @click="emit('exit')">
      <Icon name="back" />
      Về bản đồ
    </button>
  </div>
  <div v-else class="between heading duel-intro">
    <div>
      <p>{{ formatTip }}</p>
    </div>
    <button v-if="match" class="sm resume-duel" aria-label="Trở lại trận" @click="emit('resume')">
      <Icon name="duel" />
      Trở lại trận
    </button>
  </div>
  <section v-if="sealed" class="dv-pick locked-game">
    <div class="box stack sealed-roster-panel">
      <div class="sealed-stage-head">
        <Relic name="teams" />
        <h2>Hai đội đã chốt</h2>
        <span
          v-if="!trial"
          class="lineup-difficulty van-hai-plaque"
          :aria-label="'Độ khó ' + levelNames[sealed.difficulty]"
        >
          {{ levelNames[sealed.difficulty] }}
        </span>
      </div>
      <SealedLineups
        :teams="publicTeams"
        :names="['Bạn', trial?.opponent ?? 'Máy']"
        :first="drawn ? sealed.me : undefined"
        @draw="draw"
      />
      <small v-if="!trial" class="sealed-opponent">
        {{ sealed.opponent?.name ?? group(sealed.bot).name }} ·
        {{ sealed.bot === 'custom' ? 'AI linh hoạt' : 'AI chuyên bộ' }}
      </small>
    </div>
    <div class="box stack dv-config sealed-color-panel">
      <template v-if="drawn">
        <div class="sealed-stage-head">
          <Relic name="roster" />
          <h2>Màu kín của bạn</h2>
          <button class="sm" @click="sealed.hues = shuffle(four)">
            <Icon name="mix" />
            Trộn màu
          </button>
        </div>
        <SecretColors :ids="sealed.ids" :hues="sealed.hues" @change="sealed.hues = $event" />
        <button class="primary dv-enter" @click="begin">
          Vào trận · Phe {{ sealed.me ? 'Q' : 'P' }}
          <Icon name="next" />
        </button>
      </template>
      <template v-else>
        <div class="sealed-stage-head">
          <Relic name="roster" />
          <h2>Gán màu sau khi bốc thăm</h2>
        </div>
        <div class="sealed-color-scene" aria-hidden="true">
          <VanHaiMark kind="lock" />
        </div>
        <dl class="opening-roles">
          <div v-for="side in ['P', 'Q']" :key="side" :data-team="side">
            <dt class="van-hai-seat">
              <VanHaiMark kind="seat" />
              {{ side }}
            </dt>
            <dd>{{ side === 'P' ? 'Đi lượt đầu' : 'Chọn cầu P phải đẩy' }}</dd>
          </div>
        </dl>
        <p class="sealed-color-note">Máy tự xếp màu kín.</p>
      </template>
      <button type="button" class="textbtn sealed-reset" @click="restart">
        <Icon name="back" :size="17" />
        {{ trial ? 'Chọn lại đội' : 'Hủy cặp đấu và chọn mới' }}
      </button>
    </div>
  </section>
  <section v-else class="dv-pick" :class="{ 'blind-game': blind, 'trial-pick': trial }">
    <div>
      <OpposingLineup
        v-if="trial"
        :ids="trial.team"
        :title="trial.opponent"
        heading-id="trial-opponent-title"
      >
        {{ trial.hint }}
      </OpposingLineup>
      <div v-else class="mode-row">
        <div class="tv-tabs choose-format" role="group" aria-label="Cách chọn đội">
          <button
            class="tv-tab"
            :class="{ chosen: blind }"
            :aria-pressed="blind"
            @click="blind = true"
          >
            <Icon name="lock" />
            Chọn kín
          </button>
          <button
            class="tv-tab"
            :class="{ chosen: !blind }"
            :aria-pressed="!blind"
            @click="blind = false"
          >
            Đấu tập
          </button>
        </div>
        <button class="spectate-link" @click="spectate">
          <Icon name="eye" :size="17" />
          Máy đấu máy
        </button>
      </div>
      <div v-if="!trial && blind" class="sealed-bot">
        <div class="sealed-back" aria-hidden="true">
          <i v-for="n in 4" :key="n"><Icon name="lock" :size="20" /></i>
        </div>
        <div>
          <h2>Máy đã chốt đội</h2>
          <p>
            Máy rút kín từ các bộ chính thức và các đội chơi được trong Kho. Chốt đội của bạn để mở
            cả hai cùng lúc.
          </p>
        </div>
      </div>
      <template v-else-if="!trial">
        <div class="dd-enemy">Chọn đối thủ</div>
        <div class="dv-generals">
          <button
            v-for="c in decks"
            :key="c.id"
            class="dv-general"
            :class="c.style"
            :data-deck="c.id"
            :aria-pressed="x.bot === c.id"
            @click="isProfile(c.id) && (x.bot = c.id)"
          >
            <Insignia :id="c.members[0].id" king />
            <span>
              <span class="between">
                <strong>{{ c.name }}</strong>
                <Icon name="check" v-if="x.bot === c.id" />
              </span>
              <b>{{ c.members[0].name }}</b>
              <small>
                {{
                  c.members
                    .slice(1)
                    .map((m) => m.name)
                    .join(' · ')
                }}
              </small>
            </span>
          </button>
        </div>
        <button
          class="bot-vault"
          :aria-pressed="!!rival"
          aria-haspopup="dialog"
          :aria-label="rival ? 'Đổi đội cho máy · ' + rival.name : 'Chọn từ Kho đội cho máy'"
          @click="vault = 'bot'"
        >
          <Icon :name="rival ? 'check' : 'decks'" :size="25" />
          <span>
            <strong>{{ rival?.name ?? 'Chọn từ Kho đội' }}</strong>
            <small v-if="!rival">Máy phối chiêu theo bốn quân bạn chọn.</small>
            <small v-else>AI linh hoạt · Tự trộn màu khi vào trận</small>
          </span>
          <b v-if="rival">Đổi đội</b>
          <Icon name="next" :size="18" />
        </button>
        <div v-if="rival" class="bot-lineup" aria-label="Quân của máy" aria-live="polite">
          <button
            v-for="(id, k) in rival.ids"
            :key="id"
            @click="show('card', id)"
            :aria-label="'Xem chiêu của máy · ' + by(id).name"
          >
            <b>{{ k + 1 }}</b>
            <span>{{ by(id).name }}</span>
            <Icon name="rules" :size="15" />
          </button>
        </div>
      </template>
      <div v-if="!trial" class="dv-levels" role="group" aria-label="Độ khó của máy">
        <span class="dv-level-title">Độ khó</span>
        <div class="dv-level-pick">
          <button
            v-for="(level, n) in difficulties"
            :key="level"
            type="button"
            :aria-pressed="x.difficulty === level"
            @click="x.difficulty = level"
          >
            <svg viewBox="0 0 20 16" aria-hidden="true" width="20" height="16">
              <path
                v-for="i in 3"
                :key="i"
                :d="'M' + (i * 6 - 2) + ' 14 V' + (15 - i * 4)"
                stroke="currentColor"
                stroke-width="3.7"
                stroke-linecap="round"
                :opacity="i <= n + 1 ? 1 : 0.21"
              />
            </svg>
            {{ levelNames[level] }}
          </button>
        </div>
        <small aria-live="polite">{{ levelHints[x.difficulty] }}</small>
      </div>
      <AdvisorToggle v-if="!trial" />
    </div>
    <div class="box stack dv-config">
      <div class="between config-tools">
        <h2>Đội của bạn</h2>
        <div class="row tight">
          <button class="sm manage-roster" @click="openTeams">
            <Icon name="decks" />
            Quản lý đội hình
          </button>
        </div>
      </div>
      <TeamLaunch label="Chọn đội của bạn" :ids="x.ids" @click="vault = 'player'" />
      <div class="war-band">
        <div
          v-for="(id, k) in x.ids"
          :key="k"
          class="dv-player-row"
          :class="group(by(id).set).style"
        >
          <button
            class="tv-id"
            :class="group(by(id).set).style"
            :aria-label="'Xem chiêu ' + by(id).name"
            @click="show('card', id)"
          >
            <span class="number">{{ k + 1 }}</span>
          </button>
          <button
            class="duel-change"
            :aria-label="'Xem hồ sơ ID ' + (k + 1) + ' · ' + by(id).name"
            @click="show('card', id)"
          >
            <Insignia :id="id" :king="by(id).king" :class="group(by(id).set).style" />
            <span>
              {{ by(id).name }}
              <small>{{ by(id).role }}</small>
            </span>
            <Icon name="more" :size="17" />
          </button>
          <BridgeColorButton
            v-if="!blind"
            class="tv-hue"
            :color="x.hues[k]"
            :aria-label="'Màu của ' + by(id).name + ' · ' + colors[x.hues[k]]"
            aria-haspopup="dialog"
            @click="pick = k"
          />
        </div>
        <small v-if="blind">Chạm quân để tra chiêu. Gán màu sau khi bốc P/Q.</small>
        <small v-else>
          Chạm quân để tra chiêu, chạm màu để đổi cầu. Máy chỉ biết danh sách quân và màu đã lộ.
        </small>
      </div>
      <button v-if="blind" class="primary dv-enter lock-roster" @click="lock">
        <Icon name="lock" />
        {{ trial ? 'Chốt đội' : 'Chốt đội · ' + levelNames[x.difficulty] }}
      </button>
      <template v-else>
        <div class="between">
          <div class="row tight">
            <button
              v-for="(n, t) in ['Đi trước · P', 'Đi sau · Q']"
              :key="t"
              class="sm"
              :class="{ chosen: x.me === t }"
              :aria-pressed="x.me === t"
              @click="x.me = t === 1 ? 1 : 0"
            >
              {{ n }}
            </button>
          </div>
          <button class="sm" @click="x.hues = shuffle(four)">
            <Icon name="mix" :size="15" />
            Trộn màu
          </button>
        </div>
        <button class="primary dv-enter" @click="begin">
          Vào trận ·
          <span>{{ rival?.name ?? group(x.bot).name }}</span>
          · {{ levelNames[x.difficulty] }}
          <Icon name="next" />
        </button>
      </template>
    </div>
  </section>
  <TeamVault
    v-if="vault && !teamReturn"
    :playable="playable"
    :current="vault === 'bot' ? rival?.ids : x.ids"
    :opponent="vault === 'bot'"
    :current-name="vault === 'bot' ? rival?.name : undefined"
    @close="vault = false"
    @use="useTeam"
    @manage="openTeams"
  />
  <Modal v-if="pick >= 0" :title="'Màu bí mật · ID ' + (pick + 1)" @close="pick = -1">
    <p>Chọn cầu cho {{ by(x.ids[pick]).name }}. Hai quân đổi màu cho nhau.</p>
    <div class="bridge-color-options" role="group" aria-label="Chọn màu cầu">
      <BridgeColorButton
        v-for="c in swatches"
        :key="c"
        :color="c"
        :aria-pressed="x.hues[pick] === c"
        @click="changeColor(c)"
      />
    </div>
  </Modal>
  <Modal v-if="confirming && match" title="Bắt đầu trận mới?" @close="confirming = false">
    <p>Thay trận lượt {{ match.s.turn }} bằng trận mới? Các đội đã lưu vẫn giữ nguyên.</p>
    <div class="between">
      <button @click="confirming = false">Hủy</button>
      <button class="primary" @click="begin">Thay trận</button>
    </div>
  </Modal>
</template>

<style scoped>
#app #main .trial-intro {
  margin-bottom: clamp(9px, 1.55vh, 15px);
}
#app #main .trial-intro .trial-title {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.trial-title .relic {
  flex: none;
  width: clamp(28px, 3vw, 38px);
  height: auto;
}
.trial-title h2 {
  color: #ffe2a6;
  font-size: clamp(17px, 2.2vw, 28px);
  line-height: 1.15;
  margin: 0;
}
#app #main .trial-intro > button {
  min-height: 44px;
}
#app #main .trial-intro + .dv-pick {
  margin-top: 0;
}
@media (max-width: 805px) {
  #app #main .trial-pick > :first-child {
    order: 1;
  }
}
@media (max-width: 375px) {
  #app #main .trial-intro > button {
    padding-inline: 8px;
    font-size: 12px;
  }
}
.bridge-color-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(6px, 1.6vw, 12px);
}
.bridge-color-options > button {
  min-height: 60px;
}
.mode-row {
  display: flex;
  align-items: stretch;
  gap: 10px;
  margin-bottom: 16px;
}
.mode-row .choose-format {
  flex: 2;
  margin: 0;
}
.mode-row .spectate-link {
  flex: 1;
  gap: 6px;
  background: var(--paper);
  color: var(--accent);
  border-color: var(--accent);
  font-weight: 800;
  white-space: nowrap;
  padding: 6px;
}
@media (max-width: 520px) {
  .mode-row {
    gap: 8px;
    margin-bottom: 14px;
  }
  .mode-row button {
    padding-inline: 6px;
    font-size: clamp(12px, 3.55vw, 15px);
    gap: 3px;
  }
  .mode-row .ic {
    display: none;
  }
}

.choose-format {
  display: flex;
  margin: 0 0 14px;
  gap: 4px;
}
.choose-format button {
  flex: 1;
  min-height: 44px;
}
.dv-pick.blind-game .dv-player-row {
  grid-template-columns: 42px minmax(0, 1fr);
}
.sealed-bot {
  text-align: center;
  display: grid;
  gap: 18px;
  justify-items: center;
  padding: 18px 12px;
}
.sealed-bot p {
  max-width: 38ch;
  margin: 8px 0 0;
  color: var(--soft);
  line-height: 1.5;
}
.sealed-back {
  display: flex;
  gap: 6px;
}
.sealed-back i {
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #224a48, #102d30);
  color: #fae0a9;
  border-radius: 9px;
  border: 1px solid #bda072;
  width: 50px;
  aspect-ratio: 5/7;
  box-shadow:
    inset 0 0 0 4px #173333,
    inset 0 0 0 5px #ab915a;
}
.locked-game {
  align-items: start;
}
.sealed-stage-head {
  display: flex;
  align-items: center;
  gap: clamp(5px, 1vw, 12px);
}
.sealed-stage-head .relic {
  flex: none;
  width: clamp(25px, 3vw, 39px);
  height: auto;
}
.sealed-stage-head h2 {
  flex: 1;
  min-width: 0;
  margin: 0;
  color: #ffe5ae;
  font: 700 clamp(17px, 1.8vw, 27px) / 1.18 var(--serif);
  text-wrap: balance;
}
.lineup-difficulty {
  flex: none;
  padding: 4px 14px;
  color: #ffe9ba;
  font-size: clamp(12px, 1.15vw, 15px);
  font-weight: 800;
}
.sealed-opponent {
  margin: 0;
  color: #c5d8e8;
  overflow-wrap: anywhere;
}
.sealed-color-scene {
  display: grid;
  place-items: center;
  height: clamp(65px, 10dvh, 104px);
  background: #193752 url('../../assets/van-hai-opening.svg') center / cover no-repeat;
  border: 1px solid #a4875e;
  border-radius: 10px 4px;
  box-shadow: inset 0 0 0 2px #07162bd9;
}
.sealed-color-scene .van-hai-mark {
  --mark-stone: #284f60;
  width: clamp(38px, 5vw, 58px);
  height: auto;
  filter: drop-shadow(0 4px 5px #061429);
}
.opening-roles {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: clamp(6px, 1vw, 11px);
  margin: 0;
}
.opening-roles > div {
  display: flex;
  align-items: center;
  gap: clamp(5px, 0.8vw, 10px);
  padding: 6px clamp(5px, 1.1vw, 12px);
  border: 1px solid color-mix(in srgb, var(--badge) 45%, #b29268);
  border-radius: 8px 3px;
  background: linear-gradient(135deg, color-mix(in srgb, var(--badge) 22%, #0c1c31), #0c1c31);
}
.opening-roles dt {
  --mark-stone: color-mix(in srgb, var(--badge) 50%, #102339);
  width: clamp(24px, 2.9vw, 36px);
  flex: none;
  color: #fff1c6;
  font: 700 clamp(13px, 1.3vw, 19px) / 1 var(--serif);
}
.opening-roles dd {
  margin: 0;
  color: #fff1d6;
  font:
    700 clamp(12px, 1.18vw, 15px) / 1.3 Nunito,
    sans-serif;
}
.sealed-color-note {
  margin: 0;
  color: #c5d8e8;
  font-size: clamp(13px, 1.15vw, 15px);
}
.sealed-color-panel .sealed-reset {
  justify-self: stretch;
  justify-content: center;
  min-height: 44px;
  padding: 8px 2px 2px;
  border-radius: 0;
  border-top: 1px solid #d6ad6c4d;
  font-size: clamp(13px, 1.25vw, 16px);
}
@media (max-width: 805px) {
  .choose-format {
    margin-bottom: 8px;
  }
  .sealed-bot {
    display: flex;
    gap: 12px;
    text-align: left;
    padding: 9px 10px;
  }
  .sealed-bot h2 {
    font-size: 17px;
  }
  .sealed-bot p {
    font-size: 13px;
    line-height: 1.35;
    margin-top: 6px;
  }
  .sealed-back {
    gap: 0;
    padding-right: 8px;
  }
  .sealed-back i {
    width: 32px;
    margin-right: -19px;
    box-shadow: none;
  }
  .sealed-back i:last-child {
    margin: 0;
  }
  .dv-pick.blind-game .dv-player-row {
    grid-template-columns: 36px minmax(0, 1fr);
  }
}
</style>
