import { gathering, spreadColors } from './tileFormation.ts'
import { PHUC_BAO_REVISION, RULES_REVISION, TU_SAC_REVISION } from './skills/types.ts'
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
  sinceRevision?: number
  untilRevision?: number
  // Public card text for the active form. Resolution belongs to the engine.
  royalSkills?: { passive?: RoyalFormSkill; law?: RoyalFormSkill }
}
export const allBranches: Branch[] = data
const registry = new Map(allBranches.map((x) => [x.id, x]))
export const formById = (id?: string) => (id ? registry.get(id) : undefined)
export const availableForm = (form: Branch, revision: number) =>
  (form.sinceRevision === undefined || revision >= form.sinceRevision) &&
  (form.untilRevision === undefined || revision < form.untilRevision)
export const branches = allBranches.filter((form) => availableForm(form, RULES_REVISION))
export const formsOf = (id: string, revision = RULES_REVISION) =>
  allBranches.filter((form) => form.base === id && availableForm(form, revision))
export interface Position {
  p: number[]
  main: number
  steps: number
  seals: number[]
  terrain?: TerrainId
  stormRemaining?: number
}
export function leader(p: number[], enemy: number[]) {
  const team = enemy.filter((x) => p[x] < 5)
  return team.find((x) => team.every((y) => x === y || p[x] > p[y])) ?? -1
}
export function subsets(xs: number[], size?: number): number[][] {
  const result: number[][] = []
  for (let mask = 1; mask < 1 << xs.length; mask++) {
    const line = xs.filter((_, k) => mask & (1 << k))
    if (!size || line.length === size) result.push(line)
  }
  return result
}
export function qualifies(
  id: string,
  i: number,
  { p, main, steps, seals, terrain, stormRemaining }: Position,
  revision: number = RULES_REVISION,
) {
  const side = i >> 2,
    home = [0, 1, 2, 3].map((k) => side * 4 + k),
    foe = home.map((x) => x ^ 4).filter((x) => p[x] < 5)
  const allies = home.filter((x) => p[x] < 5)
  switch (id) {
    case 'PB-F1':
      return (
        revision >= PHUC_BAO_REVISION &&
        p[i] <= 2 &&
        (stormRemaining ?? 0) >= 2 &&
        foe.some((j) => p[j] >= 3)
      )
    case 'PB-F2':
      return (
        revision >= PHUC_BAO_REVISION &&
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
      return !!spreadColors((k) => p[k], allies, 2, revision < TU_SAC_REVISION ? 4 : 3)
    case 'XP-A':
      return main >= 0 && steps === 2 && main === leader(p, foe)
    case 'XP-B':
      return foe.some(
        (x) =>
          p[x] > 0 && foe.some((y) => x !== y && p[x] === p[y]) && foe.some((y) => p[x] !== p[y]),
      )
    case 'LT-A':
      return allies.filter((x) => p[x] > 0 && p[x] === p[x ^ 4]).length >= 2
    case 'LT-B':
      return new Set(allies.filter((x) => p[x] + p[x ^ 4] === 4).map((x) => p[x])).size >= 2
    case 'TC-A':
      return allies.filter((x) => p[x] > p[i]).length >= 2 && allies.some((x) => p[x] === 4)
    case 'TC-B':
      return allies.length <= 2 && seals[side] <= 1
    default:
      return false
  }
}
export function promotionError(
  id: string,
  base: string,
  i: number,
  force: number,
  pos: Position,
  revision: number = RULES_REVISION,
) {
  const branch = formById(id)
  if (!branch || branch.base !== base || pos.p[i] >= 5) return 'Cần đúng Vua TV0 trên cầu.'
  if (force < branch.min) return 'Cần ít nhất ' + branch.min + ' Lực.'
  return qualifies(id, i, pos, revision) ? '' : branch.condition
}
