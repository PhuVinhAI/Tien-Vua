import { expect, expectTypeOf, it } from 'vitest'
import { createStrategists } from '../../src/core/ai'
import type { Action, Masked, State } from '../../src/core/model'
import { difficulties } from '../../src/core/difficulty'
import { profiles, isProfile } from '../../src/core/strategies'
import { engine, initial } from '../../studio/scenarios'
import { createBotHandler } from '../../src/features/duel/bot'
import sets from '../../src/data/catalog.json'
import reference from '../fixtures/v28-ai.json'

const ai = createStrategists(engine)
it('TypeScript tách góc nhìn máy và buộc cung cấp đủ dữ liệu cho nước đi', () => {
  expectTypeOf<State>().not.toExtend<Masked>()
  expectTypeOf<Masked>().not.toExtend<State>()
  expectTypeOf<{ kind: 'cast'; i: 1 }>().not.toExtend<Action>()
  expectTypeOf<{ kind: 'move'; i: 3; n: 3 }>().not.toExtend<Action>()
  expectTypeOf<{ kind: 'decree'; i: 1 }>().not.toExtend<Action>()
})

it.each(reference)('Khó giữ thứ hạng, điểm và lượt tính v28 · $profile · phe $me', (entry) => {
  const { profile, me, effort } = entry
  if (!isProfile(profile) || (me !== 0 && me !== 1)) throw Error('Dữ liệu kiểm tra không hợp lệ')
  // The three historical opponents must stay the same as the v28 fixtures.
  const original = ['XP', 'LT', 'TC'] as const
  const other = original[(original.findIndex((id) => id === profile) + 1) % original.length]
  const s = me === 0 ? initial(profile, other) : initial(other, profile)
  delete s.xpRules
  s.phase = 'pre'
  s.at = me
  s.who = me
  s.cmd = me === 0 ? 4 : 0
  s.men.forEach((m, k) => {
    m.p = [1, 0, 2, 1, 2, 1, 1, 3][k]
    m.n = k % 3
    m.known = m.f = k % 4 === 2
  })
  const d = ai.think(engine.visible(s, me), profile, effort, 'hard')
  expect({
    key: engine.actionKey(d.action),
    nodes: d.nodes,
    worlds: d.worlds,
    depth: d.depth,
    ranked: d.choices,
  }).toEqual({
    key: entry.key,
    nodes: entry.nodes,
    worlds: entry.worlds,
    depth: entry.depth,
    ranked: entry.ranked,
  })
})

for (const profile of profiles) {
  it(profile + ' · ba mức tính xa dần, giữ bí mật và trả cùng kết quả qua Worker', () => {
    const s = initial('XP', profile)
    const view = engine.visible(s, 1)
    const handler = createBotHandler()
    const decisions = difficulties.map((difficulty, id) => {
      const d = ai.think(view, profile, 0.78, difficulty)
      const result = handler({
        sets: id === 0 ? sets : undefined,
        id,
        profile,
        view,
        difficulty,
        effort: 0.78,
      })
      expect(result.action).toEqual(d.action)
      expect(result.nodes).toBe(d.nodes)
      expect(engine.legal(s)).toContainEqual(result.action)
      const copy = structuredClone(s)
      ;[copy.men[0], copy.men[2]] = [copy.men[2], copy.men[0]]
      expect(engine.visible(copy, 1)).toEqual(view)
      return d
    })
    expect(decisions.map((d) => d.depth)).toEqual([1, 2, profile === 'TC' ? 7 : 6])
    expect(decisions[0].nodes).toBeLessThan(decisions[1].nodes)
    expect(decisions[1].nodes).toBeLessThan(decisions[2].nodes)
  })
}
