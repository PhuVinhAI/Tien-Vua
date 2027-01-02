import type { State, Action, Side } from '../../core/engine.ts'
import type { Difficulty } from '../../core/difficulty'
import type { TrialId } from '../../core/trials/encounters'
import { isProfile, type BotProfile } from '../../core/strategies'
import { createArena } from '../../core/engine.ts'
import { castSkill, type CastAction, type EffectDetail } from '../../core/model.ts'
import catalog from '../../data/catalog.json' with { type: 'json' }
import { formById } from '../../core/promotion'
import { tileColor } from '../../core/orders.ts'
import { placementLane } from '../../core/tuSac.ts'
import { tideLine } from '../../core/hoiTrieu.ts'
import { terrainOf } from '../../core/fieldEffects.ts'
import { sideOf } from '../../core/model.ts'
import type { TurnRecord } from './recording'
import type { MatchTime } from './matchTime'
import type { SavedTeam, SkillTheme } from '../../domain/types'
import { by, label, orderLabel, group, colors } from '../../domain/catalog'
import { presentPiece } from './presentation'
export const zones = ['Gốc', 'Ô 1', 'Ô 2', 'Ô 3', 'Mép 4', 'Vực', 'Trục xuất']
// Only official data, shared with the server. Local JSON imports stay in the library.
export const built = catalog
export const decks = built.filter((c) => c.kind === 'deck')
export const E = createArena(built)
export function skillOf(a: Action) {
  if (a.kind !== 'cast') throw Error('Thiếu chiêu')
  if (a.code === 'public:0')
    return {
      type: 'I',
      cost: 0,
      name: 'Vương Lệnh',
      brief: 'Giữ kín vị trí Vua',
      text: 'Vua ra lệnh mà không lộ thân phận. Theo dõi các cầu được chỉ định trên sân.',
    } as import('../../core/model').Skill
  return castSkill(E.cards, a)
}
export const list = (id: string) => decks.find((c) => c.id === id)!.members.map((x) => x.id)
export const recognised = (a: string[]) =>
  Array.isArray(a) &&
  a.length === 4 &&
  new Set(a).size === 4 &&
  a.every((id) => Object.hasOwn(E.cards, id)) &&
  a.filter((id) => E.cards[id].king).length === 1
import { shuffle } from '../formation/shuffle'
export { shuffle }
// No player lineup, colour or chosen side enters the blind draw.
export type SealedBot = { bot: BotProfile; opponent?: SavedTeam }
export function sealedBot(saved: SavedTeam[], random: () => number = Math.random): SealedBot {
  const pool: SealedBot[] = []
  for (const deck of decks) if (isProfile(deck.id)) pool.push({ bot: deck.id })
  for (const team of saved)
    if (recognised(team.ids))
      pool.push({ bot: 'custom', opponent: { name: team.name, ids: team.ids.slice() } })
  return pool[Math.floor(random() * pool.length)]
}
export interface Pilot {
  bot: BotProfile
  botName?: string
  difficulty: Difficulty
}
export interface Match extends Pilot {
  replayId?: string
  trial?: TrialId
  online?: boolean
  round?: number
  audience?: string[]
  blind?: boolean
  me: Side
  // The near seat is normally human. In a demonstration it also has a pilot.
  nearBot?: Pilot
  s: State
  timing?: MatchTime
  history: { turn: number; t: number; text: string; beat?: number }[]
  recording?: TurnRecord[]
  playing?: Action
}
export interface Frame {
  state: State
  text: string
  title?: string
  royal?: SkillTheme
  fx: string
  detail?: EffectDetail
  farewell?: boolean
  herald?: boolean
  targets: number[]
  from: number
  actor: number
  action: Action | null
}
export interface Setup {
  blind?: boolean
  me: Side
  bot: BotProfile
  opponent?: SavedTeam
  ids: string[]
  hues: number[]
  difficulty: Difficulty
  origin: string
}
// Rendering only. Engine projections always take an actual Side.
export const ALL_PIECES = 2
export const PUBLIC_ONLY = -1
export function known(s: State, me: number, i: number) {
  if (!s.men[i]?.id) return false
  return me === ALL_PIECES || s.won >= 0 || i >> 2 === me || s.men[i].known
}
export const activeUnit = (s: State, i: number) => formById(s.men[i].form) ?? by(s.men[i].id)
export const identity = (s: State, me: number, i: number) =>
  known(s, me, i) ? (presentPiece(s, i)?.name ?? activeUnit(s, i).name) : 'Quân ẩn'
export function botTitle(m: Pilot) {
  return m.bot === 'custom' ? m.botName || 'Đội trong kho' : group(m.bot).name
}
// Keep the original four IDs even if the vault is edited mid-game.
export function savedOpponent(m: Match): SavedTeam | undefined {
  return m.bot === 'custom' ? { name: botTitle(m), ids: m.s.teams[1 - m.me].slice() } : undefined
}
export function start(x: Setup): Match {
  const { me, ids, hues, bot, difficulty } = x
  if (!recognised(ids) || hues.length !== 4 || ![0, 1, 2, 3].every((c) => hues.includes(c)))
    throw Error('Cần một đội hợp lệ và bốn màu khác nhau.')
  const teams: string[][] = [],
    arr: string[][] = []
  teams[me] = ids.slice()
  if (bot === 'custom') {
    if (!x.opponent || !recognised(x.opponent.ids))
      throw Error('Đội của máy cần một Vua và ba tướng có hiệu ứng tự động.')
    teams[1 - me] = x.opponent.ids.slice()
  } else teams[1 - me] = list(bot)
  arr[me] = [0, 1, 2, 3].map((c) => ids[hues.indexOf(c)])
  arr[1 - me] = shuffle(teams[1 - me])
  return {
    me,
    ...(x.blind ? { blind: true } : {}),
    bot,
    ...(bot === 'custom' ? { botName: x.opponent?.name } : {}),
    difficulty,
    s: E.init(teams, arr.flat()),
    timing: { startedAt: Date.now() },
    history: [],
  }
}
export const titles: Record<string, string> = {
  open: 'Chọn màu mở màn',
  promote: 'Thăng Vị',
  reset: 'Quy Nguyên',
  banish: 'Tiễn tướng',
  gift: 'Trao Lực',
  decree: 'Kháng Chỉ',
  swim: 'Bơi né',
}
export const helps: Record<string, string> = {
  open: 'Q chọn một màu của P để mở màn. P nhận lệnh đẩy chính ở cầu vừa chọn sau đợt ra chiêu đầu lượt.',
  gift: 'Trao 1 Lực thưởng cho một quân cùng phe chưa bị trục xuất và chưa đủ 3 Lực.',
  reset:
    'Trả 1 Ấn. Quân về gốc, ẩn, mất hết Lực và được đặt lại kỹ năng. Giữ lệnh đẩy chính. QN Vua đưa về dạng gốc, hồi Vương Lệnh và Vương Uy ngay.',
  banish: 'Trục xuất tướng trong Vực. Chọn quân còn lại để nhận 1 Lực.',
  decree: 'Trả 1 Ấn để chặn toàn bộ chiêu vừa khai. Đối phương vẫn mất phí và được đi tiếp.',
}
export function caption(s: State, me: number, a: Action) {
  const mark = (i: number) => label(i) + ' · ' + identity(s, me, i) + ' · ' + zones[s.men[i].p]
  if (a.kind === 'move') {
    const end = s.men[a.i!].p + a.n!
    return (
      (end > 4 ? 'Rơi' : 'Đến ô ' + end) + ' · Lệnh sau → ' + orderLabel(E.mainCommand(s, a.i, a.n))
    )
  }
  if (a.kind === 'promote') return formById(a.form)!.name + ' · ' + label(a.i)
  if (a.kind !== 'cast') return a.i == null ? '' : mark(a.i)
  const x = a.a[0]
  return specificCaption(s, a) ?? (a.a.length === 1 ? mark(x) : a.a.map(label).join(' + '))
}

// Preserve the roles of different targets and any distance chosen by the caster.
export function castCells(a: CastAction) {
  return a.cells
    ?.map((cell, n) => {
      const lane = placementLane(a, n)
      return label(lane) + ' → ô ' + cell + ' ' + colors[tileColor(lane, cell)]
    })
    .join(' · ')
}
export function specificCaption(s: State, a: CastAction) {
  const [x, y] = a.a
  const mark = label
  const tags = (list: number[]) => list.map(label).join(' + ')
  const p = (lane: number) => s.men[lane].p
  const mirror = (lane: number, row: number) => tags([lane, lane ^ 4]) + ' → ô ' + row
  const hit = (lane: number, steps: number) => {
    const unit = s.men[lane]
    const guard = unit.f && E.cards[unit.id]?.king && unit.p + steps > 4
    return (
      'Đẩy ' +
      steps +
      ' → ' +
      mark(lane) +
      (guard ? (s.seals[lane >> 2] ? ' · Hộ Giá −1 Ấn' : ' · Vua hết Ấn') : '')
    )
  }
  const rig = (anchor: number, returning: number) =>
    mark(anchor) +
    ' lên mép · ' +
    (p(returning) === 5 ? 'Kéo ' : 'Rút ') +
    mark(returning) +
    ' về ô 2'
  const give = (targets: number[]) => tags(targets) + ' · +1 Lực mỗi quân'
  const anchorBack = () => (a.tide ? 'Tháo dây · ' + mark(a.tide.anchor) + ' về ô 3 · ' : '')
  const glide = (lane: number) =>
    mark(lane) + ' · Lướt tới ô ' + (p(lane) + 1) + ' · Dùng lượt Bơi né'
  const throughWake = (steps: number) =>
    'Dùng vệt · ' + a.hits.map((j) => hit(j, steps)).join(' · ')
  switch (a.code) {
    case 'PB-V:0':
      return 'Bão Biển · 3 nhịp từ đầu lượt sau'
    case 'PB-T1:3':
      return 'Bão Biển · 2 nhịp từ đầu lượt sau'
    case 'PB-T2:1':
      return 'Bão Biển giảm 1 nhịp · Triều Dâng sân nhà'
    case 'PB-T2:3':
      return mark(x) + ' về ô 1 · Đẩy 2 → ' + tags(a.hits)
    case 'PB-T3:3':
      return 'Đẩy 2 → ' + mark(x) + ' · Mũi Gió tiến 1'
    case 'PB-F1:2':
      return mark(x) + ' lên ô 2 · +1 Lực'
    case 'PB-F2:3':
      return tags(a.a) + ' → ô 2 · ' + mark(y) + ' +1 Lực'
    case 'PB-F2:4':
      return tags(a.a) + ' về gốc · Đẩy 2 → ' + tags(a.hits)
    case 'LH-V:0':
      return 'Cầu phe mình thành Cầu Ngập đến hết lượt đối thủ'
    case 'LH-V:1':
      return mark(x) + ' tiến 1 · +1 Lực'
    case 'LH-V:3':
      return mark(x) + ' lùi 1 · ' + hit(a.hits[0], 2)
    case 'LH-V:2':
    case 'LH-F2:1':
    case 'LH-T2-VS:1':
      return throughWake(2)
    case 'LH-V:4':
    case 'LH-F2:2':
    case 'LH-F2:3':
      return throughWake(3)
    case 'LH-T1:0L':
    case 'LH-T1-VS:0':
      return glide(x)
    case 'LH-T1:1':
    case 'LH-T1:2':
    case 'LH-T1-VS:1':
      return mark(x) + ' lùi 1 · +1 Lực'
    case 'LH-T1:3':
      return mark(x) + ' · Lùi 2 · ' + mark(y) + ' · Tiến 1 và +1 Lực'
    case 'LH-T2:0':
      return mark(y) + ' · +1 Lực'
    case 'LH-T2:0L':
      return 'Ép lộ ' + mark(x)
    case 'LH-T2:1':
      return throughWake(1)
    case 'LH-T2:2':
    case 'LH-T2-VS:2':
      return hit(x, 2)
    case 'LH-T2:3':
      return throughWake(3) + ' · Ốc Ngọc lùi 1'
    case 'LH-T3:1':
      return x === a.i ? glide(x) : hit(x, 1)
    case 'LH-T3:0L':
    case 'LH-T3-VS:0':
      return mark(x) + ' về ô 3'
    case 'LH-T3:2':
      return mark(x) + ' · Về ô ' + (terrainOf(s, sideOf(a.i)) === 'water' ? 2 : 3)
    case 'LH-T3:3':
      return throughWake(2) + ' · Gác Bờ lùi 1'
    case 'LH-F1:0':
      return x === undefined ? 'Mở Cầu Ngập đến hết lượt đối thủ' : glide(x)
    case 'LH-F1:1':
      return 'Dùng vệt · ' + mark(x) + ' +1 Lực · Vua lùi nếu ngoài gốc'
    case 'LH-F1:2':
      return glide(x) + ' · +1 Lực nếu còn chỗ · Gia hạn nước'
    case 'LH-F1:3':
      return throughWake(2)
    case 'LH-F1:4':
      return throughWake(2) + ' · ' + mark(x) + ' lùi 1'
    case 'LH-F2:0':
      return (terrainOf(s, sideOf(a.i)) === 'water' ? '' : 'Mở Cầu Ngập · ') + glide(x)
    case 'LH-F2:4':
      return throughWake(3) + ' · Vua về ô 1'
    case 'LH-T1-VS:2':
      return 'Dùng vệt · ' + mark(x) + ' lùi 1 và nhận Lực nếu còn chỗ · ' + mark(y) + ' +1 Lực'
    case 'LH-T1-VS:3':
      return mark(x) + ' lùi 2 · ' + glide(y) + ' · +1 Lực'
    case 'LH-T1-VS:4':
      return a.a.map(glide).join(' · ') + ' · +1 Lực mỗi quân nếu còn chỗ'
    case 'LH-T2-VS:0':
      return 'Ốc Triều Âm +1 Lực'
    case 'LH-T2-VS:3':
      return throughWake(3) + ' · Rút 1 Lực của đích trước khi đẩy'
    case 'LH-T2-VS:4':
      return 'Dùng vệt · ' + hit(a.hits[0], 3) + ' · ' + hit(y, 1)
    case 'LH-T3-VS:1':
      return x === a.i
        ? glide(x)
        : hit(
            x,
            terrainOf(s, sideOf(a.i)) === 'water' && p(a.i) >= 2 && p(a.i) <= 3 && p(x) >= 3
              ? 2
              : 1,
          )
    case 'LH-T3-VS:2':
    case 'LH-T3-VS:4':
      return 'Chặn đòn · ' + mark(x) + ' lùi 1'
    case 'LH-T3-VS:3':
      return throughWake(2) + ' · Hai quân nhà lùi 1'
    case 'HT-V:0': {
      return mark(x) + (p(x) >= 3 ? ' về ô 2' : ' tiến 1') + ' · +1 Lực'
    }
    case 'HT-V:2':
    case 'HT-A:0':
    case 'HT-A:2':
    case 'HT-B:0':
      return rig(x, y)
    case 'HT-A:4':
    case 'HT-B:2':
      return rig(x, y) + ' · ' + mark(y) + ' +1 Lực'
    case 'HT-V:3':
    case 'HT-N:1':
    case 'HT-N-VS:1':
      return rig(a.i, x)
    case 'HT-N:3':
    case 'HT-N-VS:3':
      return rig(a.i, x) + ' · ' + hit(a.hits[0], 1)
    case 'HT-V:4':
      return anchorBack() + hit(a.hits[0], 3)
    case 'HT-B:3':
      return anchorBack() + hit(a.hits[0], 2)
    case 'HT-B:4':
      return anchorBack() + hit(a.hits[0], 1) + ' · ' + hit(a.hits[1], 3)
    case 'HT-N:2':
    case 'HT-A:3':
    case 'HT-N-VS:2':
    case 'HT-N-VS:4': {
      const line = tideLine(s, sideOf(a.i))
      return 'Chặn đẩy ' + mark(x) + (line ? ' · ' + mark(line.anchor) + ' về ô 3' : '')
    }
    case 'HT-V:1':
    case 'HT-A:1':
    case 'HT-B:1':
    case 'HT-H:0':
    case 'HT-H:2':
    case 'HT-H-VS:2':
      return give(a.a)
    case 'HT-L:2':
    case 'HT-L-VS:2':
      return (a.tide ? 'Tháo dây · ' : '') + hit(x, a.tide ? 2 : 1)
    case 'HT-L:3':
    case 'HT-L-VS:3':
      return hit(x, 1)
    case 'HT-L-VS:4':
      return (a.tide ? anchorBack() : mark(a.i) + ' về ô 1 · ') + hit(x, a.tide ? 3 : 2)
    case 'HT-H:0L':
      return mark(x) + ' tiến 1'
    case 'HT-H:1':
    case 'HT-H-VS:1':
      return mark(x) + ' về ô 3' + (a.code === 'HT-H-VS:1' ? ' · +1 Lực' : '')
    case 'HT-H:3':
    case 'HT-H-VS:3':
      return mark(x) + ' về ô ' + (a.code === 'HT-H:3' ? p(x) + 2 : 3) + ' · +1 Lực'
    case 'HT-H-VS:0':
      return mark(x) + ' tiến 1 · +1 Lực'
    case 'HT-H-VS:4':
      return mark(x) + ' về ô 2' + (a.tide ? ' · +1 Lực' : '') + ' · ' + mark(y) + ' +2 Lực'
    case 'TS-V:2':
    case 'TS-A:2':
    case 'TS-B:2':
      return 'Đẩy ' + mark(y) + ' 2 bước · ' + mark(x) + ' +1 Lực nếu đòn trúng'
    case 'TS-X:3':
    case 'TS-X-VS:3':
      return mark(x) + ' +1 · Sau đó ' + mark(y) + (a.code === 'TS-X:3' ? ' +2' : ' +3')
    case 'TS-X-VS:4':
      return mark(x) + ' +3 · ' + mark(y) + ' +2'
    case 'TS-H:3':
      return 'Lùi ' + mark(x) + ' 1 bước · +1 Lực'
    case 'TS-H:0':
    case 'TS-H:2':
    case 'TS-H-VS:2':
    case 'TS-H-VS:4':
      return 'Bảo vệ ' + mark(x)
    case 'TS-A:4':
      return mark(x) + ' +3 rồi ' + mark(y) + ' +1'
    case 'TS-B:0':
      return x == null ? 'Vua +1 Lực' : 'Vua và ' + mark(x) + ' mỗi quân +1 Lực nếu còn chỗ'
    case 'TC-V:2':
    case 'TC-V:4':
    case 'TC-A:2':
    case 'TC-A:4':
    case 'TC-B:2':
    case 'TC-B:4':
      return tags(a.a) + ' về ô 2'
    case 'TC-B:0':
      return tags(a.a) + ' · Lùi 1'
    case 'TC-V:0':
      return mark(x) + ' · Lùi 1 bước'
    case 'TC-V:1':
      return mark(x) + ' · +1 Lực'
    case 'TC-C:1':
    case 'TC-C-VS:0':
      return 'Ép lộ ' + mark(x ^ 4)
    case 'TC-C-VS:3':
      return 'Đẩy 2 → ' + mark(a.hits[0]) + ' · Đẩy 1 → ' + mark(a.hits[1])
    case 'TC-S:1':
    case 'TC-S-VS:1':
      return mark(y) + ' · +1 Lực'
    case 'TC-B:1':
      return mark(x) + ' +2 Lực' + (y === undefined ? '' : ' · ' + mark(y) + ' +1 Lực')
    case 'LT-P:0':
      return 'Soi ' + mark(x) + ' · Phán quan +1 Lực'
    case 'LT-V:0':
      return tags(a.a) + ' → ô ' + p(x ^ 4)
    case 'LT-V:1':
    case 'LT-C:0':
    case 'LT-C:0L':
      return mark(x) + ' → ô ' + p(x ^ 4)
    case 'LT-V:2':
      return mark(x) + ' → ô ' + p(y) + ' · ' + mark(y) + ' → ô ' + p(x)
    case 'LT-V:3':
      return tags(a.a.slice(1)) + ' → ô ' + p(x)
    case 'LT-V:4':
      return a.a.map((i) => mirror(i, p(i) + 1)).join(' · ') + ' · ' + mark(x) + ' +1 Lực'
    case 'LT-V-SV:4':
      return a.a.map((i) => mirror(i, p(i) + 1)).join(' · ') + ' · ' + mark(x) + ' +1 Lực'
    case 'LT-V-SV:0':
    case 'LT-C-VS:0':
      return mark(x) + ' → ô ' + p(x ^ 4)
    case 'LT-V-TV:0':
      return mark(x) + ' → ô ' + (4 - p(x ^ 4))
    case 'LT-V-TV:1':
      return mirror(x, 2)
    case 'LT-V-SV:2':
    case 'LT-V-TV:2':
      return mark(x) + ' → ô ' + p(y) + ' · +1 Lực · ' + mark(y) + ' → ô ' + p(x)
    case 'LT-V-TV:3':
      return mirror(y, p(x))
    case 'LT-V-TV:4':
      return 'Ba cặp ở ô ' + p(x) + ' · Cặp ' + mark(y) + ' → ô ' + (p(x) + 1)
    case 'LT-C:1':
      return mark(x) + ' → ô ' + (p(x) - s.steps) + ' · Giữ lệnh'
    case 'LT-C-VS:1':
      return mark(x) + ' → ô ' + (p(x) - s.steps) + ' · Giữ lệnh'
    case 'LT-C:2':
      return mirror(x, p(x) - 1)
    case 'LT-C-VS:2':
      return a.a.map((i) => mirror(i, p(i) - 1)).join(' · ')
    case 'LT-C:3':
      return 'Kéo ' + mark(x) + ' → ô 2'
    case 'LT-C-VS:3':
      return 'Kéo ' + mark(x) + ' → ô 2' + ([1, 3].includes(p(x ^ 4)) ? ' · ' + mirror(x, 2) : '')
    case 'LT-C-VS:4':
      return mirror(y, p(x)) + ' · ' + mark(y) + ' +1 Lực'
    case 'LT-P:1':
      return hit(x, 1)
    case 'LT-P:2':
      return hit(x, 2) + ' · ' + hit(y, 1)
    case 'LT-P:3':
      return mark(x ^ 4) + ' về gốc · ' + hit(x, 3)
    case 'LT-P-VS:0':
      return hit(x, 1)
    case 'LT-P-VS:1':
      return hit(x, p(x) === p(a.i) ? 2 : 1)
    case 'LT-P-VS:2':
      return hit(x, 2) + ' · ' + hit(y, 1)
    case 'LT-P-VS:3':
      return mark(x ^ 4) + ' lùi 1 · ' + hit(x, 5 - p(x))
    case 'LT-P-VS:4':
      return a.a.map((lane) => hit(lane, 3)).join(' · ')
    case 'TC-V:3':
    case 'TC-A:3':
    case 'TC-B:3':
    case 'TC-L:1':
    case 'TC-L:3':
    case 'TC-L-VS:1':
    case 'TC-L-VS:3':
    case 'TC-L-VS:4':
      return 'Bảo vệ ' + tags(a.a)
  }
}
