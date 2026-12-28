<script setup lang="ts">
import BlindBoard from '../features/manual/BlindBoard.vue'
import { computed, ref } from 'vue'
import { by, sides, seats } from '../domain/catalog'
import { desk as d, ownMarks, cleanMeters, validSeat } from '../domain/desk'
import { publicSheet, parseTeamCodes, importTeams } from '../domain/codes'
import { newGame } from '../features/manual/manual'
import { go, copy, say } from '../domain/navigation'
import TeamVault from '../features/formation/TeamVault.vue'
import type { SavedTeam } from '../domain/types'
import { commitDesk, remember } from '../features/formation/formation'
import TeamPanel from '../features/desk/TeamPanel.vue'
import TeamCode from '../features/desk/TeamCode.vue'
import PrivateList from '../features/desk/PrivateList.vue'
import Modal from '../ui/Modal.vue'
import Icon from '../ui/Icon.vue'
const vault = ref(false),
  blind = ref(false)
function useTeam(team: SavedTeam, t: number) {
  commitDesk(t, {
    ids: remember(team.ids.slice(), team.name),
    rows: team.ids.map((id) => d.slots[t].indexOf(id)),
  })
  vault.value = false
  say('Đã xếp ' + team.name + ' cho phe ' + sides[t] + '.')
}
const secret = ref(false),
  mode = ref(''),
  input = ref('')
function seat(n: number) {
  if (n === d.seat) return
  if (
    n !== 2 &&
    d.marks[1 - n].some((v) => v >= 0) &&
    !confirm('Bỏ màu kín của phe ' + sides[1 - n] + ' khi đổi vai?')
  )
    return
  d.seat = n
  d.marks = ownMarks(d.marks, n)
  d.openMarks = [true, true]
}
function reverse() {
  d.slots.reverse()
  d.marks.reverse()
  d.observed.reverse()
  d.openMarks.reverse()
  d.mixMeters.reverse()
  d.receivedCodes = [null, null]
  if (d.seat === 0 || d.seat === 1) d.seat = 1 - d.seat
}
const preview = computed(() => {
  try {
    const entries = parseTeamCodes(input.value, d.seat)
    return {
      entries,
      error: '',
      loss: entries.some(({ t, ids }) =>
        d.slots[t].some((id, k) => d.marks[t][k] >= 0 && !ids.includes(id)),
      ),
    }
  } catch (e) {
    return { entries: [], loss: false, error: input.value.trim() ? (e as Error).message : '' }
  }
})
function submit() {
  if (!preview.value.entries.length) return
  importTeams(input.value)
  mode.value = ''
  say('Đã xếp đội theo ID 1–4.')
}
function pasted(e: Event) {
  if (
    (e as InputEvent).inputType === 'insertFromPaste' &&
    preview.value.entries.length &&
    !preview.value.loss
  )
    submit()
}
</script>
<template>
  <BlindBoard v-if="blind" @close="blind = false" />
  <div class="between heading">
    <div>
      <h1>Ghép đội</h1>
      <p>
        Vua mặc định ở ID 1, ba tướng ở ID 2–4. Chạm ID để đổi số, chạm tên để tra chiêu. Tự bật tắt
        từng đèn Lực và Ấn.
      </p>
    </div>
    <div class="row tight">
      <button class="sm" @click="blind = true">
        <Icon name="lock" />
        Chọn đội kín
      </button>
      <button class="sm open-vault" @click="vault = true">
        <Icon name="decks" />
        Kho đội
      </button>
      <button class="sm" @click="mode = 'Đặt lại Lực và Ấn'">Đặt lại Lực và Ấn</button>
      <button class="sm" @click="reverse">
        <Icon name="compare" />
        Đổi bên
      </button>
      <button v-if="validSeat(d.seat)" class="sm primary" @click="secret = true">
        <Icon name="eye" />
        Bảng kín
      </button>
    </div>
  </div>
  <div class="stack">
    <div class="tv-rolebar">
      <div class="tv-tabs">
        <button
          class="tv-tab"
          :class="{ chosen: d.seat === i }"
          :aria-pressed="d.seat === i"
          v-for="(n, i) in seats"
          :key="i"
          @click="seat(i)"
        >
          {{ n }}
        </button>
      </div>
      <div class="tv-role-note">
        <b>
          {{
            d.seat === 2
              ? 'Ghi cho cả hai phe'
              : validSeat(d.seat)
                ? 'Phe ' + sides[d.seat] + ' · Màu kín'
                : 'Chọn vai'
          }}
        </b>
        <small>
          {{
            d.seat === 2
              ? 'Dán mã P và Q, sau đó gán màu.'
              : 'Khi đối thủ lật số, chạm Chưa lộ để ghi màu.'
          }}
        </small>
      </div>
      <div v-if="validSeat(d.seat)" class="tv-code-actions">
        <TeamCode v-if="d.seat !== 2" :t="d.seat" :ids="d.slots[d.seat]" />
        <button
          class="primary"
          @click="
            () => {
              input = ''
              mode = 'Nhập mã'
            }
          "
        >
          <Icon name="paste" />
          {{ d.seat === 2 ? 'Nhập mã P và Q' : 'Nhập mã phe ' + sides[1 - d.seat] }}
        </button>
      </div>
    </div>
    <div class="c2 tv-teams"><TeamPanel v-for="t in [0, 1]" :key="t" :t="t" /></div>
    <section class="box stack">
      <div class="between tv-setup">
        <span class="chip gold">Vương Uy · 3 Lực</span>
        <div class="row tight">
          <button class="sm" @click="copy(publicSheet(d.slots))">Chép hai danh sách</button>
          <button class="sm" v-if="d.G" @click="go('board')">Về ván đang ghi</button>
          <button class="sm" @click="go('duel', true)">Đấu máy</button>
          <button class="primary" :disabled="!validSeat(d.seat)" @click="newGame">
            Bắt đầu ván
          </button>
        </div>
      </div>
      <small>
        Đã chốt hai đội bên ngoài thì dùng Bắt đầu ván. Muốn giấu đội tới lúc cả hai chốt, dùng Chọn
        đội kín. Chạm màu để sửa, đổi hoặc bỏ. Che màu trước khi đưa máy cho người khác. Mã đội
        không kèm màu, Lực hay Ấn.
      </small>
    </section>
  </div>
  <TeamVault v-if="vault" @close="vault = false" @use="useTeam" />
  <PrivateList v-if="secret" :view="d.seat" @close="secret = false" />
  <Modal v-if="mode" :title="mode" @close="mode = ''">
    <template v-if="mode === 'Nhập mã'">
      <label class="stack">
        {{ d.seat === 2 ? 'Mã P và Q cách nhau bằng khoảng trắng' : 'Mã đối thủ' }}
        <textarea
          id="teamInput"
          v-model="input"
          @input="pasted"
          autocomplete="off"
          spellcheck="false"
          :rows="2"
        />
      </label>
      <div v-if="preview.error" class="red">{{ preview.error }}</div>
      <div v-for="e in preview.entries" :key="e.t">
        <b>Phe {{ sides[e.t] }}</b>
        <p v-for="(id, i) in e.ids" :key="id">{{ i + 1 }} · {{ by(id).name }}</p>
      </div>
      <small v-if="preview.loss" class="red">Quân rời đội sẽ mất màu đã gán.</small>
      <button class="primary" @click="submit" :disabled="!preview.entries.length">
        {{ preview.loss ? 'Xác nhận đổi đội' : 'Xếp đội' }}
      </button>
    </template>
    <template v-else>
      <p>Đặt lại cả hai phe về 3 Ấn và 0 Lực? Giữ nguyên quân, ID và màu.</p>
      <button
        class="primary"
        @click="
          () => {
            d.mixMeters = cleanMeters()
            mode = ''
          }
        "
      >
        Đặt lại
      </button>
    </template>
  </Modal>
</template>
