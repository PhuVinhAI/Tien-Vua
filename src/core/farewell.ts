import type { Action, State, Unit } from './model.ts'

// Inspect the king only after the complete legal list has narrowed to one
// compulsory move. Neither forecasts nor free-colour choices use hidden IDs.
export function decisivePush(cards: Record<string, Unit>, s: State, choices: readonly Action[]) {
  if (
    s.phase !== 'move' ||
    s.ask ||
    s.pending ||
    s.won >= 0 ||
    s.at !== s.who ||
    s.drawWindow ||
    choices.length !== 1
  )
    return
  const a = choices[0]
  if (a.kind !== 'move' || s.seals[a.i >> 2] !== 0) return
  const man = s.men[a.i]
  if (man?.p + a.n === 5 && cards[man.id]?.king) return a
}
