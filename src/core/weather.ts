import type { Side, State } from './model.ts'
import {
  PHUC_BAO_REVISION,
  RULES_REVISION,
  STORM_RECALL_REVISION,
  type EffectContext,
} from './skills/types.ts'

export interface Storm {
  owner: Side
  remaining: number
  pulled: number
}

type WeatherTurn = Pick<EffectContext, 'revision' | 'force' | 'expose'> & {
  state: Readonly<State>
  gust: () => void
}
type WeatherEffect = {
  description: string
  onTurnStart?: (context: WeatherTurn) => void
}
type WeatherDefinition = {
  name: string
  effects: readonly WeatherEffect[]
}

const definitions = {
  clear: { name: 'Trời Quang', effects: [] },
  storm: {
    name: 'Bão Biển',
    effects: [
      {
        description:
          'Đầu mỗi lượt, xô quân đang trên cầu ở cả hai phe 1 bước về phía Vực. Quân có Trụ Bão giữ nguyên ô.',
        onTurnStart({ revision, gust }) {
          if (revision >= PHUC_BAO_REVISION) gust()
        },
      },
    ],
  },
} satisfies Record<string, WeatherDefinition>

export type WeatherId = keyof typeof definitions
export type WeatherState = Pick<
  State,
  'weather' | 'storm' | 'stormCalls' | 'stormReadyTurn' | 'turn'
>
export const weatherTypes: Readonly<Record<WeatherId, WeatherDefinition>> = definitions
export const defaultWeather: WeatherId = 'clear'
export const stormCooldownTurns = 2

export function isWeatherId(value: unknown): value is WeatherId {
  return typeof value === 'string' && Object.hasOwn(weatherTypes, value)
}

export function weatherOf({ weather }: Pick<WeatherState, 'weather'>): WeatherId {
  return isWeatherId(weather) ? weather : defaultWeather
}

export function stormOf(state: Pick<WeatherState, 'weather' | 'storm'>) {
  return state.weather === 'storm' && state.storm && state.storm.remaining > 0
    ? state.storm
    : undefined
}

export function stormCallWait({ turn, stormReadyTurn }: WeatherState) {
  return Math.max(0, (stormReadyTurn ?? turn) - turn)
}

export function canCallStorm(state: WeatherState, side: Side, revision = RULES_REVISION) {
  if (weatherOf(state) !== defaultWeather) return false
  return revision < STORM_RECALL_REVISION
    ? !((state.stormCalls ?? 0) & (1 << side))
    : stormCallWait(state) === 0
}

export function canPullStorm(state: WeatherState, side: Side) {
  const storm = stormOf(state)
  return !!storm && storm.remaining >= 2 && !(storm.pulled & (1 << side))
}

export const stormDrawText = 'Hai Vua cùng bị Bão Biển cuốn qua mép khi hết Ấn. Hai phe hòa.'

export function weatherKey(state: WeatherState, revision = RULES_REVISION) {
  const weather = weatherOf(state)
  const storm = stormOf(state)
  const key: (string | number)[] = ['weather:' + weather]
  if (storm) key.push(storm.owner, storm.remaining, storm.pulled)
  if (revision < STORM_RECALL_REVISION) {
    if (storm || state.stormCalls) key.push(state.stormCalls ?? 0)
  } else {
    const wait = stormCallWait(state)
    if (wait) key.push('wait', wait)
  }
  return weather === defaultWeather && key.length === 1 ? '' : key.join(':')
}
