// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import { createStrategists } from '../../src/core/ai.ts'
import { activeFields, raiseField, spendSwim, terrainOf } from '../../src/core/fieldEffects.ts'
import {
  castSkill,
  opposite,
  type Action,
  type CastAction,
  type Effect,
  type Side,
  type State,
} from '../../src/core/model.ts'
import { CHOOSE_Q } from '../../src/core/orders.ts'
import { passiveOf } from '../../src/core/passives.ts'
import { formsOf } from '../../src/core/promotion.ts'
import { replayArena } from '../../src/core/replay.ts'
import { LAM_HAI_REVISION, PHUC_BAO_REVISION } from '../../src/core/skills/types.ts'
import {
  canCallStorm,
  stormCallWait,
  stormDrawText,
  stormOf,
  weatherKey,
  weatherOf,
} from '../../src/core/weather.ts'
import { specificCaption } from '../../src/features/duel/match.ts'
import { lockHint } from '../../src/features/duel/prompts.ts'
import { perform } from '../../src/features/duel/recording.ts'
import { aimOptions, landings, route } from '../../src/features/duel/targeting.ts'
import {
  captureBeat,
  decodeReplays,
  displayBoard,
  encodeReplays,
  replayLineup,
  type ReplayArchive,
} from '../../src/features/replay/format.ts'
import {
  engine as E,
  initial,
  scenario,
  stormRecallScenario,
  stormScenario,
} from '../../studio/scenarios.ts'

type SkillCase = {
  code: string
  before: string
  after: string
  targets?: number[]
  storm?: boolean
  water?: boolean
  swimmer?: number
  main?: number
  charge?: [lane: number, amount: number]
  calls?: number
}

const cases: SkillCase[] = [
  { code: 'PB-V:0', before: '01200000', after: '01200000', calls: 3 },
  {
    code: 'PB-V:1',
    before: '02000000',
    after: '01000000',
    storm: true,
    targets: [1],
    charge: [1, 1],
  },
  { code: 'PB-V:2', before: '02000200', after: '02000400', targets: [5], main: 1 },
  { code: 'PB-V:3', before: '02200200', after: '02200400', storm: true, targets: [5] },
  { code: 'PB-V:4', before: '00000340', after: '00000550', targets: [5, 6] },
  { code: 'PB-T1:0', before: '00100000', after: '01100000', main: 2, charge: [1, 1] },
  { code: 'PB-T1:1', before: '02200000', after: '02200000', targets: [2], charge: [2, 1] },
  { code: 'PB-T1:2', before: '03100000', after: '00100000', targets: [2], charge: [2, 2] },
  { code: 'PB-T1:3', before: '02200000', after: '02200000', calls: 2 },
  { code: 'PB-T2:0', before: '00200000', after: '00100000', charge: [2, 1] },
  { code: 'PB-T2:1', before: '00200000', after: '00200000', storm: true },
  { code: 'PB-T2:2', before: '03300000', after: '01300000', targets: [1], swimmer: 2 },
  { code: 'PB-T2:3', before: '02000300', after: '01000500', targets: [1], water: true },
  { code: 'PB-T3:0', before: '00010002', after: '00020002', charge: [3, 1] },
  { code: 'PB-T3:1', before: '00010002', after: '00010003', targets: [7] },
  { code: 'PB-T3:2', before: '00010003', after: '00010004', storm: true, main: 7, targets: [7] },
  { code: 'PB-T3:3', before: '00020032', after: '00030052', targets: [6] },
  { code: 'PB-F1:0', before: '10003000', after: '10004000', storm: true, targets: [4] },
  { code: 'PB-F1:1', before: '00000230', after: '00000240', storm: true, main: 5, targets: [6] },
  {
    code: 'PB-F1:2',
    before: '01000000',
    after: '02000000',
    storm: true,
    targets: [1],
    charge: [1, 1],
  },
  { code: 'PB-F1:3', before: '00000230', after: '00000340', storm: true, targets: [5, 6] },
  { code: 'PB-F1:4', before: '00000330', after: '00000550', storm: true, targets: [5, 6] },
  { code: 'PB-F2:0', before: '20000000', after: '10000000', water: true },
  {
    code: 'PB-F2:1',
    before: '01000000',
    after: '01000000',
    water: true,
    targets: [1],
    charge: [1, 1],
  },
  { code: 'PB-F2:2', before: '04000000', after: '01000000', swimmer: 1, targets: [1] },
  {
    code: 'PB-F2:3',
    before: '04100000',
    after: '02200000',
    water: true,
    targets: [1, 2],
    charge: [2, 1],
  },
  { code: 'PB-F2:4', before: '02200320', after: '00000540', water: true, targets: [1, 2] },
]

const pass = { kind: 'pass' } as const
const allow = { kind: 'allow' } as const
function play(s: State, a: Action) {
  expect(E.legal(s).map(E.actionKey)).toContain(E.actionKey(a))
  return E.step(s, a)
}
function cast(s: State, code: string, indices?: number[]) {
  const action = E.legal(s).find(
    (a): a is CastAction =>
      a.kind === 'cast' && a.code === code && (!indices || a.a.join() === indices.join()),
  )
  expect(action, code + ' → ' + (indices ?? []).join()).toBeDefined()
  return action!
}
function weather(s: State, owner: Side, remaining: number) {
  s.weather = 'storm'
  s.storm = { owner, remaining, pulled: 0 }
  s.stormCalls = 1 << owner
}
function nextTurn(s: State) {
  const closeWindow = (state: State) => play(state.pass ? state : play(state, pass), pass)
  if (s.phase === 'pre') {
    s = closeWindow(s)
    s = play(s, E.legal(s)[0])
  }
  expect(s.phase).toBe('post')
  return closeWindow(s)
}

it('Tuyến khai cuộc lấy Lực, gọi bão rồi đổi một nhịp lấy nước', () => {
  let s = initial('PB', 'LT')
  s = play(s, { kind: 'open', i: 2 })
  s = play(play(s, pass), pass)
  s = play(s, { kind: 'move', i: 2, n: 1 })
  s = play(play(s, cast(s, 'PB-T1:0')), allow)
  expect(s.men[1]).toMatchObject({ p: 1, n: 1 })
  s = play(s, pass)
  s = play(play(s, cast(s, 'PB-T1:1', [2])), allow)
  expect(s.men[2]).toMatchObject({ p: 1, n: 1 })
  s = nextTurn(s)
  s = play(play(s, pass), pass)
  s = play(s, { kind: 'move', i: 3, n: 2 })
  s = nextTurn(s)
  expect(s).toMatchObject({ turn: 3, who: 0, at: 0 })
  const call = play(s, cast(s, 'PB-V:0'))
  const blocked = play(call, { kind: 'decree' })
  expect(weatherOf(blocked)).toBe('clear')
  expect(E.legal(blocked).some((a) => a.code === 'PB-T2:1')).toBe(false)
  let pulled = play(play(call, allow), pass)
  pulled = play(play(pulled, cast(pulled, 'PB-T2:1')), allow)
  expect(stormOf(pulled)).toMatchObject({ owner: 0, remaining: 2 })
  expect(terrainOf(pulled, 0)).toBe('water')
  expect(terrainOf(pulled, 1)).toBe('clouds')
})

it('Ca thử phủ đủ 27 chiêu gốc và Thăng Vị của Phục Bão', () => {
  const units = Object.values(E.cards).filter((u) => u.id.startsWith('PB-'))
  const expected = [...units, ...formsOf('PB-V')].flatMap((u) =>
    u.skills.map((_, i) => u.id + ':' + i),
  )
  expect(expected).toHaveLength(27)
  expect(cases.map(({ code }) => code).sort()).toEqual(expected.sort())
})

it.each(cases)('$code khớp đích, phí, cửa đáp và kết quả ở P và Q', (spec) => {
  for (const owner of [0, 1] as const) {
    const s = stormScenario(owner)
    const lane = (i: number) => i ^ (owner * 4)
    const [id, slot] = spec.code.split(':')
    const tier = Number(slot)
    const form = id.startsWith('PB-F')
    const source = form ? lane(0) : s.men.findIndex((m) => m.id === id)
    const positions = (state: State) =>
      Array.from({ length: 8 }, (_, i) => state.men[lane(i)].p).join('')
    for (let i = 0; i < 8; i++) Object.assign(s.men[lane(i)], { p: Number(spec.before[i]), n: 1 })
    s.men[source].n = Math.min(tier, 3)
    if (form) Object.assign(s.men[source], { form: id, f: true, known: true })
    if (spec.storm) weather(s, owner, 3)
    if (spec.water || spec.swimmer !== undefined) raiseField(s, 'flood', owner, 'own', 2)
    if (spec.swimmer !== undefined) {
      const i = lane(spec.swimmer)
      spendSwim(s, i)
      s.men[i].swam = true
    }
    if (spec.main !== undefined) {
      s.main = lane(spec.main)
      s.steps = 1
      s.men[s.main].d = 'pushed'
      const movedAgain = structuredClone(s)
      movedAgain.men[s.main].d = 'hit'
      expect(E.legal(movedAgain).some((a) => a.code === spec.code)).toBe(false)
    }
    const action = cast(s, spec.code, (spec.targets ?? []).map(lane))
    const cost = castSkill(E.cards, action).cost
    const used = structuredClone(s)
    used.men[source].used |= 1 << tier
    expect(E.legal(used).some((a) => a.code === spec.code)).toBe(false)
    const options = E.legal(s)
    const path: number[] = []
    for (const target of route(action)) {
      expect(aimOptions(options, action, path).next).toContain(target)
      path.push(target)
    }
    if (path.length) expect(aimOptions(options, action, path).exact).toEqual([action])
    if (spec.code === 'PB-V:4' || spec.code === 'PB-F2:3')
      expect(aimOptions(options, action, [path[1]]).next).toEqual([])
    expect(specificCaption(s, action) ?? '').not.toContain('undefined')
    const marks = landings(s, action, owner)
    for (let i = 0; i < 8; i++)
      if (spec.before[i] !== spec.after[i]) expect(marks.get(lane(i))).toBe(Number(spec.after[i]))

    const declared = play(s, action)
    if (tier < 4) {
      expect(declared).toMatchObject({ ask: 'block', at: opposite(owner) })
      const denied = play(declared, { kind: 'decree' })
      expect(positions(denied)).toBe(spec.before)
      expect(denied.storm).toEqual(s.storm)
      expect(denied.stormCalls).toBe(s.stormCalls)
      expect(denied.fields).toEqual(s.fields)
      expect(denied.men[source].n).toBe(s.men[source].n - cost)
      expect(denied.seals[opposite(owner)]).toBe(2)
    }
    const resolved = tier === 4 ? declared : play(declared, allow)
    expect(positions(resolved)).toBe(spec.after)
    expect(resolved.cmd).toBe(s.cmd)
    expect(resolved.ult[owner]).toBe(tier === 4)
    const force = s.men.map((m) => m.n)
    force[source] -= cost
    if (spec.charge) force[lane(spec.charge[0])] += spec.charge[1]
    expect(resolved.men.map((m) => m.n)).toEqual(force)
    expect(resolved.men[source].f).toBe(spec.code !== 'PB-V:0')
    if (spec.calls) expect(stormOf(resolved)).toEqual({ owner, remaining: spec.calls, pulled: 0 })
    if (spec.code === 'PB-T2:1') {
      expect(stormOf(resolved)).toEqual({ owner, remaining: 2, pulled: 1 << owner })
      expect(activeFields(resolved)).toEqual([
        { id: 'flood', scope: 'own', owner, expires: s.turn + 2, spent: 0 },
      ])
    }
  }
})

it.each([0, 1] as const)(
  'Bão từ phe %s chạy ba nhịp, giữ quân Procella và xử lý Vực, lệnh đúng đầu lượt',
  (owner) => {
    const s = stormScenario(owner)
    const away = opposite(owner) * 4
    const command = cast(s, 'PB-V:0')
    const announced = play(s, command)
    const blocked = play(announced, { kind: 'decree' })
    expect(canCallStorm(blocked, owner)).toBe(true)
    expect(blocked.orders[owner]).toBe(true)
    const raised = play(JSON.parse(JSON.stringify(announced)), allow)
    expect(raised.men.map((m) => m.p)).toEqual(s.men.map((m) => m.p))
    expect(weatherKey(raised)).toBe('weather:storm:' + owner + ':3:0')
    expect(weatherKey(raised, PHUC_BAO_REVISION)).toBe(
      'weather:storm:' + owner + ':3:0:' + (1 << owner),
    )
    let next = nextTurn(raised)
    expect(next).toMatchObject({ turn: 5, phase: 'pre', at: opposite(owner), main: -1, steps: 0 })
    expect(next.men.slice(away, away + 4).map((m) => m.p)).toEqual([1, 1, 4, 5])
    expect(next.men[away + 3]).toMatchObject({ fallen: true, f: true, r: 0 })
    expect(E.currentOrder(next)).not.toBe(next.cmd)
    for (const remaining of [1, 0]) {
      // End an otherwise unchanged turn to measure only the weather effect.
      next = nextTurn({ ...next, phase: 'post', at: next.who })
      expect(stormOf(next)?.remaining ?? 0).toBe(remaining)
    }
    expect(next.men.slice(owner * 4, owner * 4 + 4).map((m) => m.p)).toEqual([0, 1, 2, 0])
    expect(weatherOf(next)).toBe('clear')
    expect(canCallStorm(next, owner)).toBe(false)
    expect(canCallStorm(next, opposite(owner))).toBe(false)
    expect(next.stormReadyTurn).toBe(9)
    expect(weatherKey(next)).toBe('weather:clear:wait:2')
  },
)

it.each([0, 1] as const)(
  'Phe %s gọi lại bão khi hết hồi bằng Cờ Giông hoặc Vua đã Quy Nguyên',
  (owner) => {
    const start = stormRecallScenario(owner)
    const home = owner * 4
    const calming = nextTurn(start)
    expect(calming).toMatchObject({ turn: 7, stormReadyTurn: 9, stormCalls: 1 << owner })
    expect(weatherOf(calming)).toBe('clear')
    expect(stormCallWait(calming)).toBe(2)
    expect(lockHint(calming, home + 1, 3, true)).toBe('Còn 2 lượt hồi')
    expect(E.legal(calming).some((a) => a.code === 'PB-T1:3')).toBe(false)
    const quiet = nextTurn(JSON.parse(JSON.stringify(calming)))
    expect(quiet).toMatchObject({ turn: 8, who: opposite(owner), stormReadyTurn: 9 })
    expect(stormCallWait(quiet)).toBe(1)
    expect(lockHint(quiet, opposite(owner) * 4 + 1, 3, true)).toBe('Còn 1 lượt hồi')
    expect(weatherKey(quiet)).toBe('weather:clear:wait:1')
    expect(E.legal(quiet).some((a) => a.code === 'PB-T1:3' || a.code === 'PB-V:0')).toBe(false)

    const ready = nextTurn(quiet)
    expect(ready).toMatchObject({ turn: 9, at: owner, who: owner })
    expect(ready.stormReadyTurn).toBeUndefined()
    expect(weatherKey(ready)).toBe('')
    expect(ready.men[home].form).toBe('PB-F1')
    const pending = play(ready, cast(ready, 'PB-T1:3'))
    const refused = play(pending, { kind: 'decree' })
    expect(weatherOf(refused)).toBe('clear')
    expect(refused.stormReadyTurn).toBeUndefined()
    expect(canCallStorm(refused, owner)).toBe(true)
    expect(refused.men[home + 1].n).toBe(0)
    const again = play(pending, allow)
    expect(stormOf(again)).toEqual({ owner, remaining: 2, pulled: 0 })
    expect(again.men[home + 1].n).toBe(0)
    expect(again.men.map((m) => m.p)).toEqual(ready.men.map((m) => m.p))
    const pull = play(again, pass)
    const tide = play(play(pull, cast(pull, 'PB-T2:1')), allow)
    expect(stormOf(tide)).toMatchObject({ remaining: 1, pulled: 1 << owner })
    expect(terrainOf(tide, owner)).toBe('water')
    expect(terrainOf(tide, opposite(owner))).toBe('clouds')

    const reset = play(play(calming, { kind: 'reset', i: home }), pass)
    expect(reset.stormReadyTurn).toBe(9)
    expect(lockHint(reset, home, 0, true)).toBe('Còn 2 lượt hồi')
    expect(E.legal(reset).some((a) => a.code === 'PB-V:0')).toBe(false)
    const hidden = nextTurn(nextTurn(reset))
    expect(hidden.men[home]).toMatchObject({ id: 'PB-V', f: false })
    expect(stormOf(play(play(hidden, cast(hidden, 'PB-V:0')), allow))).toMatchObject({
      owner,
      remaining: 3,
    })

    const archive: ReplayArchive = {
      id: 'b'.repeat(32),
      mode: 'bot',
      names: ['P', 'Q'],
      endedAt: null,
      ...replayLineup(again),
      beats: [start, calming, quiet, ready, { ...again, won: owner }].map((state) =>
        captureBeat(state, ''),
      ),
    }
    const [decoded] = decodeReplays(encodeReplays([archive]))
    expect(decoded.beats.map(({ board }) => stormCallWait(displayBoard(board, decoded)))).toEqual([
      0, 2, 1, 0, 0,
    ])
    const invalidReplay = JSON.parse(encodeReplays([archive]))
    invalidReplay.replays[0].beats[1].board.stormReadyTurn = 10
    expect(() => decodeReplays(JSON.stringify(invalidReplay))).toThrow()
  },
)

it('Phát lại luật 92 giữ giới hạn cũ và ván đang chơi chuyển tiếp sang luật 93', () => {
  const old = replayArena(E, PHUC_BAO_REVISION)
  const s = stormRecallScenario()
  const end = old.step(old.step(s, pass), pass)
  expect(weatherOf(end)).toBe('clear')
  expect(end.stormReadyTurn).toBeUndefined()
  expect(weatherKey(end, PHUC_BAO_REVISION)).toBe('weather:clear:1')
  expect(old.legal(end).some((a) => a.code === 'PB-T1:3')).toBe(false)
  expect(E.legal(JSON.parse(JSON.stringify(end))).some((a) => a.code === 'PB-T1:3')).toBe(true)
  expect(nextTurn(s).stormReadyTurn).toBe(9)

  const source = stormScenario()
  const pending = old.step(source, cast(source, 'PB-V:0'))
  expect(pending.pendingRevision).toBe(PHUC_BAO_REVISION)
  expect(E.step(JSON.parse(JSON.stringify(pending)), allow)).toEqual(old.step(pending, allow))
})

it('Kéo Bão giữ hạn nước, dấu bơi và quyền mỗi phe qua tải lại', () => {
  const s = initial('PB', 'PB')
  Object.assign(s, { phase: 'post', at: 0, cmd: 4 })
  for (const i of [2, 6]) Object.assign(s.men[i], { p: 2, n: 2 })
  weather(s, 1, 3)
  raiseField(s, 'flood', 0, 'own', 3)
  spendSwim(s, 1)
  const pulled = play(play(s, cast(s, 'PB-T2:1')), allow)
  expect([terrainOf(pulled, 0), terrainOf(pulled, 1)]).toEqual(['water', 'clouds'])
  expect(activeFields(pulled)[0]).toMatchObject({ expires: 4, spent: 2 })
  expect(stormOf(pulled)).toMatchObject({ owner: 1, remaining: 2, pulled: 1 })
  expect(E.legal({ ...pulled, at: 0 }).some((a) => a.code === 'PB-T2:1')).toBe(false)
  const other = { ...JSON.parse(JSON.stringify(pulled)), who: 1, at: 1 } as State
  const second = play(play(other, cast(other, 'PB-T2:1')), allow)
  expect(stormOf(second)).toMatchObject({ remaining: 1, pulled: 3 })
  expect(activeFields(second)).toHaveLength(2)
  const cannot = { ...s, storm: { owner: 1 as const, remaining: 1, pulled: 0 } }
  expect(E.legal(cannot).some((a) => a.code === 'PB-T2:1')).toBe(false)
  expect(weatherOf(nextTurn(second))).toBe('clear')
})

it('Trụ Bão theo quân gốc ghép đội, Hộ Giá và hòa xét hai Vua trong cùng nhịp', () => {
  const s = scenario('pb-edge')
  expect(s.men[3].id).toBe('PB-T1')
  expect(passiveOf(s.men[3].id)).toBe('stormproof')
  const withSeal = structuredClone(s)
  withSeal.seals = [2, 1]
  Object.assign(withSeal.men[0], { n: 2, form: 'LT-B', f: true, known: true })
  withSeal.ult = [true, false]
  const safe = nextTurn(withSeal)
  expect(safe).toMatchObject({ won: -1, seals: [1, 0], ult: [true, false] })
  expect(safe.men[0]).toMatchObject({ p: 0, n: 2, f: true })
  expect(safe.men[0].form).toBeUndefined()
  expect(safe.men[2]).toMatchObject({ p: 5, fallen: true })
  expect(safe.men[3]).toMatchObject({ p: 4, f: false, known: false })
  expect(safe.men[4]).toMatchObject({ p: 0, f: true })
  expect(E.currentOrder(safe)).toBe(CHOOSE_Q)
  expect(E.legal(safe).some((a) => a.kind === 'decree')).toBe(false)

  const notes: string[] = []
  const frames: Parameters<typeof perform>[2] = []
  const before = play(s, pass)
  const after = perform(before, pass, frames, notes)
  expect(after).toMatchObject({ won: 2, stormDraw: true })
  expect(after.men.map((m) => m.p)).toEqual([6, 1, 5, 4, 6, 1, 1, 1])
  expect(notes.at(-1)).toBe(stormDrawText)
  expect(frames.find((f) => f.fx === 'storm')?.targets).not.toContain(3)
  expect(frames.filter((f) => f.fx === 'fall').map(({ detail }) => detail)).toEqual([
    'gust',
    'gust',
    'gust',
  ])
  expect(frames.at(-1)?.targets).toEqual([0, 4])
  expect(after.starts).toBeUndefined()
  expect(E.step(JSON.parse(JSON.stringify(before)), pass)).toEqual(after)

  const archive: ReplayArchive = {
    id: 'a'.repeat(32),
    mode: 'bot',
    names: ['P', 'Q'],
    endedAt: 0,
    ...replayLineup(after),
    beats: frames.map(({ state, text, fx, actor, targets, from, detail }) =>
      captureBeat(state, text, fx as Effect, actor, targets, from, detail),
    ),
  }
  const [imported] = decodeReplays(encodeReplays([archive]))
  expect(imported).toEqual(archive)
  expect(displayBoard(imported.beats.at(-1)!.board, imported)).toMatchObject({
    won: 2,
    stormDraw: true,
    stormCalls: 1,
  })
  const saved = JSON.parse(encodeReplays([archive]))
  saved.replays[0].beats.find((beat: { fx: string }) => beat.fx === 'storm').board.storm.remaining =
    4
  expect(() => decodeReplays(JSON.stringify(saved))).toThrow()
})

it.each(['PB-F1', 'PB-F2'] as const)(
  '%s lên từ thế hợp lệ, kế thừa Trụ Bão và giữ quyền gọi qua QN',
  (form) => {
    const s = scenario(form)
    const branch = E.legal(s).find((a) => a.kind === 'promote' && a.form === form)!
    expect(branch).toBeDefined()
    expect(
      replayArena(E, LAM_HAI_REVISION)
        .legal(s)
        .some((a) => a.kind === 'promote'),
    ).toBe(false)
    const promoted = play(s, branch)
    expect(promoted.men[0]).toMatchObject({ p: s.men[0].p, n: 0, form, f: true, id: 'PB-V' })
    expect(promoted.seals).toEqual(s.seals)
    let post = { ...promoted, phase: 'post', at: 0, pass: false } as State
    if (!stormOf(post)) weather(post, 0, 2)
    const blowing = nextTurn(post)
    expect(blowing.men[0].p).toBe(s.men[0].p)
    const reset = play(post, { kind: 'reset', i: 0 })
    expect(reset.men[0]).toMatchObject({ id: 'PB-V', p: 0, n: 0, f: false })
    expect(reset.men[0].form).toBeUndefined()
    expect(reset.storm).toEqual(post.storm)
    expect(reset.stormCalls).toBe(1)
    expect(nextTurn(reset).men[0].p).toBe(0)
  },
)

it('Máy thấy lợi thế ép mép từ góc nhìn che và không gọi khi bão chắc chắn hạ Vua nhà', () => {
  const B = createStrategists(E)
  const s = stormScenario()
  s.seals[1] = 0
  s.men[4].p = 4
  s.men[4].known = s.men[4].f = true
  expect(B.think(E.visible(s, 0), 'PB', 0.16, 'normal').action.code).toBe('PB-V:0')
  const teams = [['LT-V', 'PB-T1', 'PB-T2', 'PB-T3'], s.teams[1]]
  const mixed = E.init(teams, teams.flat())
  Object.assign(mixed, { phase: 'post', at: 0, cmd: 5 })
  mixed.seals = [0, 0]
  Object.assign(mixed.men[0], { p: 4, known: true, f: true })
  Object.assign(mixed.men[1], { p: 2, n: 3 })
  mixed.men[2].p = 2
  expect(cast(mixed, 'PB-T1:3')).toBeDefined()
  expect(B.think(E.visible(mixed, 0), 'custom', 0.16, 'normal').action.code).not.toBe('PB-T1:3')
})
