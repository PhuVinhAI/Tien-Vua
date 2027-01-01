// Count only starts of turns. Lane identities are fixed for the game, so the
// public "seen" bit is enough. No colours of hidden IDs enter an AI message.
export type Occurrences = Record<string, number>
export interface Repetition {
  starts?: Occurrences
  drawWindow?: number
}
// A computer player leaves the third occurrence to the opponent.
export const botClaimsDraw = (occurrences: number) => occurrences >= 4
export function openingKey(
  who: number,
  cmd: number,
  seals: number[],
  ult: boolean[],
  lanes: (number | string | boolean | null | undefined)[][],
) {
  return [
    who,
    cmd,
    ...seals,
    ...ult.map(Number),
    ...lanes.map(
      ([pos, force, shown, seen, form]) =>
        '' + pos + force + Number(shown) + Number(seen) + (form ?? ''),
    ),
  ].join('/')
}
export function registerStart(game: Repetition, key: string) {
  const count = (game.starts?.[key] ?? 0) + 1
  game.starts = { ...game.starts, [key]: count }
  if (count >= 3) game.drawWindow = count
  else delete game.drawWindow
}
