import { castStepText, type Action, type Side, type State } from '../../core/model'
import { E, list, recognised, skillOf, type Frame, type Match } from '../duel/match'
import { by, label } from '../../domain/catalog'
import { formById } from '../../core/promotion'

export interface Cue {
  lanes: number[]
  tag?: string
  origin?: number
  cell?: number
  seal?: number
  power?: boolean
  area?: 'teams' | 'bridge' | 'chasm' | 'terrain' | 'weather'
  action?: Action
}
type Intent = (a: Action) => boolean
type MoveAction = Extract<Action, { kind: 'move' }>
export const use =
  (code: string, ...targets: number[]): Intent =>
  (a) =>
    a.kind === 'cast' && a.code === code && (!targets.length || a.a.join() === targets.join())
export const retreat =
  (lane: number): Intent =>
  (a) =>
    a.kind === 'cast' && a.code === 'TC-V:0' && a.a[0] === lane && a.distance === 1
export const push =
  (i: number, n: number): Intent =>
  (a) =>
    a.kind === 'move' && a.i === i && a.n === n
export const action =
  (kind: Action['kind'], i?: number): Intent =>
  (a) =>
    a.kind === kind && (i == null || a.i === i)
export const promote =
  (id: string): Intent =>
  (a) =>
    a.kind === 'promote' && a.form === id
export const pass = action('pass'),
  allow = action('allow'),
  block = action('decree')
export interface Setup {
  turn?: number
  known?: number[]
  p?: string | string[]
  q?: string | string[]
  me?: Side
  who?: Side
  start?: 'open' | 'pre' | 'move'
  cmd?: number
  pos?: number[]
  force?: Record<number, number>
  shown?: number[]
  forms?: Record<number, string>
  seals?: [number, number]
  spentUy?: Side
  fields?: State['fields']
  storm?: State['storm']
  lead?: Intent[]
}
export interface Instruction {
  title?: string
  freeMove?: boolean
  choose: Intent
  goal: string
  note: string
  responses: Intent[]
  example?: Example
}
export type Example = Omit<Setup, 'me'>
export const doStep = (
  choose: Intent,
  goal: string,
  note: string,
  ...responses: Intent[]
): Instruction => ({ choose, goal, note, responses })
export interface Lesson {
  kind?: undefined
  version?: number
  id: string
  name: string
  objective: string
  overview?: string[]
  setup: Setup
  steps: Instruction[]
}
export interface GuideLesson extends Omit<Lesson, 'kind' | 'steps'> {
  kind: 'guide'
  version: number
  steps: { title: string; text: string; cue: Omit<Cue, 'action' | 'origin'> }[]
}
export type CourseLesson = Lesson | GuideLesson
export interface Chapter<T extends CourseLesson = Lesson> {
  name: string
  icon: string
  lessons: T[]
}
export interface Round {
  before: State
  after: State
  action: Action
  frames: Frame[]
  title?: string
  goal: string
  note: string
  source?: number
  hint: string
  playMove?: (move: MoveAction) => Round
}
export interface Exercise {
  match: Match
  rounds: Round[]
}
export function initial(setup: Setup) {
  const teams = [setup.p ?? 'XP', setup.q ?? 'LT'].map((t) =>
    typeof t === 'string' ? list(t) : [...t],
  )
  if (!teams.every(recognised)) throw Error('Đội tập không hợp lệ')
  // A lesson fixes the private mapping for repeatable demonstrations.
  // The public roster always starts with the king, even if he is on a different lane.
  const roster = teams.map((t) => t.slice().sort((a, b) => Number(by(b).king) - Number(by(a).king)))
  const s = E.init(roster, teams.flat())
  if (setup.start !== 'open') {
    s.phase = setup.start ?? 'pre'
    s.at = s.who = setup.who ?? 0
    s.turn = setup.turn ?? (s.who ? 4 : 3)
    s.cmd = setup.cmd ?? 1
  }
  if (setup.seals) s.seals = setup.seals.slice()
  if (setup.spentUy !== undefined) s.ult[setup.spentUy] = true
  if (setup.fields) s.fields = setup.fields
  if (setup.storm) {
    s.weather = 'storm'
    s.storm = setup.storm
  }
  s.men.forEach((m, i) => {
    m.p = setup.pos?.[i] ?? 0
    m.n = setup.force?.[i] ?? 0
    const form = setup.forms?.[i]
    if (form) m.form = form
    m.f = m.known = !!form || m.p >= 5 || !!setup.shown?.includes(i)
    if (setup.known?.includes(i)) m.known = true
  })
  return s
}
function getAction(s: State, choose: Intent, id: string) {
  const hits = E.legal(s).filter(choose)
  if (hits.length !== 1)
    throw Error(
      id +
        ' · ' +
        hits.length +
        ' lựa chọn khớp ở ' +
        s.phase +
        ' ' +
        s.ask +
        ' · ' +
        E.legal(s)
          .map((a) => a.code + ' ' + E.actionKey(a))
          .join(', '),
    )
  return hits[0]
}
export function sourceOf(a: Action, s: State, me: Side) {
  return a.i === -1 ? E.indices[me].find((i) => by(s.men[i].id).king) : a.i
}
function gesture(a: Action, s: State, me: Side) {
  const i = sourceOf(a, s, me)
  const who = i == null ? '' : by(s.men[i].id).name
  const target = a.a?.map(label).join(' và ')
  switch (a.kind) {
    case 'cast': {
      const unit = s.men[i!]
      const caster = formById(unit.form)?.name ?? who
      const pick = E.legal(s).filter((b) => b.code === a.code).length > 1
      const distance = castStepText(a)
      return (
        caster +
        ' · ' +
        skillOf(a).name +
        (target && pick ? ' · ' + target : '') +
        (distance ? ' · ' + distance : '') +
        ' · ' +
        (a.b === 4 ? 'Khai VU' : 'Thi triển')
      )
    }
    case 'open':
      return 'Chạm mặt cầu ' + label(a.i) + ' rồi chọn Chỉ định.'
    case 'move':
      return (
        label(a.i) +
        ' · +' +
        a.n +
        (s.men[a.i].p + a.n > 4 ? ' Rơi ở Vực' : ' trên cầu') +
        ' · Đẩy ' +
        a.n +
        ' bước'
      )
    case 'pass':
      return (
        'Chạm ' +
        (s.pass ? (s.phase === 'pre' ? 'Đẩy chính' : 'Sang lượt') : 'Nhường') +
        ' ở giữa Vực.'
      )
    case 'allow':
      return 'Chạm Cho qua ở Vực.'
    case 'decree':
      return 'Kháng Chỉ ở Vực · Chặn · 1 Ấn'
    case 'reset':
      return who + ' · QN · 1 Ấn · Xác nhận'
    case 'gift':
      return who + ' · Trao Lực'
    case 'banish':
      return who + ' · Tiễn tướng · Xác nhận'
    case 'swim':
      return 'Bơi né · ' + label(a.i)
    case 'promote':
      return who + ' · Thăng Vị · ' + formById(a.form)!.name + ' · Xác nhận'
  }
}
// One step = one decision by the student, followed by explicit scripted replies.
// The engine supplies every action, intermediate snapshot and final position.
const hints = new WeakMap<Lesson, string>()
export function lessonHints(lesson: Lesson) {
  let text = hints.get(lesson)
  if (text == null) {
    text = simulate(lesson, false)
      .rounds.map((r) => r.hint)
      .join(' ')
    hints.set(lesson, text)
  }
  return text
}
export function prepare(lesson: Lesson) {
  return simulate(lesson, true)
}
function studyState(setup: Setup, id: string) {
  let s = initial(setup)
  for (const lead of setup.lead ?? []) s = E.step(s, getAction(s, lead, id))
  return s
}
export function studyMatch({ setup, id }: Pick<CourseLesson, 'setup' | 'id'>): Match {
  return {
    me: setup.me ?? 0,
    s: studyState(setup, id),
    history: [],
    bot: 'custom',
    botName: 'Đối thủ',
    difficulty: 'normal',
  }
}
function simulate(lesson: Lesson, record: boolean): Exercise {
  const setup = (example?: Example) => ({ ...lesson.setup, ...example })
  const match = studyMatch({ setup: setup(lesson.steps[0]?.example), id: lesson.id })
  const { me } = match
  let s = match.s
  const rounds = lesson.steps.map(
    ({ title, choose, goal, note, responses, example, freeMove }, k) => {
      const id = lesson.id + ' #' + (k + 1)
      if (k && example) s = studyState(setup(example), id)
      if (s.at !== me || s.won !== -1) throw Error(id + ' · Chưa đến quyền')
      const before = s
      const next = lesson.steps[k + 1]
      if (freeMove && (s.phase !== 'move' || (next && !next.example)))
        throw Error(id + ' · Chọn màu cần một cú chính và thế riêng nếu còn bước tiếp.')
      function play(action: Action): Round {
        let after = before
        const frames: Frame[] = []
        function apply(a: Action) {
          const state = after
          after = E.step(
            state,
            a,
            undefined,
            record
              ? (snapshot, text, fx, targets, from, detail) => {
                  frames.push({
                    state: snapshot,
                    text,
                    fx,
                    detail,
                    targets,
                    from: a.kind === 'reset' ? state.men[a.i].p : from,
                    actor: a.kind === 'allow' ? 1 - state.at : state.at,
                    action: a.kind === 'allow' ? state.pending : a,
                  })
                }
              : undefined,
          )
        }
        apply(action)
        for (const answer of responses) {
          if (after.at === me || after.won >= 0) throw Error(id + ' · Sai quyền phản ứng')
          apply(getAction(after, answer, id))
        }
        if (after.won < 0 && after.at !== me && after.ask === 'block')
          apply(getAction(after, allow, id))
        if (after.won < 0 && after.at !== me && !after.ask && next && !next.example)
          apply(getAction(after, pass, id))
        return {
          before,
          after,
          action,
          frames,
          title,
          goal,
          note,
          source: sourceOf(action, before, me),
          hint: freeMove
            ? 'Chạm một cầu được chọn rồi xác nhận số bước.'
            : gesture(action, before, me),
          playMove: freeMove && record ? play : undefined,
        }
      }
      const round = play(getAction(before, choose, id))
      s = round.after
      return round
    },
  )
  return { match, rounds }
}
