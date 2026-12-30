<script setup lang="ts">
import Insignia from '../../ui/Insignia.vue'
import { useScreenFlag } from './useCourt'
useScreenFlag('in-lobby')
import { computed, ref } from 'vue'
import { by, group, sides } from '../../domain/catalog'
import { desk } from '../../domain/desk'
import type { SavedTeam } from '../../domain/types'
import { go, show, manageTeams, teamReturn } from '../../domain/navigation'
import { difficulties, levelNames } from '../../core/difficulty'
import { profiles } from '../../core/strategies'
import { E, sealedBot, recognised, type Match } from './match'
import { lineup, pairingOf, type Seat, type Pairing } from './watch'
import { snapshot } from '../formation/savedTeams'
import TeamVault from '../formation/TeamVault.vue'
import Icon from '../../ui/Icon.vue'
import Crest from '../../ui/Crest.vue'
import Modal from '../../ui/Modal.vue'

const props = defineProps<{ match: Match | null }>()
const emit = defineEmits<{ start: [pair: Pairing]; resume: [] }>()
const pair = ref(pairingOf(props.match))
const selecting = ref<number>()
const confirm = ref(false)
const editing = ref(0)
const guide = ref(false)
function useTeam(team: SavedTeam) {
  if (selecting.value === undefined || !recognised(team.ids)) return
  const seat = pair.value[selecting.value]
  seat.bot = 'custom'
  seat.team = snapshot(team)
  selecting.value = undefined
}
const title = (seat: Seat) => (seat.bot === 'custom' ? seat.team!.name : group(seat.bot).name)
const lastTeams = computed(() => pairingOf(props.match).map(title).join(' · '))
const styleOf = (seat: Seat) => (seat.bot === 'custom' ? 'moon' : group(seat.bot).style)
function randomPair() {
  for (const seat of pair.value) {
    const draw = sealedBot(desk.pairs)
    seat.bot = draw.bot
    seat.team = draw.opponent
  }
}
function begin() {
  if (props.match?.s.won === -1 && !confirm.value) {
    confirm.value = true
    return
  }
  emit('start', pair.value)
}
</script>
<template>
  <div class="between heading watch-intro">
    <button class="sm watch-guide" aria-haspopup="dialog" @click="guide = true">
      <Icon name="learn" />
      Cách xem
    </button>
    <button class="sm resume-duel" @click="go('duel')">
      <Icon name="duel" />
      Đấu với máy
    </button>
  </div>
  <section class="dv-pick watch-pair" :data-editing="sides[editing]">
    <button v-if="match" class="watch-return" @click="emit('resume')">
      <Icon :name="match.s.won < 0 ? 'resume' : 'history'" />
      <span>{{ match.s.won < 0 ? 'Xem tiếp' : 'Xem lại kết quả' }} · Lượt {{ match.s.turn }}</span>
      <small>{{ lastTeams }}</small>
    </button>
    <div class="machine-switch" role="group" aria-label="Chỉnh máy">
      <button
        v-for="(seat, t) in pair"
        :key="t"
        type="button"
        :aria-pressed="editing === t"
        @click="editing = t"
      >
        <span>Máy {{ sides[t] }} · {{ levelNames[seat.difficulty] }}</span>
        <b>{{ title(seat) }}</b>
      </button>
    </div>
    <article
      v-for="(seat, t) in pair"
      :key="t"
      v-memo="[seat, seat.bot, seat.team, seat.difficulty]"
      class="machine"
      :data-seat="sides[t]"
    >
      <div class="watch-lead" :class="styleOf(seat)">
        <Crest :kind="seat.bot === 'custom' ? 'decks' : styleOf(seat)" />
        <div>
          <span>Máy {{ sides[t] }} · {{ t === 0 ? 'Đi trước' : 'Chọn màu mở màn' }}</span>
          <h2>{{ title(seat) }}</h2>
          <small>{{ seat.bot === 'custom' ? 'AI linh hoạt' : 'AI chuyên bộ' }}</small>
        </div>
        <span class="watch-letter" aria-hidden="true">{{ sides[t] }}</span>
      </div>
      <div class="watch-options">
        <div class="watch-teams" role="group" :aria-label="'Đội máy ' + sides[t]">
          <button
            v-for="id in profiles"
            :key="id"
            :aria-pressed="seat.bot === id"
            @click="seat.bot = id"
          >
            <Icon :name="group(id).style" />
            {{ group(id).name }}
          </button>
          <button
            class="watch-vault"
            :aria-pressed="seat.bot === 'custom'"
            aria-haspopup="dialog"
            @click="selecting = t"
          >
            <Icon name="decks" />
            Kho đội
          </button>
        </div>
        <div class="watch-roster">
          <button
            v-for="(id, k) in lineup(seat)"
            :key="id"
            @click="show('card', id)"
            :aria-label="'Xem chiêu ' + by(id).name"
          >
            <Insignia :id="id" :king="by(id).king" :class="group(by(id).set).style" />
            <b>{{ k + 1 }}</b>
            {{ by(id).name }}
          </button>
        </div>
        <div class="watch-level" role="group" :aria-label="'Độ khó máy ' + sides[t]">
          <strong>Độ khó</strong>
          <button
            v-for="(level, n) in difficulties"
            :key="level"
            :aria-pressed="seat.difficulty === level"
            @click="seat.difficulty = level"
          >
            <span class="meter" aria-hidden="true">
              <i v-for="k in 3" :key="k" :class="{ dim: k > n + 1 }"></i>
            </span>
            {{ levelNames[level] }}
          </button>
        </div>
      </div>
    </article>
    <div class="watch-foot">
      <button @click="pair = [pair[1], pair[0]]">
        <Icon name="compare" />
        Đổi phe
      </button>
      <button @click="randomPair">
        <Icon name="mix" />
        Bốc đội
      </button>
      <button @click="begin" class="primary dv-enter">
        <Icon name="resume" />
        Bắt đầu xem
      </button>
    </div>
  </section>
  <Modal v-if="guide" title="Máy đấu máy" @close="guide = false">
    <p>
      Chọn đội và độ khó cho từng máy. P đi trước, Q chọn màu mở màn. Đổi phe sẽ hoán đổi cả đội lẫn
      độ khó.
    </p>
    <p>
      Hai máy tự trộn màu. Chúng chỉ biết danh sách đội địch và thân phận đã lộ. Bạn có thể xem cả
      tám quân hoặc bật góc nhìn công khai trong Tùy chọn trận. Ván này được lưu riêng.
    </p>
  </Modal>
  <TeamVault
    v-if="selecting !== undefined && !teamReturn"
    opponent
    :playable="(id) => Object.hasOwn(E.cards, id)"
    :current="pair[selecting].bot === 'custom' ? pair[selecting].team?.ids : undefined"
    :current-name="pair[selecting].team?.name"
    @close="selecting = undefined"
    @use="useTeam"
    @manage="manageTeams(useTeam)"
  />
  <Modal v-if="confirm && match" title="Thay ván máy đang xem?" @close="confirm = false">
    <p>
      Ván máy ở lượt {{ match.s.turn }} và nhật ký của ván đó sẽ được thay thế. Ván bạn tự đấu vẫn
      được giữ riêng.
    </p>
    <div class="between">
      <button @click="confirm = false">Hủy</button>
      <button class="primary" @click="begin">Thay ván máy</button>
    </div>
  </Modal>
</template>
<style scoped>
.watch-pair {
  max-width: 1080px;
  margin-inline: auto;
  align-items: start;
  gap: 20px;
}
.watch-return,
.watch-foot {
  grid-column: 1/-1;
}
.watch-return {
  background: var(--mint);
  color: var(--accent);
  padding: 12px;
  gap: 12px;
  flex-wrap: wrap;
}
.watch-return small {
  color: inherit;
}
.machine {
  background: var(--paper);
  border: 1px solid var(--edge);
  border-radius: 17px;
  overflow: hidden;
  box-shadow: var(--shadow);
}
.watch-lead {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr) auto;
  align-items: center;
  gap: 18px;
  padding: 22px 23px;
  background: radial-gradient(ellipse at top left, #246052, #102c30 80%);
  color: #fff5db;
}
.machine[data-seat='Q'] .watch-lead {
  background: radial-gradient(ellipse at top left, #884b3e, #351f29 80%);
}
.watch-lead h2 {
  font: 700 clamp(22px, 2.2vw, 32px) / 1.22 var(--serif);
  margin: 5px 0;
  color: #fff3d3;
}
.watch-lead span {
  font-weight: 800;
  color: #f3d193;
}
.watch-lead small {
  color: #e3eade;
}
.watch-lead .watch-letter {
  font: 700 64px var(--serif);
  color: #fdead051;
}
.watch-options {
  display: grid;
  gap: 16px;
  padding: 20px;
}
.watch-teams,
.watch-roster,
.watch-level {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  align-items: center;
}
.watch-teams {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}
.watch-teams button,
.watch-level button {
  padding: 8px 6px;
  font-weight: 750;
  font-size: 14px;
  min-height: 43px;
}
.watch-teams button {
  flex-direction: column;
  gap: 4px;
  min-height: 65px;
}
.watch-options button[aria-pressed='true'] {
  color: var(--onbrand);
  background: var(--brand);
  border-color: var(--brand);
}
.watch-roster {
  border-block: 1px solid var(--line);
  padding-block: 10px;
}
.watch-roster button {
  padding: 3px;
  flex-direction: column;
  gap: 1px;
  line-height: 1.25;
  background: none;
  border: none;
  font-size: 14px;
}
.watch-roster b,
.watch-roster svg {
  color: var(--brass);
}
.watch-roster button:hover {
  background: var(--mint);
}
.watch-level strong {
  font-size: 15px;
}
.meter {
  display: flex;
  gap: 2px;
  align-items: flex-end;
}
.meter i {
  width: 3px;
  height: 7px;
  background: currentColor;
  border-radius: 3px;
}
.meter i:nth-child(2) {
  height: 11px;
}
.meter i:nth-child(3) {
  height: 15px;
}
.dim {
  opacity: 0.24;
}
.watch-foot {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.watch-foot button {
  min-height: 49px;
  padding: 9px 23px;
}
.watch-foot .primary {
  min-width: 225px;
}
.machine-switch {
  display: none;
}
@media (max-width: 980px) {
  .watch-pair {
    gap: 12px;
  }
  .watch-options {
    padding: 12px;
    gap: 10px;
  }
  .watch-lead {
    grid-template-columns: 56px 1fr auto;
    padding: 14px 18px;
    gap: 12px;
  }
  .watch-lead .watch-letter {
    font-size: 50px;
  }
}
@media (max-width: 805px) {
  .watch-pair {
    gap: 10px;
    grid-template-columns: 1fr;
  }
  .watch-lead {
    grid-template-columns: 45px 1fr auto;
    padding: 9px 14px;
    gap: 10px;
  }
  .watch-lead h2 {
    font-size: 21px;
    margin: 2px 0;
  }
  .watch-lead span,
  .watch-lead small {
    font-size: 12px;
  }
  .watch-lead .watch-letter {
    font-size: 40px;
  }
  .watch-lead small {
    display: none;
  }
  .watch-options {
    padding: 12px;
    gap: 12px;
  }
  .watch-teams,
  .watch-level,
  .watch-roster {
    gap: 7px;
  }
  .watch-teams button,
  .watch-level button,
  .watch-roster button,
  .watch-level strong {
    font-size: clamp(12px, 3.5vw, 14px);
    padding-inline: 5px;
  }
  .watch-teams button {
    gap: 5px;
    min-height: 46px;
    padding-block: 8px;
  }
  .watch-roster {
    padding-block: 4px;
  }
  .watch-level button {
    min-height: 42px;
  }
  .watch-foot {
    gap: 9px;
    display: grid;
    grid-template-columns: auto auto minmax(0, 1fr);
  }
  .watch-foot button {
    min-height: 46px;
    padding: 7px 9px;
    font-size: 14px;
    gap: 4px;
  }
  .watch-foot .primary {
    min-width: 0;
  }
  .machine-switch {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }
  .watch-pair[data-editing='P'] .machine[data-seat='Q'],
  .watch-pair[data-editing='Q'] .machine[data-seat='P'] {
    display: none;
  }
  .machine-switch button {
    flex-direction: column;
    gap: 1px;
    padding: 8px 15px;
    min-width: 0;
    color: #e5efff;
    background: var(--vh-tab);
    border: none;
    box-shadow: none;
  }
  .machine-switch button[aria-pressed='true'] {
    color: #382211;
    background: var(--vh-gold);
  }
  .machine-switch button span {
    font-size: 13px;
    font-weight: 700;
  }
  .machine-switch button b {
    max-width: 100%;
    font: 700 17px/1.25 var(--serif);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .watch-return {
    gap: 2px 6px;
    padding: 7px;
    font-size: 14px;
  }
  .watch-return small {
    width: 100%;
    font-size: 12px;
  }
}
@media (max-width: 380px) {
  .watch-foot button {
    font-size: 13px;
    padding-inline: 6px;
  }
  .watch-foot button:not(.primary) svg {
    display: none;
  }
  .watch-roster button {
    font-size: 12px;
  }
}
@media (max-width: 480px) {
  .watch-teams .watch-vault {
    grid-column: 1/-1;
  }
  .watch-teams {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .watch-teams button {
    flex-direction: row;
    gap: 7px;
    font-size: 14px;
  }
  .watch-level button {
    gap: 4px;
  }
  .watch-roster button {
    padding-inline: 2px;
    text-wrap: balance;
  }
}
@media (max-width: 350px) {
  .watch-level button .meter {
    display: none;
  }
  .watch-foot {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .watch-foot .primary {
    grid-column: 1/-1;
  }
}
</style>
