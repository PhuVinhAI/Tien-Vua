import type { Action, Effect, State } from '../../core/model'
import { replayArena } from '../../core/replay'
import { TU_SAC_REVISION } from '../../core/skills/types'
import { stormDrawText } from '../../core/weather'
import { say } from '../../domain/navigation'
import { store } from '../../domain/storage'
import { botTitle, E, type Frame, type Match } from '../duel/match'
import { elapsedTime } from '../duel/matchTime'
import { framesFrom, recordAction, recordedState } from '../duel/recording'
import { captureBeat, captureBoard, replayId, replayLineup, type ReplayArchive } from './format'
import { addReplays } from './vault'
import { trialSaveKey } from '../trials/progress'

export const playerKey = 'duel.v1'

function fullFrame(f: Frame) {
  return captureBeat(
    f.state,
    f.text,
    f.fx as Effect,
    f.actor,
    f.targets,
    f.from,
    f.detail,
    f.action?.kind,
    f.farewell,
  )
}

export function localReplay(m: Match): ReplayArchive | undefined {
  if (!m.replayId || m.s.won === -1 || m.nearBot || m.online) return
  const first = m.recording?.[0]
  const initial = first ? recordedState(m, first) : m.s
  let partial = initial.phase !== 'open'
  const beats = [
    captureBeat(initial, partial ? 'Thế cờ đầu phần còn lưu.' : 'Thế cờ trước nước đầu tiên.'),
  ]
  if (first) {
    try {
      // Keep the phases between animation beats too, including the right to respond.
      const frames = framesFrom(m, first.start.turn, 0, (s, frames) => {
        const prior = frames.at(-1)?.state
        if (!prior || JSON.stringify(captureBoard(s)) !== JSON.stringify(captureBoard(prior)))
          frames.push({
            state: s,
            text: '',
            fx: 'note',
            targets: [],
            from: -1,
            actor: s.at,
            action: null,
          })
      })
      for (const f of frames) beats.push(fullFrame(f))
    } catch {
      partial = true
    }
  }
  const winner = m.s.won === 2 ? 'Hai phe hòa.' : 'Phe ' + (m.s.won ? 'Q' : 'P') + ' thắng.'
  const reason = m.s.stormDraw
    ? stormDrawText
    : m.s.won === 2
      ? m.history.at(-1)?.text || winner
      : winner
  beats.push(captureBeat(m.s, reason, 'end'))
  const opponent = botTitle(m)
  return {
    id: m.replayId,
    mode: 'bot',
    names: m.me === 0 ? ['Kỳ thủ', opponent] : [opponent, 'Kỳ thủ'],
    endedAt: m.timing?.finishedAt ?? null,
    elapsedMs:
      m.timing?.finishedAt == null ? undefined : elapsedTime(m.timing, m.timing.finishedAt),
    ...(partial ? { partial: true } : {}),
    ...replayLineup(m.s),
    beats,
  }
}

export async function archiveMatch(
  m: Match,
  ending?: { action: Action; revision: number; next: State },
) {
  if (m.online || m.nearBot || (ending?.next ?? m.s).won === -1) return
  try {
    if (!m.replayId) {
      m.replayId = replayId()
      store(m.trial ? trialSaveKey(m.trial) : playerKey, m, true)
    }
    if (ending) {
      // The original live save still holds the pending action. Snapshot that same action
      // now so leaving during the final animation still leaves a playable replay.
      const records = m.recording?.slice() ?? []
      const last = records.at(-1)
      if (last)
        records[records.length - 1] = {
          ...last,
          keys: last.keys.slice(),
          revisions: last.revisions?.slice(),
        }
      m = { ...m, recording: records }
      recordAction(m, ending.action, ending.revision)
      m.s = ending.next
    }
    const replay = localReplay(m)
    if (replay) await addReplays([replay], m.me)
  } catch {
    say('Chưa lưu được replay vào Tàng Ảnh Các.')
  }
}

export async function recoverReplay(m: Match) {
  if (m.s.won >= 0) return archiveMatch(m)
  const saved = m.playing
  if (m.timing?.finishedAt == null || !saved) return
  // A reload may have interrupted the archive write while the final clip was on screen.
  // Verify the saved action without resuming the live game or consuming any resources.
  try {
    const revision = m.playingRevision ?? TU_SAC_REVISION
    const engine = replayArena(E, revision)
    const key = engine.actionKey(saved)
    const action = engine.legal(m.s).find((a) => engine.actionKey(a) === key)
    if (action) await archiveMatch(m, { action, revision, next: engine.step(m.s, action) })
  } catch {
    say('Chưa đọc được nước cuối của replay đã lưu.')
  }
}
