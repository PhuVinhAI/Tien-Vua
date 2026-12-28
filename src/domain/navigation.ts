import { ref, shallowRef } from 'vue'
export const sections = {
  home: 'Thư viện',
  learn: 'Học chơi',
  roster: 'Sổ quân',
  skills: 'Tra chiêu',
  mix: 'Ghép đội',
  duel: 'Đấu máy',
  board: 'Bàn ghi',
  rules: 'Luật chơi',
}
export type Page = keyof typeof sections
export const isAcademy = () => /^#hoc-choi(?:\/|$)/.test(location.hash)
export const linkedLesson = () => location.hash.match(/^#hoc-choi\/([a-z0-9-]+)$/)?.[1] ?? ''
export const lessonId = ref(linkedLesson())
export const page = ref<Page>(
  location.hash === '#dau-may' ? 'duel' : isAcademy() ? 'learn' : 'home',
)
export const fromDesk = ref(false),
  toast = ref(''),
  theme = ref(document.documentElement.dataset.mode || 'auto')
export const themes: Record<string, string> = { auto: 'Theo thiết bị', light: 'Sáng', dark: 'Tối' }
export const modal = shallowRef<
  {
    kind:
      | 'card'
      | 'book'
      | 'basics'
      | 'compare'
      | 'skill'
      | 'duo'
      | 'theme'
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
export function go(p: Page, loadTeam = false, lesson = '') {
  close()
  fromDesk.value = loadTeam
  lessonId.value = p === 'learn' ? lesson : ''
  page.value = p
  const hash =
    p === 'learn' ? '#hoc-choi' + (lesson ? '/' + lesson : '') : p === 'duel' ? '#dau-may' : ''
  if (location.hash !== hash && (hash || location.hash === '#dau-may' || isAcademy()))
    history.replaceState(null, '', location.pathname + location.search + hash)
  window.scrollTo(0, 0)
}
let timer: number
export function say(message: string) {
  window.clearTimeout(timer)
  toast.value = message
  timer = window.setTimeout(() => (toast.value = ''), 3400)
}
export function setTheme(mode: string) {
  theme.value = mode
  document.documentElement.dataset.mode = mode
  try {
    localStorage.setItem('tv.theme', mode)
  } catch {}
  close()
}
export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    say('Đã chép vào bộ nhớ tạm.')
  } catch {
    show('copy', text)
  }
}
