// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import { engine as E, initial, scenario } from '../../studio/scenarios'
import { aimOptions, landings } from '../../src/features/duel/targeting'
it('Tách trận phân biệt đích lùi và đích đẩy', () => {
  const s = scenario('XP-B')
  const v = E.step(s, E.legal(s).find((a) => a.kind === 'promote' && a.form === 'XP-B')!)
  const t = E.step(v, { kind: 'pass' })
  const legal = E.legal(t)
  const spell = legal.find((a) => a.code === 'XP-B:0')!
  const first = aimOptions(legal, spell, [4, 5]).exact
  const second = aimOptions(legal, spell, [5, 4]).exact
  expect(first).toHaveLength(1)
  expect(second).toHaveLength(1)
  expect(first[0]).not.toBe(second[0])
  expect(landings(t, first[0], 0)).toEqual(
    new Map([
      [4, 0],
      [5, 2],
    ]),
  )
  expect(landings(t, second[0], 0)).toEqual(
    new Map([
      [4, 2],
      [5, 0],
    ]),
  )
})
it('Cặp đối xứng nhận thứ tự ngược và vẫn giữ tham chiếu engine', () => {
  const s = initial('LT', 'XP')
  s.at = 0
  s.cmd = 0
  s.phase = 'pre'
  s.men[1].p = s.men[2].p = 1
  const legal = E.legal(s)
  const spell = legal.find((a) => a.code === 'LT-V:0')!
  const reverse = aimOptions(legal, spell, [5, 4])
  expect(reverse.exact).toHaveLength(1)
  expect(reverse.exact[0]).toBe(aimOptions(legal, spell, [4, 5]).exact[0])
  expect(legal).toContain(reverse.exact[0])
})
it('Dấu rơi không tiết lộ Vua ẩn, không trừ Ấn, không sửa ván', () => {
  const s = scenario('seal')
  delete s.xpRules
  s.phase = 'pre'
  const a = E.legal(s).find((a) => a.code === 'XP-V:0' && a.a?.[0] === 4)!
  expect(a).toBeTruthy()
  const before = JSON.stringify(s)
  const out = new Map([[4, 5]])
  expect(landings(s, a, 0)).toEqual(out)
  expect(JSON.stringify(s)).toBe(before)
  s.men[4].known = true
  expect(landings(s, a, 0)).toEqual(out)
  s.men[4].known = false
  const tmp = s.men[4].id
  s.men[4].id = s.men[5].id
  s.men[5].id = tmp
  expect(landings(s, a, 0)).toEqual(out)
  expect(s.seals[1]).toBe(1)
})
it('Chọn độ lùi cho cùng một quân', () => {
  const s = initial('TC', 'XP')
  s.at = 0
  s.cmd = 0
  s.phase = 'pre'
  s.men[1].p = 3
  const legal = E.legal(s)
  const a = legal.find((a) => a.code === 'TC-V:0')!
  const options = aimOptions(legal, a, [1])
  expect(options.exact.map((x) => x.distance)).toEqual([1, 2])
  expect(options.exact.map((x) => landings(s, x, 0).get(1))).toEqual([2, 1])
})
