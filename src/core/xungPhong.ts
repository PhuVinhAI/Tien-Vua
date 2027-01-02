import catalog from '../data/catalog.json' with { type: 'json' }
import legacy from '../data/xungPhongLegacy.json' with { type: 'json' }
import type { Man, Observation, Unit } from './model.ts'

export const xpForms = {
  holy: 'XP-THANH',
  divine: 'XP-THAN',
  emperor: 'XP-DE',
  horse: 'XP-KVS',
  scout: 'XP-TVS',
  guard: 'XP-GVS',
} as const

const current: Unit[] = catalog.find((book) => book.id === 'XP')!.members
export const legacyXp = legacy.members
const legacyById = new Map<string, Unit>(legacyXp.map((unit) => [unit.id, unit]))
const bySkill = new Map<string, Unit>([
  ...legacyById,
  ...current.map((unit) => [unit.skillKey ?? unit.id, unit] as const),
])
export const legacyXpUnit = (id: string) => legacyById.get(id)
const lockHints: Record<string, { needs: string[]; revealNeed?: string }> = legacy.lockHints
export const legacyXpLockHints = (id: string) => lockHints[id]
export const xpSkillUnit = (code: string) => bySkill.get(code)

export const isPeerUltimate = (type: string) => type === 'T' || type === 'K'
export const isBlockSkill = (type: string) => type === 'N' || type === 'C' || type === 'K'
export const isVoSong = (form?: string) =>
  form === xpForms.horse || form === xpForms.scout || form === xpForms.guard

type Board = Pick<Observation, 'men' | 'xpRules'>
const on = (piece: Pick<Man, 'p'>) => piece.p < 5
const enemyOf = (lane: number) => lane ^ 4
const slots = [0, 1, 2, 3]
export const homeOf = (lane: number) => slots.map((color) => (lane & 4) + color)
export const kingIn = (board: Board, cards: Record<string, Unit>, lane: number) =>
  homeOf(lane).find((index) => {
    const piece = board.men[index]
    return piece.id && cards[piece.id]?.king && on(piece)
  })

export function attackRoads(
  board: Board,
  cards: Record<string, Unit>,
  king: number,
  extended = true,
) {
  const { men } = board
  const owner = men[king]
  const guides = extended && (owner.form === xpForms.holy || owner.form === xpForms.divine)
  if (!on(owner)) return []
  return homeOf(king).filter((lane) => {
    const ally = men[lane]
    const enemy = men[enemyOf(lane)]
    if (lane === king || !ally.id || cards[ally.id]?.king || !on(ally) || !on(enemy) || !enemy.p)
      return false
    const gap = ally.p - owner.p
    return gap === 1 || (guides && gap === 2 && ally.p === enemy.p)
  })
}

export function lawSource(board: Board, lane: number) {
  return board.xpRules
    ? homeOf(lane).find((index) => {
        const king = board.men[index]
        return king.form === xpForms.divine && king.f && on(king)
      })
    : undefined
}

export function supportSame(board: Board, a: number, b: number) {
  if ((a & 4) !== (b & 4)) return false
  const gap = Math.abs(board.men[a].p - board.men[b].p)
  return gap === 0 || (gap === 1 && lawSource(board, a) !== undefined)
}

export function mandateTarget(board: Board, cards: Record<string, Unit>, king: number) {
  const { men } = board
  const target = kingIn(board, cards, enemyOf(king))
  if (target === undefined || men[king].p !== 3 || !men[target].f || men[target].p < 3) return
  const wings = homeOf(king).filter((lane) => isVoSong(men[lane].form) && men[lane].p === 4)
  if (wings.length >= 2 && wings.includes(enemyOf(target))) return target
}

export function xpPromotionMet(
  state: Pick<Observation, 'men' | 'xpRules' | 'mandateReady'>,
  cards: Record<string, Unit>,
  lane: number,
  form: string,
) {
  const { men } = state
  const king = kingIn(state, cards, lane)
  if (king === undefined) return false
  const roads = () => attackRoads(state, cards, king, false)
  switch (form) {
    case xpForms.horse:
      return roads().includes(lane)
    case xpForms.scout:
      return men[lane].p === men[king].p && attackRoads(state, cards, king).length > 0
    case xpForms.guard:
      return men[king].p > 0 && [0, 1].includes(men[king].p - men[lane].p)
    case xpForms.holy:
      return roads().some((i) => isVoSong(men[i].form))
    case xpForms.divine:
      return roads().length >= 2
    case xpForms.emperor:
      return (
        !!((state.mandateReady ?? 0) & (1 << lane)) &&
        mandateTarget(state, cards, lane) !== undefined
      )
    default:
      return false
  }
}
