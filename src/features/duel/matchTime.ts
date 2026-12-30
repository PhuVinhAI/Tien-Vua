export interface MatchTime {
  startedAt: number
  finishedAt?: number
}

export function finishTime(time: MatchTime | undefined, now: number) {
  if (!time || time.finishedAt != null) return time
  return { ...time, finishedAt: Math.max(time.startedAt, now) }
}

export function elapsedTime(time: MatchTime, now: number) {
  return Math.max(0, (time.finishedAt ?? now) - time.startedAt)
}
