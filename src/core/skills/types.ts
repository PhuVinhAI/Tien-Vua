import type { CastAction, Man, Side, State, Unit, Effect, EffectDetail } from '../model.ts'
import type { FieldEffectId, FieldScope } from '../fieldEffects.ts'
import type { WeatherId } from '../weather.ts'
export const RULES_REVISION = 100
export const stoppedRulesText = 'Ván đã dừng vì dùng phiên bản luật khác. Hãy bắt đầu ván mới.'
export const currentRules = (data: {
  rulesRevision?: number
}): data is { rulesRevision: typeof RULES_REVISION } => data.rulesRevision === RULES_REVISION

type Check = (index: number) => boolean
type Position = (index: number) => number

/** Queries see the current window. add() records ordered choices separately from push victims. */
export interface TargetContext {
  state: State
  men: Man[]
  cards: Record<string, Unit>
  team: Side
  caster: number
  tier: number
  actor: Man
  across: number
  pending: CastAction | null
  home: number[]
  foe: number[]
  friendly: number[]
  enemies: number[]
  allies: number[]
  beside: number[]
  back: number[]
  advanced: number[]
  last: number
  pos: Position
  on: Check
  low: Check
  hidden: Check
  aligned: Check
  out: Check
  same: (a: number, b: number) => boolean
  paired: (index: number, pool: number[]) => boolean
  previewRetreats: () => Set<number>
  previewMoves: () => Set<number>
  add: (
    targets?: number[],
    hits?: number[],
    distance?: CastAction['distance'],
    cells?: CastAction['cells'],
  ) => void
  one: (options: number[]) => void
  push: (options: number[]) => void
  rows: (options: number[], fn: (row: number[]) => void) => void
}

/** Only the engine owns payment, priority, fall order, Hộ Giá and the animation log. */
export interface EffectContext {
  state: State
  men: Man[]
  cards: Record<string, Unit>
  action: CastAction
  blocked?: CastAction
  caster: number
  list: number[]
  hits: number[]
  x: number
  y: number
  pos: Position
  own: (index: number) => number[]
  paired: Check
  row: () => number[]
  empty: () => number
  expose: (index: number, trigger?: boolean) => void
  move: (index: number, to: number, direction?: Man['d']) => boolean
  swap: (x: number, y: number) => number
  push: (target: number, n: number) => boolean
  multi: (n: number | ((index: number) => number), before?: (index: number) => void) => void
  force: (index: number, amount: number, source?: number) => void
  steal: (source: number, limit: number) => number
  banish: (index: number) => void
  defeatKing: (index: number) => void
  rescue: (index: number) => void
  intoLine: (index: number) => void
  glide: (index: number) => boolean
  raiseField: (id: FieldEffectId, scope: FieldScope, turns: number) => void
  setWeather: (id: WeatherId) => void
  callStorm: (turns: 2 | 3) => void
  pullStorm: () => void
  log:
    | ((
        text: string,
        effect?: Effect,
        targets?: number[],
        from?: number,
        detail?: EffectDetail,
      ) => void)
    | null
  seats: string[]
}
export interface SkillRule {
  /** Selects the actual first enemy pushed by a Nối action. */
  relayTarget?: (action: CastAction) => number
  /** Consume the current Dây triều before opening the reply window. */
  spendsTide?: true
  /** Vệt Triều lanes consumed when the skill is declared. */
  wakeCosts?: (action: CastAction) => number[]
  /** Actual affected lanes for skills whose selections contain anchor lanes. */
  affected?: (action: CastAction) => number[]
  targets: (ctx: TargetContext) => void
  resolve: (ctx: EffectContext) => void
}
export type SkillTable = Record<`${string}:${0 | 1 | 2 | 3 | 4 | '0L'}`, SkillRule>
