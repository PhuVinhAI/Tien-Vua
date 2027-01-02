import type { Branch } from '../core/promotion'
import {
  royalSkillLabels,
  type RoyalSkillKind,
  type Skill,
  type SkillDisplay,
} from '../domain/types'

type RoyalFormSkill = NonNullable<NonNullable<Branch['royalSkills']>[RoyalSkillKind]>

export function royalFormCard(kind: RoyalSkillKind, data?: RoyalFormSkill) {
  if (!data) return
  const skill: Skill = { name: data.name, text: data.text, type: 'X', cost: 0 }
  const display: SkillDisplay = {
    theme: kind,
    rank: royalSkillLabels[kind],
    when: data.when,
    counter: data.counter ?? null,
  }
  return { skill, display }
}
