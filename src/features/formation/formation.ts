import { reactive } from 'vue'
import { formsOf } from '../../core/promotion'
import {
  bname,
  books,
  by,
  four,
  full,
  group,
  norm,
  sides,
  squad,
  reserves,
} from '../../domain/catalog'
import { desk, exchange, setup, valid } from '../../domain/desk'
import type { Unit } from '../../domain/types'

// More than one named copy may use the same four IDs. Remember which copy
// was picked for a live list without adding metadata to game state or team codes.
const preferred = reactive(new WeakMap<string[], string>())
export const labelOf = (ids: string[]) => preferred.get(ids)
export function remember(ids: string[], name?: string) {
  if (name) preferred.set(ids, name)
  return ids
}

export interface Draft {
  ids: string[]
  // A single replacement inherits the private bridge of the slot. A fresh lineup
  // only carries marks of retained pieces. Never put secret colors in a draft.
  rows: number[]
  side?: number
}
export interface Preset {
  key: string
  kind: 'deck' | 'pack' | 'saved' | 'side'
  name: string
  caption: string
  style: string
  ids: string[]
  side?: number
}
export const initial = (ids: string[]): Draft => ({
  ids: remember(ids.slice(), labelOf(ids)),
  rows: four.slice(),
})
export const same = (a: string[], b: string[]) =>
  a.length === b.length && a.every((x, i) => x === b[i])

export function lineup(ids: string[]) {
  const king = group(by(ids.find((id) => by(id).king)!).set)
  const family = books.value.find((b) =>
    full(b)
      ? b.members.every((m) => ids.includes(m.id))
      : squad(b) && b.members.filter((m) => ids.includes(m.id)).length === 3,
  )
  return { name: family?.name ?? 'Tự ghép', style: family?.style ?? king.style }
}

export function presetList(ids: string[], duel: boolean): Preset[] {
  const list: Preset[] = []
  for (const c of books.value) {
    if (!full(c) && (!squad(c) || !ids.some((id) => by(id)?.king))) continue
    for (const reserve of reserves(c)) {
      const trio = c.members.filter((u) => u.id !== reserve)
      let j = 0
      const squadIds = full(c) ? setup(c) : ids.map((id) => (by(id)?.king ? id : trio[j++].id))
      list.push({
        key: 'book:' + c.id + (reserve ? ':' + reserve : ''),
        kind: full(c) ? 'deck' : 'pack',
        name: c.name,
        style: c.style,
        caption: full(c)
          ? c.tagline || 'Bộ hoàn chỉnh'
          : reserve
            ? 'Dự bị · ' + by(reserve).name
            : 'Giữ Vua · Thay 3 tướng',
        ids: squadIds,
      })
    }
  }
  if (duel)
    desk.slots.forEach((names, t) =>
      list.push({
        key: 'side:' + t,
        kind: 'side',
        name: 'Phe ' + sides[t],
        caption: 'Từ Ghép đội',
        side: t,
        ids: names.slice(),
        style: group(by(names.find((id) => by(id).king)!).set).style,
      }),
    )
  desk.pairs.forEach((p) =>
    list.push({
      key: 'saved:' + p.ids.join('|') + ':' + p.name,
      kind: 'saved',
      name: p.name,
      caption: 'Đội đã lưu',
      ids: p.ids.slice(),
      style: group(by(p.ids.find((id) => by(id).king)!).set).style,
    }),
  )
  return list
}
export const fromPreset = (p: Preset, original: string[]): Draft => ({
  ids: remember(p.ids.slice(), p.kind === 'saved' ? p.name : undefined),
  rows: p.ids.map((id) => original.indexOf(id)),
  side: p.side,
})
export function substitute(prev: Draft, k: number, id: string): Draft {
  if (!four.includes(k) || !by(id) || by(id).king !== (by(prev.ids[k])?.king ?? k === 0))
    return prev
  const ids = prev.ids.slice(),
    rows = prev.rows.slice(),
    j = ids.indexOf(id)
  if (j === k) return prev
  if (j < 0) ids[k] = id
  else {
    exchange(ids, k, j)
    exchange(rows, k, j)
  }
  return { ...prev, ids, rows }
}
export function commitDesk(t: number, d: Draft) {
  const old = desk.slots[t]
  if (!valid(d.ids)) return
  if (same(old, d.ids)) {
    remember(old, labelOf(d.ids))
    return
  }
  const index = d.ids.map((id) => old.indexOf(id))
  const carry = (row: number[], fallback: number) => index.map((j) => row[j] ?? fallback)
  const marks = desk.marks[t]
  // If a piece was temporarily removed and added back at a different ID, its
  // original color takes precedence over any replacement occupying its old slot.
  desk.marks[t] = index.map((j, k) =>
    j >= 0 ? marks[j] : index.includes(d.rows[k]) ? -1 : (marks[d.rows[k]] ?? -1),
  )
  desk.observed[t] = carry(desk.observed[t], -1)
  desk.mixMeters[t].force = carry(desk.mixMeters[t].force, 0)
  desk.slots[t] = remember(d.ids.slice(), labelOf(d.ids))
  if (desk.marks[t].every((c) => c < 0)) desk.openMarks[t] = true
}

export function searchable(u: Unit) {
  const title = norm([u.id, u.name, u.role, u.set, group(u.set).name].join(' '))
  const variants: Unit[] = u.king ? [u, ...formsOf(u.id)] : [u]
  const entries = variants.flatMap((unit) => {
    const skills = unit.skills.flatMap((s, tier) =>
      (s.reveal ? [s, s.reveal] : [s]).map((r) => ({
        form: unit.id,
        tier,
        label: bname(tier) + ' · ' + r.name,
        text: norm(r.name),
      })),
    )
    if (unit.id !== u.id)
      skills.unshift({
        form: unit.id,
        tier: 0,
        label: 'TV · ' + unit.name,
        text: norm(unit.id + ' ' + unit.name),
      })
    return skills
  })
  return { title, entries, text: [title, ...entries.map((e) => e.text)].join(' | ') }
}
