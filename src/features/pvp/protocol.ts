import type { Action, Side, State } from '../../core/model.ts'
import type { Frame, Match } from '../duel/match.ts'
import type { ReplayArchive } from '../replay/format.ts'

export const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const codePattern = /^[A-HJ-NP-Z2-9]{6}$/
export const playerCodePattern = /^K[A-HJ-NP-Z2-9]{5}$/
export const cleanName = (name: string) =>
  name.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/gu, '').trim()
// IDs travel over the wire. Keep packs in their original order and append new ones.
const groups = [
  {
    title: 'Cơ bản',
    labels: [
      'Chào nhé',
      'Cao tay!',
      'Hí hí',
      'Hết hồn',
      'Căng quá',
      'Tiếc ghê',
      'Cố lên!',
      'Hay lắm!',
    ],
  },
  {
    title: 'Cảm xúc',
    labels: [
      'Cười xỉu',
      'Dỗi rồi',
      'Buồn ngủ',
      'Ủa alo?',
      'Lạnh gáy',
      'Ngầu ghê',
      'Choáng',
      'He he!',
    ],
  },
  {
    title: 'Đấu trí',
    labels: [
      'Để nghĩ',
      'Bắt bài',
      'Bí rồi',
      'Lật kèo',
      'Còn 1 Ấn',
      'Giữ Vua',
      'Xuống Vực',
      'Kháng Chỉ',
    ],
  },
  {
    title: 'Giao lưu',
    labels: ['Vỗ tay', 'Đỉnh quá', 'Cảm ơn', 'Xin lỗi', 'Chờ xíu', 'Sẵn sàng', 'GG!', 'Tái đấu'],
  },
] as const
export const faces = groups.flatMap((group) => [...group.labels])
export const faceGroups = groups.map(({ title, labels }, i) => ({
  title,
  labels,
  start: groups.slice(0, i).reduce((n, group) => n + group.labels.length, 0),
}))
export const cooldown = 4000
export interface Reaction {
  seat: Side | -1
  icon: number
  at: number
  round: number
}
export interface Social {
  count: number
  events: Reaction[]
  now: number
}
export type Command =
  | { op: 'watch' | 'unwatch' }
  | { op: 'react'; icon: number }
  | { op: 'create' | 'join'; name: string }
  | {
      op:
        | 'read'
        | 'leave'
        | 'kick'
        | 'rotate'
        | 'rematch'
        | 'resign'
        | 'offer'
        | 'decline'
        | 'accept'
        | 'continue'
        | 'claim'
    }
  | { op: 'team'; ids: string[] }
  | { op: 'ready'; hues: number[] }
  | { op: 'play'; key: string }
export interface Battle {
  s: State
  choices: Action[]
  farewell: boolean
  events: { id: number; frames: Frame[] }[]
  history: Match['history']
  /** Server elapsed milliseconds for this round, fixed once the match ends. */
  elapsedMs?: number
  /** Only delivered to the two authenticated seats after the result is final. */
  replay?: ReplayArchive
  outcome?: string
  offered?: Side
  continuing: boolean
}
export interface RoomView {
  /** Public watch code. Legacy rooms can keep their original six characters. */
  code: string
  /** Only sent to the authenticated host while the other seat is empty. */
  playCode?: string
  rev: number
  round: number
  seats: string[]
  seat: Side | -1
  locked: boolean[]
  ready: boolean[]
  again: boolean[]
  ids?: string[]
  hues?: number[]
  first?: Side
  teams?: string[][]
  battle?: Battle
  closed?: boolean
  rulesStopped?: true
}
export interface Reply {
  social?: Social
  room?: RoomView
  present: boolean
  error?: string
  gone?: boolean
}
export const toSide = (room: RoomView) =>
  (room.seat === -1 || room.first === room.seat ? 0 : 1) as Side
