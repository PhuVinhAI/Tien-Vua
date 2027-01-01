import { nextTick, ref, shallowRef } from 'vue'
import type { SavedTeam } from './types'
export const sections = {
  home: 'Sảnh chính',
  library: 'Thư viện',
  learn: 'Học chơi',
  trials: 'Thí Luyện Đài',
  roster: 'Sổ quân',
  skills: 'Tra chiêu',
  teams: 'Đội hình',
  duel: 'Đấu máy',
  pvp: 'Đấu người',
  replays: 'Tàng Ảnh Các',
  rules: 'Luật chơi',
}
export type Page = keyof typeof sections
export const places = [
  'learn',
  'trials',
  'pvp',
  'watch',
  'library',
  'teams',
  'duel',
  'rules',
  'roster',
  'skills',
  'replays',
] as const
const routes = {
  '#thu-vien': 'library',
  '#so-quan': 'roster',
  '#tra-chieu': 'skills',
  '#luat-choi': 'rules',
  '#tang-anh-cac': 'replays',
} as const
export const isTrials = () => /^#thi-luyen-dai(?:\/[a-z0-9-]+)?$/.test(location.hash)
export const linkedTrial = () => location.hash.match(/^#thi-luyen-dai\/([a-z0-9-]+)$/)?.[1] ?? ''
export const trialId = ref(linkedTrial())
export const mapRequested = ref(false)
export function returnToVanHai() {
  go('home')
  mapRequested.value = true
}
export function linkedPage(): Page | undefined {
  return isTrials() ? 'trials' : routes[location.hash as keyof typeof routes]
}
export function stageY() {
  return document.getElementById('main')?.scrollTop ?? 0
}
export function scrollStage(y = 0) {
  const stage = document.getElementById('main')
  if (stage) stage.scrollTop = y
}
export const isPvp = () => /^#pvp(?:\/|$)/.test(location.hash)
// The lobby replaces the URL on entry and exit without a hashchange. A later
// visit to the very same invitation still needs a fresh form.
export const roomVisit = ref(0)
let roomHash = isPvp() ? location.hash : ''
export function replaceRoomHash(hash: string) {
  roomHash = hash
  if (teamReturn.value?.origin === 'pvp') {
    teamReturn.value.hash = hash
    return
  }
  history.replaceState(null, '', location.pathname + location.search + hash)
}
export const isAcademy = () => /^#hoc-choi(?:\/|$)/.test(location.hash)
export const linkedLesson = () => location.hash.match(/^#hoc-choi\/([a-z0-9-]+)$/)?.[1] ?? ''
export const lessonId = ref(linkedLesson())
export const watchHash = '#may-dau-may'
export const watchingBots = ref(location.hash === watchHash)
export const page = ref<Page>(
  isPvp()
    ? 'pvp'
    : location.hash === '#dau-may' || watchingBots.value
      ? 'duel'
      : isAcademy()
        ? 'learn'
        : location.hash === '#doi-hinh'
          ? 'teams'
          : (linkedPage() ?? 'home'),
)
export const teamRequest = shallowRef<SavedTeam>(),
  toast = ref('')
export const modal = shallowRef<
  {
    kind:
      | 'card'
      | 'book'
      | 'basics'
      | 'compare'
      | 'skill'
      | 'ideas'
      | 'pack'
      | 'data'
      | 'cooldown'
      | 'copy'
    id: string
    index: number
  }[]
>([])
export function show(kind: (typeof modal.value)[number]['kind'], id = '', index = 0) {
  modal.value = [...modal.value, { kind, id, index }]
}
export const close = () => {
  modal.value = []
}
export function back() {
  modal.value = modal.value.slice(0, -1)
}
// Leave the setup mounted, including its private draft and the PvP heartbeat.
// Route data stays in memory. URLs carry neither the roster nor a seat token.
export const teamReturn = shallowRef<{
  origin: 'duel' | 'pvp' | 'trials'
  hash: string
  y: number
  label: string
  choose: (team: SavedTeam) => void
}>()
export function manageTeams(choose: (team: SavedTeam) => void, label?: string) {
  const origin = page.value
  if (origin !== 'duel' && origin !== 'pvp' && (origin !== 'trials' || !trialId.value)) return
  teamReturn.value = {
    origin,
    hash: location.hash,
    y: stageY(),
    label: label ?? (origin === 'duel' && watchingBots.value ? 'Máy đấu máy' : sections[origin]),
    choose,
  }
  close()
  page.value = 'teams'
  history.replaceState(null, '', location.pathname + location.search + '#doi-hinh')
  scrollStage()
}
export function returnToSetup(team?: SavedTeam) {
  const dest = teamReturn.value
  if (!dest) return
  close()
  teamReturn.value = undefined
  page.value = dest.origin
  history.replaceState(null, '', location.pathname + location.search + dest.hash)
  if (team) dest.choose({ name: team.name, ids: team.ids.slice() })
  void nextTick(() => scrollStage(dest.y))
}
export function spectate() {
  go('duel', false, '', true)
}
export function go(p: Page, team: SavedTeam | false = false, lesson = '', watch = false) {
  if (teamReturn.value) {
    if (p === 'teams') return
    if (
      p === teamReturn.value.origin &&
      !team &&
      (p !== 'trials' || lesson === trialId.value) &&
      (!isPvp() || location.hash === teamReturn.value.hash)
    )
      return returnToSetup()
    teamReturn.value = undefined
  }
  watchingBots.value = p === 'duel' && watch
  close()
  teamRequest.value = team ? { name: team.name, ids: team.ids.slice() } : undefined
  lessonId.value = p === 'learn' ? lesson : ''
  trialId.value = p === 'trials' ? lesson : ''
  page.value = p
  if (p === 'pvp') {
    const next = isPvp() ? location.hash : '#pvp'
    if (next !== roomHash) roomVisit.value++
    roomHash = next
  }
  const hash =
    p === 'pvp'
      ? roomHash
      : p === 'learn'
        ? '#hoc-choi' + (lesson ? '/' + lesson : '')
        : p === 'trials'
          ? '#thi-luyen-dai' + (lesson ? '/' + lesson : '')
          : p === 'duel'
            ? watch
              ? watchHash
              : '#dau-may'
            : p === 'teams'
              ? '#doi-hinh'
              : (Object.entries(routes).find(([, v]) => v === p)?.[0] ?? '')
  if (
    location.hash !== hash &&
    (hash ||
      linkedPage() ||
      location.hash === '#doi-hinh' ||
      location.hash === '#dau-may' ||
      location.hash === watchHash ||
      isAcademy() ||
      isPvp())
  )
    history.replaceState(null, '', location.pathname + location.search + hash)
  scrollStage()
}
let timer: number
export function say(message: string) {
  window.clearTimeout(timer)
  toast.value = message
  timer = window.setTimeout(() => (toast.value = ''), 3400)
}
export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    say('Đã chép vào bộ nhớ tạm.')
  } catch {
    show('copy', text)
  }
}
