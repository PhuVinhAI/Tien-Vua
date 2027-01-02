// @vitest-environment happy-dom
import { expect, it, beforeEach } from 'vitest'
import { engine as E, initial } from '../../studio/scenarios'
import { type Action, type State } from '../../src/core/engine.ts'
import { profiles, type Profile } from '../../src/core/strategies.ts'
import { castSkill } from '../../src/core/model.ts'
import { desk, restore } from '../legacy/desk'
import { manual, newGame } from '../legacy/manual/manual'
import { checkSet } from '../../src/domain/catalog'
import sets from '../../src/data/catalog.json'
import { caption } from '../../src/features/duel/match'
import { restoreMatch } from '../../src/features/duel/useMatch'
import { store } from '../../src/domain/storage'
import { createApp } from 'vue'
import Commands from '../../src/features/duel/Commands.vue'

const start = (p: Profile = 'XP', q: Profile = 'TC', historical = false) => {
  const s = initial(p, q)
  if (historical) delete s.xpRules
  return E.step(s, { kind: 'open', i: 0 })
}
const startOldXp = (q: Profile = 'TC') => start('XP', q, true)
function choose(s: State, code: string, where: (a: Action) => boolean = () => true) {
  const a = E.legal(s).find((x) => (x.kind === code || x.code === code) && where(x))
  if (!a) throw Error('Thiếu ' + code)
  return a
}
const use = (s: State, code: string, where?: (a: Action) => boolean) =>
  E.step(s, choose(s, code, where))
const has = (s: State, code: string) => E.legal(s).some((x) => x.code === code || x.kind === code)
beforeEach(() => {
  localStorage.clear()
  Object.assign(desk, restore({}))
})

it('32 quân, 135 ô, 3 L0 kép và không còn Tự Lộ', () => {
  const cards = Object.values(E.cards)
  expect(cards).toHaveLength(32)
  expect(cards.flatMap((c) => c.skills)).toHaveLength(135)
  expect(cards.filter((c) => c.skills[0].reveal).map((c) => c.id)).toEqual([
    'XP-K',
    'LT-C',
    'HB1-QS',
  ])
  for (const c of cards) {
    expect(c.skills[0].cost).toBe(0)
    expect(c.king ? 'I' : 'ASNL').toContain(c.skills[0].type)
    for (const r of c.skills.slice(1)) expect('IASNL').not.toContain(r.type)
  }
  expect(has(start(), 'expose')).toBe(false)
  for (const c of sets) expect(() => checkSet(c, [])).not.toThrow()
  const bad = structuredClone(sets[0])
  bad.members[1].skills[1].type = 'L'
  expect(() => checkSet(bad, [])).toThrow()
})
it.each(profiles)('%s · Đổi màu Vua cho cùng hoạt ảnh, nhật ký, phản ứng và góc nhìn máy', (p) => {
  const project = (other: number) => {
    const s = start(p)
    s.seals[0] = 0
    s.men[1].p = s.men[2].p = 2
    const ids = s.men.map((x) => x.id)
    s.men[0].id = ids[other]
    s.men[other].id = ids[0]
    const act = choose(s, p === 'XP' ? 'XP-V94:0' : p + '-V:0', (a) => p !== 'XP' || a.a?.[0] === 2)
    const notes: string[] = [],
      frames: unknown[] = []
    const x = E.step(s, act, notes, (v, txt, fx, to, from) =>
      frames.push([E.visible(v, 1), txt, fx, to, from]),
    )
    expect(x.pending?.i).toBe(-1)
    expect(x.men).toEqual(s.men)
    expect(x.orders[0]).toBe(true)
    expect(s.orders[0]).toBe(false)
    expect(x.seals[0]).toBe(0)
    const el = document.createElement('div')
    const app = createApp(Commands, { s: x, me: 1, action: x.pending! })
    app.mount(el)
    const ui = el.textContent
    expect(ui).toContain('Vương Lệnh')
    expect(el.querySelector('.spell-rank')?.textContent?.trim()).toBe('VL')
    expect(el.querySelector('.spell-effect')?.textContent?.trim()).toBeTruthy()
    app.unmount()
    const after = use(x, 'allow')
    expect(after.men[other].f).toBe(false)
    return [act, notes, frames, E.visible(x, 1), E.legal(x), ui, E.visible(after, 1)]
  }
  for (const i of [1, 2, 3]) expect(project(i)).toEqual(project(0))
})
it('Xé hàng không nhân đôi và Đẩy trả chỉ chặn khi nguồn ẩn', () => {
  const s = startOldXp()
  s.men[4].p = s.men[5].p = 2
  s.men[5].n = 3
  const x = use(s, 'XP-V:0')
  expect(use(x, 'allow').men[4].p).toBe(3)
  const y = use(x, 'TC-L:3')
  expect(y.men[0]).toEqual(s.men[0])
  expect(y.men[4].p).toBe(2)
  expect(y.men[5].n).toBe(1)
  expect(y.orders[0]).toBe(true)
})
it('Kháng Chỉ vẫn tính đã ra lệnh. QN Vua hồi ngay, cú chính không hồi lần nữa', () => {
  let s = use(use(startOldXp(), 'XP-V:0'), 'decree')
  expect(s.seals).toEqual([3, 2])
  expect(has(s, 'XP-V:0')).toBe(false)
  s = use(
    use(s, 'reset', (a) => a.i === 0),
    'pass',
  )
  expect(has(s, 'XP-V:0')).toBe(true)
  s = use(use(s, 'XP-V:0'), 'decree')
  expect(s.seals).toEqual([2, 1])
  s = use(use(use(s, 'pass'), 'pass'), 'move')
  expect(has(s, 'XP-V:0')).toBe(false)
  s = use(use(s, 'pass'), 'pass')
  expect(s.orders).toEqual([false, false])
  expect(has(use(s, 'pass'), 'XP-V:0')).toBe(false)
  s = use(use(use(use(use(s, 'pass'), 'pass'), 'move'), 'pass'), 'pass')
  expect(s.who).toBe(0)
  expect(has(s, 'XP-V:0')).toBe(true)
})
it('L1 lộ Vua. QN bằng Ấn cuối cho phép dùng lệnh còn nguyên và giữ ký ức', () => {
  let s = startOldXp()
  s.seals[0] = 1
  s.men[0].n = 1
  s.men[4].p = 1
  s = use(use(s, 'XP-V:1'), 'decree')
  expect(has(s, 'XP-V:0')).toBe(false)
  s = use(
    use(s, 'reset', (a) => a.i === 0),
    'pass',
  )
  expect(s.men[0]).toMatchObject({ known: true, f: false, l: false, n: 0 })
  expect(has(s, 'XP-V:0')).toBe(true)
})
it('Rút quân chọn đúng khoảng lùi, mở Tên đáp mà không tặng Lực', () => {
  const s = start('TC', 'XP')
  s.men[0].p = 3
  s.men[4].p = 1
  const actions = E.legal(s).filter((a) => a.code === 'TC-V:0')
  expect(new Set(actions.map(E.actionKey)).size).toBe(2)
  for (const a of actions) {
    expect(caption(s, 0, a)).toContain('Lùi ' + a.distance)
    const y = use(E.step(s, a), 'allow')
    expect(y.men[0]).toMatchObject({ p: 3 - a.distance!, n: 0, f: false })
    expect(has(use(y, 'pass'), 'TC-C:0')).toBe(true)
  }
})
it('Chặn Sân vẫn mở Lộ ngay với 0 Lực, sau khi khai bị chặn không thể hồi bằng đèn', () => {
  let s = use(use(start('LT'), 'LT-C:0'), 'decree')
  expect(s.men[1]).toMatchObject({ n: 0, l: true })
  expect(has(s, 'LT-C:0')).toBe(false)
  expect(has(s, 'LT-C:1')).toBe(false)
  const a = choose(s, 'LT-C:0L')
  if (a.kind !== 'cast') throw Error()
  expect(a.b).toBe(0)
  expect(castSkill(E.cards, a).name).toBe('Tô nét')
  s = use(E.step(s, a), 'decree')
  s.men[1].n = 3
  expect(has(s, 'LT-C:0L')).toBe(false)
  s = use(
    use(s, 'reset', (x) => x.i === 1),
    'pass',
  )
  expect(has(s, 'LT-C:0L')).toBe(false)
  expect(has(s, 'LT-C:0')).toBe(true)
})
it('Ép lộ trên cầu có thể mở Lộ. Hết đợt hoặc rơi thì mất cơ hội', () => {
  let s = startOldXp('LT')
  ;[s.men[5], s.men[6]] = [s.men[6], s.men[5]]
  s = use(use(s, 'XP-G:0'), 'allow')
  expect(has(s, 'LT-C:0L')).toBe(true)
  expect(has(s, 'LT-C:0')).toBe(false)
  s = use(use(s, 'pass'), 'pass')
  expect(s.men[6].l).toBe(false)
  s.men[6].p = 4
  s.cmd = 6
  s.men[6].f = false
  s = use(s, 'move')
  expect(s.men[6].l).toBe(false)
  expect(has(s, 'LT-C:0L')).toBe(false)
})
it('Phán quan chỉ có Lộ. Khai Án phí để mở Xử án, kiểm lại cặp khi đến quyền', () => {
  let s = start('LT')
  expect(has(s, 'LT-P:0')).toBe(false)
  s.men[3].n = s.men[4].n = 1
  s = use(use(use(s, 'LT-P:1'), 'allow'), 'pass')
  expect(has(s, 'LT-P:0')).toBe(true)
  for (let i = 4; i < 8; i++) s.men[i].p = i - 4
  expect(has(s, 'LT-P:0')).toBe(false)
})
it('Thám mã nối Tiếp cờ rồi Rút cờ', () => {
  let s = startOldXp()
  s.men[3].n = 1
  s.men[4].p = 2
  s = use(
    use(
      use(s, 'XP-T:0', (a) => a.a?.[0] === 0),
      'allow',
    ),
    'pass',
  )
  s = use(
    use(
      use(s, 'XP-T:0L', (a) => a.a?.[0] === 0),
      'allow',
    ),
    'pass',
  )
  expect(s.men[0].n).toBe(2)
  s = use(use(s, 'XP-T:1'), 'allow')
  expect(s.men[0].p).toBe(1)
  expect(s.men[3].n).toBe(0)
})
it('Quân sư nối Dụ binh, Điểm mặt, Chia rẽ theo ba lần đến quyền', () => {
  let s = start()
  s.teams[0][3] = s.men[3].id = 'HB1-QS'
  s.men[4].p = 1
  s.men[4].n = 2
  s.men[5].p = 2
  for (const code of ['HB1-QS:0', 'HB1-QS:0L', 'HB1-QS:1']) {
    s = use(
      use(
        use(s, code, (a) => a.a?.[0] === 4),
        'allow',
      ),
      'pass',
    )
  }
  expect(s.men[4]).toMatchObject({ p: 2, n: 1, f: true })
  expect(s.men[3].n).toBe(0)
})
it('Bàn ghi ẩn nguồn, cho hoàn tác và ghi Lộ của L0 kép một lần', () => {
  newGame()
  const g = desk.G!,
    m = manual(g)
  m.order(0)
  g.hp[0] = 0
  expect(m.command(0)).toBe(true)
  expect(m.command(0)).toBe(false)
  expect(g.note).toContain('Vương Lệnh')
  expect(g.show.every((n) => !n)).toBe(true)
  m.undo()
  const board = desk.G!,
    n = manual(board)
  expect(board.orders[0]).toBe(false)
  n.flip(3, 4)
  expect(n.cast(3, 0)).toBe(true)
  expect(n.cast(3, 0)).toBe(false)
})
it('Ván đang chờ Lộ ở v25 tiếp tục đúng nhánh L0, giữ phí đã trả', () => {
  const s = start('LT')
  const a = use(use(s, 'LT-C:0'), 'decree')
  const next = use(a, 'LT-C:0L')
  next.pending!.b = 1
  next.pending!.code = 'LT-C:1'
  const { orders, ...legacy } = next
  store('duel.v1', { me: 0, bot: 'TC', s: legacy, history: [] })
  const restored = restoreMatch()!.s
  expect(restored.pending?.code).toBe('LT-C:0L')
  expect(restored.seals[1]).toBe(2)
  expect(use(restored, 'allow').men[4].p).toBe(2)
})

it('Ván cũ không cho Phán quan khai Xử án lần nữa từ cùng lần lật', () => {
  const s = start('LT')
  const judge = s.men[3]
  judge.f = judge.known = judge.l = true
  const { orders, ...old } = s
  const history = [
    { turn: 1, t: 0, text: 'P Hồng lộ Phán quan · Phán quan khai Xử án · Q Vàng + Q Hồng' },
  ]
  store('duel.v1', { me: 0, bot: 'TC', s: old, history })
  expect(has(restoreMatch()!.s, 'LT-P:0')).toBe(false)
  history.push({ turn: 1, t: 1, text: 'Thi triển So giáo · P Hồng lộ Phán quan' })
  store('duel.v1', { me: 0, bot: 'TC', s: old, history })
  expect(has(restoreMatch()!.s, 'LT-P:0')).toBe(true)
})
it('Vương Lệnh không mất khi qua cú chính nếu chưa dùng, điều kiện cặp kiểm tra lúc ra lệnh', () => {
  const s = start('LT')
  expect(has(s, 'LT-V:0')).toBe(false)
  s.men[1].p = 1
  let x = use(use(use(s, 'pass'), 'pass'), 'move', (a) => a.n === 1)
  expect(has(x, 'LT-V:0')).toBe(true)
  x = use(use(x, 'LT-V:0'), 'allow')
  expect(x.men.slice(4).map((m) => m.p)).toEqual([1, 1, 0, 0])
  expect(x.men[0].f).toBe(false)
})
it('Bàn ghi kiểm lại đích của Lệch nhịp và xóa dấu lệnh khi QN Vua', () => {
  newGame()
  const g = desk.G!
  g.ids[0] = initial('LT').teams[0]
  const m = manual(g)
  m.order(0)
  expect(m.command(0)).toBe(false)
  g.p[0] = g.p[2] = 2
  expect(m.command(0)).toBe(true)
  expect(m.quyNguyen(0, true)).toBe(true)
  g.p[0] = 2
  expect(m.command(0)).toBe(true)
  m.flip(1, 2)
  g.lv[1] = 1
  expect(m.cast(1, 1)).toBe(false)
  g.p[4] = 2
  expect(m.cast(1, 1)).toBe(true)
  expect(g.lv[1]).toBe(0)
  expect(m.cast(1, 0)).toBe(true)
})

function flagBoard(t: 0 | 1 = 0) {
  const home = ['XP-V', 'HB1-CK', 'XP-G', 'HB1-HV']
  const foe = ['TC-V', 'TC-L', 'HB1-HV', 'TC-C']
  const teams = t ? [foe, home] : [home, foe]
  const s = E.init(teams, teams.flat())
  s.phase = 'pre'
  s.at = s.who = t
  s.cmd = 3
  return s
}
it.each([0, 1] as const)('Chưởng kỳ · phe %s dùng màu lót, giữ lệnh và hồi L0 khi QN', (t) => {
  const s = flagBoard(t),
    i = t * 4 + 1
  s.men[i].p = 2
  s.men[i - 1].p = 1
  s.men[i + 1].p = 1
  s.men[i + 2].p = 5
  const choices = E.legal(s).filter((a) => a.code === 'HB1-CK:0')
  expect(choices.map((a) => a.a)).toEqual([[i - 1]])
  const paid = E.step(s, choices[0])
  const denied = use(paid, 'decree')
  expect(denied.men[i]).toMatchObject({ p: 2, f: true, n: 0 })
  expect(has(denied, 'HB1-CK:0')).toBe(false)
  expect(
    has(
      use(
        use(denied, 'reset', (a) => a.i === i),
        'pass',
      ),
      'HB1-CK:0',
    ),
  ).toBe(true)
  const placed = use(paid, 'allow')
  expect(placed.men[i]).toMatchObject({ p: 4, n: 1, f: true })
  expect(placed.cmd).toBe(s.cmd)
  const ours = use(placed, 'pass')
  ours.who = t === 0 ? 1 : 0
  const transfer = use(
    use(ours, 'HB1-CK:1', (a) => a.a?.[0] === i - 1),
    'allow',
  )
  expect(transfer.men[i]).toMatchObject({ p: 3, n: 0, d: 'back' })
  expect(transfer.men[i - 1].n).toBe(1)
  ours.men[i - 1].n = 3
  expect(has(ours, 'HB1-CK:1')).toBe(false)
})
it('Đoạt kỳ cần Lực ở đích, hồi L2 ở mốc 2 và bị chặn thì mất phí', () => {
  const s = flagBoard()
  s.men[1].p = 2
  s.men[1].n = 2
  s.men[5].p = 2
  expect(has(s, 'HB1-CK:2')).toBe(false)
  s.men[5].n = 1
  s.men[6].p = 1
  s.men[6].n = 1
  const paid = use(s, 'HB1-CK:2', (a) => a.a?.[0] === 5)
  expect(paid.pending?.hits).toEqual([5])
  expect(has(paid, 'TC-L:0')).toBe(true)
  const blocked = use(paid, 'decree')
  expect(blocked.men[1]).toMatchObject({ n: 1, f: true, used: 4 })
  expect(blocked.men[5]).toMatchObject({ n: 1, p: 2 })
  const hit = use(use(paid, 'allow'), 'pass')
  expect(hit.men[1]).toMatchObject({ n: 2, used: 0 })
  expect(hit.men[5]).toMatchObject({ p: 3, n: 0, d: 'hit' })
  expect(choose(hit, 'HB1-CK:2').a).toEqual([6])
  s.men[1].n = 3
  const high = use(use(use(s, 'HB1-CK:2'), 'allow'), 'pass')
  expect(high.men[1].n).toBe(3)
  expect(has(high, 'HB1-CK:2')).toBe(false)
})
it('Tam kỳ cần ba ô cùng màu, đủ ba đích và Hộ vệ có thể chặn cả đòn', () => {
  const s = flagBoard()
  s.men[1].n = 3
  s.men[6].n = 2
  s.men[0].p = 3
  s.men[1].p = 2
  s.men[3].p = 2
  expect(has(s, 'HB1-CK:3')).toBe(false)
  s.men[2].p = 1
  const declared = use(s, 'HB1-CK:3')
  expect(declared.pending?.a).toEqual([0, 2])
  expect(declared.pending?.hits.slice().sort()).toEqual([4, 5, 6])
  expect(has(declared, 'TC-L:0')).toBe(false)
  const block = use(declared, 'HB1-HV:2')
  expect(block.men[1].n).toBe(0)
  expect(block.men.slice(4).map((m) => m.p)).toEqual([0, 0, 0, 0])
  const hit = use(declared, 'allow')
  expect(hit.men.slice(4).map((m) => m.p)).toEqual([2, 2, 2, 0])
  s.men[6].p = 5
  expect(has(s, 'HB1-CK:3')).toBe(false)
  s.men[6].p = 0
  s.men[2].p = 5
  expect(has(s, 'HB1-CK:3')).toBe(false)
})
it('Bàn ghi dùng đúng màu lót và kiểm lại các đích Chưởng kỳ', () => {
  desk.slots[0] = ['XP-V', 'HB1-CK', 'XP-G', 'HB1-HV']
  newGame()
  const g = desk.G!,
    m = manual(g)
  m.order(0)
  m.flip(1, 2, 0, false, -1, true)
  expect(g.note).toContain('Dựng cờ')
  g.p = [3, 2, 1, 2, 1, 2, 1, 0]
  g.lv[1] = 3
  expect(m.reasonOff(1, 1)).toBe('')
  expect(m.reasonOff(1, 2)).not.toBe('')
  g.lv[5] = 1
  expect(m.reasonOff(1, 2)).toBe('')
  expect(m.reasonOff(1, 3)).toBe('')
  g.p[6] = 5
  expect(m.reasonOff(1, 3)).not.toBe('')
  g.p[6] = 1
  expect(m.cast(1, 3)).toBe(true)
  expect(g.lv[1]).toBe(0)
})
