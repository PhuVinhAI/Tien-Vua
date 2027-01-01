import { ref } from 'vue'
import { read, store } from '../../domain/storage'
import { course } from './index'
import type { GuideLesson } from './course'

type RecordOfLesson = {
  seen: boolean
  practiced: number
  watchStep: number
  lessonVersion?: number
  guideStep?: number
  guideVersion?: number
}
type Log = { last: string; records: Record<string, RecordOfLesson> }
const key = 'learn.v1'
const blank = (): RecordOfLesson => ({ seen: false, practiced: 0, watchStep: 0 })
function stepWithin(value: number | undefined, last: number) {
  return value != null && Number.isInteger(value) && value >= 0 && value <= last ? value : 0
}
function guideStep(lesson: GuideLesson, saved?: RecordOfLesson) {
  if (saved?.guideVersion === lesson.version)
    return stepWithin(saved.guideStep, lesson.steps.length)
  if (lesson.id === 'mo-man') {
    // Version 3 appends the badges. A finished version 2 resumes at the first badge.
    if (saved?.guideVersion === 2) return stepWithin(saved.guideStep, 8)
    // Trục xuất was inserted before the fourth topic of the original guide.
    if (saved?.guideVersion == null) return Math.min(stepWithin(saved?.guideStep, 7), 3)
  }
  return 0
}
function load() {
  const value = read<Partial<Log>>(key, {})
  const out: Log = { last: '', records: {} }
  for (const lesson of course) {
    const id = lesson.id,
      saved = value?.records?.[id],
      size = lesson.steps.length
    const version = lesson.kind === 'guide' ? undefined : lesson.version
    const r = version === undefined || version === saved?.lessonVersion ? saved : undefined
    if (value?.last === id) out.last = id
    const record = r
      ? {
          seen: r.seen === true,
          practiced: stepWithin(r.practiced, size),
          watchStep: stepWithin(r.watchStep, size - 1),
        }
      : blank()
    out.records[id] =
      lesson.kind === 'guide'
        ? { ...record, guideStep: guideStep(lesson, r), guideVersion: lesson.version }
        : { ...record, lessonVersion: version }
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
