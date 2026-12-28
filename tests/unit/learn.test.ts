// @vitest-environment happy-dom
import { it, expect } from 'vitest'
import { course } from '../../src/features/learn'
import { prepare } from '../../src/features/learn/course'
import { E } from '../../src/features/duel/match'
for (const lesson of course)
  it('Học chơi · ' + lesson.id, () => {
    const { match, rounds } = prepare(lesson)
    expect(rounds.length).toBeGreaterThan(0)
    for (const [i, r] of rounds.entries()) {
      expect(r.before).toEqual(i === 0 ? match.s : rounds[i - 1].after)
      expect(r.before.at).toBe(match.me)
      expect(E.legal(r.before)).toContainEqual(r.action)
      expect(r.frames.length).toBeGreaterThan(0)
      expect(r.hint).toBeTruthy()
    }
  })

import { afterEach, beforeEach, vi } from 'vitest'
import { createApp, nextTick, type App } from 'vue'
import { useProgress } from '../../src/features/learn/progress'
import { prefix } from '../../src/domain/storage'
import LessonRoom from '../../src/features/learn/LessonRoom.vue'
let app: App | undefined
beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = '<div id="app"></div>'
  vi.useFakeTimers()
})
afterEach(() => {
  app?.unmount()
  app = undefined
  vi.clearAllTimers()
  vi.useRealTimers()
  document.body.replaceChildren()
})
const q = (s: string) => document.querySelector<HTMLElement>(s)
async function click(s: string) {
  const el = q(s)
  if (!el) throw Error(s + ' · ' + q('.study-console')?.textContent)
  el.click()
  await nextTick()
}
function mount(id: string, initialMode: 'practice' | 'watch') {
  const lesson = course.find((x) => x.id === id)!
  const progress = useProgress()
  app = createApp(LessonRoom, {
    lesson,
    number: course.indexOf(lesson) + 1,
    hasNext: true,
    progress,
    initialMode,
  })
  app.mount('#app')
  return { lesson, progress }
}
const lane = (i: number) => '[data-lane="' + i + '"] .dv-road'
it('Học mẫu cho phép lùi, dừng và phát hết bài, không cấp điểm tự tập', async () => {
  const { progress } = mount('ho-gia', 'watch')
  await click('.study-beat')
  expect(q('.study-note')?.textContent).toContain('đẩy chính')
  await click('.study-prev')
  expect(q('.study-note')?.textContent).toContain('Vua Q ở ô 3')
  await click('.study-go')
  await click('.study-go')
  await vi.advanceTimersByTimeAsync(25000)
  expect(progress.log.value.records['ho-gia'].seen).toBe(false)
  await click('.study-go')
  await vi.runAllTimersAsync()
  expect(progress.log.value.records['ho-gia']).toMatchObject({ practiced: 0, seen: true })
  expect(q('.study-line')?.textContent).toContain('Đã xem hết')
})
it('Sai cầu không đi nước, chọn đúng rồi mở lại đúng bước', async () => {
  mount('mo-man', 'practice')
  await click(lane(3))
  await click('.tray-commit')
  expect(q('.mistake')).not.toBeNull()
  await click(lane(0))
  await click('.tray-commit')
  await vi.runAllTimersAsync()
  app!.unmount()
  const { progress } = mount('mo-man', 'practice')
  expect(q('.study-line')?.textContent).toContain('2/3')
  expect(progress.log.value.records['mo-man'].practiced).toBe(1)
})
for (const l of course)
  it(
    'Thực hành trên sân · ' + l.id,
    async () => {
      const keys = ['duel.v1', 'desk', 'teams.v1']
      keys.forEach((k) => localStorage.setItem(prefix + k, 'unchanged'))
      const { progress } = mount(l.id, 'practice')
      const { rounds } = prepare(l)
      if (l.id === 'chot-doi') {
        expect(q('.dv-arena')).toBeNull()
        await click('.study-lock')
        expect(document.querySelectorAll('.reveal-id')).toHaveLength(8)
        await click('.deal-sides')
        await click('[aria-label="Nhân Vương · Xanh nhạt"]')
        await click('.study-deploy')
      }
      for (const [index, r] of rounds.entries()) {
        const a = r.action
        if (index) await click('.study-go')
        if (a.kind === 'pass' || a.kind === 'allow') await click('.tray-pass.study-glow')
        else {
          if (a.kind === 'move') await click('.edge-drop.study-glow,.dv-step.study-glow.has-step')
          else if (a.kind === 'decree') await click('.tray-stop.study-glow')
          else {
            await click(lane(r.source!))
            if (a.kind === 'cast') {
              await click('.quick-rune.study-glow')
              if (!q('.field-confirm')) for (const i of a.a) await click(lane(i))
              if (a.distance) await click('.distance.study-glow')
            } else if (a.kind === 'reset' || a.kind === 'banish')
              await click('.piece-rites .study-glow')
            else if (a.kind === 'promote') {
              await click('.piece-tv.study-glow')
              await click('.branch-pair .study-glow')
            }
          }
          await click('.tray-commit.study-glow')
        }
        await vi.runAllTimersAsync()
        expect(progress.log.value.records[l.id].practiced).toBe(index + 1)
      }
      expect(q('.study-line')?.textContent).toContain('Đã thực hành')
      for (const k of keys) expect(localStorage.getItem(prefix + k)).toBe('unchanged')
    },
    15000,
  )

import RulesView from '../../src/views/RulesView.vue'
import LearnView from '../../src/views/LearnView.vue'
import { linkedLesson, go } from '../../src/domain/navigation'
it('Tra luật mở đúng bài trên sân, liên kết có thể dùng lại và quay về lộ trình', async () => {
  app = createApp(RulesView)
  app.mount('#app')
  const demos = Array.from(document.querySelectorAll<HTMLElement>('[data-lesson]'))
  expect(demos.length).toBeGreaterThanOrEqual(20)
  for (const d of demos) expect(course.some((l) => l.id === d.dataset.lesson)).toBe(true)
  await click('[data-lesson="ho-gia"]')
  expect(linkedLesson()).toBe('ho-gia')
  app.unmount()
  app = createApp(LearnView)
  app.mount('#app')
  await nextTick()
  expect(q('.study-title')?.textContent).toContain('Ấn cuối')
  expect(q('.edge-drop')?.textContent).toContain('+2 Rơi')
  expect(q('.study-badge')?.textContent).toContain('Đẩy')
  await click('[aria-label="Về lộ trình"]')
  expect(linkedLesson()).toBe('')
  const field = q('.study-index input') as HTMLInputElement
  field.value = 'Moc giap'
  field.dispatchEvent(new Event('input'))
  await nextTick()
  expect(q('.study-list')?.textContent).toContain('Thắp lại đúng đèn')
  go('home')
})
