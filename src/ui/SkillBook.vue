<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue'
import { createSkyView, skyViewKey } from './skyView'
import { by, group, bname } from '../domain/catalog'
import UnitOrigin from './UnitOrigin.vue'
import FormComparison from './FormComparison.vue'
import { identityOf } from '../domain/identities'
import { profileOf } from '../domain/origins'
import { formsOf, formById, promotionRank } from '../core/promotion'
import { passiveOf, passives } from '../core/passives'
import { royalSkillLabels, type PromotionPreview, type Unit } from '../domain/types'
import Ability from './Ability.vue'
import Icon from './Icon.vue'
import Insignia from './Insignia.vue'
import RoyalEmblem from './RoyalEmblem.vue'
import RoleLabel from './RoleLabel.vue'
import SkyMap from './SkyMap.vue'
import './royal.css'
import Pips from './Pips.vue'
import { glyph } from './skillGlyph'
import { formArt } from './formArt'
import { royalFormCard } from './royalForm'
import { useProfileSplit } from './useProfileSplit'
const props = defineProps<{
  id: string
  profile?: boolean
  initial?: number
  startForm?: string
  force?: number
  check?: (id: string) => string
  status?: (b: number) => string
  guide?: string
  live?: boolean
  readyName?: (b: number) => string
  preview?: PromotionPreview
}>()
const emit = defineEmits<{ promote: [id: string]; cast: [b: number] }>()
const base = computed<Unit>(() => by(formById(props.id)?.base ?? props.id))
const origin = computed(() => (props.profile && !props.live ? profileOf(base.value.id) : undefined))
const options = computed<(Unit & { artId?: string })[]>(() =>
  props.preview
    ? [{ ...base.value, name: props.preview.name, skills: [] }, ...props.preview.forms]
    : [base.value, ...formsOf(base.value.id)],
)
const hasBranches = computed(() => options.value.length > 1)
const { mode, full, detail, mapId } = inject(skyViewKey, createSkyView, true)
const profileLayout = computed(() => !!props.profile)
const book = useTemplateRef<HTMLElement>('book')
const {
  minWidth,
  maxWidth,
  readerWidth,
  readerStyle,
  startResize,
  moveResize,
  endResize,
  resizeWithKey,
} = useProfileSplit(book, () => profileLayout.value)
const splitProfile = computed(() => profileLayout.value && mode.value === 'split')
const panelId = useId()
const dismiss = ref<HTMLButtonElement>()
// Dragging the sheet changes only its transform, never the skill tree.
const sheet = ref<HTMLElement>()
let offset = 0
let frame = 0
function moveSheet() {
  frame = 0
  if (sheet.value) sheet.value.style.transform = offset ? 'translate3d(0,' + offset + 'px,0)' : ''
}
function resetDrag() {
  if (frame) cancelAnimationFrame(frame)
  grip = undefined
  offset = 0
  moveSheet()
}
onBeforeUnmount(resetDrag)
let grip: { id: number; y: number } | undefined
function grab(e: PointerEvent) {
  if (e.button !== 0 || grip) return
  grip = { id: e.pointerId, y: e.clientY }
  ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
}
function drag(e: PointerEvent) {
  if (!grip || e.pointerId !== grip.id) return
  offset = Math.max(0, e.clientY - grip.y)
  if (!frame) frame = requestAnimationFrame(moveSheet)
}
function release(e: PointerEvent) {
  if (e.pointerId !== grip?.id) return
  if (e.type === 'pointerup' && e.clientY - grip.y > 56) mode.value = 'map'
  resetDrag()
}
watch(
  mode,
  (next) => {
    resetDrag()
    endResize()
    if (next === 'detail') dismiss.value?.focus({ preventScroll: true })
  },
  { flush: 'post' },
)
const scroll = ref<HTMLElement>()
const index = ref(props.startForm ?? props.id)
const tier = ref(props.initial ?? 0)
const conditionsOpen = ref(true)
const pages = [
  { key: 'skills', label: 'Kỹ năng', icon: 'skills' },
  { key: 'passive', label: royalSkillLabels.passive },
  { key: 'law', label: royalSkillLabels.law },
  { key: 'compare', label: 'Đối chiếu', icon: 'compare' },
  { key: 'bio', label: 'Mô tả', icon: 'quill' },
] as const
const page = ref<(typeof pages)[number]['key']>('skills')
const passive = computed(() => passiveOf(base.value.id))
const passiveOpen = ref(false)
const compare = computed(() => page.value === 'compare')
const viewing = computed<Unit & { artId?: string }>(
  () => options.value.find((u) => u.id === index.value) ?? base.value,
)
const description = computed(() => viewing.value.description || base.value.description)
const branch = computed(() =>
  props.preview
    ? props.preview.forms.find((form) => form.id === viewing.value.id)
    : formById(viewing.value.id),
)
const rank = computed(() => promotionRank(branch.value))
const profileTabs = computed(() => {
  const royal = branch.value?.royalSkills
  const bio = !props.live && (origin.value || description.value)
  if (!profileLayout.value || !(bio || royal)) return []
  return pages.filter(({ key }) => {
    if (key === 'passive' || key === 'law') return !!royal?.[key]
    if (key === 'compare') return hasBranches.value
    return key !== 'bio' || !!bio
  })
})
const royalCard = computed(() => {
  const kind = page.value
  if (kind !== 'passive' && kind !== 'law') return
  return royalFormCard(kind, branch.value?.royalSkills?.[kind])
})
function moveTab(e: KeyboardEvent) {
  const tabs = profileTabs.value
  const pos = tabs.findIndex((item) => item.key === page.value)
  let i: number
  switch (e.key) {
    case 'ArrowLeft':
      i = (pos + tabs.length - 1) % tabs.length
      break
    case 'ArrowRight':
      i = (pos + 1) % tabs.length
      break
    case 'Home':
      i = 0
      break
    case 'End':
      i = tabs.length - 1
      break
    default:
      return
  }
  e.preventDefault()
  e.stopPropagation()
  page.value = tabs[i].key
  ;(e.currentTarget as HTMLElement).querySelectorAll('button')[i]?.focus({ preventScroll: true })
}
const state = computed(() => (branch.value && props.check ? props.check(branch.value.id) : ''))
const active = computed(() => viewing.value.id === (props.preview?.current ?? props.id))
const liveCast = computed(() => props.live && active.value && !!props.status && !compare.value)
const display = computed(() => viewing.value.skills[tier.value])
watch(
  () => [props.id, props.startForm, props.initial] as const,
  ([id, start, n]) => {
    index.value = start ?? id
    tier.value = n ?? 0
    page.value = 'skills'
  },
)
watch(
  [index, page],
  () => {
    passiveOpen.value = false
    if (scroll.value) scroll.value.scrollTop = 0
  },
  { flush: 'post' },
)
function togglePassive() {
  passiveOpen.value = !passiveOpen.value
  if (passiveOpen.value && scroll.value) scroll.value.scrollTop = 0
}
const reason = computed(() =>
  state.value === branch.value?.condition ? 'Chưa đúng thế cờ.' : state.value,
)
function confirm() {
  if (branch.value && props.check && !props.check(branch.value.id)) emit('promote', branch.value.id)
}
function change(id: string) {
  if (!options.value.find((u) => u.id === id)?.skills[tier.value]) tier.value = 0
  index.value = id
  page.value = 'skills'
}
function inspect(id: string, b?: number) {
  change(id)
  if (b !== undefined) tier.value = b
  if (full.value) mode.value = 'detail'
  if (scroll.value) scroll.value.scrollTop = 0
}
async function selectTier(b: number) {
  tier.value = b
  await nextTick()
  const rail = scroll.value
  if (!rail) return
  if (liveCast.value) {
    rail.scrollTop = 0
    return
  }
  const row = rail.querySelector('.rune-row')
  if (!row) return
  const bounds = rail.getBoundingClientRect()
  const bar = row.getBoundingClientRect()
  if (bounds.bottom - bar.bottom < 200 || bar.top < bounds.top) {
    rail.scrollTop += bar.top - bounds.top - 6
  }
}
function shift(e: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
  const n = viewing.value.skills.length
  void selectTier((tier.value + (e.key === 'ArrowLeft' ? -1 : 1) + n) % n)
  const el = (e.currentTarget as HTMLElement).querySelectorAll('button')[tier.value]
  el?.focus()
  e.preventDefault()
}
</script>
<template>
  <section
    ref="book"
    class="tv-tree sky-book"
    :class="[
      group(base.set).style,
      { 'is-full': full, 'with-detail': detail, 'profile-split': splitProfile },
    ]"
    :style="splitProfile ? readerStyle : undefined"
  >
    <SkyMap
      :id="mapId"
      v-show="mode !== 'read'"
      :full="full"
      :detail="detail"
      :panel-id="panelId"
      :tier="tier"
      @expand="mode = 'map'"
      @dismiss="mode = 'map'"
      :units="options"
      :selected="viewing.id"
      :current="live ? (preview?.current ?? id) : undefined"
      :guide="preview?.destination ?? guide"
      :check="preview ? undefined : check"
      @choose="inspect"
    />
    <div
      v-if="splitProfile"
      class="sky-reader-divider"
      role="separator"
      tabindex="0"
      aria-orientation="vertical"
      aria-label="Độ rộng khung thông tin"
      :aria-controls="panelId"
      :aria-valuemin="minWidth"
      :aria-valuemax="maxWidth"
      :aria-valuenow="readerWidth"
      :aria-valuetext="readerWidth + ' pixel'"
      title="Kéo để đổi độ rộng khung thông tin"
      @pointerdown="startResize"
      @pointermove="moveResize"
      @pointerup="endResize"
      @pointercancel="endResize"
      @lostpointercapture="endResize"
      @keydown="resizeWithKey"
    ></div>
    <div v-if="detail" aria-hidden="true" class="sky-shade" @click="mode = 'map'"></div>
    <div
      v-if="mode !== 'map'"
      :id="panelId"
      class="sky-panel"
      :class="{ 'live-cast': liveCast && page === 'skills' }"
      role="region"
      :aria-label="'Thông tin ' + viewing.name"
      ref="sheet"
    >
      <div
        v-if="detail"
        class="sky-grip"
        aria-hidden="true"
        @pointerdown="grab"
        @pointermove="drag"
        @pointerup="release"
        @pointercancel="release"
        @lostpointercapture="release"
      ></div>
      <div class="sky-heading">
        <div class="profile-badge" aria-hidden="true">
          <Insignia :id="base.id" :king="base.king" />
          <span v-if="profile && branch">{{ branch.tag }}</span>
        </div>
        <div class="codex-title">
          <small :class="{ 'profile-rank': profile && branch }">
            {{
              group(base.set).name +
              (profile ? ' · ' + (rank?.label ?? branch?.tag ?? (base.king ? 'TV0' : 'Tướng')) : '')
            }}
            <span v-if="!preview" class="profile-code">· {{ viewing.id }}</span>
          </small>
          <div class="profile-name">
            <h2 aria-live="polite" :data-form-rank="rank?.tone">{{ viewing.name }}</h2>
            <button
              v-if="page === 'skills' && passive"
              type="button"
              class="passive-toggle"
              :title="passives[passive].name + ' · Bị động'"
              :aria-label="passives[passive].name + ' · Bị động'"
              :aria-expanded="passiveOpen"
              :aria-controls="panelId + '-passive'"
              @click="togglePassive"
            >
              <svg
                v-if="passive === 'stormproof'"
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
              >
                <g :id="panelId + '-passive-mark'">
                  <path
                    d="M16 2 27.5 6.6l-.8 12.2c-.3 3.6-4.2 7.4-10.7 11.2C9.5 26.2 5.6 22.4 5.3 18.8L4.5 6.6Z"
                    fill="#17394d"
                    stroke="#edcb8a"
                    stroke-width="1.2"
                  />
                  <path
                    d="M16 5.5 24 9l-.7 9.1c-.3 2.6-2.8 5.1-7.3 8.3-4.5-3.2-7-5.7-7.3-8.3L8 9Z"
                    stroke="#8bafb8"
                    stroke-width=".65"
                  />
                  <path
                    d="M3 12h6c3 0 4-2.5 6.7-3.3m-8 7h5.5c4.8 0 5.4-5.6 8.8-6.4M5 19h7c3.5 0 5.9-1.8 7.5-4.3m-2 5.5c3.4-.4 4.8-4 10.5-4H30"
                    stroke="#d4fbff"
                    stroke-width="1.35"
                    stroke-linecap="round"
                  />
                  <path d="m16 22 1.5 1.5L16 25l-1.5-1.5Z" fill="#edcb8a" />
                </g>
              </svg>
            </button>
          </div>
          <div v-if="viewing.secondaryRole || viewing.traits?.length" class="codex-roles">
            <RoleLabel :role="viewing.role" />
            <RoleLabel v-if="viewing.secondaryRole" :role="viewing.secondaryRole" compact />
            <small v-if="viewing.traits?.length">{{ viewing.traits.join(' · ') }}</small>
          </div>
          <RoleLabel v-else :role="viewing.role" />
        </div>
        <div v-if="force != null" class="codex-fuel">
          <Pips :value="force" />
          <small>{{ force }} Lực</small>
        </div>
        <button
          class="sm"
          v-if="hasBranches && !profileTabs.length && !preview"
          :aria-pressed="compare"
          @click="page = compare ? 'skills' : 'compare'"
        >
          <Icon name="compare" :size="16" />
          {{ compare ? 'Chi tiết' : 'Đối chiếu' }}
        </button>
        <button
          v-if="detail"
          ref="dismiss"
          class="sky-dismiss"
          aria-label="Đóng thông tin"
          title="Đóng thông tin"
          @click="mode = 'map'"
        >
          <Icon name="close" :size="19" />
        </button>
      </div>
      <div
        v-if="profileTabs.length"
        class="profile-tabs"
        role="tablist"
        aria-label="Thông tin quân"
        @keydown="moveTab"
      >
        <button
          v-for="item in profileTabs"
          :key="item.key"
          type="button"
          role="tab"
          :id="panelId + '-tab-' + item.key"
          :aria-controls="panelId + '-content'"
          :aria-selected="page === item.key"
          :tabindex="page === item.key ? 0 : -1"
          @click="page = item.key"
        >
          <Icon v-if="'icon' in item" class="profile-tab-icon" :name="item.icon" :size="16" />
          <RoyalEmblem v-else class="profile-tab-icon" :theme="item.key" />
          {{ item.label }}
        </button>
      </div>
      <div
        ref="scroll"
        class="sky-scroll"
        tabindex="0"
        :id="panelId + '-content'"
        :class="{
          'profile-skills': profileTabs.length && page === 'skills',
          comparing: compare,
          'profile-bio': page === 'bio',
        }"
        :role="profileTabs.length ? 'tabpanel' : undefined"
        :aria-labelledby="profileTabs.length ? panelId + '-tab-' + page : undefined"
      >
        <template v-if="page === 'bio' && profileTabs.length">
          <UnitOrigin
            v-if="origin"
            :origin="origin"
            :form-name="identityOf(viewing.id)?.formName"
            :form-art="formArt(viewing.artId ?? viewing.id)"
          />
          <p v-if="description" class="codex-desc">{{ description }}</p>
        </template>
        <Ability
          v-else-if="royalCard"
          :r="royalCard.skill"
          :b="0"
          :display="royalCard.display"
          :owner="viewing.name"
        />
        <template v-else>
          <section
            v-if="page === 'skills' && passive"
            v-show="passiveOpen"
            :id="panelId + '-passive'"
            :aria-labelledby="panelId + '-passive-name'"
            class="ability passive-panel"
          >
            <svg class="passive-cloud" viewBox="0 0 170 82" fill="none" aria-hidden="true">
              <path
                d="M170 19h-42c2-10-13-13-18-5-6-5-16 0-15 6H77c-5 0-7 5-2 7h39c6 0 6 7 0 7H94m76 10h-48c-5 0-6 7 0 7h24c6 0 6 7 0 7H79c0-12-17-16-24-5-7-5-19 0-18 8H18c-8 0-10 9 0 9h40"
              />
              <path d="M170 66h-62m-12 0h-8m50-28h-19m-54 2H35m22-8H10" />
              <path
                d="m145 12 3-4 3 4-3 4Zm-76 58 2-3 2 3-2 3Z"
                fill="currentColor"
                stroke="none"
              />
            </svg>
            <div class="passive-heading">
              <span v-if="passive === 'stormproof'" class="passive-emblem" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none">
                  <use :href="'#' + panelId + '-passive-mark'" />
                </svg>
              </span>
              <h4 :id="panelId + '-passive-name'">{{ passives[passive].name }}</h4>
              <span class="chip">Bị động</span>
            </div>
            <p>{{ passives[passive].description }}</p>
          </section>
          <div
            v-if="!compare && branch"
            class="sky-condition"
            :class="{ ready: check && !state, locked: check && state }"
          >
            <button
              v-if="profile && !live && !check"
              type="button"
              class="condition-title condition-toggle"
              :aria-controls="panelId + '-requirements'"
              :aria-expanded="conditionsOpen"
              @click="conditionsOpen = !conditionsOpen"
            >
              <span><Icon name="tree" :size="18" /></span>
              <b>Điều kiện Thăng Vị</b>
              <Icon name="more" />
            </button>
            <div v-else class="condition-title">
              <span><Icon :name="check ? (state ? 'lock' : 'check') : 'tree'" :size="18" /></span>
              <b>Điều kiện Thăng Vị</b>
              <em v-if="check">{{ state ? 'Chưa đủ' : 'Sẵn sàng' }}</em>
            </div>
            <div
              class="condition-body"
              :id="panelId + '-requirements'"
              v-show="!profile || live || check || conditionsOpen"
            >
              <div class="condition-force">
                <span>
                  <Icon name="bolt" :size="17" />
                  Tối thiểu
                  <strong>{{ branch.min }} Lực</strong>
                </span>
                <span class="force-marks" aria-hidden="true">
                  <i v-for="n in 3" :key="n" :class="{ required: n <= branch.min }"></i>
                </span>
              </div>
              <p>{{ branch.condition }}</p>
              <small v-if="!check && !live">
                Dùng hết Lực, lộ quân và thay bộ chiêu. Giữ nguyên ô và Ấn.
              </small>
              <small v-else-if="!active && base.king && formById(id)">
                Thoái Vị giữ Lực, Vua về TV0 và vẫn lộ. Quy Nguyên đưa Vua về TV0, ẩn và 0 Lực.
              </small>
            </div>
          </div>
          <div v-if="viewing.skills.length" class="skill-choices">
            <div
              class="rune-row"
              :style="{
                gridTemplateColumns: 'repeat(' + viewing.skills.length + ',minmax(0,1fr))',
              }"
              role="group"
              aria-label="Chọn bậc chiêu"
              @keydown="shift"
            >
              <button
                v-for="(r, b) in viewing.skills"
                :key="b"
                :aria-pressed="tier === b"
                :aria-label="
                  liveCast
                    ? bname(b, r, viewing.id) + ' · ' + r.name + (r.reveal ? ' + Lộ' : '')
                    : undefined
                "
                :class="{
                  decree: r.type === 'I',
                  ultimate: b === 4,
                  available: active && status && !status(b),
                }"
                @click="selectTier(b)"
              >
                <span>
                  <Icon v-if="!compare || b" :name="glyph(r, b)" :size="20" />
                  <b>{{ compare && !b ? 'VL / L0' : bname(b, r, viewing.id) }}</b>
                </span>
                <small v-if="!compare">
                  {{ r.name }}
                  <template v-if="r.reveal">+ Lộ</template>
                </small>
              </button>
            </div>
            <div class="codex-live" v-if="!compare && active && status">
              <b v-if="status(tier)">
                <Icon name="lock" :size="14" />
                {{ status(tier) }}
              </b>
              <button v-else class="primary" @click="$emit('cast', tier)">
                <Icon name="duel" />
                Dùng {{ readyName?.(tier) }} trên sân
                <Icon name="next" />
              </button>
            </div>
          </div>
          <FormComparison
            v-if="compare"
            :profile="profile"
            :units="options"
            :selected="viewing.id"
            :tier="tier"
            @choose="change"
          />
          <div v-else-if="viewing.skills.length" class="codex-read">
            <div v-for="(r, b) in viewing.skills" :key="viewing.id + b" v-show="tier === b">
              <Ability :r="r" :b="b" :form-id="viewing.id" />
            </div>
            <small v-if="display?.reveal">
              Sân và Lộ dùng chung L0. Mỗi chiêu có thời điểm khai riêng.
            </small>
          </div>
        </template>
      </div>
      <div class="tv-info sky-commit" v-if="page === 'skills' && check && branch">
        <p v-if="state" role="status">{{ reason }}</p>
        <p v-else-if="preview">{{ preview.summary }}</p>
        <p v-else>Tiêu hết {{ force }} Lực, lộ Vua. Giữ ô và Ấn. Đối thủ nhận quyền.</p>
        <button
          type="button"
          :class="{ primary: !state, 'study-glow': !state && guide === branch.id }"
          :disabled="!!state"
          @click="confirm"
        >
          <Icon :name="state ? 'lock' : 'tree'" :size="21" />
          {{ state ? 'Chưa thể Thăng Vị' : 'Thăng Vị thành ' + branch.name }}
        </button>
      </div>
      <div v-if="$slots.default" class="sky-actions"><slot /></div>
    </div>
  </section>
</template>

<style scoped>
.codex-roles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
}
.codex-roles small {
  flex-basis: 100%;
}
.profile-name {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}
.profile-name h2 {
  min-width: 0;
}
.profile-name .passive-toggle {
  display: grid;
  place-items: center;
  flex: 0 0 34px;
  min-width: 34px;
  min-height: 34px;
  padding: 0;
  border: 1px solid #83b1bc;
  border-radius: 8px;
  background: #102635;
}
.passive-toggle svg {
  width: 29px;
  height: 29px;
}
.passive-toggle[aria-expanded='true'],
.passive-toggle:focus-visible {
  outline: 2px solid #f6da9d;
  outline-offset: 2px;
}
.passive-panel {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  gap: 6px;
  margin-block-end: 12px;
}
.passive-cloud {
  position: absolute;
  inset: 0 3px auto auto;
  z-index: -1;
  width: min(42%, 170px);
  color: #94cfd8;
  stroke: currentColor;
  stroke-linecap: round;
  opacity: 0.19;
  pointer-events: none;
}
.passive-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.passive-heading h4 {
  margin: 0;
  font-family: var(--serif);
}
.passive-emblem {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid #a1895f;
  border-radius: 10px 4px;
  background: linear-gradient(#20475a, #0b1a30);
  box-shadow: inset 0 0 0 2px #09182e;
}
.passive-emblem svg {
  width: 27px;
  height: 27px;
}
.passive-heading .chip {
  margin-inline-start: auto;
  border: 1px solid #a1895f80;
  background: #09182e;
  color: #ffe4b4;
}
.passive-panel p {
  margin: 0;
  color: #dfeef6;
  font-size: 15px;
  line-height: 1.4;
}
</style>
