import { reactive } from 'vue'
import { by } from './catalog'
import { prefix, read, store } from './storage'
import type { Book, SavedTeam } from './types'

export const valid = (a: string[]) =>
  Array.isArray(a) &&
  a.length === 4 &&
  new Set(a).size === 4 &&
  a.every((id) => by(id)) &&
  a.filter((id) => by(id).king).length === 1
const kingsFirst = (a: string[]) => [...a].sort((a, b) => Number(by(b).king) - Number(by(a).king))
export const setup = (c: Book) => kingsFirst(c.members.map((x) => x.id))

export const teamKey = 'teams.v1'
export function cleanTeams(raw: unknown): SavedTeam[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((p) => typeof p?.name === 'string' && p.name.trim() && valid(p.ids))
    .map((p) => ({ name: p.name.trim(), ids: p.ids.slice() }))
}
export function loadDesk() {
  const raw = read<{ fav?: string[]; pairs?: unknown }>('desk', {})
  return {
    fav: Array.isArray(raw.fav) ? raw.fav.filter(by) : [],
    pairs: cleanTeams(read(teamKey, raw.pairs)),
  }
}
export const desk = reactive(loadDesk())
export function syncTeams(e: StorageEvent) {
  if (e.key === prefix + teamKey) desk.pairs = cleanTeams(read(teamKey, []))
}
export function exchange<T>(a: T[], j: number, k: number) {
  ;[a[j], a[k]] = [a[k], a[j]]
}
export function star(id: string) {
  desk.fav = desk.fav.includes(id) ? desk.fav.filter((x) => x !== id) : desk.fav.concat(id)
  // Merge with the current snapshot so changing favorites preserves other local data.
  store('desk', { ...read('desk', {}), fav: desk.fav })
}
