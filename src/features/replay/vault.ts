import type { Side } from '../../core/model'
import { prefix } from '../../domain/storage'
import type { ReplayArchive, ReplayHeader } from './format'

export type ReplaySummary = ReplayHeader & {
  mine?: Side
  won: Side | 2
  turn: number
  seals: [number, number]
  firstTurn: number
}
type Removed = { id: string; removed: true }
type Entry = ReplaySummary | Removed
const dbName = prefix + 'replays'
const localChanges = new EventTarget()
let opening: Promise<IDBDatabase> | undefined

function database() {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(dbName, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('index', { keyPath: 'id' })
      request.result.createObjectStore('matches', { keyPath: 'id' })
    }
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => {
        db.close()
        opening = undefined
      }
      resolve(db)
    }
  }).catch((error) => {
    opening = undefined
    throw error
  })
  return opening
}

function readRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function mutate<T>(change: (index: IDBObjectStore, matches: IDBObjectStore) => T) {
  const db = await database()
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(['index', 'matches'], 'readwrite')
    tx.onabort = () => reject(tx.error)
    tx.oncomplete = () => resolve(result)
    let result: T
    try {
      result = change(tx.objectStore('index'), tx.objectStore('matches'))
    } catch (error) {
      tx.abort()
      reject(error)
    }
  })
}

function announce() {
  localChanges.dispatchEvent(new Event('change'))
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(dbName)
    channel.postMessage('change')
    channel.close()
  }
}

export function watchReplays(update: () => void) {
  localChanges.addEventListener('change', update)
  const channel = typeof BroadcastChannel === 'undefined' ? undefined : new BroadcastChannel(dbName)
  channel?.addEventListener('message', update)
  return () => {
    localChanges.removeEventListener('change', update)
    channel?.close()
  }
}

export async function listReplays() {
  const db = await database()
  const entries: Entry[] = await readRequest(db.transaction('index').objectStore('index').getAll())
  return entries
    .filter((entry): entry is ReplaySummary => !('removed' in entry))
    .sort((a, b) => (b.endedAt ?? 0) - (a.endedAt ?? 0) || a.id.localeCompare(b.id))
}

export async function getReplay(id: string): Promise<ReplayArchive | undefined> {
  const db = await database()
  return readRequest(db.transaction('matches').objectStore('matches').get(id))
}

export async function addReplays(replays: ReplayArchive[], mine?: Side) {
  const change = await mutate((index, matches) => {
    const result = { added: [] as string[], changed: false }
    const unique = new Map(replays.map((replay) => [replay.id, replay]))
    for (const { beats, teams, lineup, ...header } of unique.values()) {
      const first = beats[0]?.board
      const final = beats.at(-1)?.board
      if (!first || !final || final.won === -1) throw Error('Ván chưa kết thúc.')
      const summary: ReplaySummary = {
        ...header,
        mine,
        won: final.won,
        turn: final.turn,
        seals: final.seals,
        firstTurn: first.turn,
      }
      const prior = index.get(summary.id)
      prior.onsuccess = () => {
        const existing: Entry | undefined = prior.result
        if (existing && 'removed' in existing && mine !== undefined) return
        if (existing && !('removed' in existing)) {
          if (mine !== undefined && existing.mine === undefined) {
            index.put({ ...existing, mine })
            result.changed = true
          }
          return
        }
        index.put(summary)
        matches.put({ ...header, teams, lineup, beats } satisfies ReplayArchive)
        result.added.push(summary.id)
        result.changed = true
      }
    }
    return result
  })
  if (change.changed) announce()
  return change.added
}

export async function removeReplays(ids: string[]) {
  await mutate((index, matches) => {
    for (const id of ids) {
      // A result may arrive again on reload, reconnect or in a second tab.
      index.put({ id, removed: true } satisfies Removed)
      matches.delete(id)
    }
  })
  announce()
}
