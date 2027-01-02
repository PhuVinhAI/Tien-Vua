// @vitest-environment happy-dom
import { expect, it } from 'vitest'

import { units, four } from '../../src/domain/catalog'
import { teamCode, parseTeamCodes } from '../../src/domain/codes'
import { desk, loadDesk, teamKey } from '../../src/domain/desk'
import { prefix, store } from '../../src/domain/storage'
import { updateSaved } from '../../src/features/formation/savedTeams'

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
                (long ? code !== ['TV1-' + (t ? 'Q' : 'P'), ...ids].join('/') : code.length !== 3)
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
  expect([...used].filter((code) => code.length === 3)).toHaveLength(12096)
  expect(parseTeamCodes('222PJD', 2).map((r) => r.ids)).toEqual([
    ['XP-V', 'XP-K', 'XP-G', 'XP-T'],
    ['LT-V', 'LT-C', 'LT-H', 'LT-P'],
  ])
  expect(() => parseTeamCodes('222A', 2)).toThrow()
  expect(teamCode(0, ['XP-V', 'XP-K', 'XP-G', 'XP-T'])).toBe('222')
  expect(teamCode(1, ['LT-V', 'LT-C', 'LT-H', 'LT-P'])).toBe('PJD')
  expect(() => parseTeamCodes('222', 0)).toThrow()
  expect(() => parseTeamCodes('222222', 2)).toThrow()
})

it('Các mã đội Hợp Binh đã phát báo quân rời danh mục, giữ đúng bảng giải mã', () => {
  for (const code of ['229', 'HH4Q', '222ZH4Q', 'TV1-P/XP-V/HB1-CK/TC-C/HB1-HV'])
    expect(() => parseTeamCodes(code, 2)).toThrow('Hợp Binh đã rời danh mục')
})

it('Kho vẫn lưu và đổi tên đội khi dữ liệu trên máy còn đội Hợp Binh', () => {
  const original = desk.pairs
  const team = { name: 'Đội của tôi', ids: ['XP-V', 'XP-K', 'XP-G', 'XP-T'] }
  const retired = { name: 'Đội hết hiệu lực', ids: ['XP-V', 'HB1-HV', 'XP-G', 'XP-T'] }
  try {
    expect(store(teamKey, [team, retired])).toBe(true)
    desk.pairs = loadDesk().pairs
    expect(desk.pairs).toEqual([team])
    const changed = { ...team, name: 'Đội đã đổi tên' }
    expect(updateSaved(team, changed)).toBe('')
    expect(loadDesk().pairs).toEqual([changed])
  } finally {
    localStorage.removeItem(prefix + teamKey)
    desk.pairs = original
  }
})
