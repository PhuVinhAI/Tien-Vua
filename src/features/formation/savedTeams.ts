import { by } from '../../domain/catalog'
import { cleanTeams, desk, teamKey, valid } from '../../domain/desk'
import { read, store } from '../../domain/storage'
import type { SavedTeam } from '../../domain/types'
import { labelOf, lineup, same } from './formation'

export function savedFor(ids: string[], label = labelOf(ids)) {
  const match = desk.pairs.filter((p) => same(p.ids, ids))
  return match.find((p) => p.name === label) ?? match[0]
}
export const cleanName = (s: string) => s.trim().replace(/\s+/g, ' ').normalize('NFC')
const folded = (name: string) => cleanName(name).toLocaleLowerCase('vi')
export const named = (name: string) => desk.pairs.find((p) => folded(p.name) === folded(name))
export const snapshot = (p: SavedTeam): SavedTeam => ({ name: p.name, ids: p.ids.slice() })
export function suggested(ids: string[]) {
  const base = lineup(ids).name
  const name = (base === 'Tự ghép' ? ids.map((id) => by(id).name).join(', ') : base).slice(0, 58)
  return nextName(name)
}
export function nextName(source: string) {
  const name = source.slice(0, 58)
  const used = new Set(desk.pairs.map((p) => folded(p.name)))
  let value = name
  for (let i = 2; used.has(folded(value)); i++) value = name + ' · ' + i
  return value
}
// A rename, removal or overwrite must still refer to the exact version shown
// when the editor opened. Keep the old list on quota and cross-tab conflicts.
export function updateSaved(
  before: SavedTeam | undefined,
  after: SavedTeam | undefined,
  allowCopy = false,
): string {
  const next = desk.pairs.map(snapshot)
  const changed = 'Kho đội đã thay đổi. Mở lại để xem bản mới nhất.'
  const persisted = read<unknown>(teamKey, null)
  if (persisted !== null && JSON.stringify(cleanTeams(persisted)) !== JSON.stringify(next))
    return changed
  const i = before ? next.findIndex((p) => same(p.ids, before.ids) && p.name === before.name) : -1
  if (before && i < 0) return changed
  if (after) {
    const name = cleanName(after.name)
    if (!name || name.length > 65 || !valid(after.ids))
      return 'Kiểm tra tên đội và bốn quân đã chọn.'
    if (
      !allowCopy &&
      next.some((p, j) => i !== j && same(p.ids, after.ids)) &&
      !(before && same(before.ids, after.ids))
    )
      return 'Thứ tự bốn quân này đã được lưu.'
    if (next.some((p, j) => i !== j && folded(p.name) === folded(name)))
      return 'Tên này đã dùng cho đội khác.'
    const entry = { name, ids: after.ids.slice() }
    if (i >= 0) next.splice(i, 1)
    next.unshift(entry)
  } else if (i >= 0) next.splice(i, 1)
  else return changed
  if (!store(teamKey, next, true))
    return 'Không lưu được trên trình duyệt này. Kiểm tra dung lượng hoặc quyền lưu rồi thử lại.'
  desk.pairs = next
  return ''
}
