import type { Action, Side, State, Unit } from './model.ts'
import {
  attackRoads,
  homeOf,
  isVoSong,
  kingIn,
  mandateTarget,
  supportSame,
  xpForms,
} from './xungPhong.ts'

export function xungPhongShape(s: State, side: Side, cards: Record<string, Unit>) {
  const at = kingIn(s, cards, side * 4)
  if (at === undefined) return 0
  const king = s.men[at]
  const allies = homeOf(at).filter((i) => i !== at && s.men[i].p < 5)
  const roads = king.id === 'XP-V' ? attackRoads(s, cards, at) : []
  let score = roads.length * 19 + roads.filter((i) => isVoSong(s.men[i].form)).length * 12
  for (const i of allies) {
    const man = s.men[i]
    if (man.id === 'XP-T' && man.n >= 2) {
      if (supportSame(s, at, i)) score += 18
      else if (
        king.id !== 'XP-V' &&
        allies.some((j) => j !== i && supportSame(s, i, j) && s.men[j].n < 3)
      )
        score += 9
    }
    if (man.id === 'XP-G' && [0, 1].includes(king.p - man.p) && king.p > 0) score += 9
    if (man.id === 'XP-K' && man.p === king.p + 1 && s.men[i ^ 4].p === 0) score += 7
    if (king.form === xpForms.divine && isVoSong(man.form) && man.p >= 3) score += 7 * (man.p - 2)
  }
  if (king.n >= 2 && roads.some((i) => s.men[i ^ 4].p >= 3)) score += 15
  if (king.form === xpForms.divine && mandateTarget(s, cards, at) !== undefined) score += 55
  return score
}

export function xungPhongPlan(s: State, action: Action, cards: Record<string, Unit>) {
  if (action.kind === 'promote') {
    if (action.form === xpForms.emperor) return 90
    return isVoSong(action.form) || action.form === xpForms.holy || action.form === xpForms.divine
      ? 13
      : 0
  }
  if (action.kind !== 'cast') return 0
  if (action.code === 'XP-DE:0') return 90
  if (action.code === 'XP-K94:0' || action.code === 'XP-K94:0L' || action.code === 'XP-T94:0')
    return 10
  if (action.code === 'XP-T94:2' || action.code === 'XP-TVS:2') {
    const target = s.men[action.a[0]]
    return cards[target.id].king && target.n === 1 ? 17 : 5
  }
  if (action.code === 'XP-TVS:4' && s.men[action.a[0]].n <= 1) return 15
  return 0
}
