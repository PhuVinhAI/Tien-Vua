<script setup lang="ts">
import { computed } from 'vue'
import {
  summit,
  trialOf,
  trialOpen,
  trialRegions,
  type TrialEncounter,
} from '../../core/trials/encounters'
import { by, group } from '../../domain/catalog'
import { teamCode } from '../../domain/codes'
import { copy } from '../../domain/navigation'
import Icon from '../../ui/Icon.vue'
import Insignia from '../../ui/Insignia.vue'
import Relic from '../../ui/Relic.vue'
import { victories } from './progress'

const p = defineProps<{ encounter: TrialEncounter; resume: boolean; inDialog?: boolean }>()
defineEmits<{ enter: []; close: [] }>()
const region = computed(() => trialRegions.find(({ id }) => id === p.encounter.region)!)
const open = computed(() => trialOpen(p.encounter, victories.value))
const won = computed(() => victories.value.includes(p.encounter.id))
const code = computed(() =>
  won.value && p.encounter.id === summit ? teamCode(1, [...p.encounter.team]) : '',
)
</script>

<template>
  <section
    class="trial-detail van-hai-plaque"
    :class="{ 'trial-detail-popup': !p.inDialog }"
    :aria-label="encounter.title"
  >
    <header v-if="!p.inDialog">
      <Relic :name="region.symbol" />
      <div>
        <small>
          {{ region.name }} ·
          {{
            encounter.kind === 'side'
              ? 'Trận nhánh'
              : encounter.kind === 'boss'
                ? 'Chủ đài'
                : 'Đường chính'
          }}
        </small>
        <h2>{{ encounter.title }}</h2>
      </div>
      <Icon v-if="won" name="check" class="trial-cleared" aria-label="Đã thắng" />
    </header>
    <p v-else-if="won" class="trial-requirement">
      <Icon name="check" :size="16" />
      Đã thắng
    </p>
    <div class="trial-opponent">
      <strong>{{ encounter.opponent }}</strong>
      <ol>
        <li v-for="id in encounter.team" :key="id">
          <Insignia :id="id" :king="by(id).king" :class="group(by(id).set).style" />
          <span>{{ by(id).name }}</span>
        </li>
      </ol>
    </div>
    <p class="trial-hint">{{ encounter.hint }}</p>
    <div class="trial-detail-actions">
      <p v-if="!open" class="trial-requirement">
        <Icon name="lock" :size="16" />
        Vượt {{ trialOf(encounter.after ?? '')?.title }} để mở trận.
      </p>
      <button v-else class="primary trial-enter" @click="$emit('enter')">
        <Icon :name="resume ? 'resume' : 'duel'" />
        {{ resume ? 'Tiếp tục ván' : won ? 'Đấu lại' : 'Vào trận' }}
      </button>
      <button v-if="code" class="trial-code" @click="copy(code)">
        <Icon name="copy" :size="17" />
        Mã đội chủ đài
        <strong>{{ code }}</strong>
      </button>
    </div>
    <button
      v-if="!p.inDialog"
      class="trial-detail-close"
      aria-label="Đóng thông tin trận"
      @click="$emit('close')"
    >
      <Icon name="close" :size="19" />
    </button>
  </section>
</template>

<style scoped>
.trial-detail {
  display: grid;
  gap: 15px;
  min-width: 0;
  padding: 18px;
  color: #f4ebd3;
}
.trial-detail-popup {
  position: relative;
  gap: 10px;
  padding: 13px 17px 15px;
  max-height: min(56dvh, 430px);
  overflow: auto;
  overscroll-behavior: contain;
}
.trial-detail-popup header {
  padding-right: 35px;
}
.trial-detail header {
  display: flex;
  gap: 10px;
  align-items: center;
  border: 0;
  background: none;
  box-shadow: none;
}
.trial-detail header > .relic {
  flex: 0 0 48px;
  width: 48px;
  height: 48px;
}
.trial-detail header small {
  color: #a8d6ce;
  font-size: 12px;
}
.trial-detail h2 {
  margin: 0;
  color: #ffe4a8;
  font-size: clamp(18px, 2vw, 24px);
  line-height: 1.18;
}
.trial-cleared {
  margin-left: 2px;
  color: #a7f3cf;
  flex: none;
}
.trial-opponent {
  padding-block: 12px;
  border-block: 1px solid #8f9e8449;
}
.trial-detail-popup .trial-opponent {
  padding-block: 8px;
}
.trial-opponent > strong {
  display: block;
  color: #efce91;
  font-size: 14px;
  margin-bottom: 9px;
}
.trial-opponent ol {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.trial-opponent li {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 13px;
  line-height: 1.2;
}
.trial-opponent :deep(.insignia) {
  flex: 0 0 27px;
  width: 27px;
  height: 27px;
}
.trial-hint {
  margin: 0;
  color: #e1ebe6;
  font-size: 14px;
  line-height: 1.55;
}
.trial-enter,
.trial-code,
.trial-requirement {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.trial-detail-actions {
  display: grid;
  gap: 7px;
}
.trial-detail-close {
  position: absolute;
  top: 9px;
  right: 10px;
  display: grid;
  place-items: center;
  padding: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(#183950, #091730);
  border: 1px solid #ddae69;
  color: #ffe4aa;
}
.trial-detail-close:is(:hover, :focus-visible) {
  background: #225065;
  color: #fff4cc;
  border-color: #fff4bb;
}
.trial-enter {
  min-height: 45px;
  width: 100%;
}
.trial-requirement {
  margin: 0;
  color: #ead2a2;
  font-size: 13px;
  padding: 8px 0;
}
.trial-requirement :deep(svg) {
  flex: none;
}
.trial-code {
  min-height: 44px;
  color: #b4e7da;
  border-color: #7aafab66;
  background: #102f47;
}
</style>
