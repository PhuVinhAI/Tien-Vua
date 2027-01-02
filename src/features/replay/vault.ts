import type { Side } from '../../core/model'
import { prefix } from '../../domain/storage'
import {
  outdatedReplay,
  outdatedReplayText,
  type ReplayArchive,
  type ReplaySummary,
} from './format'
export type { ReplaySummary } from './format'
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
  const tx = db.transaction(['index', 'matches'])
  const [entry, replay]: [Entry | undefined, ReplayArchive | undefined] = await Promise.all([
    readRequest(tx.objectStore('index').get(id)),
    readRequest(tx.objectStore('matches').get(id)),
  ])
  if (!entry || 'removed' in entry) return
  if (outdatedReplay(entry)) throw Error(outdatedReplayText)
  if (replay && outdatedReplay(replay)) throw Error(outdatedReplayText)
  return replay
}

export async function addReplays(replays: (ReplayArchive | ReplaySummary)[], mine?: Side) {
  const change = await mutate((index, matches) => {
    const result = { added: [] as string[], changed: false }
    const unique = new Map(replays.map((replay) => [replay.id, replay]))
    for (const replay of unique.values()) {
      let summary: ReplaySummary
      if ('beats' in replay) {
        const { beats, teams, lineup, ...header } = replay
        const first = beats[0]?.board
        const final = beats.at(-1)?.board
        if (outdatedReplay(replay)) throw Error(outdatedReplayText)
        if (!first || !final || final.won === -1) throw Error('Ván chưa kết thúc.')
        summary = {
          ...header,
          mine,
          won: final.won,
          turn: final.turn,
          seals: final.seals,
          firstTurn: first.turn,
        }
      } else {
        if (!outdatedReplay(replay)) throw Error('Replay thiếu diễn biến.')
        summary = replay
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
        if ('beats' in replay) matches.put(replay)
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
