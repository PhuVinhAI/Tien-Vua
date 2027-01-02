import { currentRules, stoppedRulesText } from '../src/core/skills/types.ts'
import { decisivePush } from '../src/core/farewell.ts'
import { stormDrawText, stormOf } from '../src/core/weather.ts'
import { victoryText } from '../src/core/victory.ts'
import { projectRelay } from '../src/core/tuSac.ts'
import { createArena } from '../src/core/engine.ts'
import {
  resolvingCast,
  type Action,
  type Recorder,
  type Side,
  type State,
} from '../src/core/model.ts'
import catalog from '../src/data/catalog.json' with { type: 'json' }
import {
  cleanName,
  type Command,
  type RoomView,
  type Battle,
} from '../src/features/pvp/protocol.ts'
import type { Frame } from '../src/features/duel/match.ts'
import { elapsedTime, finishTime, type MatchTime } from '../src/features/duel/matchTime.ts'
import {
  captureBeat,
  replayId,
  replayLineup,
  settledBeat,
  type ReplayBeat,
} from '../src/features/replay/format.ts'

export const rules = createArena(catalog)
export class Notice extends Error {}
export type Seat = {
  name: string
  ids?: string[]
  hues?: number[]
  again?: boolean
  continuing?: boolean
}
export type Room = {
  // Private room metadata. Never included in present(), replays, or game state.
  inviteVersion?: number
  lastRemoved?: string
  closed?: boolean
  seats: Seat[]
  round: number
  first?: Side
  game?: State
  timing?: MatchTime
  history: Battle['history']
  seq: number
  tape: { id: number; before: State; action: Action }[]
  replay?: { id: string; beats: ReplayBeat[]; bytes: number; partial?: true }
  offered?: Side
  outcome?: string
  rulesStopped?: true
}
function clearRound(r: Room) {
  r.round++
  r.seats = r.seats.map(({ name }) => ({ name }))
  r.history = []
  r.tape = []
  r.seq = 0
  delete r.first
  delete r.game
  delete r.replay
  delete r.timing
  delete r.offered
  delete r.outcome
}
export function stopOutdatedRound(r: Room) {
  const outdated = r.game
    ? !currentRules(r.game)
    : r.seats.some(({ ids }) => ids && !validTeam(ids))
  if (!outdated) return false
  clearRound(r)
  r.rulesStopped = true
  return true
}
export function nick(name: unknown) {
  if (typeof name !== 'string') throw new Notice('Hãy nhập tên người chơi.')
  const clean = cleanName(name)
  if (!clean || clean.length > 20) throw new Notice('Tên cần từ 1 đến 20 ký tự.')
  return clean
}
export function create(name: string): Room {
  return { seats: [{ name: nick(name) }], round: 1, seq: 0, tape: [], history: [] }
}
const validTeam = (ids: string[]) =>
  Array.isArray(ids) &&
  ids.length === 4 &&
  new Set(ids).size === 4 &&
  ids.every(
    (id, i) =>
      typeof id === 'string' &&
      Object.hasOwn(rules.cards, id) &&
      rules.cards[id].king === (i === 0),
  )
function record(r: Room, turn: number, t: number, text: string, beat?: number) {
  r.history.push({ turn, t, text, beat })
  if (r.history.length > 180) r.history.shift()
}
function slim(s: State) {
  const { starts, recent, recentCasts, ...board } = s
  return board
}
const hasFarewell = (s: State, legal: Action[]) => !!decisivePush(rules.cards, s, legal)
const encoder = new TextEncoder()
// A D1 row also has to fit the current game, the recent live events and room data.
const archiveBudget = 1_000_000
function archiveSize(beat: ReplayBeat) {
  return encoder.encode(JSON.stringify(beat)).length + 1
}
function archiveBeat(replay: NonNullable<Room['replay']>, beat?: ReplayBeat) {
  if (!beat) return
  replay.beats.push(beat)
  replay.bytes += archiveSize(beat)
  while (replay.bytes > archiveBudget && replay.beats.length > 1) {
    replay.bytes -= archiveSize(replay.beats.shift()!)
    replay.partial = true
  }
}
function archiveStart(r: Room) {
  if (r.replay) return r.replay
  const start = r.tape[0]?.before ?? r.game!
  const replay = (r.replay = {
    id: replayId(),
    beats: [],
    bytes: 0,
    ...(start.phase !== 'open' || (r.tape[0]?.id ?? 1) !== 1 ? { partial: true as const } : {}),
  })
  archiveBeat(replay, captureBeat(start, 'Thế cờ trước nước đầu tiên.'))
  for (const item of r.tape) {
    const next = rules.step(
      item.before,
      item.action,
      undefined,
      archiveAction(replay, item.before, item.action),
      false,
    )
    archiveBeat(replay, settledBeat(next, replay.beats.at(-1)))
  }
  return replay
}
function archiveAction(replay: NonNullable<Room['replay']>, before: State, a: Action): Recorder {
  return (snap, text, fx, targets, from, detail) => {
    const actor = resolvingCast(a, fx) ? 1 - before.at : before.at
    archiveBeat(
      replay,
      captureBeat(
        snap,
        text,
        fx,
        actor,
        targets,
        a.kind === 'reset' ? before.men[a.i].p : from,
        detail,
        a.kind,
      ),
    )
  }
}
function move(r: Room, initial: Action, now: number) {
  let a = initial
  delete r.offered
  const replay = archiveStart(r)
  for (;;) {
    const s = r.game!,
      notes: string[] = []
    r.tape.push({ id: ++r.seq, before: slim(s), action: a })
    if (r.tape.length > 32) r.tape.shift()
    const next: State = rules.step(s, a, notes, archiveAction(replay, s, a))
    r.game = next
    archiveBeat(replay, settledBeat(next, replay.beats.at(-1)))
    if (a.kind !== 'pass' || (next.turn !== s.turn && stormOf(s)))
      record(r, s.turn, a.kind === 'allow' ? 1 - s.at : s.at, notes.join(' · '), r.seq)
    if (next.stormDraw) r.outcome = stormDrawText
    if (next.winReason) r.outcome = victoryText(next.winReason)
    if (next.won >= 0) r.timing = finishTime(r.timing, now)
    if (next.won >= 0 || next.drawWindow) return
    const list = rules.legal(next)
    if (list.length !== 1 || !['pass', 'allow', 'gift'].includes(list[0].kind)) return
    a = list[0]
  }
}
function finish(r: Room, side: Side, won: Side | 2, text: string, now: number) {
  archiveStart(r)
  const s = r.game!
  r.game = { ...s, won, drawWindow: undefined }
  r.timing = finishTime(r.timing, now)
  r.outcome = text
  delete r.offered
  record(r, s.turn, side, text)
}
export function apply(r: Room, seat: Side, c: Command, now = Date.now()) {
  if (stopOutdatedRound(r)) throw new Notice(stoppedRulesText)
  const p = r.seats[seat]
  const reject = () => {
    throw new Notice('Thao tác đã hết hiệu lực. Bàn đã được đồng bộ lại.')
  }
  if (c.op === 'team') {
    if (p.ids || r.first != null || !validTeam(c.ids))
      throw new Notice('Chốt một Vua ở ID 1 và ba tướng khác nhau.')
    p.ids = c.ids.slice()
    if (r.seats.length === 2 && r.seats.every((x) => x.ids))
      r.first = (crypto.getRandomValues(new Uint8Array(1))[0] % 2) as Side
    return
  }
  if (r.first == null) return reject()
  const side: Side = seat === r.first ? 0 : 1
  const other = side === 0 ? 1 : 0
  if (c.op === 'ready') {
    if (
      r.game ||
      p.hues ||
      !Array.isArray(c.hues) ||
      c.hues.length !== 4 ||
      ![0, 1, 2, 3].every((i) => c.hues.includes(i))
    )
      return reject()
    p.hues = c.hues.slice()
    if (r.seats.every((x) => x.hues)) {
      const pair = [r.seats[r.first], r.seats[1 - r.first]]
      r.game = rules.init(
        pair.map((x) => x.ids!),
        pair.flatMap((x) => [0, 1, 2, 3].map((color) => x.ids![x.hues!.indexOf(color)])),
      )
      r.timing = { startedAt: now }
      delete r.rulesStopped
      archiveStart(r)
    }
    return
  }
  const s = r.game
  if (!s) return reject()
  if (s.won !== -1) {
    if (c.op !== 'rematch') return reject()
    p.again = true
    if (r.seats.every((x) => x.again)) clearRound(r)
    return
  }
  const who = 'Phe ' + (side ? 'Q' : 'P')
  if (c.op === 'resign') return finish(r, side, other, who + ' đã nhận thua.', now)
  if (s.drawWindow) {
    if (c.op === 'claim') return finish(r, side, 2, who + ' yêu cầu hòa do lặp thế.', now)
    if (c.op !== 'continue') return reject()
    p.continuing = true
    if (r.seats.every((x) => x.continuing)) {
      r.game = rules.decideDraw(s, false)
      const replay = archiveStart(r)
      archiveBeat(replay, settledBeat(r.game, replay.beats.at(-1)))
      for (const person of r.seats) delete person.continuing
    }
    return
  }
  if (c.op === 'offer' && !s.ask && !s.pending && r.offered == null) {
    r.offered = side
    return
  }
  if (c.op === 'accept' && r.offered === other)
    return finish(r, side, 2, 'Hai bên đồng ý hòa.', now)
  if (c.op === 'decline' && r.offered !== undefined) {
    delete r.offered
    return
  }
  if (c.op !== 'play' || s.at !== side) return reject()
  const a = rules.legal(s).find((v) => rules.actionKey(v) === c.key)
  if (!a) return reject()
  move(r, a, now)
}

// Send a fresh projection for every animation frame. Never serialize the private room.
// The audience never receives either team's private projection, even on the final frame.
type Viewer = Side | -1
function publicAction<T extends Action | null>(a: T): T {
  return a?.kind === 'cast' && a.i === -1 ? { ...a, code: 'public:0' } : a
}
const orderNames = Object.values(rules.cards)
  .filter((c) => c.king)
  .map((c) => c.skills[0].name)
function publicText(text: string) {
  let line = text.replace(/Vương Lệnh của [^·]+ · [^→]+→/gu, 'Vương Lệnh →')
  for (const name of orderNames) line = line.replaceAll(name, 'Vương Lệnh')
  return line
}

function finishedReplay(r: Room, s: State): Battle['replay'] {
  const replay = r.replay
  if (!replay || r.first == null || s.won === -1) return
  const text =
    r.outcome ??
    victoryText(s.winReason) ??
    (s.stormDraw
      ? stormDrawText
      : s.won === 2
        ? 'Hai phe hòa.'
        : 'Phe ' + (s.won === 0 ? 'P' : 'Q') + ' thắng.')
  return {
    id: replay.id,
    rulesRevision: s.rulesRevision,
    mode: 'pvp',
    names: [r.seats[r.first].name, r.seats[1 - r.first].name],
    endedAt: r.timing?.finishedAt ?? null,
    elapsedMs:
      r.timing?.finishedAt == null ? undefined : elapsedTime(r.timing, r.timing.finishedAt),
    ...(replay.partial ? { partial: true } : {}),
    ...replayLineup(s),
    beats: [...replay.beats, captureBeat(s, text, 'end')],
  }
}
function project(s: State, side: Viewer): State {
  if (side === -1) {
    const view = slim(s)
    const observed = {
      ...view,
      orders: (view.announced ?? view.orders).slice(),
      pending: publicAction(view.pending),
      men: view.men.map((m) =>
        m.f ? { ...m } : { ...m, id: '', known: false, form: undefined, used: 0 },
      ),
      teams: s.teams.map((ids, t) =>
        ids.map((id) => (s.men.some((m, i) => i >> 2 === t && m.f && m.id === id) ? id : '')),
      ),
    }
    projectRelay(observed, side)
    return observed
  }
  const view = rules.visible(slim(s), side)
  return {
    ...view,
    men: view.men.map((m, i) => ({ ...m, id: m.id ?? (s.won >= 0 ? s.men[i].id : '') })),
  }
}
function playback(item: Room['tape'][number], side: Viewer) {
  const { before, action: a } = item
  const frames: Frame[] = []
  const farewell = a.kind === 'move' && hasFarewell(before, rules.legal(before))
  rules.step(
    before,
    a,
    undefined,
    (snap, text, fx, targets, from, detail) => {
      const casting = resolvingCast(a, fx)
      const action = casting ? before.pending : a
      frames.push({
        state: project(snap, side),
        text: side === -1 ? publicText(text) : text,
        fx,
        targets,
        detail,
        farewell: farewell && fx === 'fall',
        herald: side !== -1 && farewell && fx === 'order' && before.at !== side,
        from: a.kind === 'reset' ? before.men[a.i].p : from,
        actor: casting ? 1 - before.at : before.at,
        action: side === -1 ? publicAction(action) : action,
      })
    },
    false,
  )
  return { id: item.id, frames }
}
export function present(
  r: Room,
  seat: Viewer,
  code: string,
  rev: number,
  since: number,
  now = Date.now(),
): RoomView {
  stopOutdatedRound(r)
  const p = r.seats[seat]
  const out: RoomView = {
    closed: r.closed,
    rulesStopped: r.rulesStopped,
    code,
    rev,
    seat,
    round: r.round,
    seats: r.seats.map((s) => s.name),
    locked: r.seats.map((s) => !!s.ids),
    ready: r.seats.map((s) => !!s.hues),
    again: r.seats.map((s) => !!s.again),
    ...(seat !== -1 ? { ids: p.ids, hues: p.hues } : {}),
    first: r.first,
  }
  if (seat !== -1 && r.first !== undefined) out.teams = r.seats.map((s) => s.ids!)
  const s = r.game
  if (s) {
    const side = seat === -1 ? -1 : seat === r.first ? 0 : 1
    const choices = s.won < 0 && s.at === side && !s.drawWindow ? rules.legal(s) : []
    out.battle = {
      s: project(s, side),
      choices,
      farewell: hasFarewell(s, choices),
      events: r.tape.filter((item) => item.id > since).map((item) => playback(item, side)),
      history: seat === -1 ? r.history.map((h) => ({ ...h, text: publicText(h.text) })) : r.history,
      ...(r.timing ? { elapsedMs: elapsedTime(r.timing, now) } : {}),
      ...(seat !== -1 && s.won >= 0 ? { replay: finishedReplay(r, s) } : {}),
      outcome: r.outcome,
      offered: seat === -1 ? undefined : r.offered,
      continuing: seat !== -1 && !!p.continuing,
    }
  }
  return out
}
