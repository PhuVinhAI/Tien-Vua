// @vitest-environment happy-dom
import { beforeEach, expect, it } from 'vitest'
import {
  desk,
  restore,
  assign,
  swap,
  cleanMeters,
  resetTeam,
  importTeams,
  publicSheet,
} from '../legacy/desk'
import { units, four } from '../../src/domain/catalog'
import { teamCode, parseTeamCodes } from '../../src/domain/codes'
import { manual, newGame } from '../legacy/manual/manual'
beforeEach(() => Object.assign(desk, restore({})))
it('Mã dài và mã ngắn bảo toàn thứ tự ID cho người chơi và chủ trò', { timeout: 45_000 }, () => {
  const officers = units.value.filter((u) => !u.king).map((u) => u.id)
  const kings = units.value.filter((u) => u.king)
  const used = new Set<string>()
  for (const k of kings)
    for (const a of officers)
      for (const b of officers)
        for (const c of officers) {
          if (new Set([a, b, c]).size !== 3) continue
          for (const i of four)
            for (const t of [0, 1]) {
              const ids = [a, b, c]
              ids.splice(i, 0, k.id)
              const code = teamCode(t, ids)
              const long = ids.some((id) => /^(TS|HT|LH|PB)-/.test(id))
              if (
                used.has(code) ||
                (long
                  ? code !== ['TV1-' + (t ? 'Q' : 'P'), ...ids].join('/')
                  : code.length !== (ids.includes('HB1-CK') ? 4 : 3))
              )
                throw Error(code)
              used.add(code)
              for (const r of [1 - t, 2]) {
                const decoded = parseTeamCodes(code, r)[0]
                if (decoded.t !== t || decoded.ids.join() !== ids.join()) throw Error(code)
              }
            }
        }
  expect(used.size).toBe(
    kings.length * officers.length * (officers.length - 1) * (officers.length - 2) * 8,
  )
  expect([...used].filter((code) => code.length <= 4)).toHaveLength(41184)
  expect([...used].filter((code) => code.length === 3)).toHaveLength(31680)
  const lineup = ['XP-V', 'HB1-CK', 'TC-C', 'HB1-HV']
  const p = teamCode(0, lineup),
    q = teamCode(1, lineup)
  expect(parseTeamCodes(p + q, 2).map((r) => r.ids)).toEqual([lineup, lineup])
  expect(parseTeamCodes('222' + q, 2)[1]).toEqual({ t: 1, ids: lineup })
  expect(parseTeamCodes(q + '222', 2)[0]).toEqual({ t: 1, ids: lineup })
  expect(() => parseTeamCodes(p.slice(0, 3), 2)).toThrow()
  expect(() => parseTeamCodes('222A', 2)).toThrow()
  expect(() => parseTeamCodes(p, 0)).toThrow()
  expect(teamCode(0, desk.slots[0])).toBe('222')
  expect(teamCode(1, desk.slots[1])).toBe('PJD')
  expect(() => parseTeamCodes('222', 0)).toThrow()
  expect(() => parseTeamCodes('222222', 2)).toThrow()
})
function perm(a: number[]): number[][] {
  return a.length ? a.flatMap((n) => perm(a.filter((x) => x !== n)).map((b) => [n, ...b])) : [[]]
}
it('576 cặp màu kín không thay mã hoặc lộ trong danh sách. Đổi ID mang theo Lực.', () => {
  const original = publicSheet(desk.slots)
  for (const p of perm(four))
    for (const q of perm(four)) {
      const d = restore({ seat: 2, marks: [p, q] })
      expect(d.marks).toEqual([p, q])
      expect(publicSheet(d.slots)).toBe(original)
      for (const t of [0, 1]) {
        const x = restore({ ...d, seat: t })
        expect(x.marks[t]).toEqual(d.marks[t])
        expect(x.marks[1 - t]).toEqual([-1, -1, -1, -1])
      }
    }
  desk.seat = 2
  assign(desk.marks[0], 1, 3)
  desk.mixMeters[0].force[1] = 5
  swap(0, 1, 2)
  expect(desk.marks[0][2]).toBe(3)
  importTeams('PJD 222')
  expect(desk.marks[0][1]).toBe(3)
  expect(desk.mixMeters[0].force[1]).toBe(5)
  resetTeam(0, desk.slots[1])
  expect(desk.mixMeters[0].force).toEqual([0, 0, 0, 0])
  for (let n = 0; n <= 7; n++) {
    const m = { seals: n, force: [n, n, n, n] }
    expect(cleanMeters([m, m])).toEqual([m, m])
  }
})
it('Bàn ghi giữ Ấn cuối và không để QN thay đổi ID đã lộ', () => {
  newGame()
  const g = desk.G!,
    m = manual(g)
  m.order(0)
  m.flip(0, 1)
  g.hp[0] = 1
  m.selectPosition(0, 5)
  expect(g.win).toBe(-1)
  expect(g.hp[0]).toBe(0)
  m.selectPosition(0, 5)
  expect(g.win).toBe(1)
  m.undo()
  expect(desk.G!.win).toBe(-1)
})
it('Bàn ghi giữ sự kiện khác khi QN, VU được đặt lại và đèn hồi đúng mốc', () => {
  newGame()
  const g = desk.G!,
    m = manual(g)
  m.order(0)
  m.flip(0, 1)
  g.ult[0] = true
  g.retreat[1] = true
  m.adjust('lv', 0, 3)
  g.used[0][2] = true
  m.adjust('lv', 0, 2)
  m.adjust('lv', 0, 3)
  expect(g.used[0][2]).toBe(true)
  m.adjust('lv', 0, 1)
  m.adjust('lv', 0, 2)
  expect(g.used[0][2]).toBe(false)
  expect(m.quyNguyen(0)).toBe(true)
  expect(g.retreat[1]).toBe(true)
  expect(g.ult[0]).toBe(false)
  expect(g.show[0]).toBe(0)
  expect(m.offerNumber(0, 1)).toBe(true)
  expect(m.offerNumber(0, 2)).toBe(false)
  expect(g.hp[0]).toBe(2)
})

it('Bàn ghi v24 đã tắt VU vẫn khai được khi đủ 3 Lực và đúng thế', () => {
  newGame()
  const old = JSON.parse(JSON.stringify(desk))
  old.allowBP = false
  old.G.allow = false
  Object.assign(desk, restore(old))
  expect(desk.G).not.toHaveProperty('allow')
  expect(desk).not.toHaveProperty('allowBP')
  const g = desk.G!,
    m = manual(g)
  m.order(0)
  m.flip(0, 1)
  g.p[0] = g.p[1] = g.p[4] = g.p[5] = 3
  expect(m.reasonOff(0, 4)).toContain('Chưa đủ Lực')
  m.adjust('lv', 0, 3)
  expect(m.cast(0, 4)).toBe(true)
  expect(g.lv[0]).toBe(0)
  expect(g.hp[0]).toBe(3)
  expect(g.ult[0]).toBe(true)
  expect(m.payOff(1)).toContain('Kháng Chỉ')
  m.startBPResolution()
  m.finishBP()
  m.adjust('lv', 0, 3)
  expect(m.reasonOff(0, 4)).toContain('Đã dùng VU')
  expect(m.quyNguyen(0)).toBe(true)
  expect(g.ult[0]).toBe(false)
})
