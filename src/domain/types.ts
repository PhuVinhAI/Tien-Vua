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
import type { Repetition } from '../core/repetition'
export type ForwardKind = 'up' | 'hit' | 'pushed' | 'swap'
export interface ManualGame extends Repetition {
  motion?: (ForwardKind | '')[]
  lockedKings?: number[]
  observedReset?: boolean[]

  seat: number
  ids: string[][]
  marks: number[][]
  orders: boolean[]
  ult: boolean[]
  forms?: (string | null)[]
  advanced?: boolean[]
  dropped?: boolean[]
  bp: {
    side: number
    name: string
    resolving: boolean
    restoreSeal?: boolean
    fallenEnemy?: boolean
  } | null
  hp: number[]
  turn: number
  q: number
  after: boolean
  win: number
  p: number[]
  lv: number[]
  show: number[]
  note: string
  used: boolean[][]
  retreat: (boolean | null)[]
  exposed: boolean[]
  fell: number[]
  last: number
  steps: number
  qnNumbers?: number[]
  reward?: number[]
}
export interface Meter {
  seals: number
  force: number[]
}
export interface SavedTeam {
  name: string
  ids: string[]
}
export interface Desk {
  slots: string[][]
  seat: number
  receivedCodes: (string | null)[]
  marks: number[][]
  openMarks: boolean[]
  observed: number[][]
  mixMeters: Meter[]
  G: ManualGame | null
  past: string[]
  fav: string[]
  pairs: SavedTeam[]
}
