import { currentRules } from '../../core/skills/types.ts'
import { forcedFarewell } from './farewell'
import { E, type Match, type Frame } from './match'
import { resolvingCast, type Action, type State, type Man } from '../../core/model'

// One checkpoint per recorded turn. IDs never change lanes, so avoid duplicating
// the secret lineup. Keep each lane's knowledge bits as they were at that moment.
type Snapshot = Omit<State, 'men' | 'teams' | 'starts' | 'recent' | 'recentCasts'> & {
  men: Omit<Man, 'id'>[]
}
export type TurnRecord = {
  start: Snapshot
  keys: string[]
}

function checkpoint(s: State): Snapshot {
  const { teams, recent, recentCasts, starts, men, ...rest } = s
  return { ...rest, men: men.map(({ id, ...lane }) => lane) }
}
export function recordAction(m: Match, a: Action) {
  const records = (m.recording ??= [])
  const turn = m.s.turn
  if (records.at(-1)?.start.turn !== turn) records.push({ start: checkpoint(m.s), keys: [] })
  const record = records.at(-1)!
  return record.keys.push(E.actionKey(a)) - 1
}
export function trimRecording(m: Match) {
  const first = m.history[0]
  const records = m.recording
  if (!records || !first) return
  while (records.length && records[0].start.turn < first.turn) records.shift()
}
export function perform(before: State, a: Action, frames: Frame[], notes?: string[]) {
  return E.step(
    before,
    a,
    notes,
    (state, text, fx, targets, from, detail) => {
      const casting = resolvingCast(a, fx)
      frames.push({
        state,
        farewell: fx === 'fall' && a.kind === 'move' && !!forcedFarewell(before, E.legal(before)),
        text,
        fx,
        detail,
        targets,
        from: a.kind === 'reset' ? before.men[a.i].p : from,
        actor: casting ? 1 - before.at : before.at,
        action: casting ? before.pending : a,
      })
    },
    !!notes,
  )
}
export function recordedState(m: Match, { start }: TurnRecord): State {
  return {
    ...start,
    teams: m.s.teams,
    men: start.men.map((lane, i) => ({ ...lane, id: m.s.men[i].id })),
  }
}
// No worker, live cursor or save writes. Replay only validated engine actions,
// including passes and checkpoints in the current rules.
export function framesFrom(
  m: Match,
  turn: number,
  offset = 0,
  boundary?: (s: State, frames: Frame[]) => void,
) {
  if (!currentRules(m.s)) return []
  const records = m.recording ?? []
  const first = records.findIndex((r) => r.start.turn === turn)
  if (first < 0 || offset < 0 || offset >= records[first].keys.length) return []
  const frames: Frame[] = []
  for (let k = first; k < records.length; k++) {
    const { keys } = records[k]
    if (!currentRules(records[k].start)) return []
    let s = recordedState(m, records[k])
    for (const [j, key] of keys.entries()) {
      const a = E.legal(s).find((v) => E.actionKey(v) === key)
      if (!a) throw Error('Dữ liệu xem lại không còn khớp.')
      if (k === first && j < offset) s = E.step(s, a, undefined, undefined, false)
      else {
        s = perform(s, a, frames)
        boundary?.(s, frames)
      }
    }
  }
  return frames
}
