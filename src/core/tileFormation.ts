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
export const fourColors = (pos: Position, lanes: number[], advanced = 2) =>
  palette(pos, lanes).size === 4 && lanes.filter((i) => pos(i) > 0 && pos(i) < 5).length >= advanced
export const gathering = (pos: Position, king: number, friends: number[], enemies: number[]) =>
  friends.some((i) => i !== king && sameShade(pos, king, i)) &&
  enemies.some((i) => sameShade(pos, king, i))
