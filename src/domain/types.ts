import type { Skill as BaseSkill } from '../core/engine.ts'
import type { Branch } from '../core/promotion.ts'
export interface Skill extends BaseSkill {
  reveal?: Skill
  trigger?: string
}
export type RoyalSkillKind = 'law' | 'passive'
export type SkillTheme = 'mandate' | RoyalSkillKind
export const royalSkillLabels = {
  passive: 'Thánh Tính',
  law: 'Thần Luật',
} as const satisfies Record<RoyalSkillKind, string>
export type SkillDisplay = {
  theme?: SkillTheme
  rank?: string
  type?: string
  need?: number
  fee?: string
  when?: string
  cooldown?: string
  counter?: string | null
}
export type PromotionPreview = {
  name: string
  forms: (Branch & { artId?: string })[]
  current: string
  destination: string
  summary: string
}
export interface Piece {
  id: string
  skillKey?: string
  name: string
  king: boolean
  role: string
  secondaryRole?: string
  traits?: string[]
  description?: string
  skills: Skill[]
  partner?: string
  tip?: string
}
export interface Matchup {
  target: string
  title: string
  why: string
  play: string
  reply: string
}
export interface Book {
  id: string
  name: string
  kind: string
  style: string
  tagline?: string
  plan?: string
  plays?: string[]
  members: Piece[]
  matchups?: Matchup[]
  swap?: { out: string; add: string; text: string }
}
export type Unit = Piece & { set: string }
export interface SavedTeam {
  name: string
  ids: string[]
}
