// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import { registerRules, skillRules } from '../../src/core/skills'
import { slotsOf } from '../../src/core/skills/slots'
import { branches } from '../../src/core/promotion'

import { E } from '../../src/features/duel/match'

it('every printed skill has one rule, including Lộ and all promoted forms', () => {
  const ids = [...Object.values(E.cards), ...branches].flatMap(slotsOf).map((s) => s.code)
  expect(ids.sort()).toEqual(Object.keys(skillRules).sort())
  const duplicate = { 'XP-THAN:3': skillRules['XP-THAN:3'] }
  expect(() => registerRules([duplicate, duplicate])).toThrow(/trùng/)
})

// Hold P at 0123 with full king force while varying Q's four positions.
