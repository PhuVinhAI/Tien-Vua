import { gathering, spreadColors } from './tileFormation.ts'
import data from '../data/promotions.json' with { type: 'json' }
import type { Unit } from './model.ts'
import type { TerrainId } from './fieldEffects.ts'
type RoyalFormSkill = { name: string; when: string; text: string; counter?: string }
export type Branch = Unit & {
  base: string
  /** Immediate parent for the map. Omit for direct upgrades from base. */
  parent?: string
  set: string
  tag: string
  condition: string
  min: number
  // Public card text for the active form. Resolution belongs to the engine.
  royalSkills?: { passive?: RoyalFormSkill; law?: RoyalFormSkill }
}
export const branches: Branch[] = data
const registry = new Map(branches.map((x) => [x.id, x]))
export const formById = (id?: string) => (id ? registry.get(id) : undefined)
export const formsOf = (id: string) => branches.filter((form) => form.base === id)

export function promotionRank(form?: Pick<Branch, 'king' | 'tag'>) {
  if (!form) return
  if (!form.king) return { label: 'Vô Song', tone: 'unrivaled' } as const
  if (form.tag === 'TV1') return { label: 'Thánh Vương', tone: 'holy' } as const
  if (form.tag === 'TV2') return { label: 'Thần Vương', tone: 'divine' } as const
  if (form.tag === 'TV3') return { label: 'Thiên Đế', tone: 'emperor' } as const
}

export interface Position {
  p: number[]
  main: number
  steps: number
  seals: number[]
  terrain?: TerrainId
  stormRemaining?: number
}
export function subsets(xs: number[], size?: number): number[][] {
  const result: number[][] = []
  for (let mask = 1; mask < 1 << xs.length; mask++) {
    const line = xs.filter((_, k) => mask & (1 << k))
    if (!size || line.length === size) result.push(line)
  }
  return result
}
export function qualifies(id: string, i: number, { p, seals, terrain, stormRemaining }: Position) {
  const side = i >> 2,
    home = [0, 1, 2, 3].map((k) => side * 4 + k),
    foe = home.map((x) => x ^ 4).filter((x) => p[x] < 5)
  const allies = home.filter((x) => p[x] < 5)
  switch (id) {
    case 'PB-F1':
      return p[i] <= 2 && (stormRemaining ?? 0) >= 2 && foe.some((j) => p[j] >= 3)
    case 'PB-F2':
      return (
        p[i] <= 2 &&
        terrain === 'water' &&
        [1, 3].every((rank) => allies.some((j) => j !== i && p[j] === rank))
      )
    case 'LH-F1': {
      const escorts = allies.filter((j) => j !== i)
      return (
        terrain === 'water' &&
        p[i] <= 2 &&
        [2, 3].some((rank) => escorts.filter((j) => p[j] === rank).length >= 2)
      )
    }
    case 'LH-F2':
      return (
        p[i] >= 2 && p[i ^ 4] >= 2 && p[i ^ 4] <= 4 && allies.some((j) => j !== i && p[j] === p[i])
      )
    case 'HT-A':
      return home.some((x) => p[x] === 5) && allies.some((x) => x !== i && p[x] === 3)
    case 'HT-B':
      return allies.some((x) => x !== i && p[x] === 4 && p[x ^ 4] >= 3 && p[x ^ 4] < 5)
    case 'TS-A':
      return gathering((k) => p[k], i, allies, foe)
    case 'TS-B':
      return !!spreadColors((k) => p[k], allies, 2, 3)
    case 'TC-A':
      return allies.filter((x) => p[x] > p[i]).length >= 2 && allies.some((x) => p[x] === 4)
    case 'TC-B':
      return allies.length <= 2 && seals[side] <= 1
    default:
      return false
  }
}
export function promotionError(id: string, base: string, i: number, force: number, pos: Position) {
  const branch = formById(id)
  if (!branch || branch.base !== base || pos.p[i] >= 5) return 'Cần đúng Vua TV0 trên cầu.'
  if (force < branch.min) return 'Cần ít nhất ' + branch.min + ' Lực.'
  return qualifies(id, i, pos) ? '' : branch.condition
}
