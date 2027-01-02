import { formById } from './promotion.ts'
import { homeOf } from './xungPhong.ts'
import type { Observation } from './model.ts'

export const ltForms = {
  holy: 'LT-V-SV',
  divine: 'LT-V-TV',
  emperor: 'LT-V-TD',
  builder: 'LT-C-VS',
  painter: 'LT-H-VS',
  judge: 'LT-P-VS',
} as const
export const closeFormationText = 'Thiên Mệnh · Khép Trận · Đã giữ đủ bốn cặp đối diện.'
export const closeFormationCode = 'LT-V-TD:0'

export const onRow = (position: number, first = 1, last = 4) =>
  position >= first && position <= last
export const isMirror = (ourPosition: number, otherPosition: number) =>
  onRow(ourPosition) && ourPosition === otherPosition
export const isInverse = (ourPosition: number, otherPosition: number) =>
  (ourPosition === 1 && otherPosition === 3) || (ourPosition === 3 && otherPosition === 1)

type Lanes = Observation['men']
export const mirrorAt = (men: Lanes, lane: number) => isMirror(men[lane].p, men[lane ^ 4].p)
export const mirrorRow = (men: Lanes, lane: number) =>
  mirrorAt(men, lane) &&
  homeOf(lane).some((j) => j !== lane && men[j].p === men[lane].p && mirrorAt(men, j))

export const isUnrivaled = (id?: string) => {
  const form = formById(id)
  return !!form && !form.king && (form.skills[4]?.type === 'T' || form.skills[4]?.type === 'K')
}

// The rear rank and the front bridge are public. A different formation takes another turn.
export function closingFormation(men: Lanes, king: number) {
  const row = men[king].p
  if (!onRow(row, 2, 3)) return
  const lanes = homeOf(king)
  if (!lanes.every((i) => mirrorAt(men, i))) return
  const rear = lanes.filter((i) => men[i].p === row)
  if (rear.length !== 3 || !rear.some((i) => men[i].f && isUnrivaled(men[i].form))) return
  const front = lanes.find((i) => men[i].p === row + 1)
  if (front !== undefined) return row * 4 + (front % 4)
}

export function ltPromotionMet(state: Observation, lane: number, form: string) {
  const { men } = state
  const row = men[lane].p
  const home = homeOf(lane)
  switch (form) {
    case ltForms.holy:
    case ltForms.builder:
      return onRow(row, 1, 3) && mirrorRow(men, lane)
    case ltForms.painter:
      return (
        mirrorAt(men, lane) &&
        home.some((j) => j !== lane && men[j].p === row && men[j].n < 3 && mirrorAt(men, j))
      )
    case ltForms.judge:
      return (
        onRow(row, 2, 3) &&
        mirrorRow(men, lane) &&
        home.some((j) => men[j].p === row && mirrorAt(men, j) && men[j ^ 4].f)
      )
    case ltForms.divine:
      return (
        onRow(row, 2, 3) &&
        mirrorRow(men, lane) &&
        home.some((j) => men[j].p !== row && mirrorAt(men, j))
      )
    case ltForms.emperor:
      return state.ltMandate !== undefined && closingFormation(men, lane) === state.ltMandate
    default:
      return false
  }
}

export function ltLawSource(men: Lanes, lane: number) {
  if (!onRow(men[lane].p, 1, 3) || !mirrorAt(men, lane)) return
  const divine = ({ form, f, p }: Lanes[number]) => form === ltForms.divine && f && p < 5
  return homeOf(lane).find((i) => divine(men[i])) ?? homeOf(lane ^ 4).find((i) => divine(men[i]))
}

export function ltPassiveSource(men: Lanes, lane: number) {
  return homeOf(lane).find((i) => {
    const { form, f, p } = men[i]
    return p < 5 && f && (form === ltForms.holy || form === ltForms.divine)
  })
}
