import { ref } from 'vue'
import { read, store } from '../../domain/storage'
import { course } from './index'

type RecordOfLesson = { seen: boolean; practiced: number; watchStep: number }
type Log = { last: string; records: Record<string, RecordOfLesson> }
const key = 'learn.v1'
const blank = (): RecordOfLesson => ({ seen: false, practiced: 0, watchStep: 0 })
function load() {
  const value = read<Partial<Log>>(key, {})
  const out: Log = { last: '', records: {} }
  for (const lesson of course) {
    const id = lesson.id,
      r = value?.records?.[id],
      size = lesson.steps.length
    if (value?.last === id) out.last = id
    out.records[id] = r
      ? {
          seen: r.seen === true,
          practiced:
            Number.isInteger(r.practiced) && r.practiced >= 0 && r.practiced <= size
              ? r.practiced
              : 0,
          watchStep:
            Number.isInteger(r.watchStep) && r.watchStep >= 0 && r.watchStep < size
              ? r.watchStep
              : 0,
        }
      : blank()
  }
  return out
}
export function useProgress() {
  const log = ref(load()),
    saved = ref(true)
  function update(id: string, patch: Partial<RecordOfLesson>) {
    const old = log.value.records[id]
    Object.assign(old, patch)
    log.value.last = id
    saved.value = store(key, log.value, true)
  }
  return { log, saved, update }
}
export type Progress = ReturnType<typeof useProgress>
