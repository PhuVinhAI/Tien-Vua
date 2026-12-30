import { reactive } from 'vue'
import { identityOf } from '../../domain/identities'
import { profileOf } from '../../domain/origins'
import { formsOf } from '../../core/promotion'
import { bname, books, by, four, full, group, norm, squad, reserves } from '../../domain/catalog'
import { desk, exchange, setup } from '../../domain/desk'
import { go } from '../../domain/navigation'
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
  rows: number[]
}
export interface Preset {
  key: string
  kind: 'deck' | 'pack' | 'saved'
  name: string
  caption: string
  style: string
  ids: string[]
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

export function presetList(ids: string[]): Preset[] {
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
// The catalog replaces unit objects when a pack changes. Do not keep old
// copies alive, and share a single normalized document across team pickers.
const documents = new WeakMap<Unit, ReturnType<typeof unitDocument>>()
export function searchable(u: Unit) {
  const cached = documents.get(u)
  if (cached) return cached
  const data = unitDocument(u)
  documents.set(u, data)
  return data
}
function unitDocument(u: Unit) {
  const title = norm(
    [
      u.id,
      u.name,
      profileOf(u.id)?.realName,
      u.role,
      u.set,
      group(u.set).name,
      profileOf(u.id)?.path.join(' '),
    ].join(' '),
  )
  const variants: Unit[] = u.king ? [u, ...formsOf(u.id)] : [u]
  const entries = variants.flatMap((unit) => {
    const skills = unit.skills.flatMap((s, tier) =>
      (s.reveal ? [s, s.reveal] : [s]).map((r) => ({
        form: unit.id,
        tier,
        label: bname(tier, r) + ' · ' + r.name,
        text: norm(r.name + (r.type === 'I' ? ' VL Vương Lệnh' : '')),
      })),
    )
    if (unit.id !== u.id)
      skills.unshift({
        form: unit.id,
        tier: 0,
        label: 'TV · ' + unit.name,
        text: norm([unit.id, unit.name, identityOf(unit.id)?.formName].join(' ')),
      })
    return skills
  })
  return { title, entries, text: [title, ...entries.map((e) => e.text)].join(' | ') }
}

// Open a private draft with only public IDs. The vault writes on explicit save.
export function createFromUnit(id: string) {
  const u = by(id)
  if (!u) return
  go('teams', { name: 'Đội ' + u.name, ids: u.king ? [id, '', '', ''] : ['', id, '', ''] })
}
export function createFromBook(id: string, reserve?: string) {
  const book = group(id)
  if (!book) return
  if (full(book)) go('teams', { name: book.name, ids: setup(book) })
  else if (squad(book)) {
    const trio = book.members.filter((u) => u.id !== (reserve || reserves(book)[0]))
    if (trio.length === 3) go('teams', { name: book.name, ids: ['', ...trio.map((u) => u.id)] })
  }
}
