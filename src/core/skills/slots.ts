import type { Unit } from '../model.ts'
import { ruleFor } from './index.ts'

// Order is part of bot tie-breaking and saved action lists. The optional Lộ
// effect shares L0 but has its own ID and follows the ordinary slots.
export function slotsOf(unit: Unit) {
  const slots = unit.skills.map((skill, tier) => ({ skill, tier, code: unit.id + ':' + tier }))
  const reveal = unit.skills[0].reveal
  if (reveal) slots.push({ skill: reveal, tier: 0, code: unit.id + ':0L' })
  return slots
}
export function compileSkills(units: Unit[]) {
  return Object.fromEntries(
    units.map((unit) => [
      unit.id,
      slotsOf(unit).map(({ skill, tier, code }) => ({
        tier,
        code,
        type: skill.type,
        targets: ruleFor(code).targets,
      })),
    ]),
  )
}
