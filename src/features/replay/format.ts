import type { Effect, EffectDetail, Man, Side, State } from '../../core/model.ts'
import {
  activeFields,
  coversSide,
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
import { choiceSide, fixedBridge } from '../../core/orders.ts'
import { currentRules, RULES_REVISION } from '../../core/skills/types.ts'
import { victoryTexts } from '../../core/victory.ts'
import type { RelayMark } from '../../core/tuSac.ts'
import { htForms, type TideLine } from '../../core/hoiTrieu.ts'
import { lhForms, type TideWake } from '../../core/lamHai.ts'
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
  stormReadyTurn?: number
  stormDraw?: true
  winReason?: State['winReason']
  peerUlt?: number
  tcSiege?: State['tcSiege']
  tcSupply?: number
  tsMarks?: State['tsMarks']
  tsRelayed?: number
  tsSupply?: number
  tsMandate?: State['tsMandate']
  htLines?: State['htLines']
  htRigged?: number
  htSupply?: number
  htMandate?: State['htMandate']
  lhWakes?: State['lhWakes']
  lhSupply?: number
  lhMandate?: number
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
  rulesRevision?: number
  mode: 'bot' | 'pvp'
  names: [string, string]
  endedAt: number | null
  elapsedMs?: number
  partial?: true
}
export type ReplaySummary = ReplayHeader & {
  mine?: Side
  won: Side | 2
  turn: number
  seals: [number, number]
  firstTurn: number
}
export type ReplayArchive = ReplayHeader & {
  rulesRevision: number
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
  const peerUlt = s.men.reduce((mask, man, i) => (man.usedUltimate ? mask | (1 << i) : mask), 0)
  return {
    lanes: s.men.map<Lane>((m) => {
      const lane: Lane = [
        m.p,
        m.n,
        Number(m.f) |
          (Number(m.known) << 1) |
          (Number(!!m.swam) << 2) |
          (Number(!!m.tcRetreat) << 3) |
          (Number(!!m.tcPushed) << 4) |
          (Number(!!m.tsShoved) << 5) |
          ((m.htRetreat ?? 0) << 6),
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
    ...(stormCallWait(s) ? { stormReadyTurn: s.stormReadyTurn } : {}),
    ...(s.stormDraw ? { stormDraw: true as const } : {}),
    ...(s.winReason ? { winReason: s.winReason } : {}),
    ...(peerUlt ? { peerUlt } : {}),
    ...(s.tcSiege ? { tcSiege: s.tcSiege } : {}),
    ...(s.tcSupply ? { tcSupply: s.tcSupply } : {}),
    ...(s.tsMarks ? { tsMarks: s.tsMarks } : {}),
    ...(s.tsRelayed ? { tsRelayed: s.tsRelayed } : {}),
    ...(s.tsSupply ? { tsSupply: s.tsSupply } : {}),
    ...(s.tsMandate ? { tsMandate: s.tsMandate } : {}),
    ...(s.htLines ? { htLines: s.htLines } : {}),
    ...(s.htRigged ? { htRigged: s.htRigged } : {}),
    ...(s.htSupply ? { htSupply: s.htSupply } : {}),
    ...(s.htMandate ? { htMandate: s.htMandate } : {}),
    ...(s.won < 0 && s.lhWakes ? { lhWakes: s.lhWakes } : {}),
    ...(s.lhSupply ? { lhSupply: s.lhSupply } : {}),
    ...(s.lhMandate !== undefined ? { lhMandate: s.lhMandate } : {}),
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
export const outdatedReplayText = 'Replay dùng phiên bản luật khác và không thể phát.'
export const outdatedReplay = (r: Pick<ReplayHeader, 'rulesRevision'>) => !currentRules(r)

export function displayBoard(b: ReplayBoard, archive: ReplayArchive): State {
  if (outdatedReplay(archive)) throw Error(outdatedReplayText)
  const { teams, lineup } = archive
  const men = b.lanes.map<Man>(([p, n, flags, used, form], i) => ({
    p,
    n,
    id: lineup[i],
    form,
    used,
    known: !!(flags & 2),
    f: !!(flags & 1),
    ...(flags & 4 ? { swam: true as const } : {}),
    ...(flags & 8 ? { tcRetreat: true as const } : {}),
    ...(flags & 16 ? { tcPushed: true as const } : {}),
    ...(flags & 32 ? { tsShoved: true as const } : {}),
    ...(flags >> 6 ? { htRetreat: flags >> 6 } : {}),
    ...((b.peerUlt ?? 0) & (1 << i) ? { usedUltimate: true as const } : {}),
    d: '',
    l: false,
    r: -1,
  }))
  return {
    rulesRevision: RULES_REVISION,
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
    ...(b.stormReadyTurn ? { stormReadyTurn: b.stormReadyTurn } : {}),
    ...(b.stormDraw ? { stormDraw: b.stormDraw } : {}),
    ...(b.winReason ? { winReason: b.winReason } : {}),
    ...(b.tcSiege ? { tcSiege: b.tcSiege } : {}),
    ...(b.tcSupply ? { tcSupply: b.tcSupply } : {}),
    ...(b.tsMarks ? { tsMarks: b.tsMarks } : {}),
    ...(b.tsRelayed ? { tsRelayed: b.tsRelayed } : {}),
    ...(b.tsSupply ? { tsSupply: b.tsSupply } : {}),
    ...(b.tsMandate ? { tsMandate: b.tsMandate } : {}),
    ...(b.htLines ? { htLines: b.htLines } : {}),
    ...(b.htRigged ? { htRigged: b.htRigged } : {}),
    ...(b.htSupply ? { htSupply: b.htSupply } : {}),
    ...(b.htMandate ? { htMandate: b.htMandate } : {}),
    ...(b.lhWakes ? { lhWakes: b.lhWakes } : {}),
    ...(b.lhSupply ? { lhSupply: b.lhSupply } : {}),
    ...(b.lhMandate !== undefined ? { lhMandate: b.lhMandate } : {}),
  }
}

const fileFormat = 'tien-vua/replay-1'
export const replayFileLimit = 32 * 1024 * 1024
export function encodeReplays(replays: ReplayArchive[]) {
  if (replays.some(outdatedReplay)) throw Error(outdatedReplayText)
  return JSON.stringify({ format: fileFormat, replays })
}

const units = new Map(catalog.flatMap((set) => set.members.map((unit) => [unit.id, unit] as const)))
const phases = ['open', 'pre', 'move', 'post'] as const
const asks = ['', 'gift', 'block'] as const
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
    !integer(flags, 0, 319) ||
    (flags > 63 && (p > 3 || flags >> 6 <= p)) ||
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
    stormReadyTurn,
    stormDraw,
    winReason,
    peerUlt,
    tcSiege,
    tcSupply,
    tsMarks,
    tsRelayed,
    tsSupply,
    tsMandate,
    htLines,
    htRigged,
    htSupply,
    htMandate,
    lhWakes,
    lhSupply,
    lhMandate,
  } = value
  if (
    !Array.isArray(lanes) ||
    lanes.length !== 8 ||
    !integer(turn, 1, Number.MAX_SAFE_INTEGER) ||
    !side(who) ||
    !side(at) ||
    !member(phases, phase) ||
    !member(asks, ask) ||
    typeof cmd !== 'number' ||
    (cmd !== -1 && !fixedBridge(cmd) && choiceSide(cmd) === null) ||
    !Array.isArray(seals) ||
    seals.length !== 2 ||
    !integer(seals[0], 0, 3) ||
    !integer(seals[1], 0, 3) ||
    !integer(orders, 0, 3) ||
    !integer(ult, 0, 3) ||
    (won !== -1 && won !== 2 && !side(won)) ||
    (draw !== undefined && !integer(draw, 3, Number.MAX_SAFE_INTEGER)) ||
    (weather !== undefined && !isWeatherId(weather)) ||
    (stormReadyTurn !== undefined &&
      (weather === 'storm' || !integer(stormReadyTurn, turn + 1, turn + stormCooldownTurns))) ||
    (stormDraw !== undefined && (stormDraw !== true || won !== 2)) ||
    (winReason !== undefined && (!member(Object.keys(victoryTexts), winReason) || !side(won))) ||
    (peerUlt !== undefined && !integer(peerUlt, 1, 255)) ||
    (tcSupply !== undefined && !integer(tcSupply, 1, 3)) ||
    (tsRelayed !== undefined && !integer(tsRelayed, 1, 3)) ||
    (tsSupply !== undefined && !integer(tsSupply, 1, 3)) ||
    (htRigged !== undefined && !integer(htRigged, 1, 3)) ||
    (htSupply !== undefined && !integer(htSupply, 1, 3)) ||
    (lhSupply !== undefined && !integer(lhSupply, 1, 3)) ||
    (weather !== 'storm' && storm !== undefined)
  )
    return invalid()
  let activeStorm: Storm | undefined
  let siege: State['tcSiege']
  if (tcSiege !== undefined) {
    if (
      !record(tcSiege) ||
      !integer(tcSiege.lane, 0, 7) ||
      !integer(tcSiege.turn, Math.max(1, turn - 1), turn) ||
      (tcSiege.lost !== undefined && tcSiege.lost !== true)
    )
      return invalid()
    siege = {
      lane: tcSiege.lane,
      turn: tcSiege.turn,
      ...(tcSiege.lost ? { lost: true as const } : {}),
    }
  }
  if (weather === 'storm') {
    if (!record(storm)) return invalid()
    const { owner, remaining, pulled } = storm
    if (!side(owner) || !integer(remaining, 1, 3) || !integer(pulled, 0, 3)) return invalid()
    activeStorm = { owner, remaining, pulled }
  }
  const pieces = lanes.map((lane, i) => readLane(lane, lineup[i]))
  let marks: State['tsMarks']
  if (tsMarks !== undefined) {
    if (!Array.isArray(tsMarks) || tsMarks.length !== 2) return invalid()
    const readMark = (mark: unknown, owner: Side): RelayMark | null => {
      if (mark === null) return null
      if (
        !record(mark) ||
        !integer(mark.lane, 0, 7) ||
        !integer(mark.position, 1, 4) ||
        mark.lane >> 2 === owner ||
        pieces[mark.lane][0] !== mark.position ||
        (tsRelayed ?? 0) & (1 << owner)
      )
        return invalid()
      return { lane: mark.lane, position: mark.position }
    }
    marks = [readMark(tsMarks[0], 0), readMark(tsMarks[1], 1)]
  }
  let proof: State['tsMandate']
  if (tsMandate !== undefined) {
    if (
      !record(tsMandate) ||
      !integer(tsMandate.lane, 0, 7) ||
      tsMandate.lane >> 2 !== who ||
      pieces[tsMandate.lane][4] !== 'TS-B' ||
      (tsMandate.pre !== undefined && !integer(tsMandate.pre, 0, 3)) ||
      (tsMandate.post !== undefined && !integer(tsMandate.post, 0, 3))
    )
      return invalid()
    proof = {
      lane: tsMandate.lane,
      ...(tsMandate.pre === undefined ? {} : { pre: tsMandate.pre }),
      ...(tsMandate.post === undefined ? {} : { post: tsMandate.post }),
    }
  }
  const ownLane = (i: unknown, owner: Side): i is number => integer(i, 0, 7) && i >> 2 === owner
  if (
    lhMandate !== undefined &&
    (!ownLane(lhMandate, who) || pieces[lhMandate][4] !== lhForms.divine)
  )
    return invalid()
  const active = fields === undefined ? undefined : readFields(fields, turn)
  let wakes: TideWake[] | undefined
  if (lhWakes !== undefined) {
    if (!Array.isArray(lhWakes) || lhWakes.length > 8 || won !== -1) return invalid()
    const seen = new Set<number>()
    wakes = lhWakes.map((wake) => {
      if (!record(wake)) return invalid()
      const { lane, position, mode, phase: placed } = wake
      if (
        !integer(lane, 0, 7) ||
        seen.has(lane) ||
        !integer(position, 1, 4) ||
        pieces[lane][0] !== position ||
        (mode !== 'glide' && mode !== 'swim') ||
        (placed !== 'pre' && placed !== 'post') ||
        (placed === 'post' && phase !== 'post') ||
        !active?.some(
          (field) =>
            field.id === 'flood' &&
            coversSide(field, lane < 4 ? 0 : 1) &&
            field.spent & (1 << lane),
        )
      )
        return invalid()
      seen.add(lane)
      return { lane, position, mode, phase: placed }
    })
  }
  let lines: State['htLines']
  if (htLines !== undefined) {
    if (!Array.isArray(htLines) || htLines.length !== 2) return invalid()
    const readTide = (line: unknown, owner: Side): TideLine | null => {
      if (line === null) return null
      if (
        !record(line) ||
        !ownLane(line.anchor, owner) ||
        !ownLane(line.returning, owner) ||
        pieces[line.anchor][0] !== 4 ||
        pieces[line.returning][0] !== 2 ||
        (line.mode !== 'withdraw' && line.mode !== 'rescue') ||
        (line.mode === 'rescue' && units.get(lineup[line.returning])?.king) ||
        !((htRigged ?? 0) & (1 << owner))
      )
        return invalid()
      return { anchor: line.anchor, returning: line.returning, mode: line.mode }
    }
    lines = [readTide(htLines[0], 0), readTide(htLines[1], 1)]
  }
  let tideProof: State['htMandate']
  if (htMandate !== undefined) {
    if (
      !record(htMandate) ||
      !ownLane(htMandate.lane, who) ||
      pieces[htMandate.lane][4] !== htForms.divine ||
      (htMandate.withdrawn !== undefined && !ownLane(htMandate.withdrawn, who)) ||
      (htMandate.fallen !== undefined && !ownLane(htMandate.fallen, who))
    )
      return invalid()
    tideProof = {
      lane: htMandate.lane,
      ...(htMandate.withdrawn === undefined ? {} : { withdrawn: htMandate.withdrawn }),
      ...(htMandate.fallen === undefined ? {} : { fallen: htMandate.fallen }),
    }
  }
  return {
    lanes: pieces,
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
    ...(active ? { fields: active } : {}),
    ...(weather === undefined ? {} : { weather }),
    ...(activeStorm ? { storm: activeStorm } : {}),
    ...(stormReadyTurn ? { stormReadyTurn } : {}),
    ...(stormDraw ? { stormDraw } : {}),
    ...(winReason ? { winReason: winReason as State['winReason'] } : {}),
    ...(peerUlt ? { peerUlt } : {}),
    ...(siege ? { tcSiege: siege } : {}),
    ...(tcSupply ? { tcSupply } : {}),
    ...(marks ? { tsMarks: marks } : {}),
    ...(tsRelayed ? { tsRelayed } : {}),
    ...(tsSupply ? { tsSupply } : {}),
    ...(proof ? { tsMandate: proof } : {}),
    ...(lines ? { htLines: lines } : {}),
    ...(htRigged ? { htRigged } : {}),
    ...(htSupply ? { htSupply } : {}),
    ...(tideProof ? { htMandate: tideProof } : {}),
    ...(wakes?.length ? { lhWakes: wakes } : {}),
    ...(lhSupply ? { lhSupply } : {}),
    ...(lhMandate !== undefined ? { lhMandate } : {}),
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
function readHeader(value: unknown): ReplayHeader {
  if (!record(value)) return invalid()
  const { id, rulesRevision, mode, names, endedAt, elapsedMs, partial } = value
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
    (rulesRevision !== undefined && !integer(rulesRevision, 1, Number.MAX_SAFE_INTEGER))
  )
    return invalid()
  return {
    id,
    mode,
    names: [names[0], names[1]],
    endedAt,
    ...(rulesRevision !== undefined ? { rulesRevision } : {}),
    ...(partial ? { partial } : {}),
    ...(elapsedMs !== undefined ? { elapsedMs } : {}),
  }
}
function readReplay(value: unknown, keepOutdated: boolean): ReplayArchive | ReplaySummary {
  const header = readHeader(value)
  if (!record(value)) return invalid()
  const { teams, lineup, beats } = value
  if (!currentRules(header)) {
    if (!keepOutdated) throw Error(outdatedReplayText)
    if (header.rulesRevision !== undefined && header.rulesRevision > RULES_REVISION)
      throw Error('Hãy cập nhật game để nhập replay này.')
    // Keep the catalogue entry only. The obsolete board is never decoded.
    if (!Array.isArray(beats) || !beats.length) return invalid()
    const first = beats[0]?.board
    const last = beats.at(-1)?.board
    if (!selectedSummary(first, last)) return invalid()
    return { ...header, firstTurn: first.turn, turn: last.turn, won: last.won, seals: last.seals }
  }
  if (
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
    ...header,
    teams,
    lineup,
    beats: frames,
  }
}

function selectedSummary(first: unknown, last: unknown) {
  return (
    record(first) &&
    record(last) &&
    integer(first.turn, 1, Number.MAX_SAFE_INTEGER) &&
    integer(last.turn, first.turn, Number.MAX_SAFE_INTEGER) &&
    (side(last.won) || last.won === 2) &&
    Array.isArray(last.seals) &&
    last.seals.length === 2 &&
    last.seals.every((n) => integer(n, 0, 3))
  )
}

export function decodeReplays(text: string): ReplayArchive[]
export function decodeReplays(text: string, keepOutdated: true): (ReplayArchive | ReplaySummary)[]
export function decodeReplays(text: string, keepOutdated = false) {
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
  return data.replays.map((value) => readReplay(value, keepOutdated))
}
