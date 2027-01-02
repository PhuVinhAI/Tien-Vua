/** Public contracts for the current game rules. */
export type Side = 0 | 1
export const opposite = (side: Side): Side => (side === 0 ? 1 : 0)
export const sideOf = (index: number): Side => (index < 4 ? 0 : 1)

export type Skill = {
  name: string
  type: string
  cost: number
  text: string
  brief?: string
  when?: string
  why?: string
  reveal?: Skill
  blocksBP?: boolean
  minForce?: number
  oncePerTurn?: boolean
}
export type Unit = {
  id: string
  name: string
  king: boolean
  role: string
  secondaryRole?: string
  traits?: string[]
  skills: Skill[]
  skillKey?: string
}
export const skillForce = (skill: Pick<Skill, 'minForce'>, tier: number) =>
  skill.minForce ?? Math.min(3, tier)
export type SetInfo = { id: string; name: string; kind: string; members: Unit[] }

import { formById } from './promotion.ts'
import { xpSkillUnit } from './xungPhong.ts'
import type { FieldEffect } from './fieldEffects.ts'
import type { Storm, WeatherId } from './weather.ts'
import type { RelayMark } from './tuSac.ts'
import type { TideLine } from './hoiTrieu.ts'
import type { TideWake } from './lamHai.ts'
export interface Man {
  form?: string
  promotedTurn?: number
  usedUltimate?: true
  id: string
  /** 0..4 on bridge, 5 in abyss, 6 banished */
  p: number
  n: number
  f: boolean
  known: boolean
  /** Used skill bits. Regaining a threshold clears its bit only. */
  used: number
  d: '' | 'up' | 'pushed' | 'hit' | 'swap' | 'back'
  /** Unconsumed reveal / fall events for this window. */
  l: boolean
  fallen?: boolean
  /** Rescue in this window. Moving or resetting spends the follow-up, but keeps the rescue limit. */
  rescue?: 'fresh' | 'spent'
  /** Public event while the swimmer remains in place during this window. */
  swam?: true
  /** A one-step retreat due to an allied skill, or a hostile push, in this window. */
  tcRetreat?: true
  tcPushed?: true
  /** Cú chính or a hostile push reached this cell during the current window. */
  tsShoved?: true
  /** Source square of the latest retreat caused by an allied skill in this window. */
  htRetreat?: number
  r: number
}

export const canRescue = (man: Pick<Man, 'p' | 'fallen' | 'rescue'>) =>
  man.p === 5 && !!man.fallen && !man.rescue

export interface CastAction {
  kind: 'cast'
  i: number
  b: number
  code: string
  a: number[]
  distance?: -1 | 1 | 2
  /** Landing choices in selection order, including holds at the current square. */
  cells?: readonly number[]
  /** The public lane and square of the mark consumed by a Nối action. */
  relay?: RelayMark
  /** Public ends of the Dây triều consumed on declaration. */
  tide?: TideLine
  hits: number[]
  n?: never
}
export function castStepText(action: CastAction) {
  if (
    action.code === 'XP-V94:3' ||
    action.code === 'XP-K94:3' ||
    action.code === 'XP-KVS:3' ||
    action.code === 'XP-THANH:3' ||
    action.code === 'XP-THANH:4' ||
    action.code === 'XP-THAN:3'
  )
    return action.distance ? 'Tiến 1 bước' : ''
  if (action.code === 'XP-GVS:2') return action.distance ? 'Cho đồng minh lùi 1 bước' : ''
  if (action.code === 'XP-GVS:0')
    return action.distance === 1 ? 'Tiến 1 bước' : action.distance === -1 ? 'Lùi 1 bước' : ''
  return action.distance ? 'Lùi ' + action.distance + ' bước' : ''
}
interface NoSkill {
  code?: never
  b?: never
  a?: never
  distance?: never
  cells?: never
  relay?: never
  tide?: never
  hits?: never
}
/** Each variant requires its own payload. Optional never forbids unrelated fields. */
export type Action =
  | CastAction
  | (NoSkill & { kind: 'promote'; i: number; form: string; n?: never })
  | (NoSkill &
      (
        | { kind: 'move'; i: number; n: 1 | 2 }
        | { kind: 'open' | 'gift' | 'reset' | 'banish'; i: number; n?: never }
        | { kind: 'swim'; i: number; n?: never }
        | { kind: 'pass' | 'allow' | 'decree'; i?: never; n?: never }
      ))
import type { Repetition } from './repetition.ts'
export interface State extends Repetition {
  rulesRevision: number
  teams: string[][]
  men: Man[]
  turn: number
  who: Side
  at: Side
  phase: 'open' | 'pre' | 'move' | 'post'
  ask: '' | 'gift' | 'block'
  pending: CastAction | null
  reward: Side | -1
  backTo?: Side
  pass: boolean
  cmd: number
  main: number
  steps: number
  seals: number[]
  /** Recent public board positions at the main push. Contains no IDs. */
  recent?: string[]
  /** Cast signatures in the current skill window. Private entries are filtered before search. */
  recentCasts?: (string | Readonly<{ key: string; viewers: number }>)[]
  orders: boolean[]
  ult: boolean[]
  /** Lanes that met the public Thiên Đế formation at this turn's start. */
  mandateReady?: number
  /** Liên Trận's last Cú chính on the bridge, until its destination changes. */
  ltMain?: Readonly<{ to: number; paired?: true }>
  /** The public rear row and front bridge for Khép Trận at the current turn's start. */
  ltMandate?: number
  /** Tam Môn is watched through the enemy turn and the following own turn. */
  tcSiege?: Readonly<{ lane: number; turn: number; lost?: true }>
  /** Sides that have received Hậu Tuyến in this turn. */
  tcSupply?: number
  tsMarks?: readonly [RelayMark | null, RelayMark | null]
  /** Window quota and turn quota use one bit per side. */
  tsRelayed?: number
  tsSupply?: number
  /** Only recorded for the divine ruler that was present at the start of its own turn. */
  tsMandate?: Readonly<{ lane: number; pre?: number; post?: number }>
  htLines?: readonly [TideLine | null, TideLine | null]
  /** One bit per side. Dây quota resets by window, Nước Bù by turn. */
  htRigged?: number
  htSupply?: number
  htMandate?: Readonly<{ lane: number; withdrawn?: number; fallen?: number }>
  lhWakes?: readonly TideWake[]
  /** Nước Lên Đèn uses one bit per side. Khép Hải Khẩu tracks the divine ruler from turn start. */
  lhSupply?: number
  lhMandate?: number
  winReason?: 'closeFormation' | 'sealThreeGates' | 'closePalette' | 'closeTide' | 'closeHarbor'
  /** Public effects belong to a side, independent of the caster's lane. */
  fields?: readonly FieldEffect[]
  /** Public weather covers the whole board. Omitted for clear skies. */
  weather?: WeatherId
  storm?: Readonly<Storm>
  /** The first turn on which either side may summon again. */
  stormReadyTurn?: number
  stormDraw?: true
  /** Public declarations are distinct from the ruler's private eligibility. */
  announced?: boolean[]
  won: Side | -1 | 2
}

export type Observation = Omit<State, 'men'> & {
  men: Array<Omit<Man, 'id'> & { id: string | null }>
}
// A type-only mark stops unfiltered State from satisfying AI and Worker inputs.
// It adds no field to structuredClone messages or saved matches.
declare const maskedView: unique symbol
export type Masked = Observation & { readonly [maskedView]: true }
export type Effect =
  | 'note'
  | 'charge'
  | 'spend'
  | 'flip'
  | 'travel'
  | 'fall'
  | 'abyss'
  | 'seal'
  | 'return'
  | 'rescue'
  | 'end'
  | 'cast'
  | 'ult'
  | 'promote'
  | 'demote'
  | 'strike'
  | 'spell'
  | 'order'
  | 'pass'
  | 'block'
  | 'swim'
  | 'storm'
// Extra playback cues carry only public information. No extra beat or saved state.
export type EffectDetail =
  | 'swap'
  | 'recharge'
  | 'steal'
  | 'restore'
  | 'guard'
  | 'gust'
  | 'passive'
  | 'law'
  | 'mandate'
export const royalEffect = (detail?: EffectDetail) =>
  detail === 'passive' || detail === 'law' || detail === 'mandate' ? detail : undefined
export type Recorder = (
  snapshot: State,
  text: string,
  effect: Effect,
  targets: number[],
  from: number,
  detail?: EffectDetail,
) => void

export function resolvingCast(action: Action, effect: Effect) {
  return action.kind === 'allow' || (action.kind === 'swim' && effect !== 'swim')
}

// An order comes from the public roster, never from an identifiable bridge.
// A second L0 effect has stable suffix 0L but shares threshold zero.
export const casterId = (action: CastAction) => action.code.split(':')[0]
export const castUnit = (cards: Record<string, Unit>, action: CastAction) => {
  const id = casterId(action)
  return formById(id) ?? xpSkillUnit(id) ?? cards[id]
}
export function castSkill(cards: Record<string, Unit>, action: CastAction): Skill {
  const skill = castUnit(cards, action).skills[action.b]
  return action.code.endsWith(':0L') ? skill.reveal! : skill
}
