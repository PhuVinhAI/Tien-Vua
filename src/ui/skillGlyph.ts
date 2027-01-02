import type { Skill } from '../domain/types'
const icons: Record<string, string> = {
  I: 'king',
  N: 'wall',
  C: 'wall',
  L: 'eye',
  R: 'wave',
  V: 'moon',
  U: 'bolt',
  S: 'bolt',
  B: 'flame',
  T: 'flame',
  K: 'wall',
  M: 'king',
}
export function glyph(r: Skill, b: number) {
  return icons[r.type] ?? ['duel', 'rush', 'link', 'flame', 'king'][b] ?? 'skills'
}
