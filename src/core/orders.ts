import { sideOf, type Side } from './model.ts'

// 0..7 are bridges. -1 is the opening. Reserve 8 for pre-v27 manual saves.
// 10 and 11 carry a side with no colour, even after Hộ Giá and Quy Nguyên.
export const CHOOSE_P = 10,
  CHOOSE_Q = 11
export const fixedBridge = (cmd: number) => Number.isInteger(cmd) && cmd >= 0 && cmd < 8
export const choiceSide = (cmd: number): Side | null =>
  cmd === CHOOSE_P ? 0 : cmd === CHOOSE_Q ? 1 : null
export const afterFall = (fallen: Side) => (fallen === 0 ? CHOOSE_Q : CHOOSE_P)

/** Shared by movement, the painted board and skills. Call only for cells 0–4. */
export const tileColor = (lane: number, pos: number) => (lane + pos) % 4
// The base and edge repeat a colour. Dựng cờ always uses the non-base square.
export const flagSquare = (lane: number, color: number) => (color - (lane % 4) + 4) % 4 || 4

/** Normal landings use the player who pushed. A fall uses the owner of the piece. */
export function nextCommand(actor: number, i: number, steps: number, destination: number) {
  if (destination > 4) return afterFall(sideOf(i))
  const side = steps === 1 ? actor : 1 - actor
  return side * 4 + tileColor(i, destination)
}

/** Live projection. Never overwrite the colour command during a skill window. */
export function resolveCommand(cmd: number, eligible: (lane: number) => boolean) {
  return fixedBridge(cmd) && !eligible(cmd) ? afterFall(sideOf(cmd)) : cmd
}
export function matchesCommand(resolved: number, i: number) {
  return resolved === i || choiceSide(resolved) === sideOf(i)
}
export function commandSide(resolved: number) {
  return fixedBridge(resolved) ? sideOf(resolved) : choiceSide(resolved)
}
export function canPush(cmd: number, i: number, eligible: (lane: number) => boolean) {
  return fixedBridge(i) && eligible(i) && matchesCommand(resolveCommand(cmd, eligible), i)
}
