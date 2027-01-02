import type { Effect, EffectDetail, Man, Side, State } from '../../core/model.ts'
import {
  activeFields,
  fieldEffects,
  fieldScopes,
  type FieldEffect,
  type FieldEffectId,
} from '../../core/fieldEffects.ts'
import {
  defaultWeather,
  isWeatherId,
  stormCooldownTurns,
  stormCallWait,
  stormOf,
  weatherOf,
  type Storm,
  type WeatherId,
} from '../../core/weather.ts'
import { formById } from '../../core/promotion.ts'
import catalog from '../../data/catalog.json' with { type: 'json' }

// Lineups are fixed throughout a match. Store them once with the result and keep
// reveal bits on each beat so the viewer can see when each piece actually flipped.
type Lane = [p: number, n: number, flags: number, used: number, form?: string]
type Cue = 'reset' | 'decree' | 'gift'
export type ReplayBoard = {
  lanes: Lane[]
  turn: number
  who: Side
  at: Side
  phase: State['phase']
  ask: State['ask']
  cmd: number
  seals: [number, number]
  orders: number
  ult: number
  won: State['won']
  draw?: number
  fields?: readonly FieldEffect[]
  weather?: WeatherId
  storm?: Readonly<Storm>
  stormCalls?: number
  stormReadyTurn?: number
  stormDraw?: true
  xpRules?: true
  xpUlt?: number
}
export type ReplayBeat = {
  board: ReplayBoard
  fx: Effect
  text: string
  actor: Side
  targets: number[]
  from: number
  detail?: EffectDetail
  cue?: Cue
  farewell?: true
}
export type ReplayHeader = {
  id: string
  mode: 'bot' | 'pvp'
  names: [string, string]
  endedAt: number | null
  elapsedMs?: number
  partial?: true
}
export type ReplayArchive = ReplayHeader & {
  teams: string[][]
  lineup: string[]
  beats: ReplayBeat[]
}

export function replayId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) =>
    x.toString(16).padStart(2, '0'),
  ).join('')
}

const bits = (pair: boolean[]) => Number(pair[0]) | (Number(pair[1]) << 1)
export const replayLineup = (s: State) => ({
  teams: s.teams.map((team) => team.slice()),
  lineup: s.men.map((m) => m.id),
})
export function captureBoard(s: State): ReplayBoard {
  const fields = activeFields(s)
  const weather = weatherOf(s)
  const storm = stormOf(s)
  const xpUlt = s.men.reduce((mask, man, i) => (man.usedUltimate ? mask | (1 << i) : mask), 0)
  return {
    lanes: s.men.map<Lane>((m) => {
      const lane: Lane = [
        m.p,
        m.n,
        Number(m.f) | (Number(m.known) << 1) | (Number(!!m.swam) << 2),
        m.used,
      ]
      if (m.form) lane[4] = m.form
      return lane
    }),
    turn: s.turn,
    who: s.who,
    at: s.at,
    phase: s.phase,
    ask: s.ask,
    cmd: s.cmd,
    seals: [s.seals[0], s.seals[1]],
    orders: bits(s.orders),
    ult: bits(s.ult),
    won: s.won,
    ...(s.drawWindow ? { draw: s.drawWindow } : {}),
    ...(fields.length ? { fields } : {}),
    ...(weather !== defaultWeather ? { weather } : {}),
    ...(storm ? { storm } : {}),
    ...(s.stormCalls ? { stormCalls: s.stormCalls } : {}),
    ...(stormCallWait(s) ? { stormReadyTurn: s.stormReadyTurn } : {}),
    ...(s.stormDraw ? { stormDraw: true as const } : {}),
    ...(s.xpRules ? { xpRules: s.xpRules } : {}),
    ...(xpUlt ? { xpUlt } : {}),
  }
}

export function captureBeat(
  s: State,
  text: string,
  fx: Effect = 'note',
  actor: number = s.at,
  targets: number[] = [],
  from = -1,
  detail?: EffectDetail,
  kind?: string,
  farewell?: boolean,
): ReplayBeat {
  return {
    board: captureBoard(s),
    fx,
    text,
    actor: actor === 1 ? 1 : 0,
    targets,
    from,
    ...(detail ? { detail } : {}),
    ...(kind === 'reset' || kind === 'decree' || kind === 'gift' ? { cue: kind } : {}),
    ...(farewell ? { farewell: true } : {}),
  }
}

export function settledBeat(s: State, prior?: ReplayBeat) {
  const beat = captureBeat(s, '')
  return JSON.stringify(beat.board) === JSON.stringify(prior?.board) ? undefined : beat
}

// Adapt public snapshots to the shared board without granting any legal actions.
export function displayBoard(b: ReplayBoard, { teams, lineup }: ReplayArchive): State {
  const men = b.lanes.map<Man>(([p, n, flags, used, form], i) => ({
    p,
    n,
    id: lineup[i],
    form,
    used,
    known: !!(flags & 2),
    f: !!(flags & 1),
    ...(flags & 4 ? { swam: true as const } : {}),
    ...((b.xpUlt ?? 0) & (1 << i) ? { usedUltimate: true as const } : {}),
    d: '',
    l: false,
    r: -1,
  }))
  return {
    teams,
    men,
    turn: b.turn,
    who: b.who,
    at: b.at,
    phase: b.phase,
    ask: b.ask,
    pending: null,
    reward: -1,
    pass: false,
    cmd: b.cmd,
    main: -1,
    steps: 0,
    seals: b.seals,
    orders: [!!(b.orders & 1), !!(b.orders & 2)],
    ult: [!!(b.ult & 1), !!(b.ult & 2)],
    won: b.won,
    drawWindow: b.draw,
    ...(b.fields ? { fields: b.fields } : {}),
    ...(b.weather === undefined ? {} : { weather: b.weather }),
    ...(b.storm ? { storm: b.storm } : {}),
    ...(b.stormCalls ? { stormCalls: b.stormCalls } : {}),
    ...(b.stormReadyTurn ? { stormReadyTurn: b.stormReadyTurn } : {}),
    ...(b.stormDraw ? { stormDraw: b.stormDraw } : {}),
    ...(b.xpRules ? { xpRules: b.xpRules } : {}),
  }
}

const fileFormat = 'tien-vua/replay-1'
export const replayFileLimit = 32 * 1024 * 1024
export function encodeReplays(replays: ReplayArchive[]) {
  return JSON.stringify({ format: fileFormat, replays })
}

const units = new Map(catalog.flatMap((set) => set.members.map((unit) => [unit.id, unit] as const)))
const phases = ['open', 'pre', 'move', 'post'] as const
const asks = ['', 'gift', 'block', 'fork'] as const
const effects: readonly Effect[] = [
  'note',
  'charge',
  'spend',
  'flip',
  'travel',
  'fall',
  'abyss',
  'seal',
  'return',
  'rescue',
  'end',
  'cast',
  'ult',
  'promote',
  'demote',
  'strike',
  'spell',
  'order',
  'pass',
  'block',
  'swim',
  'storm',
]
const fieldIds = Object.keys(fieldEffects) as FieldEffectId[]
const details: readonly EffectDetail[] = [
  'swap',
  'recharge',
  'steal',
  'restore',
  'guard',
  'gust',
  'passive',
  'law',
  'mandate',
]
const cues: readonly Cue[] = ['reset', 'decree', 'gift']
const record = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x)
const integer = (x: unknown, min: number, max: number): x is number =>
  typeof x === 'number' && Number.isSafeInteger(x) && x >= min && x <= max
const side = (x: unknown): x is Side => x === 0 || x === 1
const member = <T extends string>(list: readonly T[], x: unknown): x is T =>
  typeof x === 'string' && list.some((item) => item === x)
const textWithin = (x: unknown, max: number): x is string =>
  typeof x === 'string' &&
  x.length <= max &&
  !/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(x)

function invalid(): never {
  throw Error('Tệp có dữ liệu trận không hợp lệ hoặc dùng phiên bản chưa hỗ trợ.')
}
function readLane(value: unknown, id: string): Lane {
  if (!Array.isArray(value)) return invalid()
  const [p, n, flags, used, form] = value
  if (
    !integer(p, 0, 6) ||
    !integer(n, 0, 3) ||
    !integer(flags, 0, 7) ||
    !integer(used, 0, 15) ||
    (value.length !== 4 && value.length !== 5) ||
    (form !== undefined && (typeof form !== 'string' || formById(form)?.base !== id))
  )
    return invalid()
  return form ? [p, n, flags, used, form] : [p, n, flags, used]
}
function readFields(value: unknown, turn: number): FieldEffect[] {
  if (!Array.isArray(value) || value.length > fieldIds.length * 2) return invalid()
  const seen = new Set<string>()
  return value.map((field: unknown) => {
    if (!record(field)) return invalid()
    const { id, owner, scope, expires, spent } = field
    if (
      !member(fieldIds, id) ||
      !side(owner) ||
      !member(fieldScopes, scope) ||
      !integer(expires, turn + 1, Number.MAX_SAFE_INTEGER) ||
      !integer(spent, 0, 255)
    )
      return invalid()
    const key = id + '/' + owner
    if (seen.has(key)) return invalid()
    seen.add(key)
    return { id, owner, scope, expires, spent }
  })
}
function readBoard(value: unknown, lineup: string[]): ReplayBoard {
  if (!record(value)) return invalid()
  const {
    lanes,
    turn,
    who,
    at,
    phase,
    ask,
    cmd,
    seals,
    orders,
    ult,
    won,
    draw,
    fields,
    weather,
    storm,
    stormCalls,
    stormReadyTurn,
    stormDraw,
    xpRules,
    xpUlt,
  } = value
  if (
    !Array.isArray(lanes) ||
    lanes.length !== 8 ||
    !integer(turn, 1, Number.MAX_SAFE_INTEGER) ||
    !side(who) ||
    !side(at) ||
    !member(phases, phase) ||
    !member(asks, ask) ||
    !integer(cmd, -1, 11) ||
    !Array.isArray(seals) ||
    seals.length !== 2 ||
    !integer(seals[0], 0, 3) ||
    !integer(seals[1], 0, 3) ||
    !integer(orders, 0, 3) ||
    !integer(ult, 0, 3) ||
    (won !== -1 && won !== 2 && !side(won)) ||
    (draw !== undefined && !integer(draw, 3, Number.MAX_SAFE_INTEGER)) ||
    (weather !== undefined && !isWeatherId(weather)) ||
    (stormCalls !== undefined && !integer(stormCalls, 1, 3)) ||
    (stormReadyTurn !== undefined &&
      (weather === 'storm' || !integer(stormReadyTurn, turn + 1, turn + stormCooldownTurns))) ||
    (stormDraw !== undefined && (stormDraw !== true || won !== 2)) ||
    (xpRules !== undefined && xpRules !== true) ||
    (xpUlt !== undefined && (!xpRules || !integer(xpUlt, 1, 255))) ||
    (weather !== 'storm' && storm !== undefined)
  )
    return invalid()
  let activeStorm: Storm | undefined
  if (weather === 'storm') {
    if (!record(storm)) return invalid()
    const { owner, remaining, pulled } = storm
    if (
      !side(owner) ||
      !integer(remaining, 1, 3) ||
      !integer(pulled, 0, 3) ||
      !stormCalls ||
      !(stormCalls & (1 << owner))
    )
      return invalid()
    activeStorm = { owner, remaining, pulled }
  }
  return {
    lanes: lanes.map((lane, i) => readLane(lane, lineup[i])),
    turn,
    who,
    at,
    phase,
    ask,
    cmd,
    seals: [seals[0], seals[1]],
    orders,
    ult,
    won,
    ...(draw ? { draw } : {}),
    ...(fields === undefined ? {} : { fields: readFields(fields, turn) }),
    ...(weather === undefined ? {} : { weather }),
    ...(activeStorm ? { storm: activeStorm } : {}),
    ...(stormCalls ? { stormCalls } : {}),
    ...(stormReadyTurn ? { stormReadyTurn } : {}),
    ...(stormDraw ? { stormDraw } : {}),
    ...(xpRules ? { xpRules } : {}),
    ...(xpUlt ? { xpUlt } : {}),
  }
}
function readBeat(value: unknown, lineup: string[]): ReplayBeat {
  if (!record(value)) return invalid()
  const { board, fx, text, actor, targets, from, detail, cue, farewell } = value
  if (
    !member(effects, fx) ||
    !textWithin(text, 1400) ||
    !side(actor) ||
    !Array.isArray(targets) ||
    targets.length > 9 ||
    !targets.every((i) => integer(i, 0, 7)) ||
    !integer(from, -1, 7) ||
    (detail !== undefined && !member(details, detail)) ||
    (cue !== undefined && !member(cues, cue)) ||
    (farewell !== undefined && farewell !== true)
  )
    return invalid()
  return {
    board: readBoard(board, lineup),
    fx,
    text,
    actor,
    targets,
    from,
    ...(detail ? { detail } : {}),
    ...(cue ? { cue } : {}),
    ...(farewell ? { farewell } : {}),
  }
}
function readReplay(value: unknown): ReplayArchive {
  if (!record(value)) return invalid()
  const { id, mode, names, endedAt, elapsedMs, partial, teams, lineup, beats } = value
  if (
    typeof id !== 'string' ||
    !/^[0-9a-f]{32}$/.test(id) ||
    (mode !== 'bot' && mode !== 'pvp') ||
    !Array.isArray(names) ||
    names.length !== 2 ||
    !textWithin(names[0], 120) ||
    !textWithin(names[1], 120) ||
    (endedAt !== null && !integer(endedAt, 0, 8.64e15)) ||
    (elapsedMs !== undefined && !integer(elapsedMs, 0, Number.MAX_SAFE_INTEGER)) ||
    (partial !== undefined && partial !== true) ||
    !Array.isArray(beats) ||
    !beats.length ||
    !Array.isArray(teams) ||
    teams.length !== 2 ||
    !Array.isArray(lineup) ||
    lineup.length !== 8
  )
    return invalid()
  for (const [t, team] of teams.entries()) {
    if (
      !Array.isArray(team) ||
      team.length !== 4 ||
      new Set(team).size !== 4 ||
      !team.every((member) => units.has(member)) ||
      team.filter((member) => units.get(member)?.king).length !== 1 ||
      !team.every((member) => lineup.slice(t * 4, t * 4 + 4).includes(member))
    )
      return invalid()
  }
  const frames = beats.map((beat) => readBeat(beat, lineup))
  if (
    frames.at(-1)!.board.won === -1 ||
    frames.some((f, i) => i && f.board.turn < frames[i - 1].board.turn)
  )
    return invalid()
  return {
    id,
    mode,
    names: [names[0], names[1]],
    endedAt,
    teams,
    lineup,
    beats: frames,
    ...(partial ? { partial } : {}),
    ...(elapsedMs !== undefined ? { elapsedMs } : {}),
  }
}

export function decodeReplays(text: string): ReplayArchive[] {
  if (text.length > replayFileLimit) throw Error('Tệp replay vượt quá 32 MB.')
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw Error('Tệp replay không đọc được. Hãy chọn tệp JSON xuất từ Tiễn Vua.')
  }
  if (
    !record(data) ||
    data.format !== fileFormat ||
    !Array.isArray(data.replays) ||
    !data.replays.length
  )
    return invalid()
  return data.replays.map(readReplay)
}
