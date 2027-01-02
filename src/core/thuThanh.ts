import { isUnrivaled } from './lienTran.ts'
import { opposite, sideOf, type Observation, type Side } from './model.ts'

export const tcForms = {
  holy: 'TC-A',
  divine: 'TC-B',
  emperor: 'TC-V-TD',
  guard: 'TC-L-VS',
  archer: 'TC-C-VS',
  herald: 'TC-S-VS',
} as const
export const sealThreeGatesCode = 'TC-V-TD:0'
export const sealThreeGatesText = 'Thiên Mệnh · Khóa Tam Môn · Đã giữ ba cửa qua trọn lượt địch.'

const lanes = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
] as const
export const watchRow = (row: number) => row === 1 || row === 2
export const watchPair = (s: Observation, rear: number, front: number) =>
  rear !== front &&
  sideOf(rear) === sideOf(front) &&
  watchRow(s.men[rear].p) &&
  s.men[front].p === s.men[rear].p + 1

export const watchEnemy = (s: Observation, rear: number, first = 2) => {
  const row = s.men[rear ^ 4].p
  return row >= first && row <= 4
}

export function watchPairs(s: Observation, side: Side) {
  const home = lanes[side]
  return home.flatMap((rear) =>
    home.filter((front) => watchPair(s, rear, front)).map((front) => ({ rear, front })),
  )
}

export function markedGate(s: Observation, rear: number, includeEmpty = false) {
  return (
    !!s.men[rear].tcRetreat &&
    (includeEmpty || watchEnemy(s, rear)) &&
    lanes[sideOf(rear)].some((front) => watchPair(s, rear, front))
  )
}

export const inWatchRange = (s: Observation, archer: number, rear: number) => {
  const offset = s.men[archer].p - s.men[rear].p
  return offset === 0 || offset === 1
}

export function threeGates(s: Observation, ruler: number) {
  const king = s.men[ruler]
  if (king.form !== tcForms.divine || king.p !== 3) return false
  const generals = lanes[sideOf(ruler)].filter((j) => j !== ruler)
  return (
    generals.every((j) => s.men[j].p === 2 && watchEnemy(s, j, 3)) &&
    generals.some((j) => isUnrivaled(s.men[j].form))
  )
}

export function siegeAt(s: Observation, ruler: number) {
  const siege = s.tcSiege
  return (
    siege?.lane === ruler && !siege.lost && s.turn === siege.turn + 1 && s.who === sideOf(ruler)
  )
}

export function startSiege(s: Observation) {
  const waiting = lanes[opposite(s.who)].find((j) => s.men[j].form === tcForms.divine)
  return waiting !== undefined && threeGates(s, waiting)
    ? { lane: waiting, turn: s.turn }
    : undefined
}

export function tcPromotionMet(s: Observation, lane: number, form: string) {
  const side = sideOf(lane)
  const home = lanes[side]
  const behind = home.filter((rear) => watchPair(s, rear, lane))
  switch (form) {
    case tcForms.holy:
      return behind.some((rear) => s.men[rear].tcRetreat && watchEnemy(s, rear))
    case tcForms.divine: {
      const watched = behind.filter((rear) => watchEnemy(s, rear))
      return (
        s.men[lane].p === 3 &&
        watched.length >= 2 &&
        watched.some((rear) => isUnrivaled(s.men[rear].form)) &&
        watched.some((rear) => s.men[rear].tcRetreat)
      )
    }
    case tcForms.emperor:
      return siegeAt(s, lane) && threeGates(s, lane)
    case tcForms.guard:
      return behind.some((rear) => s.men[rear].tcRetreat)
    case tcForms.archer:
      return home.some(
        (rear) => markedGate(s, rear) && inWatchRange(s, lane, rear) && watchEnemy(s, rear, 3),
      )
    case tcForms.herald:
      return watchPairs(s, side).some(
        ({ rear, front }) =>
          s.men[rear].tcRetreat &&
          watchEnemy(s, rear) &&
          ((rear === lane && s.men[front].n < 3) || (front === lane && s.men[rear].n < 3)),
      )
    default:
      return false
  }
}

export function shiftWatch(s: Observation, lane: number): number[] {
  if (
    s.cmd !== lane ||
    s.men[lane].form !== tcForms.divine ||
    s.men[lane].p !== 3 ||
    s.who === sideOf(lane)
  )
    return []
  const guards = lanes[sideOf(lane)].filter((j) => s.men[j].p === 2)
  return guards.length >= 2 ? guards : []
}
