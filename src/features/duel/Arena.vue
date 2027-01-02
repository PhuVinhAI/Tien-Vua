<script setup lang="ts">
import { formsOf } from '../../core/promotion'
import {
  provide,
  useId,
  proxyRefs,
  watch,
  ref,
  shallowRef,
  shallowReactive,
  computed,
  onMounted,
  onBeforeUnmount,
} from 'vue'

import Social from '../pvp/Social.vue'
import Seal from '../../ui/Seal.vue'
import Farewell from './Farewell.vue'
import { forcedFarewell } from './farewell'
import { useAdvisor, explain } from './advisor'
import AdvisorToggle from './AdvisorToggle.vue'
import DuelOptions from './DuelOptions.vue'
import type { Action } from '../../core/engine.ts'
import { by, group, sides, colors, inks, label, orderLabel } from '../../domain/catalog'
import { say, show } from '../../domain/navigation'
import { read } from '../../domain/storage'
import SkillBook from '../../ui/SkillBook.vue'
import TurnLog from './TurnLog.vue'
import {
  playerDecision,
  rivalDecision,
  passLabel,
  commandText,
  forecastMove,
  lockHint,
  responses,
} from './prompts'
import FieldTray from './FieldTray.vue'
import { casterId, opposite, royalEffect } from '../../core/model'
import { markColor, onColor } from '../../core/tuSac'
import {
  roleHint,
  aimOptions,
  aimCells,
  choiceDistance,
  landings,
  route,
  roleBadges,
} from './targeting'
import {
  botTitle,
  ALL_PIECES,
  PUBLIC_ONLY,
  activeUnit,
  skillOf,
  E,
  identity,
  zones,
  known,
  caption,
  helps,
  titles,
  type Frame,
  type Match,
} from './match'
import { labels } from './effects'
import { useMatch } from './useMatch'
import MatchClock from './MatchClock.vue'
import Commands from './Commands.vue'
import CommandCard from './CommandCard.vue'
import { quickSkills } from './quickSkills'
import TurnBanner from './TurnBanner.vue'
import TurnDetails from './TurnDetails.vue'
import RoyalNotice from './RoyalNotice.vue'
import { fixedBridge } from '../../core/orders'
import { beatName } from './ceremony'
import { tokenKey, useCourt, useScreenFlag } from './useCourt'
import Readout from './desktop/Readout.vue'
import Bank from './Bank.vue'
import Chasm from './Chasm.vue'
import { stormDrawText, weatherOf } from '../../core/weather'
import { victoryText } from '../../core/victory'
import WeatherAnnouncement from './weather/WeatherAnnouncement.vue'
import WorldInfo from './WorldInfo.vue'
import StormGust from './weather/StormGust.vue'
import StormBackdrop from './weather/StormBackdrop.vue'
import DuelHelp from './DuelHelp.vue'
import FullscreenButton from '../../ui/FullscreenButton.vue'
import Relic from '../../ui/Relic.vue'
import Insignia from '../../ui/Insignia.vue'
import RoleLabel from '../../ui/RoleLabel.vue'
import VanHaiMark from '../../ui/VanHaiMark.vue'
import Icon from '../../ui/Icon.vue'
import Modal from '../../ui/Modal.vue'
import Ability from '../../ui/Ability.vue'
import RoyalEmblem from '../../ui/RoyalEmblem.vue'
import type { Player } from '../learn/player'
import type { Cue } from '../learn/course'
import type { Online } from '../pvp/useRoom'
import { useReplay } from '../replay/useReplay'
import type { ReplayArchive } from '../replay/format'
import { publicPieceEffects, type PresentedCard, type ScriptedReview } from './presentation'
import PieceEffects from './PieceEffects.vue'
import { royalSkillLabels } from '../../domain/types'
const { match, training, guide, online, archive, scripted } = defineProps<{
  match: Match
  training?: Player
  guide?: Cue
  online?: Online
  archive?: ReplayArchive
  scripted?: ScriptedReview
}>()
const net = online && proxyRefs(online)
const rival = online ? 'Đối thủ' : 'Máy'
function command(op: 'resign' | 'offer' | 'decline' | 'accept') {
  dialog.value = ''
  if (online) void online.send({ op })
}
defineEmits<{ restart: []; prepare: []; closeReplay: [] }>()
const emptyLanes: number[] = []
const { me } = match,
  enemy = botTitle(match)
const audience = match.audience
const watching = !!match.nearBot || !!audience
const publicOnly = ref(false)
const viewer = computed(() =>
  scripted
    ? (scripted.viewer ?? ALL_PIECES)
    : archive
      ? ALL_PIECES
      : audience
        ? PUBLIC_ONLY
        : watching
          ? publicOnly.value
            ? PUBLIC_ONLY
            : ALL_PIECES
          : me,
)
const teamName = (t: number) =>
  audience ? audience[t] : t === me && match.nearBot ? botTitle(match.nearBot) : enemy

const { art, wide, changeCourt } = useCourt()
useScreenFlag('in-match')
provide(tokenKey, 'jade-' + useId())
// Reactive only inside Readout. Pointer movement should never repaint the whole arena.
const peekState = shallowReactive<{ lane?: number }>({})
// Skip the lanes crossed en route to a button. Keyboard focus has no delay.
let peekTimer: number | undefined
function peek(i?: number, pointer = false) {
  clearTimeout(peekTimer)
  if (pointer && art.value && wide.value) {
    peekTimer = window.setTimeout(() => {
      peekState.lane = i
    }, 48)
  } else peekState.lane = art.value && wide.value ? i : undefined
}
watch([art, wide], () => peek())
function swapCourt() {
  peekState.lane = undefined
  changeCourt()
  dialog.value = ''
}
const arena = scripted?.arena ?? training?.arena ?? ref<HTMLElement>()
const guided = guide !== undefined
const studying = !!training || guided
const game = studying || archive || scripted ? undefined : useMatch(match, arena, online)
const playback = scripted?.playback ?? (archive ? useReplay(archive, arena, me) : undefined)
const review = playback && proxyRefs(playback)
const script = scripted && proxyRefs(scripted)
const controller = training ?? playback ?? game
const s = controller?.state ?? shallowRef(match.s)
const pieceEffects = computed(() =>
  s.value.men.map((_, i) =>
    publicPieceEffects(s.value, i).filter(
      (effect) => effect.public || known(s.value, viewer.value, i),
    ),
  ),
)
const frame = controller?.frame ?? shallowRef<Frame | null>(null)
const royalTheme = computed(() => frame.value?.royal ?? royalEffect(frame.value?.detail))
const choices = controller?.choices ?? shallowRef<Action[]>([])
const canAct = controller?.canAct ?? ref(false)
const counter = controller?.counter ?? ref('')
const lite = controller?.lite ?? ref(read('duel-lite', false))
const weather = computed(() => weatherOf(s.value))
const gusting = computed(() =>
  frame.value?.fx === 'storm' || frame.value?.detail === 'gust' ? frame.value.targets : emptyLanes,
)
const resultTitle = computed(() =>
  s.value.won === 2
    ? online && game?.settled.value?.outcome === 'Hai bên đồng ý hòa.'
      ? 'Hòa thỏa thuận'
      : 'Hòa do lặp thế'
    : watching
      ? (audience ? 'Phe ' : 'Máy ') + sides[s.value.won] + ' thắng'
      : s.value.won === me
        ? 'Chiến thắng'
        : 'Thất bại',
)
const duel = game && proxyRefs(game)
const trialMoment = computed(() => {
  if (!match.trial || s.value.won < 0 || s.value.won === me) return
  const entries = duel?.history.filter((entry) => entry.beat !== undefined) ?? []
  return (
    entries.find((entry) => entry.t === me && /Kháng Chỉ|Quy Nguyên/.test(entry.text)) ??
    entries.find((entry) => entry.t !== me) ??
    entries[0]
  )
})
function reviewTrialTurn(turn: number, beat?: number) {
  duel?.review(turn, beat)
}
const pause = computed(() => review?.pause ?? duel?.pause ?? false)
const replaying = computed(() => !!playback || !!duel?.replaying)
const bankTurn = computed(() => {
  if (playback && s.value.won < 0)
    return {
      side: s.value.at,
      yours: false,
      label: s.value.ask === 'block' ? 'Đáp chiêu' : 'Đến quyền',
    }
  if (
    studying ||
    replaying.value ||
    s.value.won >= 0 ||
    s.value.drawWindow ||
    duel?.settled?.offered != null
  )
    return
  const side = frame.value?.actor ?? s.value.at
  const yours = side === me && canAct.value
  return { side, yours, label: yours ? 'Đến lượt bạn' : frame.value ? 'Đang đi' : 'Đến quyền' }
})
const dialog = ref(''),
  index = ref(0),
  selected = shallowRef<Action>(),
  aim = ref(false)
const effectDialog = 'Trạng thái'
const skillPreviewDialog = 'Xem chiêu'
const skillReading = shallowRef<{ lane: number; tier: number }>()
const effectReading = shallowRef<{ lane: number; id: string }>()
const skillDialogs = { mandate: 'Thiên Mệnh', ...royalSkillLabels }
function cardDialog(card: PresentedCard) {
  return card.display.theme ? skillDialogs[card.display.theme] : 'Chi tiết chiêu'
}
function readScriptCard(card: PresentedCard) {
  const kind = card.display.theme
  if ((kind === 'law' || kind === 'passive') && openEffects(card.from, kind)) return
  dialog.value = cardDialog(card)
}
function openEffects(lane: number, id?: string) {
  const effects = pieceEffects.value[lane]
  const chosen = id ? effects.find((item) => item.id === id) : effects[0]
  if (!chosen) return false
  effectReading.value = { lane, id: chosen.id }
  dialog.value = effectDialog
  return true
}
let scriptedDialog = ''
watch(
  () => (script?.reading ? (script.promotion ?? script.card) : undefined),
  (detail) => {
    if (detail && 'tree' in detail) {
      index.value = detail.from
      dialog.value = 'Thăng Vị'
    } else if (detail) readScriptCard(detail)
    else if (dialog.value === scriptedDialog) dialog.value = ''
    scriptedDialog = detail ? dialog.value : ''
  },
  { immediate: true },
)
const shownEffects = computed(() => {
  const reading = effectReading.value
  if (dialog.value !== effectDialog || !reading) return
  const effects = pieceEffects.value[reading.lane]
  const selected = effects.find((item) => item.id === reading.id) ?? effects[0]
  if (selected) return { lane: reading.lane, effects, selected }
})
const skillPreview = computed(() => {
  const reading = skillReading.value
  if (
    dialog.value !== skillPreviewDialog ||
    !reading ||
    !known(s.value, viewer.value, reading.lane)
  )
    return
  const { lane, tier } = reading
  const entry = quickSkills(s.value, lane, canAct.value && lane >> 2 === me ? choices.value : [])[
    tier
  ]
  return (
    entry && {
      lane,
      ...entry,
      formId: activeUnit(s.value, lane).id,
      blocked: entry.a ? '' : lockHint(s.value, lane, tier, canAct.value),
    }
  )
})
const readingCard = computed<PresentedCard | undefined>(() => {
  const preview = skillPreview.value
  if (preview)
    return {
      skill: preview.r,
      tier: preview.b,
      display:
        preview.r.type === 'M' ? { theme: 'mandate', rank: 'Thiên Mệnh', counter: null } : {},
      from: preview.lane,
      targets: [],
    }
  if (script?.card && dialog.value === cardDialog(script.card)) return script.card
})
function readSkill(lane: number, tier: number) {
  skillReading.value = { lane, tier }
  dialog.value = skillPreviewDialog
}
watch(shownEffects, (next) => {
  if (!next && dialog.value === effectDialog) dialog.value = ''
})
const readingPromotion = computed(() =>
  dialog.value === 'Thăng Vị' ? script?.promotion : undefined,
)
const name = (i: number) => identity(s.value, viewer.value, i)
const skill = (a?: Action | null) => (a?.kind === 'cast' ? skillOf(a) : null)
const castFormId = (a?: Action | null) => (a?.kind === 'cast' ? casterId(a) : undefined)
const spell = computed(() => skill(selected.value)),
  playing = computed(() => skill(frame.value?.action))
// Cast and resolution beats can carry a different spell from the one awaiting a reply.
// Keep individual movement, resource, reveal and result messages on their original beats.
const shownCast = computed(() => {
  const beat = frame.value
  if (!beat) return pause.value ? null : s.value.pending
  return beat.action?.kind === 'cast' &&
    ['cast', 'spell', 'strike', 'ult', 'block'].includes(beat.fx)
    ? beat.action
    : null
})
const hand = ref<number>()
const bookRank = ref(0),
  startForm = ref<string>()
const path = ref<number[]>([])
const placed = ref<number[]>([])
const distance = ref(0)
const ownKing = computed(() => E.indices[me].find((i) => by(s.value.men[i].id).king)!)
const sourceFor = (a: Action) => (a.i === -1 ? ownKing.value : a.i)
const source = computed(() => {
  return hand.value ?? ownKing.value
})
const ready = computed(() =>
  canAct.value
    ? [
        ...new Set(
          choices.value
            .filter((a) => ['promote', 'cast', 'move', 'gift', 'open', 'banish'].includes(a.kind))
            .map((a) => sourceFor(a)!),
        ),
      ]
    : [],
)
// Select the skill once. Subsequent taps only narrow this skill's legal paths.
const initialAim = computed(() =>
  selected.value
    ? aimOptions(choices.value, selected.value, [])
    : { exact: [], next: [], candidates: [], sequential: false },
)
const field = computed(() =>
  aim.value && selected.value && path.value.length
    ? aimCells(initialAim.value.candidates, initialAim.value.sequential, path.value, placed.value)
    : { ...initialAim.value, cells: [], options: [] },
)
const target = computed(() => {
  const list = field.value.exact
  return list.length === 1 ? list[0] : list.find((a) => choiceDistance(a) === distance.value)
})

const solePath = computed(() => {
  const a = selected.value
  if (a?.kind !== 'cast') return false
  const list = initialAim.value.candidates
  return !!list.length && list.every((v) => String(v.a) === String(list[0].a))
})
const relay = computed(() => (aim.value ? selected.value?.relay : undefined))
const badges = computed(() => {
  const labels = roleBadges(
    target.value ?? selected.value,
    path.value,
    field.value.next,
    solePath.value,
  )
  const mark = relay.value
  if (mark) {
    labels.set(mark.lane, 'Mang dấu')
    for (const lane of E.indices[me])
      if (!labels.has(lane) && onColor((i) => s.value.men[i].p, lane, markColor(mark)))
        labels.set(lane, 'Giữ màu')
  }
  return labels
})
const highlights = computed(() =>
  aim.value
    ? [...new Set([...path.value, ...field.value.next, ...(target.value?.hits ?? [])])]
    : [],
)
const canSuggest = computed(
  () =>
    !training &&
    !watching &&
    canAct.value &&
    !replaying.value &&
    !frame.value &&
    !pause.value &&
    (duel?.settled?.offered == null || duel.settled.offered === me),
)
const advice = useAdvisor(me, s, choices, canSuggest)
const suggestion = computed(() => (advice.value ? explain(s.value, me, advice.value) : undefined))
watch(suggestion, (value) => {
  if (!value && dialog.value === 'Quân sư') dialog.value = ''
})
// Let players explore other branches without steering their targeting controls.
const advisorCue = computed<Cue | undefined>(() => {
  const a = advice.value
  if (!a || !canSuggest.value) return
  const origin = sourceFor(a)
  if (hand.value != null && hand.value !== origin) return
  if (
    aim.value &&
    (!field.value.candidates.includes(a) ||
      (target.value && target.value !== a && !field.value.next.length))
  )
    return
  return {
    action: a,
    origin,
    lanes: origin == null ? [] : [origin],
    cell: a.kind === 'move' ? Math.min(5, s.value.men[a.i].p + a.n) : undefined,
    seal: a.kind === 'decree' || a.kind === 'reset' ? me : undefined,
  }
})
const cue = computed<Cue | undefined>(() => {
  const c = guide ?? training?.cue.value ?? advisorCue.value
  const a = c?.action
  if (!a || !canAct.value || !c) return c
  if (aim.value && a.kind === 'cast' && selected.value?.code === a.code) {
    const next =
      field.value.sequential === true
        ? a.a[path.value.length]
        : a.a.find((i) => !path.value.includes(i))
    return {
      ...c,
      origin: undefined,
      tag: !training
        ? undefined
        : next != null && a.a.length > 1
          ? 'Đích ' + (a.a.indexOf(next) + 1)
          : 'Đích',
      lanes: next == null ? a.a : [next],
    }
  }
  return c
})
const marks = computed(() => {
  const a = cue.value?.action
  if (!canAct.value && a?.kind === 'move') return new Map([[a.i, s.value.men[a.i].p + a.n]])
  return landings(s.value, target.value, me)
})
const hint = computed(() => {
  const a = selected.value
  if (!a) return ''
  if (field.value.options.length) return 'Chọn ô đáp sáng trên cầu'
  if (field.value.exact.length > 1 && !target.value) return 'Chọn số bước'
  if (target.value && a.kind !== 'cast') return 'Xác nhận'
  if (a.kind === 'cast') {
    if (target.value) return field.value.next.length ? 'Có thể chọn thêm' : 'Xác nhận đích'
    return roleHint(a.code, path.value.length)
  }
  return a.kind === 'move' ? 'Chọn số bước' : 'Chọn cầu sáng'
})
const steps = computed(() =>
  canAct.value && s.value.phase === 'move' ? choices.value.filter((a) => a.kind === 'move') : [],
)
// Wait for every optional skill and reaction to resolve before revealing a forced ending.
const farewell = computed(() =>
  !training && !watching && !replaying.value && canAct.value
    ? online
      ? duel?.settled?.farewell && choices.value[0]?.kind === 'move'
        ? choices.value[0]
        : undefined
      : forcedFarewell(s.value, choices.value)
    : undefined,
)
const inspectingEnd = ref(false)
watch(farewell, () => {
  inspectingEnd.value = false
})
function sendKing() {
  const a = farewell.value
  if (a) act(a)
}
const sourceGlow = computed(() =>
  !canAct.value || steps.value.length || s.value.phase === 'open' || s.value.ask === 'gift'
    ? undefined
    : hand.value,
)
function info(i: number, b = 0, form?: string) {
  training?.stop()
  if (!known(s.value, viewer.value, i)) return roster(i >> 2)
  if (form === undefined && (watching || i >> 2 !== me) && openEffects(i)) return
  index.value = i
  bookRank.value = b
  startForm.value = form
  dialog.value = 'Thông tin cầu'
}
function tree(branch?: string) {
  const i = source.value,
    m = s.value.men[i]
  const promo = choices.value.find((a) => a.kind === 'promote' && a.i === i)
  info(i, 0, branch ?? (promo?.kind === 'promote' ? promo.form : (m.form ?? formsOf(m.id)[0]?.id)))
}
function pickLane(i: number) {
  const chosen = selected.value
  if (!chosen) return
  if (solePath.value) return
  if (field.value.options.length) return
  if (field.value.next.includes(i)) path.value = [...path.value, i]
  else if (path.value.includes(i)) return
  else {
    const start = initialAim.value
    if (start.next.includes(i)) {
      path.value = [i]
      placed.value = []
    } else {
      say('Chọn một cầu đang sáng.')
      return
    }
  }
  distance.value = 0
}
function chooseCell(i: number, cell: number) {
  if (field.value.options.some((option) => option.lane === i && option.cell === cell))
    placed.value = [...field.value.cells, cell]
}
function chooseStep(i: number, n: number) {
  const a = steps.value.find((v) => v.i === i && v.n === n)
  if (a) {
    pick(a)
    distance.value = n
  }
}
function undoTarget() {
  const earlierCells = placed.value.slice(0, -1)
  if (
    placed.value.length === path.value.length &&
    placed.value.length &&
    aimCells(initialAim.value.candidates, initialAim.value.sequential, path.value, earlierCells)
      .options.length
  ) {
    placed.value = earlierCells
    return
  }
  if (solePath.value) return
  distance.value = 0
  path.value = path.value.slice(0, -1)
  placed.value = placed.value.slice(0, path.value.length)
}
function spellState(b: number) {
  return castAt(b) ? '' : lockHint(s.value, index.value, b, canAct.value)
}
function detail() {
  if (selected.value?.kind === 'promote') tree(selected.value.form)
  else if (spell.value) dialog.value = 'Chi tiết chiêu'
  else if (selected.value?.kind === 'move') dialog.value = 'Cách chơi'
  else if (selected.value) dialog.value = 'Xem thao tác'
}
watch(
  choices,
  () => {
    hand.value = undefined
    cancel()
  },
  { flush: 'sync' },
)
function keyboard(e: KeyboardEvent) {
  if (
    dialog.value ||
    document.querySelector('dialog[open]') ||
    !canAct.value ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.repeat
  )
    return
  if (e.key === 'Escape') {
    cancel()
    return
  }
  if (e.key === 'Backspace' && aim.value && selected.value?.kind === 'cast') {
    e.preventDefault()
    undoTarget()
    return
  }
  if (e.key === 'Enter' && aim.value && target.value && !(e.target instanceof HTMLButtonElement)) {
    e.preventDefault()
    act(target.value)
    return
  }
  const digit = e.shiftKey ? e.code.replace(/^Digit/, '') : e.key
  if (/^[1-4]$/.test(digit)) {
    const c = Number(digit) - 1
    if (aim.value) {
      if (selected.value?.kind === 'promote') return
      if (
        selected.value?.kind === 'move' &&
        c < 2 &&
        steps.value.some((a) => a.i === selected.value?.i && a.n === c + 1)
      ) {
        distance.value = c + 1
        return
      }
      const match = field.value.next.filter((i) => i % 4 === c)
      if (match.length === 1) inspect(match[0])
      else if (match.length > 1) inspect(match.find((i) => i >> 2 === (e.shiftKey ? 1 - me : me))!)
    } else {
      const direct = choices.value.filter(
        (a) => ['open', 'gift', 'move'].includes(a.kind) && a.i != null && a.i % 4 === c,
      )
      inspect(direct[0]?.i ?? (e.shiftKey ? 1 - me : me) * 4 + c)
    }
  }
}
const skip = computed(() => choices.value.find((a) => ['pass', 'allow'].includes(a.kind)))
const decree = computed(() => choices.value.find((a) => a.kind === 'decree'))
const skipName = computed(() => passLabel(s.value))
const responding = computed(() => !training && canAct.value && s.value.ask === 'block')
const guards = computed(() => (responding.value ? responses(choices.value) : []))
const swims = computed(() => choices.value.filter((a) => a.kind === 'swim'))
const anchor = computed(() => {
  const a = selected.value
  if (!aim.value || !a) return hand.value
  if (a.kind === 'cast') return path.value.at(-1) ?? source.value
  return a.i ?? s.value.pending?.hits?.[0] ?? ownKing.value
})
// Only the chosen piece opens a command palette. Targeting restores the whole play area.
const showMenu = computed(() => canAct.value && !aim.value && hand.value !== undefined)
const showConfirm = computed(
  () => canAct.value && aim.value && (!training || field.value.exact.length > 0),
)
function dismissSurface(e: MouseEvent) {
  if (!(e.target instanceof Element) || e.target.closest('button,.field-pop,.dv-caption')) return
  if (aim.value) cancel()
  else hand.value = undefined
}
const phase = computed(
  () =>
    ({ open: 'Mở màn', pre: 'Trước cú chính', move: 'Cú chính', post: 'Sau cú chính' })[
      s.value.phase
    ],
)
const localDecision = computed(() => {
  if (!canAct.value || training || watching) return
  if (farewell.value) return { title: 'Tiễn Vua', detail: 'Chạm Tiễn Vua ở Vực để xác nhận.' }
  if (aim.value) {
    const title = !target.value
      ? selected.value?.kind === 'move' || field.value.exact.length > 1
        ? 'Chọn bước'
        : 'Chọn đích'
      : field.value.next.length
        ? 'Chọn thêm?'
        : 'Xác nhận'
    return { title, detail: hint.value }
  }
  if (showMenu.value && !s.value.ask)
    return { title: 'Chọn lệnh', detail: 'Chọn chiêu sáng hoặc xem điều kiện mở khóa.' }
  return playerDecision(s.value, choices.value, rival.toLowerCase())
})
const waiting = computed(() => {
  const v = s.value
  if (
    studying ||
    watching ||
    frame.value ||
    replaying.value ||
    pause.value ||
    net?.status ||
    v.won >= 0 ||
    v.drawWindow ||
    v.at === me ||
    duel?.settled?.offered != null
  )
    return
  return rivalDecision(v, rival)
})
const turnInfo = computed(() => {
  const v = s.value
  if (replaying.value) return 'Xem lại'
  if (pause.value) return 'Tạm dừng'
  if (audience) {
    if (net?.offline) return 'Kết nối lại…'
    if (!frame.value && v.won >= 0) return resultTitle.value
    return (
      'Xem · ' +
      sides[frame.value?.actor ?? v.at] +
      (frame.value ? '' : v.ask === 'block' ? ' đáp' : ' đi')
    )
  }
  if (watching) {
    if (!frame.value && v.won >= 0) return v.won === 2 ? 'Hòa' : resultTitle.value
    const side = sides[frame.value?.actor ?? v.at]
    return 'Máy ' + side + (frame.value ? '' : v.ask === 'block' ? ' đáp' : ' tính…')
  }
  if (frame.value) return beatName(frame.value) || labels[frame.value.fx] || 'Diễn biến'
  if (v.won >= 0) return v.won === 2 ? 'Hòa' : v.won === me ? 'Chiến thắng' : 'Thất bại'
  if (net?.status) return net.status
  if (v.drawWindow) return duel?.settled?.continuing ? 'Chờ quyết định hòa' : 'Lặp thế'
  if (online && duel?.settled?.offered != null && (duel.settled.offered !== me || v.at !== me))
    return duel.settled.offered === me ? 'Đã đề nghị hòa' : 'Đề nghị hòa'
  if (waiting.value) return rival + ' · ' + waiting.value.title
  return localDecision.value ? 'Bạn · ' + localDecision.value.title : 'Đang cập nhật…'
})
const headerLine = computed(() => {
  const v = s.value
  if (frame.value) {
    if (playing.value && ['cast', 'strike', 'spell', 'ult', 'spend'].includes(frame.value.fx))
      return playing.value.name
    if (frame.value.fx === 'demote')
      return 'Về dạng gốc · Giữ ' + v.men[frame.value.targets[0]]?.n + ' Lực'
    if (frame.value.fx === 'rescue')
      return 'Về ô 2 · Giữ ' + v.men[frame.value.targets[0]]?.n + ' Lực'
    if (frame.value.fx === 'seal' && frame.value.detail !== 'restore') return 'Hộ Giá · −1 Ấn'
  }
  if (v.won >= 0) return 'Kết trận'
  if (v.pending) return skillOf(v.pending).name
  return commandText(v, viewer.value)
})
const prompt = computed(() => {
  const v = s.value
  if (frame.value)
    return replaying.value
      ? 'Xem lại diễn biến'
      : beatName(frame.value) || labels[frame.value.fx] || 'Diễn biến'
  if (v.won >= 0) return resultTitle.value
  if (pause.value) return 'Đã tạm dừng'
  if (audience) return v.drawWindow ? 'Lặp thế' : phase.value
  if (watching) return 'Máy ' + sides[v.at] + ' đang tính…'
  if (net?.status) return net.status
  if (v.at !== me) return waiting.value?.title ?? turnInfo.value
  if (v.phase === 'open') return 'Mở màn'
  return localDecision.value?.title ?? phase.value
})
const message = computed(() => {
  const v = s.value
  if (script) return script.caption
  if (v.won >= 0 && duel?.settled?.outcome) return duel.settled.outcome
  if (v.winReason) return victoryText(v.winReason)!
  if (v.stormDraw) return stormDrawText
  if (v.won === 2) return 'Hai phe hòa do thế đầu lượt lặp lại.'
  if (v.won >= 0) return 'Vua phe ' + sides[1 - v.won] + ' rơi khi đã hết Ấn.'
  if (pause.value) return 'Chạm Tiếp tục để chơi.'
  if (aim.value && selected.value?.kind === 'move')
    return target.value ? 'Chạm ô khác để đổi nước.' : 'Chọn số bước trên cầu.'
  if (audience)
    return v.drawWindow
      ? 'Đang chờ hai kỳ thủ quyết định.'
      : teamName(v.at) + (v.ask === 'block' ? ' đang phản ứng…' : ' đang chọn nước…')
  if (watching)
    return v.drawWindow
      ? 'Thế đầu lượt lặp lần ' + v.drawWindow
      : 'Máy ' + sides[v.at] + ' · ' + teamName(v.at) + ' đang tính…'
  if (online && net?.status) return net.status
  if (waiting.value) return waiting.value.detail
  if (online && v.at !== me && duel?.settled?.offered === me)
    return 'Đang chờ đối thủ trả lời đề nghị hòa.'
  if (v.pending) return skill(v.pending)?.name + ' · ' + caption(v, me, v.pending)
  if (v.phase === 'pre' && !v.ask && E.currentOrder(v) !== v.cmd)
    return orderLabel(E.currentOrder(v)) + ' nếu quân nhận lệnh chưa trở lại.'
  return localDecision.value?.detail ?? turnInfo.value
})
const beatIcons: Record<string, string> = {
  pass: 'history',
  order: 'board',
  travel: 'step',
  fall: 'depart',
  abyss: 'depart',
  seal: 'wall',
  block: 'wall',
  flip: 'eye',
  charge: 'bolt',
  spend: 'bolt',
  promote: 'tree',
  demote: 'tree',
  ult: 'king',
  return: 'qn',
  rescue: 'step',
  end: 'king',
  strike: 'duel',
  storm: 'wave',
}
const banner = computed(() => {
  const v = s.value
  if (v.won >= 0)
    return { kind: 'result', icon: v.won === 2 ? 'compare' : 'king', title: prompt.value } as const
  if (net?.status) return { kind: 'wait', icon: 'clock', title: 'Kết nối' } as const
  if (v.drawWindow || duel?.settled?.offered != null)
    return {
      kind: 'wait',
      icon: 'compare',
      title: v.drawWindow ? 'Lặp thế' : 'Đề nghị hòa',
    } as const
  if (watching)
    return { kind: 'observe', icon: 'eye', title: v.ask ? prompt.value : phase.value } as const
  if (waiting.value) return { kind: 'wait', icon: 'clock', title: waiting.value.title } as const
  const icon =
    v.ask === 'gift'
      ? 'bolt'
      : v.phase === 'open'
        ? 'board'
        : v.phase === 'move'
          ? 'step'
          : 'skills'
  return {
    kind: 'play',
    icon,
    title: v.ask || v.phase === 'open' ? prompt.value : phase.value,
  } as const
})
// Only show a public bridge or the explicitly selected lane on the rail.
// The remote player's provisional choices never enter this projection.
const railLane = computed(() => {
  const v = s.value
  if (frame.value) return frame.value.targets.length === 1 ? frame.value.targets[0] : undefined
  if (v.won >= 0 || v.ask || v.phase === 'open' || v.drawWindow || net?.status) return
  const bridge = E.currentOrder(v)
  if (fixedBridge(bridge)) return bridge
})
const railSubject = computed(() => {
  const i = railLane.value
  if (i == null || !s.value.men[i]) return
  return { subject: label(i) + ' · ' + zones[s.value.men[i].p], hue: inks[i % 4] }
})
const report = computed(() => {
  const v = s.value
  const beat = frame.value
  if (readingCard.value && !readingCard.value.display.theme)
    return {
      actor: readingCard.value.from >> 2,
      title: name(readingCard.value.from),
      icon: beatIcons[beat?.fx ?? ''] || 'skills',
      summary: '',
      lanes: readingCard.value.targets,
    }
  if (dialog.value === 'Diễn biến chiêu' && beat)
    return {
      actor: beat.actor,
      title: beatName(beat) || labels[beat.fx] || 'Diễn biến',
      icon: beatIcons[beat.fx] || 'duel',
      summary: beat.text,
      lanes: beat.targets,
    }
  if (dialog.value === 'Chiêu đang chờ' && v.pending) {
    const a = v.pending
    return {
      actor: 1 - v.at,
      title: skillOf(a).name,
      icon: 'wall',
      summary: caption(v, viewer.value, a) || message.value,
      lanes: [a.i, ...a.a, ...a.hits],
    }
  }
  if (dialog.value === 'Chi tiết chiêu' && selected.value?.kind === 'cast') {
    const a = target.value
    return {
      actor: me,
      title: spell.value!.name,
      icon: 'skills',
      summary: a?.kind === 'cast' ? caption(v, viewer.value, a) || hint.value : hint.value,
      lanes: [selected.value.i, ...(a?.kind === 'cast' ? [...a.a, ...a.hits] : path.value)],
    }
  }
  if (dialog.value === 'Xem thao tác' && selected.value) {
    const a = selected.value
    return {
      actor: me,
      title: titles[a.kind],
      icon: 'board',
      summary: helps[a.kind] || message.value,
      lanes: a.i == null ? [] : [a.i],
    }
  }
  if (dialog.value === 'Cách chơi' && selected.value?.kind === 'move')
    return {
      actor: me,
      title: 'Cú chính',
      icon: 'target',
      summary: target.value ? 'Nước đang chọn' : 'Chọn số bước để đẩy quân.',
      lanes: [selected.value.i],
    }
  if (dialog.value === 'Thông tin lượt')
    return {
      actor: v.at,
      title: pause.value ? 'Tạm dừng' : turnInfo.value,
      icon: pause.value ? 'hold' : banner.value.icon,
      summary: message.value,
      lanes: railLane.value == null ? [] : [railLane.value],
    }
})
const moveReport = computed(() => {
  if (dialog.value !== 'Cách chơi' || selected.value?.kind !== 'move') return []
  const i = selected.value.i
  return steps.value
    .filter((a) => a.i === i)
    .map((a) => ({
      n: a.n,
      active: target.value?.n === a.n,
      ...forecastMove(s.value, viewer.value, a),
    }))
})
function tvCheck(id: string) {
  if (!canAct.value) return 'Chờ đến quyền.'
  return (
    E.promotionOff(s.value, index.value, id) ||
    (choices.value.some((a) => a.kind === 'promote' && a.i === index.value && a.form === id)
      ? ''
      : 'Chưa thể Thăng Vị ở nhịp này.')
  )
}
function promote(id: string) {
  if (readingPromotion.value?.tree.destination === id) {
    review?.step(1)
    return
  }
  const action = choices.value.find(
    (a) => a.kind === 'promote' && a.i === index.value && a.form === id,
  )
  if (action && canAct.value) act(action)
}
function castAt(b: number) {
  return (
    canAct.value &&
    choices.value.find(
      (a) =>
        a.kind === 'cast' &&
        (a.i === index.value ||
          (a.i === -1 && index.value >> 2 === me && by(s.value.men[index.value].id).king)) &&
        a.b === b,
    )
  )
}
function readyName(b: number) {
  const a = castAt(b)
  return a ? skillOf(a).name : ''
}
function roster(t: number) {
  training?.stop()
  index.value = t
  dialog.value = 'Đội hình'
}
// Published IDs stay in team order. Only known identities can be paired with a lane.
const lineup = computed(() =>
  s.value.teams[index.value].map((id, k) => {
    if (!id) return { id, slot: k + 1, king: false, title: 'Quân ẩn', i: undefined }
    const i = E.indices[index.value].find(
      (n) => known(s.value, viewer.value, n) && s.value.men[n].id === id,
    )
    return { id, slot: k + 1, king: by(id).king, title: i === undefined ? by(id).name : name(i), i }
  }),
)
const seatName = (t: number) => (t === me && !watching ? 'Bạn' : teamName(t))

function inspect(i: number) {
  if (watching) return info(i)
  if (training && !canAct.value) {
    training.stop()
    return info(i)
  }
  if (frame.value) {
    dialog.value = 'Diễn biến chiêu'
    return
  }
  if (!canAct.value) return info(i)
  if (aim.value) {
    if (selected.value?.kind === 'promote') return
    if (selected.value?.kind === 'move') {
      const step = steps.value.find((a) => a.i === i)
      if (step) pick(step)
      else say('Chọn cầu nhận lệnh.')
    } else pickLane(i)
    return
  }
  const direct = choices.value.find((a) => a.i === i && ['gift', 'open', 'move'].includes(a.kind))
  if (direct) return pick(direct)
  if (
    i >> 2 !== me ||
    s.value.phase === 'move' ||
    s.value.phase === 'open' ||
    s.value.ask === 'gift'
  )
    return info(i)
  if (hand.value === i) {
    hand.value = undefined
    return
  }
  hand.value = i
}
function cancel() {
  hand.value = undefined
  aim.value = false
  distance.value = 0
  path.value = []
  placed.value = []
  selected.value = undefined
  dialog.value = ''
}
function act(a: Action) {
  cancel()
  controller?.play(a)
}
function pick(a: Action | false | undefined) {
  if (!a || !canAct.value) return
  if (a.kind === 'move' && farewell.value) {
    cancel()
    inspectingEnd.value = false
    return
  }
  selected.value = a
  if (a.kind === 'pass' || a.kind === 'allow' || a.kind === 'swim') return act(a)
  dialog.value = ''
  distance.value = 0
  aim.value = true
  if (a.kind === 'cast') {
    hand.value = sourceFor(a)
    placed.value = []
    path.value = solePath.value ? [...a.a] : []
  } else path.value = route(a)
}
onMounted(() => {
  window.addEventListener('keydown', keyboard)
})
onBeforeUnmount(() => {
  clearTimeout(peekTimer)
  window.removeEventListener('keydown', keyboard)
})
function watchTurn(turn: number, offset?: number) {
  dialog.value = ''
  if (review) review.seek(turn, offset)
  else duel?.review(turn, offset)
}
function replayFromMenu() {
  dialog.value = ''
  duel?.replay()
}
function toggleView() {
  publicOnly.value = !publicOnly.value
  dialog.value = ''
}
function hold() {
  dialog.value = ''
  duel?.freeze()
}
</script>
<template>
  <div
    ref="arena"
    class="dv-arena"
    :class="{
      'van-hai': !!art,
      'with-advisor': !!advisorCue,
      highcourt: !!art && wide,
      'cloud-mobile': !!art && !wide,
      'dd-aim': aim,
      'dv-lite': lite,
      'study-arena': studying,
    }"
  >
    <div class="dv-board" @click="dismissSurface">
      <component v-if="art" :is="art.Backdrop" />
      <StormBackdrop v-if="weather === 'storm'" :still="lite" />
      <slot
        v-if="studying"
        name="crown"
        :aim="aim"
        :hand="hand"
        :cancel="cancel"
        :undo="undoTarget"
        :can-undo="!!path.length && !solePath && selected?.kind === 'cast'"
      />
      <header v-else-if="review" class="battle-crown replay-crown">
        <div class="battle-tools">
          <button
            v-if="archive"
            aria-label="Về Tàng Ảnh Các"
            title="Về Tàng Ảnh Các"
            @click="$emit('closeReplay')"
          >
            <Icon name="back" />
          </button>
          <FullscreenButton />
          <button class="battle-speed" aria-label="Tốc độ phát lại" @click="review.pace">
            ×{{ String(review.speed).replace('.', ',') }}
          </button>
        </div>
        <div class="turn-seal">
          <div class="turn-meta">
            <span>
              Lượt {{ s.turn }}
              <template v-if="script">· {{ sides[s.who] }}</template>
            </span>
            <strong>
              {{
                script
                  ? s.won >= 0
                    ? resultTitle
                    : s.ask === 'block'
                      ? 'Đáp chiêu'
                      : phase
                  : review.done
                    ? 'Kết trận'
                    : review.pause
                      ? 'Tạm dừng'
                      : 'Phát lại'
              }}
            </strong>
          </div>
          <div class="turn-command">
            <span class="turn-line">{{ script?.title ?? archive?.names.join(' · ') }}</span>
            <MatchClock v-if="script" :elapsed-ms="script.clock" />
            <WorldInfo :state="s" compact />
          </div>
        </div>
        <div class="battle-tools">
          <button
            aria-label="Chọn lượt xem lại"
            title="Chọn lượt xem lại"
            @click="dialog = 'Diễn biến'"
          >
            <Icon name="history" />
          </button>
          <button
            class="beat-prev"
            aria-label="Lùi một nhịp"
            :disabled="!review.cursor"
            @click="review.step(-1)"
          >
            <Icon name="prevBeat" />
          </button>
          <button
            :aria-label="review.done ? 'Phát từ đầu' : review.pause ? 'Phát replay' : 'Tạm dừng'"
            :disabled="review.done && !review.cursor"
            @click="review.toggle"
          >
            <Icon :name="review.pause ? 'resume' : 'hold'" />
          </button>
          <button
            class="beat-next"
            aria-label="Tiến một nhịp"
            :disabled="review.done"
            @click="review.step(1)"
          >
            <Icon name="step" />
          </button>
        </div>
      </header>
      <header v-else-if="duel" class="battle-crown">
        <div class="battle-tools">
          <button
            v-if="replaying"
            class="exit-review"
            title="Trở về ván"
            aria-label="Trở về ván"
            @click="duel.leaveReview"
          >
            <Icon name="close" />
          </button>
          <button v-else aria-label="Tùy chọn trận" @click="dialog = 'Tùy chọn trận'">
            <Icon name="menu" :size="21" />
          </button>
          <FullscreenButton />
          <Social v-if="online" :online="online" field />
          <button
            class="battle-speed"
            :class="{ 'social-speed': online }"
            aria-label="Tốc độ diễn biến"
            @click="duel.pace"
          >
            ×{{ String(duel.speed).replace('.', ',') }}
          </button>
          <button
            class="quick-sound"
            :aria-label="duel.silent ? 'Bật âm' : 'Tắt âm'"
            :title="duel.silent ? 'Bật âm' : 'Tắt âm'"
            :aria-pressed="!duel.silent"
            @click="duel.audioToggle"
          >
            <Icon :name="duel.silent ? 'mute' : 'volume'" :size="19" />
          </button>
          <button
            v-if="!online || wide"
            class="desk-only lite-toggle"
            :aria-pressed="lite"
            title="Hiệu ứng nhẹ"
            @click="duel.toggleLite"
          >
            <Icon name="light" />
            Nhẹ
          </button>
        </div>
        <div class="turn-seal" :class="{ 'net-down': net?.offline }">
          <div class="turn-meta">
            <span>Lượt {{ s.turn }} · {{ sides[s.who] }}</span>
            <strong
              role="status"
              :data-player="localDecision?.title"
              :data-waiting="waiting && (s.ask || s.phase)"
            >
              {{ turnInfo }}
            </strong>
          </div>
          <div class="turn-command">
            <span class="turn-line">{{ headerLine }}</span>
            <MatchClock v-if="duel.matchTime" v-bind="duel.matchTime" />
            <WorldInfo :state="s" compact />
          </div>
        </div>
        <div class="battle-tools">
          <button
            v-if="replaying"
            class="beat-prev"
            title="Lùi một nhịp"
            aria-label="Lùi một nhịp"
            :disabled="counter.startsWith('1/')"
            @click="duel.previousBeat"
          >
            <Icon name="prevBeat" />
          </button>
          <template v-if="!aim || !canAct">
            <button
              class="desk-only"
              v-if="!frame && !watching"
              aria-label="Xem lại"
              title="Xem lại"
              :disabled="!duel.last.length"
              @click="duel.replay"
            >
              <Icon name="back" />
            </button>
            <button
              v-if="!frame || (watching && !replaying)"
              aria-label="Diễn biến"
              title="Diễn biến"
              @click="dialog = 'Diễn biến'"
            >
              <Icon name="history" />
            </button>
            <button
              v-if="frame || s.won < 0"
              :aria-label="pause ? 'Tiếp tục' : 'Tạm dừng'"
              @click="hold"
            >
              <Icon :name="pause ? 'resume' : 'hold'" />
            </button>
            <button
              v-if="frame || (match.nearBot && s.won < 0)"
              class="beat-next"
              aria-label="Từng bước"
              title="Từng bước"
              @click="duel.nextBeat"
            >
              <Icon name="step" />
            </button>
          </template>
          <button v-else aria-label="Hủy thao tác" @click="cancel"><Icon name="close" /></button>
        </div>
      </header>
      <WeatherAnnouncement
        v-if="(!guided || guide?.area === 'weather') && s.won < 0"
        :weather="weather"
        :still="lite"
        :announce-on-mount="!training"
      />
      <div class="dv-field">
        <RoyalNotice
          v-if="frame && royalTheme && !script?.reading"
          :theme="royalTheme"
          :title="frame.title ?? frame.text"
          :owner="frame.from >= 0 ? name(frame.from) : undefined"
          :lite="lite"
        />
        <StormGust v-if="frame?.fx === 'storm'" :lite="lite" />
        <i class="ritual-fx fx-step route-mark" aria-hidden="true"></i>
        <template v-for="(t, k) in [me, opposite(me)]" :key="t">
          <Chasm
            v-if="k === 1"
            :class="{ 'study-glow': cue?.area === 'chasm' }"
            :inert="guided || undefined"
            :me="me"
            :men="s.men"
            :steps="steps"
            :farewell="!!farewell"
            :cue="cue"
            :landings="marks"
            @step="chooseStep"
          >
            <div
              v-if="canAct && !aim && skip && !showMenu && !responding"
              class="rift-actions"
              :class="{ 'with-swim': swims.length > 0 }"
            >
              <button
                v-for="swim in swims"
                :key="swim.i"
                type="button"
                class="tray-swim"
                :class="{
                  'study-glow': cue?.action?.kind === 'swim' && cue.action.i === swim.i,
                }"
                :aria-label="'Bơi né · ' + label(swim.i)"
                @click="pick(swim)"
              >
                Bơi né · {{ colors[swim.i % 4] }}
              </button>
              <button
                v-if="decree"
                :class="{ 'study-glow': cue?.action?.kind === 'decree' }"
                class="tray-stop"
                aria-label="Kháng Chỉ · 1 Ấn"
                @click="pick(decree)"
              >
                Kháng Chỉ
              </button>
              <button
                class="tray-pass"
                :data-pass="s.pass ? s.phase : 'give'"
                :class="{ 'study-glow': cue?.action?.kind === skip.kind }"
                @click="act(skip)"
              >
                {{ skipName }}
              </button>
            </div>
            <b v-else-if="frame">{{ counter }}</b>
            <button
              v-else-if="responding && !aim && !showMenu && suggestion"
              class="reply-tip"
              aria-label="Xem gợi ý của Quân sư"
              @click="dialog = 'Quân sư'"
            >
              <Relic name="advisor" />
              Quân sư
            </button>
            <b v-else-if="responding && !aim && !showMenu">Đáp chiêu</b>
            <b v-else-if="!canAct && cue?.action?.kind === 'swim'" class="study-glow">Bơi né</b>
            <b
              v-else-if="
                !canAct && cue?.action && ['pass', 'decree', 'allow'].includes(cue.action.kind)
              "
              class="study-glow"
            >
              {{ cue.action.kind === 'decree' ? 'Kháng Chỉ' : skipName }}
            </b>
            <b v-else-if="waiting?.cue" class="waiting-cue" :data-waiting="s.ask">
              {{ waiting.cue }}
            </b>
            <b v-else-if="!canAct">
              {{ pause && (!script || s.won < 0) ? 'Tạm dừng' : s.won >= 0 ? 'Kết trận' : 'Vực' }}
            </b>
            <b v-else>
              {{
                aim
                  ? target
                    ? 'Xác nhận'
                    : hint
                  : showMenu
                    ? name(source)
                    : s.phase === 'move'
                      ? 'Cú chính'
                      : prompt
              }}
            </b>
          </Chasm>
          <Bank
            :art="art"
            @peek="peek"
            :s="s"
            :t="t"
            :match="match"
            :viewer="viewer"
            :relay-viewer="archive ? me : viewer"
            :cue="cue"
            :guided="guided"
            :turn="bankTurn?.side === t ? bankTurn : undefined"
            :ready="aim ? emptyLanes : ready"
            :picks="path"
            :badges="badges"
            :landings="marks"
            :cell-options="field.options"
            :steps="steps"
            :hit="
              script?.reading
                ? (script.card?.targets ?? emptyLanes)
                : (target?.hits ?? s.pending?.hits ?? emptyLanes)
            "
            @step="chooseStep"
            @cell-choice="chooseCell"
            :targets="highlights"
            :source="
              script?.reading
                ? script.card?.from
                : sourceGlow != null && sourceGlow >> 2 === t
                  ? sourceGlow
                  : undefined
            "
            :focus="target?.i"
            :lite="lite"
            :still-water="pause"
            :swim-speed="review?.speed ?? duel?.speed ?? 1"
            :swimmer="frame?.fx === 'swim' ? frame.targets[0] : undefined"
            :gusting="gusting"
            :piece-effects="pieceEffects"
            :targeting="aim"
            @effects="openEffects"
            @roster="roster"
            @inspect="inspect"
            @info="info"
          />
        </template>
      </div>
      <slot
        v-if="studying"
        name="coach"
        :aim="aim"
        :cancel="cancel"
        :selected="selected"
        :target="target"
        :detail="detail"
      />
      <div
        v-else-if="!showConfirm"
        class="dv-caption"
        :class="{
          'response-bar': responding || (script?.card && s.ask === 'block'),
          'has-spell': !!shownCast || !!script?.card,
        }"
        aria-live="polite"
      >
        <template v-if="script?.card">
          <CommandCard
            :s="s"
            :me="viewer"
            :title="script.card.skill.name"
            :subtitle="sides[script.card.from >> 2] + ' · ' + name(script.card.from)"
            :lanes="script.card.targets"
            :rank-style="{
              edict: script.card.skill.type === 'I',
              ultimate: script.card.tier === 4,
            }"
            :read-label="
              script.card.display.theme === 'law'
                ? 'Xem Thần Luật'
                : script.card.display.theme === 'passive'
                  ? 'Xem Thánh Tính'
                  : 'Xem chiêu'
            "
            @details="readScriptCard(script.card)"
          >
            <template #badge>
              <RoyalEmblem v-if="script.card.display.theme" :theme="script.card.display.theme" />
              <Icon
                v-else-if="script.card.tier === 4 && script.card.skill.type !== 'B'"
                name="king"
                :size="20"
              />
              <template v-else>{{ script.card.display.rank }}</template>
            </template>
            {{ script.reading ? script.card.display.fee : script.caption }}
          </CommandCard>
          <div v-if="s.ask === 'block'" class="reply-choices">
            <button class="tray-pass" type="button" @click="review?.step(1)">
              <Icon name="step" :size="16" />
              Cho qua
            </button>
          </div>
        </template>
        <template v-else-if="shownCast">
          <Commands
            :action="shownCast"
            :s="s"
            :me="viewer"
            :actor="frame?.actor"
            :outcome="frame?.fx === 'block' ? frame.text : undefined"
            :description="frame?.text ?? waiting?.detail ?? localDecision?.detail"
            @details="dialog = frame ? 'Diễn biến chiêu' : 'Chiêu đang chờ'"
          />
          <div v-if="responding" class="reply-choices">
            <button
              class="tray-pass"
              :class="{ 'study-glow': advisorCue?.action?.kind === 'allow' }"
              @click="pick(skip)"
            >
              <Icon name="step" :size="16" />
              Cho qua
            </button>
            <button
              v-if="decree"
              class="tray-stop"
              :class="{ 'study-glow': advisorCue?.action?.kind === 'decree' }"
              @click="pick(decree)"
            >
              <Icon name="wall" :size="16" />
              Kháng Chỉ · {{ s.seals[me] === 1 ? 'Ấn cuối' : '1 Ấn' }}
            </button>
            <button
              v-for="swim in swims"
              :key="swim.i"
              class="reply-guard reply-swim"
              :class="{
                'study-glow': advisorCue?.action?.kind === 'swim' && advisorCue.action.i === swim.i,
              }"
              @click="pick(swim)"
            >
              <Icon name="swim" :size="18" />
              Bơi né · {{ colors[swim.i % 4] }}
            </button>
            <button
              v-for="guard in guards"
              class="reply-guard"
              :class="{
                'study-glow':
                  advisorCue?.action?.code === guard.code && advisorCue?.action?.i === guard.i,
              }"
              :key="guard.i + '/' + guard.code"
              aria-haspopup="dialog"
              @click="readSkill(guard.i, guard.b)"
            >
              <Icon name="wall" :size="16" />
              {{ skillOf(guard).name }}
            </button>
          </div>
        </template>
        <TurnBanner
          v-else-if="frame"
          kind="event"
          v-bind="railSubject"
          :icon="replaying && !script ? 'history' : beatIcons[frame.fx] || 'duel'"
          :title="
            script?.title ??
            (replaying ? 'Xem lại' : sides[frame.actor]) +
              ' · ' +
              (beatName(frame) || labels[frame.fx] || 'Diễn biến')
          "
          :text="frame.text"
          :detail-label="'Xem diễn biến · ' + frame.text"
          @details="dialog = 'Diễn biến chiêu'"
        />
        <TurnBanner
          v-else-if="pause && (!script || s.won < 0)"
          kind="pause"
          icon="hold"
          title="Tạm dừng"
          :text="message"
          detail-label="Xem thông tin lượt đang dừng"
          @details="dialog = 'Thông tin lượt'"
        />
        <TurnBanner
          v-else-if="
            suggestion &&
            !showMenu &&
            !aim &&
            (peekState.lane == null ||
              !!s.ask ||
              s.phase === 'open' ||
              !known(s, viewer, peekState.lane))
          "
          kind="advice"
          icon="advisor"
          title="Quân sư"
          :text="suggestion.title"
          :reason="suggestion.why"
          :detail-label="'Xem gợi ý của Quân sư · ' + suggestion.title"
          @details="dialog = 'Quân sư'"
        />
        <TurnBanner
          v-else-if="showMenu"
          kind="menu"
          icon="skills"
          :title="name(source)"
          :subject="label(source) + ' · ' + s.men[source].n + ' Lực'"
          :hue="inks[source % 4]"
          :detail-label="'Xem hồ sơ ' + name(source)"
          @details="info(source)"
          text="Chạm chiêu để đọc và chọn có dùng hay không."
        />
        <Readout
          v-else
          :s="s"
          :peek="peekState"
          :enabled="!!art && wide && !aim && !s.ask && s.won < 0"
          :me="me"
          :viewer="viewer"
          :choices="canAct ? choices : undefined"
        >
          <TurnBanner
            v-bind="{ ...banner, ...railSubject }"
            :text="message"
            :detail-label="'Xem thông tin lượt · ' + banner.title + ' · ' + message"
            @details="dialog = 'Thông tin lượt'"
            :phase="
              !s.ask && s.won < 0 && !net?.status && !s.drawWindow && duel?.settled?.offered == null
                ? s.phase
                : undefined
            "
          />
        </Readout>
      </div>
      <Farewell
        v-if="frame?.herald"
        :actor="frame.actor"
        :online="!!online"
        :own="frame.targets[0] >> 2 === frame.actor"
        :lane="frame.targets[0]"
        :turn="s.turn"
        :lite="lite"
        :watching="watching"
      />
      <Farewell
        v-if="farewell && !inspectingEnd && !dialog"
        :turn="s.turn"
        :own="farewell.i >> 2 === me"
        :lane="farewell.i"
        :lite="lite"
        @back="inspectingEnd = true"
        @send="sendKing"
      />
      <FieldTray
        v-if="(showMenu || showConfirm) && anchor != null"
        :key="aim ? 'dock' : 'menu'"
        :docked="!training && aim"
        :fixed="solePath"
        :can-undo="!!placed.length || (!solePath && !!path.length)"
        :cell-options="field.options"
        @detail="detail"
        :s="s"
        :me="me"
        :choices="choices"
        :source="source"
        :anchor="anchor"
        :guide="cue?.action"
        :chosen="aim ? selected : undefined"
        :complete="target"
        :exact="field.exact"
        :path="path"
        :hint="hint"
        :effect-count="pieceEffects[source]?.length"
        @select="pick"
        @read-skill="readSkill"
        @play="act"
        @info="info"
        @undo="undoTarget"
        @cancel="cancel"
        @tv="tree"
        @effects="openEffects(source)"
        @distance="distance = $event"
        @cell-choice="chooseCell"
      />
      <div
        v-if="
          net &&
          !frame &&
          !pause &&
          s.won < 0 &&
          duel?.settled?.offered != null &&
          !audience &&
          duel.settled.offered !== me
        "
        class="field-result"
        role="dialog"
        aria-label="Đề nghị hòa"
      >
        <Icon name="compare" :size="30" />
        <strong>Đề nghị hòa</strong>
        <span class="opponent-name">{{ enemy }} muốn kết thúc ván với tỉ số hòa.</span>
        <div>
          <button :disabled="net.busy" @click="command('decline')">Từ chối</button>
          <button :disabled="net.busy" class="primary" @click="command('accept')">
            Đồng ý hòa
          </button>
        </div>
      </div>
      <div
        v-if="duel && !watching && !frame && !pause && s.drawWindow && s.won < 0"
        class="field-result"
        role="dialog"
        aria-label="Lặp thế đầu lượt"
      >
        <Icon name="qn" :size="30" />
        <strong>Lặp thế lần {{ s.drawWindow }}</strong>
        <span class="opponent-name">
          {{
            online
              ? duel.settled?.continuing
                ? 'Chờ đối thủ quyết định.'
                : 'Một bên có thể yêu cầu hòa. Cả hai chọn tiếp tục để chơi tiếp.'
              : s.drawWindow >= 4
                ? 'Máy yêu cầu hòa.'
                : 'Hai bên có quyền hòa trước hành động đầu tiên.'
          }}
        </span>
        <div>
          <button
            v-if="online || s.drawWindow < 4"
            :disabled="duel.settled?.continuing || net?.busy"
            @click="duel.decideDraw(false)"
          >
            Chơi tiếp
          </button>
          <button class="primary" @click="duel.decideDraw(true)">
            {{ !online && s.drawWindow >= 4 ? 'Xem kết quả' : 'Yêu cầu hòa' }}
          </button>
        </div>
      </div>
      <div
        v-if="!studying && !archive && !frame && s.won >= 0"
        class="field-result final-banner"
        role="status"
        :data-result="s.won === 2 ? 'draw' : watching || s.won === me ? 'win' : 'loss'"
      >
        <div class="final-medal">
          <Icon v-if="s.won === 2" name="compare" :size="36" />
          <Relic v-else name="king" />
        </div>
        <strong>{{ prompt }}</strong>
        <span v-if="net && duel?.settled?.outcome" class="opponent-name">
          {{ duel.settled.outcome }}
        </span>
        <span v-else-if="script" class="opponent-name">{{ script.caption }}</span>
        <span v-else-if="s.winReason" class="opponent-name">
          {{ victoryText(s.winReason) }}
        </span>
        <span v-else class="opponent-name">
          {{
            watching
              ? s.won === 2
                ? audience
                  ? 'P · Q'
                  : 'Máy P · Máy Q'
                : teamName(s.won)
              : enemy
          }}
          · {{ s.turn }} lượt
        </span>
        <MatchClock
          v-if="script || duel?.matchTime"
          :elapsed-ms="script?.clock ?? duel!.matchTime!.elapsedMs"
          summary
        />
        <div class="final-score">
          <div v-for="t in [me, 1 - me]" :key="t">
            <b>{{ sides[t] }} · {{ seatName(t) }}</b>
            <span class="opt-seals" :aria-label="s.seals[t] + ' Ấn'">
              <Seal v-for="n in 3" :key="n" :on="s.seals[t] >= n" />
            </span>
          </div>
        </div>
        <button
          v-if="(review?.history ?? duel?.history)?.length"
          class="final-replay"
          @click="dialog = 'Diễn biến'"
        >
          <Icon name="history" />
          Xem lại theo lượt
        </button>
        <slot
          v-if="match.trial"
          name="trial-result"
          :won="s.won === me"
          :moment="trialMoment"
          :review="reviewTrialTurn"
        />
        <template v-if="net?.room && audience">
          <span class="opponent-name">
            {{ net.room.closed ? 'Phòng đã khép lại.' : 'Bạn sẽ xem tiếp nếu hai kỳ thủ tái đấu.' }}
          </span>
          <button class="primary" @click="net.lobby()">Rời khán đài</button>
        </template>
        <template v-else-if="net?.room">
          <span class="opponent-name">
            {{
              net.room.closed
                ? 'Đối thủ đã rời phòng.'
                : net.room.again[1 - net.room.seat]
                  ? 'Đối thủ mời tái đấu.'
                  : net.room.again[net.room.seat]
                    ? 'Đang chờ đối thủ…'
                    : 'Mã xem ' + net.room.code + ' · Ván ' + net.room.round
            }}
          </span>
          <div>
            <button :disabled="net.busy" @click="net.send({ op: 'leave' })">Rời phòng</button>
            <button
              v-if="!net.room.closed"
              class="primary"
              :disabled="net.busy || net.room.again[net.room.seat]"
              @click="net.send({ op: 'rematch' })"
            >
              Tái đấu
            </button>
          </div>
        </template>
        <div v-else-if="!script">
          <button @click="$emit('prepare')">
            <Icon :name="match.trial ? 'back' : 'mix'" :size="16" />
            {{ match.trial ? 'Về bản đồ' : 'Đổi đội' }}
          </button>
          <button class="primary" @click="$emit('restart')">
            <Icon name="resume" :size="16" />
            {{ watching ? 'Xem tái đấu' : match.blind ? 'Chọn kín ván mới' : 'Đấu lại' }}
          </button>
        </div>
      </div>
      <button v-else-if="pause && !frame" class="field-resume" @click="hold">
        <Icon name="resume" />
        Tiếp tục
      </button>
    </div>
  </div>
  <Modal
    v-if="dialog"
    :wide="['Thông tin cầu', 'Thăng Vị'].includes(dialog)"
    :title="
      shownEffects
        ? name(shownEffects.lane)
        : dialog === 'Thông tin cầu' && known(s, viewer, index) && formsOf(s.men[index].id).length
          ? 'Thăng Vị'
          : dialog
    "
    :atlas="['Thông tin cầu', 'Thăng Vị'].includes(dialog) && known(s, viewer, index)"
    :previous="dialog === 'Cách chơi'"
    @back="dialog = 'Tùy chọn trận'"
    @close="dialog = ''"
  >
    <template v-if="skillPreview" #actions>
      <p v-if="skillPreview.blocked" class="skill-preview-lock">{{ skillPreview.blocked }}</p>
      <div class="row between skill-preview-actions">
        <button type="button" @click="dialog = ''">Quay lại</button>
        <button
          type="button"
          class="primary skill-preview-use"
          :class="{
            'study-glow':
              skillPreview.a && (cue ?? advisorCue)?.action?.code === skillPreview.a.code,
          }"
          :disabled="!skillPreview.a"
          @click="pick(skillPreview.a)"
        >
          <Icon name="skills" :size="17" />
          Dùng chiêu
        </button>
      </div>
    </template>
    <TurnDetails v-if="report" v-bind="report" :state="s" :viewer="viewer" :phase="phase">
      <div v-if="dialog === 'Thông tin lượt'" class="report-command">
        <Icon name="board" />
        {{ headerLine }}
      </div>
      <div
        v-for="item in moveReport"
        :key="item.n"
        class="report-route"
        :class="{ marked: item.active }"
      >
        <b>+{{ item.n }}</b>
        <div>
          <strong>{{ item.destination }}</strong>
          <small>{{ item.terminal ? 'Kết quả' : 'Lệnh kế' }} · {{ item.next }}</small>
          <small v-if="item.detail">{{ item.detail }}</small>
        </div>
        <Icon v-if="item.active" name="check" />
      </div>
    </TurnDetails>
    <PieceEffects
      v-if="shownEffects"
      :effects="shownEffects.effects"
      :selected="shownEffects.selected"
      @select="openEffects(shownEffects.lane, $event)"
    />
    <Ability
      v-else-if="readingCard"
      single
      :r="readingCard.skill"
      :b="readingCard.tier"
      :display="readingCard.display"
      :owner="name(readingCard.from)"
      :form-id="skillPreview?.formId"
    />
    <DuelOptions
      v-else-if="duel && dialog === 'Tùy chọn trận'"
      :duel="duel"
      :match="match"
      :online="online"
      @resign="dialog = 'Nhận thua'"
      @draw="command(duel.settled?.offered === me ? 'decline' : 'offer')"
      :palace="!!art"
      :public-only="publicOnly"
      @view="toggleView"
      @hold="hold"
      @replay="replayFromMenu"
      @fullscreen="dialog = ''"
      @court="swapCourt"
      @help="dialog = 'Cách chơi'"
      @prepare="$emit('prepare')"
    />
    <section class="strategy-note" v-else-if="dialog === 'Quân sư' && suggestion">
      <Relic name="advisor" />
      <h3>{{ suggestion.title }}</h3>
      <p>{{ suggestion.why }}</p>
      <Ability
        v-if="suggestion.skill && advice?.kind === 'cast'"
        single
        :r="suggestion.skill"
        :b="advice.b"
        :form-id="castFormId(advice)"
      />
      <p v-if="s.pending">Chiêu đang chờ · {{ skillOf(s.pending).name }}</p>
      <small>Quân sư chỉ xét nước trước mắt. Bạn có thể thử cách khác.</small>
      <AdvisorToggle />
      <button class="primary" @click="dialog = ''">Về sân</button>
    </section>
    <template v-else-if="net && dialog === 'Nhận thua'">
      <p>Đối thủ sẽ thắng ván này. Hai bên vẫn có thể mời nhau tái đấu.</p>
      <div class="row">
        <button @click="dialog = ''">Tiếp tục đấu</button>
        <button class="danger" :disabled="net.busy" @click="command('resign')">
          Xác nhận nhận thua
        </button>
      </div>
    </template>
    <DuelHelp v-else-if="dialog === 'Cách chơi'" :online="!!net" />
    <TurnLog
      v-else-if="(review || duel) && dialog === 'Diễn biến'"
      :history="review?.history ?? duel!.history"
      @watch="watchTurn"
    />
    <template v-else-if="dialog === 'Diễn biến chiêu' && frame">
      <Ability
        single
        v-if="playing"
        :r="playing"
        :b="frame.action!.b!"
        :form-id="castFormId(frame.action)"
      />
    </template>
    <Ability
      single
      v-else-if="dialog === 'Chiêu đang chờ' && s.pending"
      :r="skillOf(s.pending)"
      :b="s.pending.b"
      :form-id="castFormId(s.pending)"
    />
    <Ability
      single
      v-else-if="dialog === 'Chi tiết chiêu' && spell"
      :r="spell"
      :b="selected!.b!"
      :form-id="castFormId(selected)"
    />
    <section
      v-else-if="dialog === 'Đội hình'"
      class="arena-roster"
      :data-team="sides[index]"
      :aria-label="'Đội hình phe ' + sides[index]"
    >
      <div class="team-strip">
        <span class="roster-seat van-hai-seat" role="img" :aria-label="'Phe ' + sides[index]">
          <VanHaiMark kind="seat" />
          {{ sides[index] }}
        </span>
        <strong>{{ seatName(index) }}</strong>
        <span class="opt-seals van-hai-plaque" role="img" :aria-label="s.seals[index] + ' Ấn'">
          <Seal v-for="n in 3" :key="n" :on="n <= s.seals[index]" />
        </span>
      </div>
      <div class="battle-roster">
        <button
          class="dv-listbtn"
          v-for="{ id, slot, king, title, i } in lineup"
          :key="slot"
          type="button"
          :disabled="!id"
          @click="id && show('card', id)"
        >
          <span class="roster-emblem">
            <Insignia
              v-if="id"
              :id="i === undefined ? id : activeUnit(s, i).id"
              :king="king"
              :class="group(by(id).set).style"
            />
            <VanHaiMark v-else kind="lock" />
            <span class="slot-number">{{ slot }}</span>
          </span>
          <span class="roster-name">
            <b>{{ title }}</b>
            <small v-if="id">
              <Icon :name="king ? 'king' : 'pawn'" :size="14" />
              {{ king ? 'Vua' : 'Tướng' }}
              <RoleLabel :role="i === undefined ? by(id).role : activeUnit(s, i).role" compact />
            </small>
          </span>
          <span v-if="i !== undefined" class="seen-lane" :style="{ '--lane-ink': inks[i % 4] }">
            <b class="roster-chip">
              <i class="roster-gem" aria-hidden="true"></i>
              {{ colors[i % 4] }}
            </b>
            <small>{{ zones[s.men[i].p] }} · {{ s.men[i].n }} Lực</small>
          </span>
          <span v-else class="unseen-lane roster-chip">
            <Icon name="hide" :size="15" />
            Chưa lộ
          </span>
          <Icon v-if="id" class="roster-arrow" name="more" :size="16" />
        </button>
      </div>
    </section>
    <template v-else-if="dialog === 'Thông tin cầu' || dialog === 'Thăng Vị'">
      <div class="lane-details">
        <i class="dot" :style="{ background: inks[index % 4] }"></i>
        <b>{{ label(index) }} · {{ zones[s.men[index].p] }}</b>
        <span>
          <Icon :name="s.men[index].f ? 'eye' : 'hide'" :size="16" />
          {{ s.men[index].f ? 'Đã lộ' : 'Đang ẩn' }}
        </span>
      </div>
      <SkillBook
        v-if="known(s, viewer, index)"
        :id="activeUnit(s, index).id"
        :profile="dialog === 'Thông tin cầu'"
        :initial="bookRank"
        :guide="cue?.action?.kind === 'promote' ? cue.action.form : undefined"
        :start-form="readingPromotion?.tree.destination ?? startForm"
        :force="s.men[index].n"
        live
        :preview="readingPromotion?.tree"
        :check="
          readingPromotion
            ? (id) => (id === readingPromotion?.tree.destination ? '' : 'Đã qua dạng này.')
            : !watching && index >> 2 === me
              ? tvCheck
              : undefined
        "
        :status="!watching && index >> 2 === me ? spellState : undefined"
        :ready-name="readyName"
        @cast="(b) => pick(castAt(b))"
        @promote="promote"
      />
      <button
        v-if="dialog === 'Thông tin cầu' && pieceEffects[index]?.length"
        type="button"
        class="piece-effect-trigger"
        aria-haspopup="dialog"
        @click="openEffects(index)"
      >
        <Icon name="skills" :size="17" />
        Trạng thái
        <span>{{ pieceEffects[index].length }}</span>
      </button>
    </template>
    <button
      v-if="report && dialog !== 'Cách chơi'"
      class="primary report-return"
      @click="dialog = ''"
    >
      <Icon name="back" :size="17" />
      Về sân
    </button>
  </Modal>
</template>
