import { afterFall } from '../core/orders.ts'
import { reactive, watch } from 'vue'
import { books, by, four, full, group, sides, squad, reserves, orderLabel } from './catalog'
import { prefix, read, store } from './storage'
import { close, go, say, show } from './navigation'
import type { Desk, Meter, Book, ManualGame, SavedTeam } from './types'
export const HOST = 2
export const validSeat = (r: number) => [0, 1, 2].includes(r)
export const mayMark = (r: number, t: number) => [0, 1].includes(t) && (r === HOST || r === t)
export const valid = (a: string[]) =>
  Array.isArray(a) &&
  a.length === 4 &&
  new Set(a).size === 4 &&
  a.every((id) => by(id)) &&
  a.filter((id) => by(id).king).length === 1
export const ready = (a: string[][]) => Array.isArray(a) && a.length === 2 && a.every(valid)
export const nativeSet = (a: string[]) =>
  books.value.find((c) => full(c) && a.every((id) => by(id).set === c.id))
export const kingsFirst = (a: string[]) =>
  [...a].sort((a, b) => Number(by(b).king) - Number(by(a).king))
export const setup = (c: Book) => kingsFirst(c.members.map((x) => x.id))
export const blank = () => four.map(() => -1)
export function cleanMarks(a: number[] = []) {
  const seen = new Set<number>()
  return four.map((i) => {
    const x = a?.[i]
    if (!four.includes(x) || seen.has(x)) return -1
    seen.add(x)
    return x
  })
}
export const ownMarks = (a: number[][], r: number) =>
  sides.map((_, t) => (mayMark(r, t) ? cleanMarks(a?.[t]) : blank()))
export function cleanMeters(m?: Meter[]) {
  const bits = (n: number | undefined, fallback: number) =>
    n !== undefined && Number.isInteger(n) && n >= 0 && n <= 7 ? n : fallback
  return sides.map((_, t) => ({
    seals: bits(m?.[t]?.seals, 7),
    force: four.map((k) => bits(m?.[t]?.force?.[k], 0)),
  }))
}
// Only the main push in this turn can explain a saved 'free choice' (8).
// An unrelated skill fall or a return to the bridge is not evidence.
function previousFall(g: ManualGame, past: string[]) {
  const turn = g.turn - (g.after ? 0 : 1)
  const source = (v: ManualGame) =>
    v.turn === turn && v.after && v.q === 8
      ? v.note?.match(/([PQ]) · (?:Vàng|Xanh nhạt|Xanh dương|Hồng) · Đẩy chính /)?.[1]
      : undefined
  let side = source(g)
  for (let i = past.length - 1; !side && i >= 0; i--) {
    try {
      const earlier = JSON.parse(past[i]) as ManualGame
      if (earlier.turn < turn) break
      side = source(earlier)
    } catch {
      continue
    }
  }
  return side ? afterFall(side === 'P' ? 0 : 1) : 8
}
function currentRules(g: ManualGame & { allow?: boolean }, past: string[] = []): ManualGame {
  // Ignore the retired opt-in switch in v24 boards and undo snapshots.
  const { allow: _oldOption, ...board } = g
  if (board.q === 8) {
    board.q = previousFall(g, past)
    if (board.q !== 8)
      board.note = board.note?.replace(
        'Lệnh sau là tự chọn.',
        'Lệnh sau → ' + orderLabel(board.q) + '.',
      )
  }
  if (!board.orders) {
    board.orders = [false, false]
    // Legacy manual snapshots do not store structured casts. A note is proof
    // only for the action just recorded. Never guess a hidden ID.
    for (const [i, id] of (board.show ?? []).entries()) {
      if (!id) continue
      const card = by(board.ids[i >> 2][id - 1])
      if (card?.id === 'LT-P' && board.note?.includes('Khai Xử án')) board.exposed[i] = false
      if (card?.king && board.note?.includes(card.skills[0].name)) board.orders[i >> 2] = true
    }
  }
  return board
}
export const gameForSeat = (g: ManualGame, r: number, past: string[] = []) => ({
  ...currentRules(g, past),
  seat: r,
  marks: ownMarks(g.marks, r),
  ...(g.observedReset
    ? { orders: g.orders.map((used, t) => used || (!mayMark(r, t) && !!g.observedReset?.[t])) }
    : {}),
  ...(g.lockedKings?.some((c, t) => c >= 0 && mayMark(r, t))
    ? { lockedKings: sides.map((_, t) => (mayMark(r, t) ? g.lockedKings![t] : -1)) }
    : { lockedKings: undefined }),
})
// Old saves kept the roster library next to the manual board. Only carry
// names and ordered public IDs into the shared collection.
export const teamKey = 'teams.v1'
function cleanTeams(raw: unknown): SavedTeam[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((p) => typeof p?.name === 'string' && p.name.trim() && valid(p.ids))
    .map((p) => ({ name: p.name.trim(), ids: p.ids.slice() }))
}
export function restore(raw: Partial<Desk>): Desk {
  const slots =
    raw.slots && ready(raw.slots)
      ? raw.slots.map((a, t) => {
          const c = nativeSet(a)
          return !raw.marks &&
            c &&
            (t ? [2, 3, 0, 1] : [1, 0, 3, 2]).every((n, i) => c.members[n].id === a[i])
            ? setup(c)
            : a
        })
      : books.value.filter(full).slice(0, 2).map(setup)
  const marks = sides.map((_, t) => cleanMarks(raw.marks?.[t])),
    has = marks.map((x) => x.some((c) => c >= 0))
  const seat = validSeat(raw.seat!) ? raw.seat! : has[1] ? (has[0] ? -1 : 1) : 0
  const g =
    raw.G && ready(raw.G.ids) ? currentRules(raw.G, Array.isArray(raw.past) ? raw.past : []) : null
  return {
    slots,
    seat,
    marks: validSeat(seat) ? ownMarks(marks, seat) : marks,
    openMarks: sides.map((_, t) => raw.openMarks?.[t] !== false),
    observed: sides.map((_, t) => cleanMarks(raw.observed?.[t])),
    mixMeters: cleanMeters(raw.mixMeters),
    receivedCodes: raw.receivedCodes ?? [null, null],
    G: g && validSeat(g.seat) ? gameForSeat(g, g.seat) : g,
    past: g && Array.isArray(raw.past) ? raw.past : [],
    fav: (raw.fav || []).filter(by),
    pairs: cleanTeams(raw.pairs),
  }
}
export function loadDesk() {
  const raw = read<Partial<Desk>>('desk', {})
  return restore({ ...raw, pairs: read(teamKey, raw.pairs) })
}
export const desk = reactive<Desk>(loadDesk())
// A save in the other tab must never write this tab's board or private marks.
export function syncTeams(e: StorageEvent) {
  if (e.key === prefix + teamKey) desk.pairs = cleanTeams(read(teamKey, []))
}
const boardKeys = (Object.keys(desk) as (keyof Desk)[]).filter((k) => k !== 'pairs')
watch(
  () => boardKeys.map((k) => desk[k]),
  () => {
    const legacy = read<SavedTeam[] | null>(teamKey, null) === null ? desk.pairs : undefined
    store('desk', { ...desk, past: desk.past.slice(-45), pairs: legacy })
  },
  { deep: true },
)
export function exchange<T>(a: T[], j: number, k: number) {
  ;[a[j], a[k]] = [a[k], a[j]]
}
export function swap(t: number, k: number, j: number) {
  for (const row of [desk.marks[t], desk.observed[t], desk.mixMeters[t].force]) exchange(row, k, j)
  exchange(desk.slots[t], k, j)
}
export function assign(row: number[], k: number, c: number) {
  const j = c < 0 ? -1 : row.indexOf(c)
  if (j >= 0) row[j] = row[k]
  row[k] = c
}
export function resetTeam(t: number, ids: string[], keep = false) {
  if (!valid(ids)) return
  const d = desk,
    old = d.slots[t]
  d.mixMeters[t].force = ids.map((id) => d.mixMeters[t].force[old.indexOf(id)] ?? 0)
  d.observed[t] = blank()
  d.marks[t] = ids.map((id) => (keep ? (d.marks[t][old.indexOf(id)] ?? -1) : -1))
  if (!keep || d.marks[t].every((c) => c === -1)) d.openMarks[t] = true
  d.slots[t] = ids.slice()
}
export function choose(id: string, t: number, reserve?: string) {
  if (!id) return
  if (id.startsWith('#')) return resetTeam(t, desk.pairs[+id.slice(1)].ids)
  const c = group(id.replace(/^@/, ''))
  if (squad(c)) {
    const bench = reserve ?? reserves(c)[0]
    const officers = c.members.filter((u) => u.id !== bench)
    if (officers.length !== 3) return
    let j = 0
    const king = desk.slots[t].findIndex((id) => by(id).king),
      color = desk.marks[t][king]
    resetTeam(
      t,
      desk.slots[t].map((id, i) => (i === king ? id : officers[j++].id)),
    )
    desk.marks[t][king] = color
  } else if (full(c)) {
    const a = setup(c)
    if (!valid(a)) return say('Đội chưa hợp lệ.')
    resetTeam(t, a)
  }
  go('mix')
}
export function replace(id: string, t: number, k: number) {
  const a = desk.slots[t],
    j = a.indexOf(id)
  if (j >= 0) swap(t, k, j)
  else if (by(a[k]).king === by(id).king) {
    a[k] = id
    desk.observed[t][k] = -1
    desk.mixMeters[t].force[k] = 0
  }
  close()
}
export function add(id: string, t: number) {
  const a = desk.slots[t]
  if (a.includes(id)) return say('Phe ' + sides[t] + ' đã có ' + by(id).name)
  if (by(id).king) {
    replace(
      id,
      t,
      a.findIndex((id) => by(id).king),
    )
    go('mix')
  } else show('duo', id, t)
}
export function star(id: string) {
  desk.fav = desk.fav.includes(id) ? desk.fav.filter((x) => x !== id) : desk.fav.concat(id)
}
