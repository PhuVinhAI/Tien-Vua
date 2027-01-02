// @vitest-environment happy-dom
import { beforeEach, expect, it } from 'vitest'
import { initial, scenario, engine as E, type Preset } from '../../studio/scenarios'
import { allBranches, availableForm, formById } from '../../src/core/promotion'
import { STORM_RECALL_REVISION } from '../../src/core/skills/types'
import type { State, Action } from '../../src/core/model'
import type { Profile } from '../../src/core/strategies'
import { desk, restore } from '../legacy/desk'
import { newGame, manual } from '../legacy/manual/manual'
import { restoreMatch } from '../../src/features/duel/useMatch'
import { store } from '../../src/domain/storage'
import { aimOptions, landings, route } from '../../src/features/duel/targeting'
import { caption, skillOf } from '../../src/features/duel/match'
beforeEach(() => {
  localStorage.clear()
  Object.assign(desk, restore({}))
})
function choice(s: State, code: string, i?: number) {
  const a = E.legal(s).find(
    (a) =>
      (a.kind === code || a.code === code || (a.kind === 'promote' && a.form === code)) &&
      (i == null || a.i === i),
  )
  if (!a) throw Error('Thiếu nước ' + code)
  return a
}
const play = (s: State, code: string, i?: number) => E.step(s, choice(s, code, i))
const branches = allBranches.filter((form) => availableForm(form, STORM_RECALL_REVISION))
it.each(branches)('$id · chuyển dạng, hồi VU, giữ màu, lưu, QN và trở về TV0', (f) => {
  const s = scenario(f.id as Preset)
  const m = s.men[0]
  m.n = f.min - 1
  expect(E.legal(s).some((x) => x.kind === 'promote' && x.form === f.id)).toBe(false)
  m.n = 3
  m.used = 6
  s.ult[0] = true
  s.orders[0] = true
  const a = choice(s, f.id),
    fx: string[] = []
  const t = E.step(s, a, [], (_, __, event) => fx.push(event))
  expect(fx).toContain('promote')
  expect(t.men[0]).toMatchObject({
    form: f.id,
    id: f.base,
    n: 0,
    p: m.p,
    f: true,
    known: true,
    l: false,
    used: 0,
  })
  expect(t.teams).toEqual(s.teams)
  expect(t.seals).toEqual(s.seals)
  expect(t.at).toBe(1)
  expect(t.ask).toBe('')
  expect(t.ult[0]).toBe(false)
  expect(E.visible(t, 1).men[0].form).toBe(f.id)
  expect(E.legal(t).some((x) => x.kind === 'decree')).toBe(false)
  const back = play(t, 'pass')
  expect(E.legal(back).some((x) => x.kind === 'promote' || x.code?.startsWith(f.base + ':'))).toBe(
    false,
  )
  back.ult[0] = true
  store('duel.v1', { s: back, me: 0, bot: 'LT', history: [], difficulty: 'normal' })
  expect(restoreMatch()?.s).toEqual(back)
  const r = play(back, 'reset', 0)
  expect(r.men[0].form).toBeUndefined()
  expect(r.men[0]).toMatchObject({ id: f.base, p: 0, n: 0, used: 0, f: false, known: true })
  expect(r.seals[0]).toBe(s.seals[0] - 1)
  expect(r.orders[0] || r.ult[0]).toBe(false)
  expect(f.skills).toHaveLength(5)
  expect('XUC').toContain(f.skills[0].type)
  expect(f.skills.every((k) => !'ASNLIRV'.includes(k.type) && !k.reveal)).toBe(true)
  expect(f.skills[4].type).toBe('B')
})
it.each(branches)('$id · Thoái Vị bằng Ấn cuối bảo toàn Lực, giữ dấu chiêu và VU', (f) => {
  const s = play(scenario(f.id as Preset), f.id)
  s.phase = 'move'
  s.at = s.who = 0
  s.cmd = 0
  Object.assign(s.men[0], { p: 3, n: 2, used: 2 })
  s.seals[0] = 1
  s.ult[0] = true
  const action = E.legal(s).find((a) => a.kind === 'move' && a.i === 0 && a.n === 2)!
  const history: string[] = [],
    fx: string[] = []
  const t = E.step(s, action, history, (frame, _, event) => {
    fx.push(event)
    if (event === 'demote') {
      expect(frame.men[0].n).toBe(2)
      expect(frame.men[0].form).toBeUndefined()
    }
  })
  expect(t.men[0].form).toBeUndefined()
  expect(t.men[0]).toMatchObject({
    id: f.base,
    p: 0,
    n: 2,
    used: 2,
    f: true,
    known: true,
    l: false,
    d: '',
  })
  expect(t.ult[0]).toBe(true)
  expect(t.seals[0]).toBe(0)
  expect(t.won).toBe(-1)
  expect(E.visible(t, 1).men[0].form).toBeUndefined()
  expect(history.join(' ')).toContain('thoái vị về TV0')
  expect(history.join(' ')).toContain('giữ 2 Lực')
  expect(E.legal(t).some((a) => a.code === f.base + ':1')).toBe(false)
  expect(fx.filter((x) => ['fall', 'seal', 'demote'].includes(x))).toEqual([
    'fall',
    'seal',
    'demote',
  ])
  expect(E.legal(t).some((a) => a.code?.startsWith(f.id + ':') || a.code === f.base + ':0')).toBe(
    false,
  )
  expect(E.step(s, action)).toEqual(t)
  expect(s.men[0].form).toBe(f.id)
  store('duel.v1', { s: t, me: 0, bot: 'LT', history: [], difficulty: 'normal' })
  expect(restoreMatch()?.s).toEqual(t)
})
it('Chiêu đẩy Vua Q xuống Vực cũng gây thoái vị. Kháng Chỉ chỉ tiêu Ấn', () => {
  const s = scenario('seal')
  delete s.xpRules
  s.phase = 'pre'
  Object.assign(s.men[4], { form: 'LT-A', f: true, known: true, n: 3 })
  const pending = play(s, 'XP-V:0')
  const blocked = play(pending, 'decree')
  expect(blocked.men[4]).toMatchObject({ form: 'LT-A', n: 3 })
  expect(blocked.seals[1]).toBe(0)
  const t = play(pending, 'allow')
  expect(t.men[4].form).toBeUndefined()
  expect(t.men[4]).toMatchObject({ id: 'LT-V', p: 0, n: 3, f: true })
  expect(t.ult[1]).toBe(false)
  expect(t.seals[1]).toBe(0)
  expect(t.cmd).toBe(s.cmd)
})
it('Hết Ấn trước khi rơi thì thua ngay, TV0 được cứu không phát thêm nhịp thoái vị', () => {
  const s = scenario('seal')
  s.men[4].n = 3
  const fx: string[] = []
  const act = choice(s, 'move')
  const t = E.step(s, act, [], (_, __, event) => fx.push(event))
  expect(t.men[4]).toMatchObject({ p: 0, n: 3, f: true })
  expect(fx).toContain('return')
  Object.assign(s.men[4], { form: 'LT-B', f: true, known: true })
  s.seals[1] = 0
  const lost = E.step(s, act, [], (_, __, event) => fx.push(event))
  expect(lost.won).toBe(0)
  expect(lost.men[4].p).toBe(6)
  expect(fx).not.toContain('demote')
})
it('Bàn ghi trả về đúng Vua gốc, giữ dấu chiêu và hoàn tác được Hộ Giá', () => {
  newGame()
  const g = desk.G!,
    m = manual(g)
  g.ids[0] = initial().teams[0]
  m.order(0)
  g.p = [4, 1, 2, 3, 1, 1, 2, 3]
  g.lv[0] = 3
  expect(m.promote(0, 'XP-B')).toBe(true)
  g.lv[0] = 2
  g.hp[0] = 1
  g.used[0][1] = true
  g.ult[0] = true
  m.selectPosition(0, 5)
  expect(m.shown(0)?.id).toBe('XP-V')
  expect([g.hp[0], g.p[0], g.lv[0], g.used[0][1], g.ult[0]]).toEqual([0, 0, 2, true, true])
  expect(g.note).toContain('thoái vị về TV0')
  expect(g.note).toContain('giữ 2 Lực')
  expect(m.tvOff(0, 'XP-B')).toContain('Lực')
  expect(m.command(0)).toBe(false)
  m.undo()
  expect(manual(desk.G!).shown(0)?.id).toBe('XP-B')
  expect(desk.G!.hp[0]).toBe(1)
  expect(desk.G!.lv[0]).toBe(2)
})
it('Còn thế Chấn Vương và 3 Lực sau Thoái Vị được lên lại nhánh ngay', () => {
  const s = play(scenario('XP-B'), 'XP-B')
  Object.assign(s, { phase: 'move', at: 0, who: 0, cmd: 0 })
  Object.assign(s.men[0], { p: 4, n: 3 })
  s.ult[0] = true
  const next = play(s, 'move', 0)
  expect(next.seals[0]).toBe(2)
  expect(E.legal(next).some((a) => a.kind === 'promote')).toBe(true)
  expect(next.ult[0]).toBe(true)
  expect(next.men[0].n).toBe(3)
  const again = play(next, 'XP-B')
  expect(again.men[0]).toMatchObject({ n: 0, form: 'XP-B' })
  expect(again.ult[0]).toBe(false)
})
it('Bàn ghi giữ Lực khi cú chính gây Thoái Vị, Hộ Giá lần sau ở TV0 vẫn giữ Lực', () => {
  newGame()
  const g = desk.G!,
    m = manual(g)
  g.ids[0] = initial().teams[0]
  m.order(0)
  g.p = [3, 1, 2, 3, 1, 1, 2, 3]
  g.lv[0] = 3
  expect(m.promote(0, 'XP-B')).toBe(true)
  m.adjust('lv', 0, 3)
  m.mainMove(0, 2)
  expect([g.hp[0], g.p[0], g.lv[0]]).toEqual([2, 0, 3])
  expect(m.tvOff(0, 'XP-B')).toBe('')
  m.adjust('lv', 0, 2)
  m.selectPosition(0, 5)
  expect([g.hp[0], g.p[0], g.lv[0]]).toEqual([1, 0, 2])
  expect(g.note).not.toContain('thoái vị')
})
it('Thoái vị giữ VU đã dùng, QN Tướng không hồi lệnh, QN Vua hồi VU và lệnh', () => {
  let s = play(scenario('XP-B'), 'XP-B')
  s.phase = 'move'
  s.at = s.who = 0
  s.cmd = 0
  s.men[0].p = 4
  s.ult[0] = true
  s = play(s, 'move', 0)
  expect(s.men[0].form).toBeUndefined()
  expect(s.men[0]).toMatchObject({ id: 'XP-V', p: 0, f: true })
  expect(s.seals[0]).toBe(2)
  expect(s.ult[0]).toBe(true)
  s = play(play(s, 'reset', 0), 'pass')
  expect(s.ult[0]).toBe(false)
  s = play(play(s, 'XP-V:0'), 'decree')
  s = play(play(s, 'reset', 1), 'pass')
  expect(s.orders[0]).toBe(true)
  expect(s.seals[0]).toBe(0)
  s.men[0].n = 2
  s.main = 4
  s.steps = 2
  s.men[4].p = 4
  s = play(s, 'XP-A')
  expect(s.men[0].form).toBe('XP-A')
  expect(s.seals[0]).toBe(0)
})
it('Phe Q, màu khác ID, đối phương có quyền đáp trước khi dùng L0, đổi Lực không hồi L0', () => {
  const s = initial('LT', 'XP')
  delete s.xpRules
  ;[s.men[4], s.men[7]] = [s.men[7], s.men[4]]
  s.men[7].n = 3
  s.phase = 'pre'
  s.at = s.who = 1
  s.cmd = 0
  s.men[0].p = s.men[1].p = s.men[2].p = 1
  const v = play(s, 'XP-B', 7)
  expect(v.at).toBe(0)
  let t = play(play(play(v, 'pass'), 'XP-B:0'), 'decree')
  expect(t.men[7].used & 1).toBe(1)
  t.men[7].n = 3
  expect(E.legal(t).some((a) => a.code === 'XP-B:0')).toBe(false)
  t = play(play(t, 'pass'), 'pass')
  t = play(t, 'move')
  expect(t.men[7].used & 1).toBe(1)
  t = play(play(t, 'pass'), 'pass')
  expect(t.men[7].used & 1).toBe(0)
})
// Hand-checked positions for each promoted skill. Digits run P0..P3, Q0..Q3 in lane order.
const cases = [
  ['HT-A:0', '13500000', '14200000'],
  ['HT-A:1', '14500000', '13500000'],
  ['HT-A:2', '14200000', '13200000'],
  ['HT-A:3', '14000000', '14000000'],
  ['HT-A:4', '13500000', '23200000'],
  ['HT-B:0', '13000200', '14000300'],
  ['HT-B:1', '10200030', '10200040'],
  ['HT-B:2', '10400030', '10300050'],
  ['HT-B:3', '10500030', '10500050'],
  ['HT-B:4', '10200020', '10200050'],
  ['TS-A:0', '10000000', '10000000'],
  ['TS-A:1', '10000000', '10001000'],
  ['TS-A:2', '10000000', '10000200'],
  ['TS-A:3', '10001000', '10003200'],
  ['TS-A:4', '10300000', '00303330'],
  ['TS-B:0', '11110000', '11110000'],
  ['TS-B:1', '01000000', '00000000'],
  ['TS-B:2', '00000000', '00000000'],
  ['TS-B:3', '00000000', '00002220'],
  ['TS-B:4', '11110000', '11113333'],
  ['XP-A:0', '00002000', '40004000'],
  ['XP-A:1', '00003000', '20003000'],
  ['XP-A:2', '00002100', '00003100'],
  ['XP-A:3', '00000300', '00000500'],
  ['XP-A:4', '10002110', '10000332'],
  ['XP-B:0', '00001120', '00000220'],
  ['XP-B:1', '00001120', '00001320'],
  ['XP-B:2', '00001200', '00002400'],
  ['XP-B:3', '00001105', '00003305'],
  ['XP-B:4', '40001230', '00000550'],
  ['LT-A:0', '10001000', '20002000'],
  ['LT-A:1', '12002100', '21002100'],
  ['LT-A:2', '12001200', '12001400'],
  ['LT-A:3', '12001200', '00003300'],
  ['LT-A:4', '12301230', '00000550'],
  ['LT-B:0', '40002000', '20002000'],
  ['LT-B:1', '20002000', '10003000'],
  ['LT-B:2', '00001000', '00003000'],
  ['LT-B:3', '20002000', '00000000'],
  ['LT-B:4', '12303210', '12303455'],
  ['TC-A:0', '02000000', '10000000'],
  ['TC-A:1', '02000000', '20000000'],
  ['TC-A:2', '31000000', '11002000'],
  ['TC-A:3', '31110000', '31110200'],
  ['TC-A:4', '40000000', '00000222'],
  ['TC-B:0', '05600000', '25600000'],
  ['TC-B:1', '26600100', '06600100'],
  ['TC-B:2', '05000000', '06003000'],
  ['TC-B:3', '05600000', '05602000'],
  ['TC-B:4', '26650210', '06653543'],
]
it('Mỗi chiêu của các nhánh trước Lam Hải có một thế kiểm tra riêng', () => {
  expect(cases.map(([code]) => code).sort()).toEqual(
    branches
      .filter((f) => f.set !== 'LH' && f.set !== 'PB')
      .flatMap((f) => f.skills.map((_, b) => f.id + ':' + b))
      .sort(),
  )
})
it.each(cases)(
  '%s · khớp vị trí, chi phí, hoạt ảnh và kết quả tính nhanh',
  (code, before, after) => {
    const [id, b] = code.split(':'),
      f = formById(id)!
    let s = initial(f.set as Profile, code === 'XP-A:3' ? 'TC' : 'XP')
    delete s.xpRules
    s.phase = 'pre'
    s.at = s.who = 0
    s.cmd = 0
    s.men.forEach((m, i) => {
      m.p = Number(before[i])
      m.f = m.known = true
      m.n = m.p === 6 ? 0 : 2
    })
    s.men[0].form = id
    s.men[0].n = code === 'TC-B:0' ? 0 : 3
    if (code === 'TC-B:4') s.seals[0] = 0
    if (['XP-A:1', 'XP-B:1', 'LT-B:0'].includes(code)) s.men[4].d = 'pushed'
    if (code === 'TC-B:1') s.men[5].d = 'up'
    if (code === 'TC-A:2') s.men[1].d = 'back'
    if (code === 'XP-B:3') s.men[7].fallen = true
    if (['HT-A:0', 'HT-A:1', 'HT-A:4', 'HT-B:3'].includes(code)) s.men[2].fallen = true
    if (['HT-A:2', 'HT-B:1', 'HT-B:4'].includes(code)) s.men[2].rescue = 'fresh'
    if (f.skills[+b].type === 'C') {
      s.who = s.at = 1
      s.men[4].f = s.men[4].known = false
      const act = E.legal(s).find(
        (a) => a.kind === 'cast' && a.i === -1 && a.a[0] === (code === 'XP-A:3' ? 5 : 1),
      )!
      s = E.step(s, act)
    }
    const action = choice(s, code)
    const originalState = JSON.stringify(s)
    const legal = E.legal(s)
    for (const option of legal.filter((x) => x.code === code)) {
      const path: number[] = []
      for (const i of route(option)) {
        expect(aimOptions(legal, option, path).next).toContain(i)
        path.push(i)
      }
      const exact = aimOptions(legal, option, path).exact
      expect(exact.filter((v) => v.distance === option.distance)).toEqual([option])
      landings(s, option, 0)
    }
    expect(JSON.stringify(s)).toBe(originalState)
    expect(skillOf(action)).toEqual(f.skills[+b])
    expect(caption(s, 0, action)).not.toContain('undefined')
    function apply(a: Action) {
      const logged: string[] = []
      const t = E.step(s, a, logged, () => {})
      expect(E.step(s, a)).toEqual(t)
      expect(logged.length).toBeGreaterThan(0)
      s = t
    }
    apply(action)
    if (s.ask === 'block') {
      expect(s.men[0].n).toBe(3 - f.skills[+b].cost - (code === 'TC-B:0' ? 3 : 0))
      apply(choice(s, 'allow'))
    }
    expect(s.men.map((m) => m.p).join('')).toBe(after)
    if (+b === 4) {
      expect(s.ult[0]).toBe(true)
      expect(s.ask).toBe('')
    }
    if (code === 'TC-B:4') expect(s.seals).toEqual([1, 3])
    if (code === 'TC-B:2') expect(s.ask).toBe('gift')
  },
)
it('Bàn ghi chọn nhánh và QN Vua, hoàn tác giữ nguyên dạng trước QN', () => {
  newGame()
  const g = desk.G!,
    m = manual(g)
  g.ids[0] = initial().teams[0]
  m.order(0)
  g.p = [0, 1, 2, 3, 1, 1, 2, 3]
  g.lv[0] = 3
  expect(m.promote(0, 'LT-B')).toBe(false)
  expect(m.promote(0, 'XP-B')).toBe(true)
  expect(m.shown(0)?.id).toBe('XP-B')
  expect(g.lv[0]).toBe(0)
  expect(m.cast(0, 0)).toBe(true)
  expect(m.cast(0, 0)).toBe(false)
  expect(m.quyNguyen(0)).toBe(true)
  expect(m.shown(0)).toBeNull()
  expect(m.command(0)).toBe(true)
  m.undo()
  manual(desk.G!).undo()
  expect(manual(desk.G!).shown(0)?.id).toBe('XP-B')
})
it('Bàn ghi QN theo bảng kín, chiêu bị chặn vẫn tiêu lệnh cũ', () => {
  newGame()
  const g = desk.G!,
    m = manual(g)
  g.ids[0] = initial().teams[0]
  g.seat = 0
  g.marks[0] = [3, 1, 2, 0]
  m.order(0)
  expect(m.command(0)).toBe(true)
  expect(m.quyNguyen(1)).toBe(true)
  expect(m.command(0)).toBe(false)
  expect(m.quyNguyen(3)).toBe(true)
  expect(m.command(0)).toBe(true)
  expect(g.show[3]).toBe(0)
})

it('Cô Vương trên Bàn ghi hồi 1 Ấn khi hoàn tất VU nếu địch đã rơi', () => {
  newGame()
  const g = desk.G!,
    m = manual(g)
  g.ids[0] = initial('TC').teams[0]
  m.order(0)
  g.p = [1, 6, 6, 5, 1, 2, 0, 0]
  g.show = [1, 2, 3, 4, 1, 2, 0, 0]
  g.hp[0] = 0
  g.lv[0] = 1
  expect(m.promote(0, 'TC-B')).toBe(true)
  g.lv[0] = 3
  expect(m.cast(0, 4)).toBe(true)
  expect(g.hp[0]).toBe(0)
  m.startBPResolution()
  m.selectPosition(5, 5)
  expect(g.hp[0]).toBe(0)
  m.finishBP()
  m.finishBP()
  expect(g.hp[0]).toBe(1)
  expect(g.ult[0]).toBe(true)
})
it('Khi QN chỉ dùng Ấn cuối, Vua vẫn được ra lại lệnh sau khi đối phương nhường', () => {
  let s = scenario('XP-B')
  s.seals[0] = 1
  s = play(play(s, 'XP-V:0'), 'decree')
  s = play(s, 'reset', 0)
  expect(s.at).toBe(1)
  expect(s.seals[0]).toBe(0)
  s = play(s, 'pass')
  expect(choice(s, 'XP-V:0').i).toBe(-1)
})
it('Mất thế ngay trước lúc khai thì không thể dùng lựa chọn TV cũ', () => {
  const s = scenario('XP-B')
  const a = choice(s, 'XP-B')
  s.men[4].p = 4
  expect(E.legal(s).some((x) => x.kind === 'promote')).toBe(false)
  expect(() => E.step(s, a)).toThrow()
  expect(s.men[0].n).toBe(3)
  expect(s.men[0].form).toBeUndefined()
})
