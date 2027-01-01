import type { State } from './model.ts'
import type { EffectContext } from './skills/types.ts'

type WeatherTurn = Pick<EffectContext, 'revision' | 'force' | 'expose'> & {
  state: Readonly<State>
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
} satisfies Record<string, WeatherDefinition>

export type WeatherId = keyof typeof definitions
export type WeatherState = Pick<State, 'weather'>
export const weatherTypes: Readonly<Record<WeatherId, WeatherDefinition>> = definitions
export const defaultWeather: WeatherId = 'clear'

export function isWeatherId(value: unknown): value is WeatherId {
  return typeof value === 'string' && Object.hasOwn(weatherTypes, value)
}

export function weatherOf({ weather }: WeatherState): WeatherId {
  return isWeatherId(weather) ? weather : defaultWeather
}

export function weatherKey(state: WeatherState) {
  const weather = weatherOf(state)
  return weather === defaultWeather ? '' : 'weather:' + weather
}
