import { tileColor } from './orders.ts'
type Position = (index: number) => number

// Color belongs to the occupied square. Never wrap the abyss or an exiled
// piece back into the palette, even when a caller passes the full roster.
export const shade = (pos: Position, i: number) => (pos(i) < 5 ? tileColor(i, pos(i)) : -1)
export const sameShade = (pos: Position, i: number, j: number) =>
  shade(pos, i) >= 0 && shade(pos, i) === shade(pos, j)
export function palette(pos: Position, lanes: number[]) {
  const colors = new Set<number>()
  for (const i of lanes) if (pos(i) < 5) colors.add(shade(pos, i))
  return colors
}
export function spreadColors(
  pos: Position,
  lanes: readonly number[],
  minimumAdvanced: 2 | 'all' = 2,
  minimumColors: 3 | 4 = 3,
) {
  const colors = new Set<number>()
  let onBoard = 0
  let advanced = 0
  for (const i of lanes) {
    const p = pos(i)
    if (p >= 5) continue
    onBoard++
    if (p > 0) advanced++
    colors.add(tileColor(i, p))
  }
  if (
    colors.size === onBoard &&
    colors.size >= minimumColors &&
    advanced >= (minimumAdvanced === 'all' ? onBoard : minimumAdvanced)
  )
    return colors
}
export const gathering = (pos: Position, king: number, friends: number[], enemies: number[]) =>
  friends.some((i) => i !== king && sameShade(pos, king, i)) &&
  enemies.some((i) => sameShade(pos, king, i))
