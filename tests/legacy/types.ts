import type { Repetition } from '../../src/core/repetition'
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
}
