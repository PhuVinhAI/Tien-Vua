// @vitest-environment happy-dom
import { beforeEach, expect, it } from 'vitest'
import { initial, scenario, engine as E, type Preset } from '../../studio/scenarios'
import { branches, formById } from '../../src/core/promotion'

import type { State, Action } from '../../src/core/model'
import type { Profile } from '../../src/core/strategies'

import { restoreMatch } from '../../src/features/duel/useMatch'
import { store } from '../../src/domain/storage'
import { aimOptions, landings, route } from '../../src/features/duel/targeting'
import { caption, skillOf } from '../../src/features/duel/match'
beforeEach(() => {
  localStorage.clear()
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
const kings = branches.filter((form) => form.king && form.skills[0].type !== 'M')
it.each(kings)('$id · chuyển dạng, hồi VU, giữ màu, lưu, QN và trở về TV0', (f) => {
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
it.each(kings)('$id · Thoái Vị bằng Ấn cuối bảo toàn Lực, giữ dấu chiêu và VU', (f) => {
  const s = play(scenario(f.id as Preset), f.id)
  s.phase = 'move'
  s.at = s.who = 0
  s.cmd = 0
  Object.assign(s.men[0], { p: 4, n: 2, used: 2 })
  s.seals[0] = 1
  s.ult[0] = true
  const action = E.legal(s).find((a) => a.kind === 'move' && a.i === 0 && a.n === 1)!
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
  const s = scenario('seal', 'TC', 'LT')
  s.phase = 'pre'
  s.men[2].n = 2
  Object.assign(s.men[4], { form: 'LT-V-SV', f: true, known: true, n: 3 })
  const pending = play(s, 'TC-C:2')
  const blocked = play(pending, 'decree')
  expect(blocked.men[4]).toMatchObject({ form: 'LT-V-SV', n: 3 })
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
  Object.assign(s.men[4], { form: 'LT-V-TV', f: true, known: true })
  s.seals[1] = 0
  const lost = E.step(s, act, [], (_, __, event) => fx.push(event))
  expect(lost.won).toBe(0)
  expect(lost.men[4].p).toBe(6)
  expect(fx).not.toContain('demote')
})
it('Thoái vị giữ VU đã dùng, QN Tướng không hồi lệnh, QN Vua hồi VU và lệnh', () => {
  let s = play(scenario('XP-THANH'), 'XP-THANH')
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
  s = play(play(s, 'XP-V94:0'), 'decree')
  s = play(play(s, 'reset', 1), 'pass')
  expect(s.orders[0]).toBe(true)
  expect(s.seals[0]).toBe(0)
  Object.assign(s.men[0], { p: 1, n: 3 })
  Object.assign(s.men[1], { p: 2, form: 'XP-KVS', f: true, known: true })
  s = play(s, 'XP-THANH')
  expect(s.men[0].form).toBe('XP-THANH')
  expect(s.seals[0]).toBe(0)
})
it('Phe Q, màu khác ID, đối phương có quyền đáp trước khi dùng L0, đổi Lực không hồi L0', () => {
  const s = initial('LT', 'XP')

  ;[s.men[4], s.men[7]] = [s.men[7], s.men[4]]
  Object.assign(s.men[7], { p: 1, n: 3 })
  Object.assign(s.men[5], { p: 2, form: 'XP-KVS', f: true, known: true })
  s.phase = 'pre'
  s.at = s.who = 1
  s.cmd = 0
  s.men[0].p = s.men[1].p = s.men[2].p = 1
  const v = play(s, 'XP-THANH', 7)
  expect(v.at).toBe(0)
  let t = play(play(play(v, 'pass'), 'XP-THANH:0'), 'decree')
  expect(t.men[7].used & 1).toBe(1)
  t.men[7].n = 3
  expect(E.legal(t).some((a) => a.code === 'XP-THANH:0')).toBe(false)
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
  ['TS-B:2', '11000000', '11000000'],
  ['TS-B:3', '00000000', '00002220'],
  ['TS-B:4', '11110000', '11113333'],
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
      .filter((f) => ['HT', 'TC', 'TS'].includes(f.set))
      .flatMap((f) => f.skills.map((_, b) => f.id + ':' + b))
      .sort(),
  )
})
it.each(cases)(
  '%s · khớp vị trí, chi phí, hoạt ảnh và kết quả tính nhanh',
  (code, before, after) => {
    const [id, b] = code.split(':'),
      f = formById(id)!
    let s = initial(f.set as Profile, 'TC')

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
    if (code === 'TC-B:1') s.men[5].d = 'up'
    if (code === 'TC-A:2') s.men[1].d = 'back'
    if (['HT-A:0', 'HT-A:1', 'HT-A:4', 'HT-B:3'].includes(code)) s.men[2].fallen = true
    if (['HT-A:2', 'HT-B:1', 'HT-B:4'].includes(code)) s.men[2].rescue = 'fresh'
    if (f.skills[+b].type === 'C') {
      s.who = s.at = 1
      s.men[6].n = 2
      const target = code === 'TS-B:2' ? 0 : 1
      const act = E.legal(s).find((a) => a.code === 'TC-C:2' && a.a?.[0] === target)!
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
it('Khi QN chỉ dùng Ấn cuối, Vua vẫn được ra lại lệnh sau khi đối phương nhường', () => {
  let s = scenario('XP-THANH')
  s.seals[0] = 1
  s = play(play(s, 'XP-V94:0'), 'decree')
  s = play(s, 'reset', 0)
  expect(s.at).toBe(1)
  expect(s.seals[0]).toBe(0)
  s = play(s, 'pass')
  expect(choice(s, 'XP-V94:0').i).toBe(-1)
})
it('Mất thế ngay trước lúc khai thì không thể dùng lựa chọn TV cũ', () => {
  const s = scenario('XP-THANH')
  const a = choice(s, 'XP-THANH')
  s.men[5].p = 0
  expect(E.legal(s).some((x) => x.kind === 'promote')).toBe(false)
  expect(() => E.step(s, a)).toThrow()
  expect(s.men[0].n).toBe(3)
  expect(s.men[0].form).toBeUndefined()
})
