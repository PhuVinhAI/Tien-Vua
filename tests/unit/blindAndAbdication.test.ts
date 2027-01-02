// @vitest-environment happy-dom
import { beforeEach, afterEach, vi, expect, it } from 'vitest'
import { createApp, nextTick, type App } from 'vue'
import { desk, restore, gameForSeat } from '../legacy/desk'
import { desk as library } from '../../src/domain/desk'
import { teamCode } from '../../src/domain/codes'
import { E, sealedBot, start, list, type Setup } from '../../src/features/duel/match'
import DuelSetup from '../../src/features/duel/DuelSetup.vue'
import ManualView from '../legacy/views/ManualView.vue'
import BlindBoard from '../legacy/manual/BlindBoard.vue'
import { manual } from '../legacy/manual/manual'
import { rulings } from '../../src/features/learn/rulings'
import { prepare } from '../../src/features/learn/course'
import { allBranches, availableForm } from '../../src/core/promotion'
import { STORM_RECALL_REVISION } from '../../src/core/skills/types'
import { prefix } from '../../src/domain/storage'
let app: App | undefined
const all = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s))
const tap = async (sel: string, idx = 0) => {
  const b = all(sel)[idx]
  if (!b) throw Error(sel)
  b.click()
  await nextTick()
}
const aa = ['LT-V', 'HB1-CK', 'XP-T', 'TC-L'],
  bb = ['TC-V', 'LT-C', 'XP-T', 'TC-L']
const code = async (ids: string[]) => {
  const field = document.querySelector<HTMLInputElement>('.sealed-input input')!
  field.value = teamCode(0, ids)
  field.dispatchEvent(new Event('input'))
  await nextTick()
  await tap('.seal-board')
}
beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = '<div id="app"></div>'
  Object.assign(desk, restore({}))
})
afterEach(() => {
  app?.unmount()
  app = undefined
  vi.restoreAllMocks()
})
it('Máy rút cả đội Kho, bỏ đội không hợp lệ và giữ bản chốt khi Kho thay đổi', () => {
  const team = { ids: aa.slice(), name: 'Đội A' }
  const pick = sealedBot([team, { ids: [], name: 'Trống' }], () => 0.99)
  team.ids[1] = 'XP-G'
  expect(pick).toEqual({ bot: 'custom', opponent: { name: 'Đội A', ids: aa } })
  expect(sealedBot([], () => 0.01).bot).toBe('XP')
  expect(sealedBot([], () => 0.25).bot).toBe('LT')
  expect(sealedBot([], () => 0.37).bot).toBe('TC')
  expect(sealedBot([], () => 0.53).bot).toBe('TS')
  expect(sealedBot([], () => 0.68).bot).toBe('HT')
  expect(sealedBot([], () => 0.78).bot).toBe('LH')
  expect(sealedBot([], () => 0.95).bot).toBe('PB')
})
it.each([0, 1])('Máy giấu đội đến khi chốt, bốc phe %s rồi mới đổi màu', async (t) => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.99)
  const selected: Setup[] = []
  library.pairs = [{ name: 'Đội tuyệt mật', ids: aa.slice() }]
  app = createApp(DuelSetup, {
    match: null,
    onStart: (x: Setup) => selected.push(x),
  })
  app.mount('#app')
  await nextTick()
  expect(
    all('.dv-general, .bot-vault, .tv-hue, .color-layout, .reveal-id, .deal-sides'),
  ).toHaveLength(0)
  expect(document.body.textContent).not.toContain('Đội tuyệt mật')
  library.pairs = []
  await tap('.lock-roster')
  expect(all('.reveal-id')).toHaveLength(8)
  expect(all('.sealed-roster [data-mark="lock"]')).toHaveLength(2)
  expect(all('.reveal-id .insignia')).toHaveLength(8)
  expect(all('.sealed-color-scene [data-mark="lock"]')).toHaveLength(1)
  expect(all('.opening-roles [data-team="P"] dd')[0].textContent).toBe('Đi lượt đầu')
  expect(all('.opening-roles [data-team="Q"] dd')[0].textContent).toBe('Chọn cầu P phải đẩy')
  expect(document.body.textContent).toContain('Đội tuyệt mật')
  expect(all('.duel-change,.lineup-launch,.dv-enter,.color-layout,.choose-format')).toHaveLength(0)
  random.mockReturnValue(t ? 0.75 : 0.25)
  await tap('.deal-sides')
  expect(all('.deal-sides')).toHaveLength(0)
  expect(all('.opening-roles, .sealed-color-scene')).toHaveLength(0)
  expect(all('.sealed-seat').map((seat) => seat.textContent?.trim())).toEqual(
    t ? ['Q', 'P'] : ['P', 'Q'],
  )
  expect(all('.sealed-roster [data-mark="lock"]')).toHaveLength(0)
  expect(all('.private-id')).toHaveLength(4)
  expect(all('.private-options .private-option')).toHaveLength(16)
  expect(all('.private-options .private-option[aria-pressed="true"]')).toHaveLength(4)
  const read = () =>
    all('.private-id').map((a) =>
      Array.from(a.querySelectorAll('button')).findIndex(
        (b) => b.getAttribute('aria-pressed') === 'true',
      ),
    )
  const original = read()
  await tap('.private-id button', original[1])
  expect(read()).toEqual([original[1], original[0], original[2], original[3]])
  await tap('.dv-enter')
  expect(selected[0]).toMatchObject({ me: t, blind: true, opponent: { ids: aa } })
  const match = start(selected[0])
  expect(match.s.teams[1 - t]).toEqual(aa)
  expect(match.s.at).toBe(1)
  expect(match.s.who).toBe(0)
  expect(match.s.men[t * 4 + original[1]].id).toBe(selected[0].ids[0])
  expect(
    E.visible(match.s, t ? 0 : 1)
      .men.slice(t * 4, t * 4 + 4)
      .every((m) => m.id === null),
  ).toBe(true)
})
it.each([0, 1])('Hai mã cùng ghi P, chỉ xác định phe khi bốc · A = %s', async (t) => {
  const before = JSON.stringify(desk.slots)
  app = createApp(BlindBoard)
  app.mount('#app')
  await nextTick()
  await code(aa)
  expect(document.body.textContent).not.toContain('Chưởng kỳ')
  expect(all('.reveal-id, .private-id, .sealed-input')).toHaveLength(0)
  await tap('.next-player')
  expect(document.body.textContent).not.toContain('Chưởng kỳ')
  expect(localStorage.getItem(prefix + 'desk') ?? '').not.toContain('HB1-CK')
  expect(desk.G).toBeFalsy()
  await code(bb)
  expect(all('.reveal-id')).toHaveLength(8)
  expect(all('.private-id,.seal-board,.lineup-launch')).toHaveLength(0)
  vi.spyOn(Math, 'random').mockReturnValue(t ? 0.8 : 0.2)
  await tap('.deal-sides')
  expect(document.querySelector('.seat-result')?.textContent).toContain(
    t ? 'Người B đi trước' : 'Người A đi trước',
  )
  await tap('.assign-bridges')
  await tap('.open-colors')
  await tap('.private-id button', 1)
  await tap('.mask-colors')
  expect(all('.private-id')).toHaveLength(0)
  await tap('.open-colors')
  await tap('.mask-colors')
  expect(all('.private-id')).toHaveLength(0)
  await tap('.start-record')
  const g = desk.G!
  expect(g.ids[t]).toEqual(aa)
  expect(g.ids[1 - t]).toEqual(bb)
  expect(g.hp).toEqual([3, 3])
  expect(g.q).toBe(-1)
  expect(g.show.every((x) => !x)).toBe(true)
  expect(g.marks.every((row) => new Set(row).size === 4 && row.every((x) => x >= 0))).toBe(true)
  expect(gameForSeat(g, 0).marks[1]).toEqual([-1, -1, -1, -1])
  expect(JSON.stringify(desk.slots)).toBe(before)
  expect(g.turn).toBe(1)
})
it('Có thể bỏ chọn kín giữa chừng mà vẫn còn ván trước', async () => {
  const { newGame } = await import('../legacy/manual/manual')
  newGame()
  desk.G!.seat = -1
  const saved = JSON.stringify(desk.G)
  app = createApp(ManualView)
  app.mount('#app')
  await nextTick()
  await tap('.new-blind')
  await code(aa)
  await tap('.modal-close')
  expect(all('dialog')).toHaveLength(0)
  expect(JSON.stringify(desk.G)).toBe(saved)
})
it.each(allBranches.filter((form) => availableForm(form, STORM_RECALL_REVISION)))(
  'Dạng $id mất nhánh nhưng giữ cả bốn mức Lực và dấu VU ở cả hai phe',
  (f) => {
    for (const t of [0, 1] as const)
      for (const n of [0, 1, 2, 3])
        for (const spent of [true, false]) {
          const team = list(f.set)
          const s = E.init([team, team], [...team, ...team]),
            i = t * 4
          s.phase = 'move'
          s.at = s.who = t
          s.cmd = i
          s.ult[t] = spent
          Object.assign(s.men[i], { p: 4, n, form: f.id, known: true, f: true })
          const restored = E.step(s, { kind: 'move', i, n: 1 })
          expect(restored.men[i]).toMatchObject({ p: 0, n, f: true, known: true })
          expect(restored.men[i].form).toBeUndefined()
          expect(restored.ult[t]).toBe(spent)
          expect(restored.seals[t]).toBe(2)
          const qn = E.step(restored, { kind: 'reset', i })
          expect(qn.men[i]).toMatchObject({ p: 0, n: 0, f: false, known: true })
          expect(qn.ult[t]).toBe(false)
        }
  },
)
it('Cùng thế có thể chuyển nhánh hoặc dùng VU, không cộng dồn 3 Lực', () => {
  const exercises = rulings.lessons
  const a = prepare(exercises.find((l) => l.id === 'doi-nhanh')!),
    b = prepare(exercises.find((l) => l.id === 'giu-luc')!)
  expect(a.rounds[0].after).toEqual(b.rounds[0].after)
  const after = a.rounds[0].after
  expect(after.men[0].n).toBe(3)
  expect(after.seals[0]).toBe(0)
  expect(a.rounds[1].after.men[0]).toMatchObject({ n: 0, form: 'XP-B' })
  expect(b.rounds[1].after.ult[0]).toBe(true)
  expect(b.rounds[1].after.men[0].n).toBe(0)
  after.ult[0] = true
  expect(E.legal(after).some((a) => a.b === 4)).toBe(false)
  expect(E.legal(after).some((a) => a.kind === 'promote')).toBe(true)
})
it('Bàn ghi giữ Lực, VU và cho đổi nhánh hoặc dùng VU ngay sau cú chính', async () => {
  const { newGame } = await import('../legacy/manual/manual')
  for (const promote of [true, false]) {
    desk.G = null
    desk.slots[0] = list('XP')
    newGame()
    const g = desk.G!,
      m = manual(g)
    m.order(0)
    g.forms![0] = 'XP-A'
    g.show[0] = 1
    g.p = [4, 2, 2, 0, 0, 2, 2, 3]
    g.lv[0] = 3
    g.hp[0] = 1
    m.mainMove(0, 1)
    expect(g.lv[0]).toBe(3)
    expect(g.hp[0]).toBe(0)
    expect(m.reasonOff(0, 4)).toBe('')
    expect(m.tvOff(0, 'XP-B')).toBe('')
    expect(promote ? m.promote(0, 'XP-B') : m.cast(0, 4)).toBe(true)
    expect(g.lv[0]).toBe(0)
  }
})
