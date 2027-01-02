import type { Unit } from '../model.ts'
import { closePaletteCode, tsForms } from '../tuSac.ts'
import { ruleFor } from './index.ts'

export const skillCode = (unit: Pick<Unit, 'id' | 'skillKey'>, tier: number) =>
  unit.id === tsForms.emperor ? closePaletteCode : (unit.skillKey ?? unit.id) + ':' + tier

// Order is part of bot tie-breaking and saved action lists. The optional Lộ
// effect shares L0 but has its own ID and follows the ordinary slots.
export function slotsOf(unit: Unit) {
  const key = unit.skillKey ?? unit.id
  const slots = unit.skills.map((skill, tier) => ({ skill, tier, code: skillCode(unit, tier) }))
  const reveal = unit.skills[0]?.reveal
  if (reveal) slots.push({ skill: reveal, tier: 0, code: key + ':0L' })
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
        skill,
        targets: ruleFor(code).targets,
        relayTarget: ruleFor(code).relayTarget,
        spendsTide: ruleFor(code).spendsTide,
      })),
    ]),
  )
}
