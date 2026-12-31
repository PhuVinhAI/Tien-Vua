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

export function clockText(seconds: number) {
  const pad = (n: number) => String(n).padStart(2, '0')
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  return (hours ? pad(hours) + ':' : '') + pad(minutes) + ':' + pad(seconds % 60)
}
