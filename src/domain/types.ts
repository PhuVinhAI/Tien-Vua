import type { Skill as BaseSkill } from '../core/engine.ts'
export interface Skill extends BaseSkill {
  reveal?: Skill
  trigger?: string
}
export interface Piece {
  id: string
  name: string
  king: boolean
  role: string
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
