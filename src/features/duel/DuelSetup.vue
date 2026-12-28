<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { difficulties, defaultDifficulty, levelNames, levelHints } from '../../core/difficulty'
import { isProfile } from '../../core/strategies'
import { by, four, group, inks, colors, swatches } from '../../domain/catalog'
import { desk, exchange, mayMark } from '../../domain/desk'
import { go, say, show } from '../../domain/navigation'
import SecretColors from '../formation/SecretColors.vue'
import SealedLineups from '../formation/SealedLineups.vue'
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
import Modal from '../../ui/Modal.vue'
import TeamVault from '../formation/TeamVault.vue'
import type { SavedTeam } from '../../domain/types'
import { snapshot } from '../formation/savedTeams'
import SaveTeam from '../formation/SaveTeam.vue'
import TeamDraft from '../formation/TeamDraft.vue'
import TeamLaunch from '../formation/TeamLaunch.vue'
import { type Draft, remember, labelOf } from '../formation/formation'
import Crest from '../../ui/Crest.vue'
import DuelHelp from './DuelHelp.vue'
const props = defineProps<{ match: Match | null; fromDesk: boolean }>()
const emit = defineEmits<{ start: [x: Setup]; resume: [] }>()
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
const slot = ref<number>()
const blind = ref(true)
const hidden = ref(sealedBot(desk.pairs))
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
  window.scrollTo(0, 0)
}
function draw(first: 0 | 1) {
  if (!sealed.value || drawn.value) return
  sealed.value.me = first
  sealed.value.hues = shuffle(four)
  drawn.value = true
}
function restart() {
  hidden.value = sealedBot(desk.pairs)
  sealed.value = undefined
  drawn.value = false
}
const playable = (id: string) => Object.hasOwn(E.cards, id)
const x = reactive<Setup>({
  me: desk.seat === 1 ? 1 : 0,
  bot: 'XP',
  ids: list('LT'),
  hues: shuffle(four),
  difficulty: defaultDifficulty,
  origin: 'LT',
})
const rival = computed(() => (x.bot === 'custom' ? x.opponent : undefined))
const pick = ref(-1),
  confirming = ref(false)
function sideColors(t: number) {
  const h = shuffle(four)
  if (!mayMark(desk.seat, t)) return h
  const free = h.filter((c) => !desk.marks[t].includes(c))
  return desk.marks[t].map((c) => (c < 0 ? free.pop()! : c))
}
function apply(d: Draft) {
  if (!recognised(d.ids)) return
  x.ids = remember(d.ids.slice(), labelOf(d.ids))
  if (d.side !== undefined) x.hues = sideColors(d.side)
  x.origin = d.side === undefined ? 'custom' : 'side' + d.side
  slot.value = undefined
}
if (props.match && !props.fromDesk) {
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
} else if (recognised(desk.slots[x.me])) {
  x.ids = desk.slots[x.me].slice()
  x.hues = sideColors(x.me)
  x.origin = 'side' + x.me
} else if (props.fromDesk) say('Quân tự tạo chưa dùng được với máy. Chọn một đội đã có hiệu ứng.')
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
  <div class="between heading">
    <div>
      <h1>Đấu máy</h1>
      <p>
        {{
          blind
            ? 'Chốt đội kín, mở hai danh sách rồi bốc thăm thứ tự.'
            : 'Chủ động chọn đội của máy, phe và màu để luyện tập.'
        }}
      </p>
    </div>
    <button class="sm" v-if="match" @click="emit('resume')">Trở lại trận</button>
  </div>
  <div class="dd-enterbar">
    <button class="dd-icon" aria-label="Về trang chính" @click="go('home')">
      <Icon name="back" />
    </button>
    <h1>Đấu máy</h1>
    <button class="dd-icon" v-if="match" aria-label="Trở lại trận" @click="emit('resume')">
      <Icon name="duel" />
    </button>
    <i v-else></i>
  </div>
  <section v-if="sealed" class="dv-pick locked-game">
    <div class="box stack">
      <div class="between">
        <h2>Hai đội đã chốt</h2>
        <span class="chip">{{ levelNames[sealed.difficulty] }}</span>
      </div>
      <SealedLineups
        :teams="publicTeams"
        :names="['Bạn', 'Máy']"
        :first="drawn ? sealed.me : undefined"
        @draw="draw"
      />
      <small>
        {{ sealed.opponent?.name ?? group(sealed.bot).name }} ·
        {{ sealed.bot === 'custom' ? 'AI linh hoạt' : 'AI chuyên bộ' }}
      </small>
    </div>
    <div class="box stack dv-config">
      <template v-if="drawn">
        <div class="between">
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
        <h2>Gán màu sau khi bốc thăm</h2>
        <p>P thực hiện lượt đầu. Q chọn cầu P phải đẩy. Máy sẽ tự xếp màu kín.</p>
      </template>
      <button class="textbtn" @click="restart">Hủy cặp đấu và chọn mới</button>
    </div>
  </section>
  <section v-else class="dv-pick" :class="{ 'blind-game': blind }">
    <div>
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
      <div v-if="blind" class="sealed-bot">
        <div class="sealed-back" aria-hidden="true">
          <i v-for="n in 4" :key="n"><Icon name="lock" :size="20" /></i>
        </div>
        <div>
          <h2>Máy đã chốt đội</h2>
          <p>
            Máy rút kín từ ba bộ gốc và các đội chơi được trong Kho. Chốt đội của bạn để mở cả hai
            cùng lúc.
          </p>
        </div>
      </div>
      <template v-else>
        <div class="dd-enemy">Chọn đối thủ</div>
        <div class="dv-generals">
          <button
            v-for="c in decks"
            :key="c.id"
            class="dv-general"
            :class="c.style"
            :aria-pressed="x.bot === c.id"
            @click="isProfile(c.id) && (x.bot = c.id)"
          >
            <Crest :kind="c.style" />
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
      <div class="dv-levels" role="group" aria-label="Độ khó của máy">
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
    </div>
    <div class="box stack dv-config">
      <div class="between config-tools">
        <h2>Đội của bạn</h2>
        <div class="row tight">
          <SaveTeam :ids="x.ids" />
          <button class="sm open-vault" @click="vault = 'player'">
            <Icon name="decks" />
            Kho đội
          </button>
        </div>
      </div>
      <TeamLaunch label="Xếp đội của bạn" :ids="x.ids" @click="slot = -1" />
      <div>
        <div v-for="(id, k) in x.ids" :key="k" class="dv-player-row">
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
            :aria-label="'Đổi ID ' + (k + 1) + ' · ' + by(id).name"
            @click="slot = k"
          >
            <span>
              {{ by(id).name }}
              <small>{{ by(id).role }}</small>
            </span>
            <Icon name="compare" :size="17" />
          </button>
          <button
            v-if="!blind"
            class="tv-hue"
            :style="{ '--hue': inks[x.hues[k]] }"
            @click="pick = k"
          >
            <i class="dot" :style="{ background: inks[x.hues[k]] }"></i>
            {{ colors[x.hues[k]] }}
          </button>
        </div>
        <small v-if="blind">
          Chạm số để tra chiêu, chạm tên để đổi quân. Gán màu sau khi bốc P/Q.
        </small>
        <small v-else>
          Chạm số để tra chiêu, tên để đổi quân, màu để đổi cầu. Máy chỉ biết danh sách quân và màu
          đã lộ.
        </small>
      </div>
      <button v-if="blind" class="primary dv-enter lock-roster" @click="lock">
        <Icon name="lock" />
        Chốt đội · {{ levelNames[x.difficulty] }}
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
  <details class="dv-help">
    <summary>Cách đánh với máy</summary>
    <DuelHelp />
  </details>
  <TeamVault
    v-if="vault"
    :playable="playable"
    :current="vault === 'bot' ? rival?.ids : x.ids"
    :opponent="vault === 'bot'"
    :current-name="vault === 'bot' ? rival?.name : undefined"
    @close="vault = false"
    @use="useTeam"
  />
  <TeamDraft
    v-if="slot !== undefined"
    :slot="slot"
    :ids="x.ids"
    context="Đấu máy"
    :playable="playable"
    @cancel="slot = undefined"
    @apply="apply"
  />
  <Modal v-if="pick >= 0" :title="'Màu bí mật · ID ' + (pick + 1)" @close="pick = -1">
    <p>Chọn cầu cho {{ by(x.ids[pick]).name }}. Hai quân đổi màu cho nhau.</p>
    <div class="tv-options">
      <button
        class="tv-option"
        v-for="c in swatches"
        :key="c"
        :class="{ 'tv-picked': x.hues[pick] === c }"
        @click="
          () => {
            exchange(x.hues, pick, x.hues.indexOf(c))
            pick = -1
          }
        "
      >
        <i class="dot" :style="{ background: inks[c] }"></i>
        {{ colors[c] }}
      </button>
    </div>
  </Modal>
  <Modal v-if="confirming && match" title="Bắt đầu trận mới?" @close="confirming = false">
    <p>Thay trận lượt {{ match.s.turn }} bằng trận mới? Ghép đội và Bàn ghi vẫn giữ nguyên.</p>
    <div class="between">
      <button @click="confirming = false">Hủy</button>
      <button class="primary" @click="begin">Thay trận</button>
    </div>
  </Modal>
</template>

<style scoped>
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
@media (max-width: 805px) {
  .choose-format {
    margin-bottom: 8px;
  }
  .sealed-bot {
    display: flex;
    gap: 12px;
    text-align: left;
    padding: 3px 4px 5px;
  }
  .sealed-bot h2 {
    font-size: 17px;
  }
  .sealed-bot p {
    font-size: 13px;
    line-height: 1.35;
    margin-top: 3px;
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
