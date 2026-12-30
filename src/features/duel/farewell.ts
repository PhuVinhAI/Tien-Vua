import type { Action, State } from '../../core/model'
import { E } from './match'

import { decisivePush } from '../../core/farewell'
export function forcedFarewell(s: State, choices: readonly Action[]) {
  return decisivePush(E.cards, s, choices)
}
