// @vitest-environment happy-dom
import { expect, it } from 'vitest'

import { units, four } from '../../src/domain/catalog'
import { teamCode, parseTeamCodes } from '../../src/domain/codes'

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
  expect(teamCode(0, ['XP-V', 'XP-K', 'XP-G', 'XP-T'])).toBe('222')
  expect(teamCode(1, ['LT-V', 'LT-C', 'LT-H', 'LT-P'])).toBe('PJD')
  expect(() => parseTeamCodes('222', 0)).toThrow()
  expect(() => parseTeamCodes('222222', 2)).toThrow()
})
