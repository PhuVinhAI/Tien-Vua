import { sideOf, type CastAction, type Side, type State } from './model.ts'

export const terrains = {
  clouds: { name: 'Cầu Mây' },
  water: { name: 'Cầu Ngập' },
}
export type TerrainId = keyof typeof terrains

type FieldDefinition = { name: string; description: string; terrain?: TerrainId }
export const fieldEffects = {
  flood: {
    name: 'Triều Dâng',
    description:
      'Mỗi quân trên cầu được phủ có một lần Bơi né trong đợt nước khi đến quyền đáp. Mỗi chiêu cho chọn một quân né phần tác động nhắm vào mình.',
    terrain: 'water',
  },
} satisfies Record<string, FieldDefinition>

export type FieldEffectId = keyof typeof fieldEffects
export const fieldScopes = ['own', 'opponent', 'both'] as const
export type FieldScope = (typeof fieldScopes)[number]
export interface FieldEffect {
  id: FieldEffectId
  owner: Side
  scope: FieldScope
  expires: number
  /** One bit per public lane for uses of the effect. */
  spent: number
}

export type FieldState = Pick<State, 'fields' | 'turn' | 'won'>

export function activeFields(state: FieldState) {
  return state.won === -1 ? (state.fields ?? []).filter((field) => field.expires > state.turn) : []
}

export function coversSide({ scope, owner }: FieldEffect, side: Side) {
  return scope === 'both' || (scope === 'own' ? owner === side : owner !== side)
}

export function terrainOf(state: FieldState, side: Side): TerrainId {
  let terrain: TerrainId = 'clouds'
  for (const effect of activeFields(state)) {
    const definition: FieldDefinition = fieldEffects[effect.id]
    if (definition.terrain && coversSide(effect, side)) terrain = definition.terrain
  }
  return terrain
}

export function raiseField(
  state: State,
  id: FieldEffectId,
  owner: Side,
  scope: FieldScope,
  turns: number,
) {
  const fields = activeFields(state)
  const current = fields.find((field) => field.id === id && field.owner === owner)
  const next = { id, owner, scope, expires: state.turn + turns, spent: current?.spent ?? 0 }
  state.fields = [...fields.filter((field) => field !== current), next]
}

export function expireFields(state: State) {
  if (!state.fields) return
  const fields = activeFields(state)
  if (fields.length) state.fields = fields
  else delete state.fields
}

export function fieldKey(state: FieldState) {
  return activeFields(state)
    .map(({ id, owner, scope, expires, spent }) =>
      [id, owner, scope, expires - state.turn, spent].join(':'),
    )
    .join(',')
}

export function swimTargets(
  state: State,
  pending: CastAction,
  rule?: { chooseVictim?: boolean; affected?: (action: CastAction) => number[] },
) {
  if (terrainOf(state, state.at) !== 'water') return []
  const tides = activeFields(state).filter(
    (field) => field.id === 'flood' && coversSide(field, state.at),
  )
  if (!tides.length) return []
  const aimed =
    rule?.affected?.(pending) ??
    (rule?.chooseVictim ? pending.hits : [...pending.a, ...pending.hits])
  return [...new Set(aimed)].filter(
    (i) =>
      sideOf(i) === state.at &&
      state.men[i].p < 5 &&
      tides.every((tide) => !(tide.spent & (1 << i))),
  )
}

export function spendSwim(state: State, i: number) {
  state.fields = activeFields(state).map((field) =>
    field.id === 'flood' && coversSide(field, sideOf(i))
      ? { ...field, spent: field.spent | (1 << i) }
      : field,
  )
}
