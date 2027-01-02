import catalog from '../../src/data/catalog.json' with { type: 'json' }
import type { FieldEffect } from '../../src/core/fieldEffects.ts'
import type { Side, State } from '../../src/core/model.ts'
import type { TideLine } from '../../src/core/hoiTrieu.ts'
import type { TideWake } from '../../src/core/lamHai.ts'
import { guarding, guards, markColor } from '../../src/core/tuSac.ts'
import type { RoyalSkillKind, SkillTheme } from '../../src/domain/types.ts'

export const lanes = ['P1', 'P2', 'P3', 'P4', 'Q1', 'Q2', 'Q3', 'Q4'] as const
export type Lane = (typeof lanes)[number]
type Pair<T> = [T, T]

const phaseNames = ['open', 'pre', 'move', 'post'] as const
const effectNames = [
  'move',
  'hit',
  'charge',
  'reveal',
  'block',
  'promote',
  'ult',
  'fall',
  'abyss',
  'seal',
  'return',
  'rescue',
  'finish',
  'pass',
  'order',
  'cast',
  'spend',
  'spell',
  'recharge',
  'allow',
  'mandate',
  'law',
  'passive',
  'swim',
] as const

const formRanks = ['TV1', 'TV2', 'TV3'] as const
type PieceState = {
  position: number
  force: number
  revealed: boolean
  form: string | null
  formRank?: (typeof formRanks)[number]
  showForce: boolean
  swam: boolean
}
export type Piece = PieceState & { id: string; name: string; number: number }
export type Effect = { kind: (typeof effectNames)[number]; source?: Lane; targets: Lane[] }
export type Card = {
  name: string
  kind: string
  rank: string
  source: Lane
  targets: Lane[]
  need: number
  fee: string
  when: string
  text: string
  cooldown: string
  counter?: string
  seconds: number
  theme?: SkillTheme
}
type RoyalFormCard = { form: string; card: Card & { theme: RoyalSkillKind } }
export type Promotion = {
  source: Lane
  path: { name: string; need: number; when: string; role?: string; artId?: string }[]
  summary: string
  seconds: number
}
export type Board = {
  pieces: Piece[]
  seals: Pair<number>
  turn: number
  side: Side
  actor: Side
  phase: State['phase']
  order: Lane | Side | null
  winner: Side | -1 | 2
  clock: number
  reply: boolean
  pass: boolean
  tsMarks?: State['tsMarks']
  htLines?: State['htLines']
  htRigged?: number
  fields?: FieldEffect[]
  wakes?: readonly TideWake[]
}
export type Scene = {
  title: string
  caption: string
  seconds?: number
  cut: boolean
  before: Board
  after: Board
  card?: Card
  readSeconds?: number
  promotion?: Promotion
  effects: Effect[]
}
export type Storyboard = {
  title: string
  teams: Pair<string>
  scenes: Scene[]
  royalCards: RoyalFormCard[]
  viewFrom?: Side
}
export type CaptureShot = { label: string; duration: number; motion: number }
export type ComboStage = {
  load: (story: Storyboard) => Promise<CaptureShot[]>
  show: (shot: number, ms: number) => Promise<void>
  start: (width: number, height: number, fps: number) => Promise<void>
  capture: (jpeg: string, frames: number) => Promise<void>
  finish: () => Promise<void>
}

declare global {
  interface Window {
    comboStage: ComboStage
  }
}

const pieceFields = ['position', 'force', 'revealed', 'form', 'formRank', 'showForce', 'swam']
const units = catalog.flatMap((set) => set.members)
const defaults = ['XP', 'HT'].map((id) => catalog.find((set) => set.id === id)!.members)

function fail(path: string, message: string): never {
  throw new Error(`${path} · ${message}`)
}

function object(value: unknown, path: string, keys: readonly string[]): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    fail(path, 'Cần một object JSON.')
  const entries = value as Record<string, unknown>
  for (const key of Object.keys(entries))
    if (!keys.includes(key)) fail(`${path}.${key}`, 'Ô chưa được hỗ trợ.')
  return entries
}

function words(value: unknown, path: string): string {
  if (typeof value !== 'string' || !value.trim()) fail(path, 'Cần một chuỗi có nội dung.')
  return value.trim()
}

function integer(value: unknown, min: number, max: number, path: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max)
    fail(path, `Cần số nguyên từ ${min} đến ${max}.`)
  return value
}

function seconds(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0)
    fail(path, 'Thời lượng phải là số giây dương.')
  return value
}

function flag(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') fail(path, 'Cần true hoặc false.')
  return value
}

function pair<T>(
  value: unknown,
  path: string,
  parse: (value: unknown, path: string) => T,
): Pair<T> {
  if (!Array.isArray(value) || value.length !== 2)
    fail(path, 'Ghi đúng hai giá trị theo thứ tự P, Q.')
  return [parse(value[0], `${path}[0]`), parse(value[1], `${path}[1]`)]
}

function lane(value: unknown, path: string): Lane {
  const id = lanes.find((item) => item === value)
  if (!id) fail(path, 'Dùng P1–P4 hoặc Q1–Q4.')
  return id
}

function side(value: unknown, path: string): Side {
  if (value === 'P') return 0
  if (value === 'Q') return 1
  return fail(path, 'Dùng P hoặc Q.')
}

function readOrder(value: unknown, path: string): Board['order'] {
  if (value === null) return null
  return value === 'P' || value === 'Q' ? side(value, path) : lane(value, path)
}

function readSeals(value: unknown, path: string) {
  return pair(value, path, (n, at) => integer(n, 0, 3, at))
}

function pieceState(data: Record<string, unknown>, path: string, prior: Piece): Piece {
  const form =
    data.form === undefined
      ? prior.form
      : data.form === null
        ? null
        : words(data.form, `${path}.form`)
  let formRank = form === prior.form ? prior.formRank : undefined
  if (data.formRank !== undefined) {
    formRank = formRanks.find((rank) => rank === data.formRank)
    if (!form || !formRank || (prior.number !== 1 && formRank !== 'TV1'))
      fail(`${path}.formRank`, 'Ghi TV1, TV2 hoặc TV3 cho dạng Vua. Vô Song dùng TV1.')
  }
  return {
    ...prior,
    showForce:
      data.showForce === undefined ? prior.showForce : flag(data.showForce, `${path}.showForce`),
    position:
      data.position === undefined
        ? prior.position
        : integer(data.position, 0, 6, `${path}.position`),
    force: data.force === undefined ? prior.force : integer(data.force, 0, 3, `${path}.force`),
    revealed:
      data.revealed === undefined ? prior.revealed : flag(data.revealed, `${path}.revealed`),
    form,
    formRank,
    swam: data.swam === undefined ? prior.swam : flag(data.swam, `${path}.swam`),
  }
}

function readPieces(value: unknown): Piece[] {
  const setup = object(value, 'pieces', lanes)
  return ([0, 1] as const).flatMap((team) => {
    const entries = lanes.slice(team * 4, team * 4 + 4).map((key) => {
      const path = `pieces.${key}`
      const entry = object(setup[key], path, ['id', 'name', 'number', 'king', ...pieceFields])
      const id = entry.id === undefined ? undefined : words(entry.id, `${path}.id`)
      const unit = units.find((unit) => unit.id === id)
      if (id && !unit) fail(`${path}.id`, 'Cần ID trong danh mục. Quân nháp có thể chỉ ghi name.')
      const number =
        entry.number === undefined ? undefined : integer(entry.number, 1, 4, `${path}.number`)
      const king =
        entry.king === undefined ? (unit?.king ?? number === 1) : flag(entry.king, `${path}.king`)
      if ((unit && unit.king !== king) || (number !== undefined && (number === 1) !== king))
        fail(path, 'Số 1 dành cho Vua và thân phận phải khớp ID đã chọn.')
      return { entry, path, unit, number, king }
    })
    if (entries.filter((piece) => piece.king).length !== 1)
      fail(`pieces.${team ? 'Q' : 'P'}`, 'Mỗi phe cần một Vua và ba Tướng.')
    const chosen = new Set(entries.flatMap(({ king, number }) => number ?? (king ? 1 : [])))
    const available = [2, 3, 4].filter((number) => !chosen.has(number))
    const ids = new Set(entries.flatMap(({ unit }) => (unit ? [unit.id] : [])))
    const pieces = entries.map(({ entry, path, unit, number, king }) => {
      const slot = number ?? (king ? 1 : available.shift()!)
      const fallback = defaults[team].find((item) => item.king === king && !ids.has(item.id))
      const id = unit?.id ?? fallback!.id
      ids.add(id)
      return pieceState(entry, path, {
        id,
        name: entry.name === undefined && unit ? unit.name : words(entry.name, `${path}.name`),
        number: slot,
        position: 0,
        force: 0,
        revealed: false,
        form: null,
        showForce: true,
        swam: false,
      })
    })
    for (const key of ['number', 'name', 'id'] as const) {
      if (new Set(pieces.map((p) => p[key])).size !== pieces.length)
        fail(`pieces.${team ? 'Q' : 'P'}`, `Mỗi quân cùng phe cần ${key} riêng.`)
    }
    return pieces
  })
}

function readTargets(value: unknown, path: string) {
  if (!Array.isArray(value)) fail(path, 'Cần danh sách cầu.')
  return [...new Set(value.map((target, i) => lane(target, `${path}[${i}]`)))]
}

function readFloods(value: unknown, path: string, turn: number): FieldEffect[] {
  return pair(value, path, (entry, at) => {
    if (entry === null) return null
    const data = object(entry, at, ['until', 'spent'])
    return {
      expires: integer(data.until, turn, Number.MAX_SAFE_INTEGER - 1, `${at}.until`) + 1,
      spent: readTargets(data.spent ?? [], `${at}.spent`),
    }
  }).flatMap((flood, owner) => {
    if (!flood) return []
    const indexes = flood.spent.map((target) => lanes.indexOf(target))
    if (indexes.some((i) => i >> 2 !== owner)) fail(path, 'Cầu đã bơi phải thuộc phe đang ngập.')
    const spent = indexes.reduce((mask, i) => mask | (1 << i), 0)
    return [
      { id: 'flood', owner: owner === 0 ? 0 : 1, scope: 'own', expires: flood.expires, spent },
    ]
  })
}

function readEffects(value: unknown, path: string): Effect[] {
  if (!Array.isArray(value)) fail(path, 'Cần danh sách hiệu ứng.')
  return value.map((raw, index) => {
    const at = `${path}[${index}]`
    const data = object(raw, at, ['kind', 'source', 'targets'])
    const kind = effectNames.find((kind) => kind === data.kind)
    if (!kind) fail(`${at}.kind`, `Dùng ${effectNames.join(', ')}.`)
    const source = data.source === undefined ? undefined : lane(data.source, `${at}.source`)
    const targets = readTargets(data.targets ?? [], `${at}.targets`)
    if (!source && !targets.length && !['allow', 'finish', 'pass', 'order'].includes(kind))
      fail(at, 'Chọn nguồn hoặc ít nhất một đích.')
    return { kind, source, targets }
  })
}

function readCard(value: unknown, path: string): Card {
  const data = object(value, path, [
    'name',
    'kind',
    'rank',
    'source',
    'targets',
    'need',
    'fee',
    'when',
    'text',
    'cooldown',
    'counter',
    'seconds',
    'theme',
  ])
  const when = words(data.when, `${path}.when`)
  const text = words(data.text, `${path}.text`)
  const theme = (['mandate', 'law', 'passive'] as const).find((theme) => theme === data.theme)
  if (data.theme !== undefined && !theme) fail(`${path}.theme`, 'Dùng mandate, law hoặc passive.')
  const cooldown =
    data.cooldown === undefined && (theme === 'law' || theme === 'passive')
      ? ''
      : words(data.cooldown, `${path}.cooldown`)
  const counter = data.counter === undefined ? undefined : words(data.counter, `${path}.counter`)
  const syllables = [when, text, cooldown, counter].join(' ').trim().split(/\s+/).length
  return {
    name: words(data.name, `${path}.name`),
    kind: words(data.kind, `${path}.kind`),
    rank: words(data.rank, `${path}.rank`),
    source: lane(data.source, `${path}.source`),
    targets: readTargets(data.targets ?? [], `${path}.targets`),
    need: integer(data.need ?? 0, 0, 3, `${path}.need`),
    fee: theme && data.fee === undefined ? '' : words(data.fee, `${path}.fee`),
    when,
    text,
    cooldown,
    counter,
    theme,
    seconds:
      data.seconds === undefined
        ? Math.max(5, Math.ceil(syllables / 6))
        : seconds(data.seconds, `${path}.seconds`),
  }
}

function readRoyalCards(
  raw: unknown,
  key: 'laws' | 'royalPassives',
  theme: RoyalSkillKind,
): RoyalFormCard[] {
  if (!Array.isArray(raw)) fail(key, 'Cần danh sách thẻ của dạng Vua.')
  return raw.flatMap((entry, i) => {
    const path = `${key}[${i}]`
    const value = object(entry, path, ['form', 'forms', 'card'])
    const card = readCard(value.card, `${path}.card`)
    if (card.theme !== theme) fail(`${path}.card.theme`, `Dùng ${theme} cho nhóm thẻ này.`)
    if (value.forms === undefined)
      return [{ form: words(value.form, `${path}.form`), card: { ...card, theme } }]
    if (value.form !== undefined || !Array.isArray(value.forms) || !value.forms.length)
      fail(`${path}.forms`, 'Ghi một dạng ở form hoặc danh sách dạng ở forms.')
    return value.forms.map((form, j) => ({
      form: words(form, `${path}.forms[${j}]`),
      card: { ...card, theme },
    }))
  })
}

export function royalCardsOn(board: Board, cards: Storyboard['royalCards']) {
  if (board.winner >= 0) return []
  return cards.filter(({ form, card }) => {
    const piece = board.pieces[lanes.indexOf(card.source)]
    return piece.number === 1 && piece.revealed && piece.position <= 4 && piece.form === form
  })
}

function readPromotion(value: unknown, path: string): Promotion {
  const data = object(value, path, ['source', 'path', 'summary', 'seconds'])
  if (!Array.isArray(data.path) || !data.path.length)
    fail(`${path}.path`, 'Ghi các dạng theo thứ tự đi lên.')
  const forms = data.path.map((raw, i) => {
    const at = `${path}.path[${i}]`
    const entry = object(raw, at, ['name', 'need', 'when', 'role', 'artId'])
    const artId = entry.artId === undefined ? undefined : words(entry.artId, `${at}.artId`)
    if (artId && !/^[A-Z][A-Z0-9_-]*$/.test(artId)) fail(`${at}.artId`, 'Cần ID tệp SVG dạng.')
    return {
      name: words(entry.name, `${at}.name`),
      need: integer(entry.need, 0, 3, `${at}.need`),
      when: words(entry.when, `${at}.when`),
      role: entry.role === undefined ? undefined : words(entry.role, `${at}.role`),
      artId,
    }
  })
  if (new Set(forms.map((form) => form.name)).size !== forms.length)
    fail(`${path}.path`, 'Tên các dạng cần khác nhau.')
  const summary = words(data.summary, `${path}.summary`)
  const length = (forms.at(-1)!.when + ' ' + summary).split(/\s+/).length
  return {
    source: lane(data.source, `${path}.source`),
    path: forms,
    summary,
    seconds:
      data.seconds === undefined
        ? Math.max(6, Math.ceil(length / 6))
        : seconds(data.seconds, `${path}.seconds`),
  }
}

export function readStoryboard(raw: unknown): Storyboard {
  const data = object(raw, 'Kịch bản', [
    'title',
    'teams',
    'pieces',
    'seals',
    'steps',
    'laws',
    'royalPassives',
    'viewFrom',
  ])
  const title = words(data.title, 'title')
  const teams = pair(data.teams, 'teams', words)
  const royalCards = [
    ...readRoyalCards(data.laws ?? [], 'laws', 'law'),
    ...readRoyalCards(data.royalPassives ?? [], 'royalPassives', 'passive'),
  ]
  let board: Board = {
    pieces: readPieces(data.pieces),
    seals: data.seals === undefined ? [3, 3] : readSeals(data.seals, 'seals'),
    turn: 1,
    side: 0,
    actor: 0,
    phase: 'open',
    order: null,
    winner: -1,
    clock: 0,
    reply: false,
    pass: false,
  }
  if (!Array.isArray(data.steps) || !data.steps.length) fail('steps', 'Thêm ít nhất một nhịp.')

  let activeCard: Card | undefined
  let activePromotion: Promotion | undefined
  const stepFields = [
    'title',
    'caption',
    'phase',
    'turn',
    'side',
    'actor',
    'order',
    'clock',
    'winner',
    'seconds',
    'cut',
    'changes',
    'seals',
    'effects',
    'card',
    'promotion',
    'reply',
    'law',
    'passive',
    'pass',
    'marks',
    'tides',
    'floods',
    'wakes',
  ]
  const steps = data.steps.flatMap((raw, index) => {
    const path = `steps[${index}]`
    const { beats, ...step } = object(raw, path, [...stepFields, 'beats'])
    if (beats !== undefined && !Array.isArray(beats))
      fail(`${path}.beats`, 'Cần danh sách nhịp thi triển.')
    return [
      { path, step, first: true },
      ...(beats ?? []).map((value, i) => {
        const at = `${path}.beats[${i}]`
        return { path: at, step: object(value, at, stepFields), first: false }
      }),
    ]
  })
  const scenes = steps.map(({ path, step, first }): Scene => {
    if (first) {
      activeCard = undefined
      activePromotion = undefined
    }
    const changes = object(step.changes ?? {}, `${path}.changes`, lanes)
    const nextSide = step.side === undefined ? board.side : side(step.side, `${path}.side`)
    const phase = step.phase === undefined ? board.phase : phaseNames.find((p) => p === step.phase)
    if (!phase) fail(`${path}.phase`, `Dùng ${phaseNames.join(', ')}.`)
    const royalKinds = (['law', 'passive'] as const).filter((kind) => step[kind] !== undefined)
    if (royalKinds.length + Number(step.card !== undefined) > 1)
      fail(`${path}.card`, 'Mỗi nhịp mở một nội dung để đọc.')
    const royalKind = royalKinds[0]
    const sourceLane = royalKind ? lane(step[royalKind], `${path}.${royalKind}`) : undefined
    const sourceCard =
      sourceLane &&
      royalCardsOn(board, royalCards).find(
        ({ card }) => card.theme === royalKind && card.source === sourceLane,
      )?.card
    if (sourceLane && !sourceCard)
      fail(`${path}.${royalKind}`, 'Cầu này cần kỹ năng đang có hiệu lực.')
    const card = step.card === undefined ? sourceCard : readCard(step.card, `${path}.card`)
    const promotion =
      step.promotion === undefined ? undefined : readPromotion(step.promotion, `${path}.promotion`)
    if (card && promotion) fail(path, 'Tách cảnh đọc Thăng Vị và cảnh đọc chiêu thành hai nhịp.')
    if (card && (!activeCard || (card.theme !== 'law' && card.theme !== 'passive')))
      activeCard = card
    activePromotion = promotion ?? activePromotion
    const source = promotion?.source ?? card?.source
    const readFor =
      step.actor === undefined
        ? source
          ? side(source[0], path)
          : step.side === undefined
            ? board.actor
            : nextSide
        : side(step.actor, `${path}.actor`)
    const before: Board = {
      ...board,
      turn:
        step.turn === undefined
          ? board.turn
          : integer(step.turn, 1, Number.MAX_SAFE_INTEGER, `${path}.turn`),
      side: nextSide,
      actor: readFor,
      phase,
      reply: step.reply === undefined ? false : flag(step.reply, `${path}.reply`),
      pass: step.pass === undefined ? false : flag(step.pass, `${path}.pass`),
      order: step.order === undefined ? board.order : readOrder(step.order, `${path}.order`),
      clock:
        step.clock === undefined
          ? board.clock
          : integer(step.clock, 0, Number.MAX_SAFE_INTEGER, `${path}.clock`),
    }
    const effects = readEffects(step.effects ?? [], `${path}.effects`)
    const cut = step.cut === undefined ? false : flag(step.cut, `${path}.cut`)
    const sameWindow = before.turn === board.turn && before.phase === board.phase
    const pieces = board.pieces.map((piece, i) => {
      const key = lanes[i]
      const at = `${path}.changes.${key}`
      const value = changes[key] === undefined ? {} : object(changes[key], at, pieceFields)
      const next = pieceState(value, at, piece)
      if (value.swam === undefined && (!sameWindow || next.position !== piece.position))
        next.swam = false
      return next
    })
    const fields =
      step.floods === undefined
        ? board.fields?.filter((field) => field.expires > before.turn)
        : readFloods(step.floods, `${path}.floods`, before.turn)
    const canShowWake = (i: number) => {
      return (
        pieces[i].position >= 1 &&
        pieces[i].position <= 4 &&
        fields?.some((field) => field.spent & (1 << i))
      )
    }
    const nextWakes =
      step.wakes === undefined
        ? sameWindow
          ? board.wakes?.filter(
              (w) => canShowWake(w.lane) && w.position === pieces[w.lane].position,
            )
          : undefined
        : readTargets(step.wakes, `${path}.wakes`).map((target): TideWake => {
            const lane = lanes.indexOf(target)
            if (!canShowWake(lane))
              fail(`${path}.wakes`, 'Vệt Triều cần quân ở ô 1–4 đã dùng lượt bơi trên Cầu Ngập.')
            const { position, swam } = pieces[lane]
            const previous = board.wakes?.find((w) => w.lane === lane && w.position === position)
            if (previous) return previous
            if (phase !== 'pre' && phase !== 'post')
              fail(`${path}.wakes`, 'Đặt vệt mới trong đợt chiêu.')
            return { lane, position, phase, mode: swam ? 'swim' : 'glide' }
          })
    const marks =
      step.marks === undefined
        ? board.tsMarks
        : pair(step.marks, `${path}.marks`, (value, at) => {
            if (value === null) return null
            const target = lanes.indexOf(lane(value, at))
            return { lane: target, position: pieces[target].position }
          })
    for (const owner of [0, 1] as const) {
      const mark = marks?.[owner]
      if (!mark) continue
      const from = owner * 4
      if (
        mark.lane >> 2 === owner ||
        !guarding(mark.position) ||
        pieces[mark.lane].position !== mark.position ||
        !guards((i) => pieces[i].position, [from, from + 1, from + 2, from + 3], markColor(mark))
      )
        fail(`${path}.marks[${owner}]`, 'Chọn địch còn trên ô mang dấu, có quân nhà giữ màu ấy.')
    }
    const tides =
      step.tides === undefined
        ? sameWindow && board.htLines
        : pair<TideLine | null>(step.tides, `${path}.tides`, (value, at) => {
            if (value === null) return null
            const line = object(value, at, ['anchor', 'returning', 'mode'])
            const anchor = lanes.indexOf(lane(line.anchor, `${at}.anchor`))
            const returning = lanes.indexOf(lane(line.returning, `${at}.returning`))
            const mode = line.mode
            if (mode !== 'rescue' && mode !== 'withdraw')
              fail(`${at}.mode`, 'Dùng rescue hoặc withdraw.')
            return { anchor, returning, mode }
          })
    let htRigged = sameWindow ? (board.htRigged ?? 0) : 0
    const readTide = (owner: Side) => {
      const line = tides ? tides[owner] : null
      if (!line) return null
      if (
        line.anchor >> 2 !== owner ||
        line.returning >> 2 !== owner ||
        pieces[line.anchor].position !== 4 ||
        pieces[line.returning].position !== 2 ||
        (line.mode === 'rescue' && pieces[line.returning].number === 1)
      ) {
        if (step.tides === undefined) return null
        fail(`${path}.tides[${owner}]`, 'Đầu giữ phải ở mép, đầu về ở ô 2 cùng phe.')
      }
      htRigged |= 1 << owner
      return line
    }
    const htLines = [readTide(0), readTide(1)] as const
    const ascending = effects.some((effect) => effect.kind === 'promote')
    if (ascending && !activePromotion)
      fail(`${path}.promotion`, 'Điền lộ trình và điều kiện để mở cửa sổ Thăng Vị.')
    if (ascending && activePromotion) {
      const i = lanes.indexOf(activePromotion.source)
      const destination = activePromotion.path.at(-1)!.name
      const current = activePromotion.path.at(-2)?.name ?? null
      if (before.pieces[i].form !== current || pieces[i].form !== destination)
        fail(`${path}.promotion.path`, 'Hai dạng cuối cần khớp quân trước và sau Thăng Vị.')
    }
    if (
      !cut &&
      !activeCard &&
      !activePromotion &&
      (effects.some((effect) => ['ult', 'block'].includes(effect.kind)) ||
        pieces.some((piece, i) => piece.form !== board.pieces[i].form))
    )
      fail(`${path}.card`, 'Thêm thẻ để đọc trước khi dùng chiêu hoặc đổi dạng.')
    board = {
      ...before,
      pieces,
      fields,
      wakes: nextWakes,
      ...(marks?.some(Boolean) ? { tsMarks: marks } : { tsMarks: undefined }),
      ...(htRigged || board.htRigged || step.tides !== undefined
        ? { htLines: htLines.some(Boolean) ? htLines : undefined, htRigged: htRigged || undefined }
        : {}),
      seals: step.seals === undefined ? board.seals : readSeals(step.seals, `${path}.seals`),
      winner:
        step.winner === undefined
          ? board.winner
          : step.winner === 'draw'
            ? 2
            : side(step.winner, `${path}.winner`),
    }
    return {
      title: words(step.title, `${path}.title`),
      caption: step.caption === undefined ? '' : words(step.caption, `${path}.caption`),
      seconds: step.seconds === undefined ? undefined : seconds(step.seconds, `${path}.seconds`),
      cut,
      before,
      after: board,
      card:
        card ??
        (before.reply ||
        effects.some(({ kind }) =>
          ['cast', 'spell', 'hit', 'ult', 'allow', 'mandate', 'law', 'passive'].includes(kind),
        )
          ? activeCard
          : undefined),
      readSeconds: promotion?.seconds ?? card?.seconds,
      promotion,
      effects,
    }
  })
  return {
    title,
    teams,
    scenes,
    royalCards,
    viewFrom: data.viewFrom === undefined ? undefined : side(data.viewFrom, 'viewFrom'),
  }
}
