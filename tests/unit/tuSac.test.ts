// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import { createApp } from 'vue'
import Commands from '../../src/features/duel/Commands.vue'
import { apply, create, present, rules } from '../../server/game'
import { createStrategists } from '../../src/core/ai'
import { type State, type Action } from '../../src/core/model'
import { qualifies } from '../../src/core/promotion'
import { fourColors, sameShade, palette } from '../../src/core/tileFormation'
import { E, list, caption } from '../../src/features/duel/match'
import { aimOptions, landings } from '../../src/features/duel/targeting'
import { profileOf } from '../../src/domain/origins'

function board(row = '00000000', ids = list('TS')) {
  const rosters = [ids, list('XP')]
  const s = E.init(rosters, rosters.flat())
  s.phase = 'pre'
  s.at = s.who = 0
  s.cmd = 0
  s.turn = 3
  s.men.forEach((m, i) => {
    m.n = 3
    m.p = Number(row[i])
  })
  return s
}
function pick(s: State, code: string, ids?: number[]): Action {
  const a = E.legal(s).find(
    (a) => (a.kind === code || a.code === code) && (!ids || ids.join() === a.a?.join()),
  )
  if (!a) throw Error('Không thể chọn ' + code + ' ' + ids)
  return a
}
function run(s: State, a: Action) {
  const t = E.step(s, a)
  return t.ask === 'block' ? E.step(t, pick(t, 'allow')) : t
}
const cells = (s: State) => s.men.map((x) => x.p).join('')
const cases: [string, string, number[], string][] = [
  ['TS-V:0', '00000000', [0], '10000000'],
  ['TS-V:1', '00000000', [4], '00001000'],
  ['TS-V:2', '10000000', [1, 5], '10000200'],
  ['TS-V:3', '00000000', [4, 5], '00002200'],
  ['TS-V:4', '11110000', [4, 5, 6, 7], '11112222'],
  ['TS-D:0', '00000000', [0], '10000000'],
  ['TS-D:1', '10000000', [0], '00000000'],
  ['TS-D:2', '10000000', [3], '10010000'],
  ['TS-D:3', '14200000', [0, 1], '00200000'],
  ['TS-X:0', '00000000', [6], '00000010'],
  ['TS-X:1', '00000000', [4], '00200000'],
  ['TS-X:2', '00000000', [6], '00000030'],
  ['TS-X:3', '00000000', [6, 4], '00003020'],
  ['TS-H:0', '30000000', [0], '30000000'],
  ['TS-H:1', '00000000', [0], '00010000'],
  ['TS-H:2', '00000000', [0], '00010000'],
  ['TS-H:3', '30000000', [0], '30003000'],
]
it.each(cases)('%s · vị trí, nhận Lực và phản ứng trên cầu', (code, row, targets, result) => {
  let s = board(row)
  if (['TS-H:0', 'TS-H:2'].includes(code)) {
    s.who = s.at = 1
    s = E.step(s, pick(s, 'XP-V:0', [0]))
    expect(s.ask).toBe('block')
  }
  if (code === 'TS-X:0') {
    s.men[6].d = 'pushed'
    s.men[2].n = 1
  }
  if (code === 'TS-H:3') s.men[0].d = 'pushed'
  const given = ['TS-V:0', 'TS-V:2', 'TS-H:1', 'TS-D:0', 'TS-D:1', 'TS-D:2', 'TS-D:3'].includes(
    code,
  )
  if (given) s.men[targets[0]].n = 1
  const a = pick(s, code, targets)
  expect(caption(s, 0, a)).not.toContain('undefined')
  const t = run(s, a)
  expect(cells(t)).toBe(result)
  if (given) expect(t.men[targets[0]].n).toBe(2)
  if (code === 'TS-X:0') expect(t.men[2].n).toBe(2)
  if (code === 'TS-V:1') expect(t.men[4].known).toBe(true)
  if (code === 'TS-V:0') expect(t.men[0].known).toBe(false)
})
it('khác hàng vẫn khớp màu, không lấy màu từ Vực hay quân bị trục xuất', () => {
  const p = (i: number) => [4, 0, 5, 6, 0, 0, 0, 0][i]
  expect(sameShade(p, 0, 4)).toBe(true)
  expect(sameShade(p, 4, 5)).toBe(false)
  expect(palette(p, [0, 1, 2, 3])).toEqual(new Set([0, 1]))
  expect(fourColors(p, [4, 5, 6, 7])).toBe(false)
  const s = board()
  expect(E.legal(s).some((a) => a.code === 'TS-V:4' || a.kind === 'promote')).toBe(false)
  s.men[2].n = 1
  expect(E.legal(s).some((a) => a.code === 'TS-X:2')).toBe(false)
})
it('Phất hiệu không cho phép suy ra cầu của Vua', () => {
  const a = board(),
    b = board()
  ;[b.men[0], b.men[3]] = [b.men[3], b.men[0]]
  const options = (s: State) =>
    E.legal(s)
      .filter((a) => a.code === 'TS-V:0')
      .map(E.actionKey)
  expect(options(a)).toEqual(options(b))
  const seen = (s: State) => E.visible(run(s, pick(s, 'TS-V:0', [0])), 1)
  expect(seen(a)).toEqual(seen(b))
})
it('Chưởng kỳ vẫn thuộc pack, theo cờ của Thợ dệt để ghép màu cho Kỳ Vương', () => {
  expect(profileOf('HB1-CK')!.country).toBe(profileOf('TS-V')!.country)
  expect(list('TS')).toEqual(['TS-V', 'TS-D', 'TS-X', 'TS-H'])
  const s = board('00000000', ['TS-V', 'TS-D', 'TS-X', 'HB1-CK'])
  s.men[0].n = 1
  const t = run(s, pick(s, 'TS-D:0', [0]))
  const u = E.step(t, pick(t, 'pass'))
  expect(pick(u, 'TS-V:2', [1, 5])).toBeDefined()
  const v = run(u, pick(u, 'HB1-CK:0', [0]))
  expect(v.men[3].p).toBe(2)
  expect(sameShade((i) => v.men[i].p, 0, 3)).toBe(true)
})
it('Liên tiễn giữ thứ tự, dự báo hai đích, cho Kháng Chỉ và phát lại đúng trên PvP', () => {
  const s = board()
  const a = pick(s, 'TS-X:3', [6, 4])
  expect(aimOptions(E.legal(s), a, []).next).toEqual([6])
  expect([...landings(s, a, 0)].sort()).toEqual([
    [4, 3],
    [6, 2],
  ])
  const blocked = E.step(s, a)
  expect(cells(E.step(blocked, pick(blocked, 'decree')))).toBe(cells(s))
  const r = create('P')
  r.seats.push({ name: 'Q' })
  r.game = s
  r.first = 0
  for (const action of [a, pick(blocked, 'allow')])
    apply(r, r.game.at, { op: 'play', key: rules.actionKey(action) })
  expect(cells(r.game)).toBe('00003020')
  for (const viewer of [-1, 0, 1] as const) {
    const battle = present(r, viewer, 'ABC', 1, 0).battle!
    expect(
      battle.events
        .at(-1)!
        .frames.at(-1)!
        .state.men.map((m) => m.p)
        .join(''),
    ).toBe('00003020')
  }
})
it('máy biết dùng Xuyên sắc tiễn Vua đã lộ khi đủ Lực', () => {
  const s = board('00002000')
  s.seals[1] = 0
  s.men.forEach((m, i) => {
    m.n = i === 2 ? 2 : 0
    m.f = m.known = true
  })
  const decision = createStrategists(E).think(E.visible(s, 0), 'TS', 0.5, 'normal')
  expect(decision.action.code).toBe('TS-X:2')
  expect(run(s, decision.action).won).toBe(0)
})
it('PvP chốt cả bộ Tứ Sắc lẫn đội ghép Chưởng kỳ và giấu màu đã gán', () => {
  const r = create('Nhà')
  r.seats.push({ name: 'Khách' })
  const ids = list('TS')
  apply(r, 0, { op: 'team', ids })
  apply(r, 1, { op: 'team', ids: [...ids.slice(0, 3), 'HB1-CK'] })
  apply(r, 0, { op: 'ready', hues: [3, 2, 1, 0] })
  expect(r.game).toBeUndefined()
  apply(r, 1, { op: 'ready', hues: [1, 3, 0, 2] })
  expect(r.game!.men.map((m) => m.id).sort()).toEqual([...ids, ...ids.slice(0, 3), 'HB1-CK'].sort())
  for (const t of [0, 1] as const)
    expect(rules.visible(r.game!, t).men.filter((m) => m.id === 'TS-V')).toHaveLength(1)
})
it('mất màu sau khi bị đẩy làm mất thế Tụ Kỳ, Tán Kỳ đòi hai quân ngoài gốc', () => {
  const available = (s: State) =>
    E.legal(s)
      .filter((a) => a.kind === 'promote')
      .map((a) => a.form)
  const s = board('10000000')
  expect(available(s)).toEqual(['TS-A'])
  s.men[5].p = 1
  expect(available(s)).toEqual([])
  expect(available(board('40000000'))).toEqual([])
  expect(available(board('44000000'))).toEqual(['TS-B'])
  expect(available(board('44060000'))).toEqual([])
})
it('mất một đồng minh cùng màu làm mất đích và không cho Xạ kỳ bắn lại sự kiện đã bị thay thế', () => {
  const s = board('10000000')
  const has = (code: string) => E.legal(s).some((a) => a.code === code)
  expect(has('TS-V:2')).toBe(true)
  s.men[1].p = 5
  expect(has('TS-V:2')).toBe(false)
  s.men[6].d = 'pushed'
  expect(has('TS-X:0')).toBe(true)
  s.men[6].d = 'back'
  expect(has('TS-X:0')).toBe(false)
})
it('thẻ xác nhận hiện đúng màu đích của Nhuộm cờ và màu ô đáp Liên tiễn', () => {
  const s = board()
  function preview(code: string, path: number[]) {
    const a = pick(s, code, path)
    const el = document.createElement('div')
    const app = createApp(Commands, { action: a, s, me: 0, draft: { path, ready: true, hint: '' } })
    app.mount(el)
    const text = el.textContent
    app.unmount()
    return text
  }
  expect(preview('TS-D:0', [0])).toContain('Xanh nhạt · Ô 1 · +1 Lực')
  expect(preview('TS-X:3', [6, 4])).toContain('Màu ô đáp của đích đầu · Vàng')
})
it('cờ bị tách trước khi dùng Vương Uy và Kháng Chỉ chặn Nhuộm cờ', () => {
  const s = board('11110000')
  expect(pick(s, 'TS-V:4')).toBeDefined()
  s.men[1].p = 2
  expect(E.legal(s).some((a) => a.code === 'TS-V:4')).toBe(false)
  const u = board()
  u.men[0].n = 1
  const v = E.step(u, pick(u, 'TS-D:0', [0]))
  const w = E.step(v, pick(v, 'decree'))
  expect(cells(w)).toBe('00000000')
  expect(w.men[0].n).toBe(1)
  expect(E.legal(w).some((a) => a.code === 'TS-V:2')).toBe(false)
})
it('Che cờ và Giữ sắc chặn toàn bộ Song tuyến, Ứng viện chỉ đỡ đòn đơn', () => {
  for (const [row, guard] of [
    ['30000000', 'TS-H:0'],
    ['00000000', 'TS-B:2'],
  ]) {
    const s = board(row)
    s.teams[1] = list('TS')
    s.teams[1].forEach((id, i) => (s.men[i + 4].id = id))
    s.who = s.at = 1
    if (guard === 'TS-B:2') {
      s.men[0].form = 'TS-B'
      s.men[0].known = s.men[0].f = true
    }
    const v = E.step(s, pick(s, 'TS-V:3', [0, 1]))
    expect(E.legal(v).some((a) => a.code === 'TS-H:2')).toBe(false)
    const w = run(v, pick(v, guard, [0]))
    expect(cells(w)).toBe(row)
    expect(w.pending).toBeFalsy()
  }
})
it('đối chiếu hai nhánh ở cả hai phe trên toàn bộ 5⁸ bố trí còn đủ quân', () => {
  // Fix the king on yellow. Reading the printed palette directly avoids
  // testing tileColor and the promotion predicates against themselves.
  const bands = ['01230', '12301', '23012', '30123']
  const total = { gather: 0, spread: 0, ultimateA: 0, ultimateB: 0 }
  const p = Array(8).fill(0) as number[]
  for (let row = 0; row < 5 ** 8; row++) {
    let n = row
    for (let j = 0; j < 8; j++) {
      p[j] = n % 5
      n = Math.floor(n / 5)
    }
    const colors = p.map((cell, i) => bands[i % 4][cell])
    const home = colors.slice(0, 4)
    const same = home.filter((x) => x === home[0]).length
    const a = same >= 2 && colors.slice(4).includes(home[0])
    const b = new Set(home).size === 4 && p.slice(0, 4).filter((x) => x > 0).length >= 2
    for (const side of [0, 4]) {
      const pos = {
        p: side ? p.slice(4).concat(p.slice(0, 4)) : p,
        main: -1,
        steps: 0,
        seals: [3, 3],
      }
      if (qualifies('TS-A', side, pos) !== a || qualifies('TS-B', side, pos) !== b || (a && b))
        throw Error('Sai thế Thăng Vị ở cầu ' + side + ' · ' + pos.p.join(''))
    }
    if (a) {
      total.gather++
      if (same >= 3) total.ultimateA++
    }
    if (b) {
      total.spread++
      if (p.slice(0, 4).every((x) => x > 0)) total.ultimateB++
    }
  }
  expect(total).toEqual({ gather: 152849, spread: 37500, ultimateA: 38537, ultimateB: 15000 })
}, 20000)
