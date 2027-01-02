// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import { createStrategists } from '../../src/core/ai.ts'
import {
  activeFields,
  raiseField,
  spendSwim,
  swimAvailable,
  terrainOf,
} from '../../src/core/fieldEffects.ts'
import { closeHarborCode, leaveWake, lhForms, wakeAt } from '../../src/core/lamHai.ts'
import { castSkill, opposite, type Action, type Side, type State } from '../../src/core/model.ts'
import { formsOf } from '../../src/core/promotion.ts'
import { slotsOf } from '../../src/core/skills/slots.ts'
import { aimOptions, landings } from '../../src/features/duel/targeting'
import { specificCaption } from '../../src/features/duel/match'
import { restoreMatch } from '../../src/features/duel/useMatch'
import { decodeReplays, displayBoard, encodeReplays } from '../../src/features/replay/format'
import { playerKey } from '../../src/features/replay/fromMatch'
import { store } from '../../src/domain/storage'
import { apply, create, present, rules } from '../../server/game'
import {
  engine as E,
  floodScenario,
  initial,
  lamHaiScenario,
  scenario,
} from '../../studio/scenarios.ts'
import { lamHaiCases, lamHaiFixture } from '../lamHaiCases.ts'

const take = (s: State, find: (a: Action) => boolean) => {
  const action = E.legal(s).find(find)
  if (!action) throw Error(`Thiếu nước ở lượt ${s.turn}, ${s.phase}, quyền ${s.at}: ${find}`)
  return action
}
const cast = (s: State, code: string, targets: number[] = []) =>
  take(s, (a) => a.kind === 'cast' && a.code === code && a.a.join() === targets.join())
const act = (s: State, kind: Action['kind'], i?: number, n?: number) =>
  E.step(
    s,
    take(
      s,
      (a) => a.kind === kind && (i === undefined || a.i === i) && (n === undefined || a.n === n),
    ),
  )
const use = (s: State, code: string, targets: number[] = []) =>
  act(E.step(s, cast(s, code, targets)), 'allow')
const ready = (s: State, code: string, targets: number[] = []) => act(use(s, code, targets), 'pass')
const passTwice = (s: State) => act(act(s, 'pass'), 'pass')
const promote = (s: State, form: string) =>
  E.step(
    s,
    take(s, (a) => a.kind === 'promote' && a.form === form),
  )

it.each(Object.values(lhForms))(
  'Đủ cửa của %s ở cả hai phe, thiếu vệt hoặc Lực thì khóa',
  (form) => {
    const p = scenario(form)
    const q: State = {
      ...p,
      who: 1,
      at: 1,
      cmd: p.cmd ^ 4,
      teams: p.teams.slice().reverse(),
      men: [...p.men.slice(4), ...p.men.slice(0, 4)],
      fields: p.fields?.map((field) => ({ ...field, owner: 1, spent: field.spent << 4 })),
      lhWakes: p.lhWakes?.map((wake) => ({ ...wake, lane: wake.lane ^ 4 })),
      lhMandate: p.lhMandate === undefined ? undefined : p.lhMandate ^ 4,
    }
    const check = (a: Action) => a.kind === 'promote' && a.form === form
    for (const start of [p, q]) {
      const a = take(start, check)
      if (a.kind !== 'promote') throw Error(form)
      expect(E.legal({ ...start, lhWakes: undefined }).some(check)).toBe(false)
      const tired = structuredClone(start)
      tired.men[a.i].n--
      expect(E.legal(tired).some(check)).toBe(false)
      expect(E.step(start, a).men[a.i]).toMatchObject({ form, f: true, p: start.men[a.i].p, n: 0 })
    }
  },
)

it('Lam Hải có đúng 46 mã gồm Thiên Mệnh, ba Lộ ghép và đủ sáu dạng', () => {
  const units = Object.values(E.cards).filter((u) => u.id.startsWith('LH-'))
  const forms = units.flatMap((u) => formsOf(u.id))
  expect(forms).toHaveLength(6)
  expect(
    [...units, ...forms]
      .flatMap(slotsOf)
      .map((v) => v.code)
      .sort(),
  ).toEqual([...lamHaiCases.map((v) => v.code), closeHarborCode].sort())
})

for (const side of [0, 1] as const) {
  it.each(lamHaiCases)(`Phe ${side} · $code đúng đích, phí, cửa đáp và hiệu ứng`, (entry) => {
    const { s, matches, lane, source, tier } = lamHaiFixture(entry, side)
    const action = take(s, matches)
    if (action.kind !== 'cast') throw Error(entry.code)
    const cost = castSkill(E.cards, action).cost
    const positions = (state: State) => E.all.map((i) => state.men[lane(i)].p).join('')
    if (tier) {
      const tired = structuredClone(s)
      tired.men[source].n--
      expect(E.legal(tired).some(matches)).toBe(false)
    } else if (entry.code.endsWith('0L')) {
      const late = structuredClone(s)
      late.men[source].l = false
      expect(E.legal(late).some(matches)).toBe(false)
    }
    const declared = E.step(s, action)
    if (tier < 4 && !entry.incoming) {
      expect(declared).toMatchObject({ ask: 'block', at: opposite(side), pending: action })
      const denied = act(declared, 'decree')
      expect(denied.at).toBe(side)
      expect(positions(denied)).toBe(entry.before)
      expect(denied.fields).toEqual(s.fields)
      expect(denied.men[source].n).toBe(s.men[source].n - cost)
      expect(denied.seals[opposite(side)]).toBe(2)
    } else expect(declared.ask).toBe('')
    for (const i of entry.used ?? []) {
      expect(wakeAt(declared, lane(i))).toBeUndefined()
      expect(swimAvailable(declared, lane(i))).toBe(false)
    }
    const result = declared.ask ? act(declared, 'allow') : declared
    expect(positions(result)).toBe(entry.after)
    const forces = s.men.map((m) => m.n)
    forces[source] -= cost
    for (const i of entry.gain ?? []) forces[lane(i)]++
    if (entry.loss !== undefined) forces[lane(entry.loss)]--
    expect(result.men.map((man) => man.n)).toEqual(forces)
    expect(result.cmd).toBe(s.cmd)
    expect(result.men[source].f).toBe(entry.code !== 'LH-V:0')
    expect(result.ult[side]).toBe(castSkill(E.cards, action).type === 'B')
    expect(!!result.men[source].usedUltimate).toBe(/^([TK])$/.test(castSkill(E.cards, action).type))
    expect(Boolean((result.lhSupply ?? 0) & (1 << side))).toBe(!!entry.supply)
    if (entry.exposed !== undefined) expect(result.men[lane(entry.exposed)].f).toBe(true)
    if (entry.newWakes)
      for (const i of entry.newWakes) {
        expect(wakeAt(result, lane(i))).toMatchObject({
          mode: 'glide',
          position: result.men[lane(i)].p,
        })
        expect(swimAvailable(result, lane(i))).toBe(false)
      }
  })

  it(`Phe ${side} · Lộ vẫn có sau Kháng Chỉ Sân, đòn chốt mất vệt ngay khi khai`, () => {
    const lane = (i: number) => i ^ (side * 4)
    let s = ready(lamHaiScenario('lh-breaker', side), 'LH-V:0')
    s = act(act(s, 'pass'), 'move', lane(1), 1)
    const thrown = E.step(s, cast(s, 'LH-T1:0', [lane(1)]))
    const blocked = act(thrown, 'decree')
    expect(blocked.men[lane(1)]).toMatchObject({ f: true, l: true, n: 2 })
    s = ready(blocked, 'LH-T1:0L', [lane(3)])
    expect(wakeAt(s, lane(3))).toMatchObject({ phase: 'post', position: 2 })
    const closing = E.step(s, cast(s, 'LH-T2:3', [lane(3)]))
    expect(closing.pending).toMatchObject({ a: [lane(3)], hits: [lane(7)] })
    expect(wakeAt(closing, lane(3))).toBeUndefined()
    const end = act(closing, 'allow')
    expect(end.men[lane(7)]).toMatchObject({ p: 6, f: true })
    expect(end.won).toBe(side)
  })

  it(`Phe ${side} · giữ vệt qua Cú chính, thêm vệt ở đợt sau và tự khai Thiên Mệnh`, () => {
    const lane = (i: number) => i ^ (side * 4)
    let s = ready(lamHaiScenario('lh-mandate', side), 'LH-F2:0', [lane(1)])
    expect(s.men[lane(0)].n).toBe(3)
    s = act(s, 'pass')
    expect(wakeAt(s, lane(1))?.phase).toBe('pre')
    const body = act(s, 'move', lane(6), 1)
    expect(wakeAt(body, lane(1))).toMatchObject({ position: 2, phase: 'pre' })
    s = ready(body, 'LH-T1-VS:0', [lane(2)])
    expect(wakeAt(s, lane(2))?.phase).toBe('post')
    const records: string[] = []
    const ending = E.step(
      s,
      take(s, (a) => a.kind === 'promote' && a.form === lhForms.emperor),
      records,
    )
    expect(ending).toMatchObject({
      won: side,
      winReason: 'closeHarbor',
      cmd: s.cmd,
      seals: s.seals,
    })
    expect(ending.men.map((m) => m.p)).toEqual(s.men.map((m) => m.p))
    expect(ending.men[lane(0)]).toMatchObject({ n: 0, form: lhForms.emperor })
    expect(records.some((line) => line.includes('Khép Hải Khẩu'))).toBe(true)
    for (const alter of [
      (bad: State) => {
        delete bad.lhMandate
      },
      (bad: State) => {
        bad.men[lane(1)].form = undefined
      },
      (bad: State) => {
        bad.men[lane(6)].p = 2
      },
      (bad: State) => {
        bad.lhWakes = bad.lhWakes?.map((w) => ({ ...w, phase: 'post' }))
      },
      (bad: State) => {
        bad.men[lane(0)].n = 2
      },
    ]) {
      const bad = structuredClone(s)
      alter(bad)
      expect(E.legal(bad).some((a) => a.kind === 'promote' && a.form === lhForms.emperor)).toBe(
        false,
      )
    }
    for (const difficulty of ['easy', 'normal', 'hard'] as const)
      expect(
        createStrategists(E).think(E.visible(s, side), 'LH', 0.12, difficulty).action,
      ).toMatchObject({
        kind: 'promote',
        form: lhForms.emperor,
      })
    const resetVua = act(s, 'reset', lane(0))
    expect(resetVua.lhMandate).toBeUndefined()
    expect(wakeAt(resetVua, lane(1))).toBeUndefined()
    expect(wakeAt(resetVua, lane(2))?.phase).toBe('post')
  })
}

it('Từ khai cuộc tới Thánh Vương và nạp lại Lực bằng một vệt mới', () => {
  let s = act(lamHaiScenario('lh-open'), 'open', 1)
  s = ready(s, 'LH-V:0')
  s = act(act(s, 'pass'), 'move', 1, 1)
  s = ready(s, 'LH-T1:0', [1])
  s = ready(s, 'LH-T1:0L', [0])
  s = ready(s, 'LH-T2:0', [0, 0])
  s = ready(s, 'LH-T1:1', [0])
  s = use(s, 'LH-T3:0')
  expect(s.men[0]).toMatchObject({ p: 0, n: 2, f: false })
  s = passTwice(s)
  s = act(passTwice(s), 'move', 2, 2)
  s = passTwice(s)
  expect(s.turn).toBe(3)
  s = ready(s, 'LH-V:0')
  s = act(act(s, 'pass'), 'move', 0, 1)
  s = ready(s, 'LH-T3:1', [3])
  s = act(promote(s, lhForms.holy), 'pass')
  expect(s.men[0]).toMatchObject({ n: 0, p: 1, form: lhForms.holy })
  s = use(s, 'LH-F1:0', [1])
  expect(s.men[0].n).toBe(1)
  expect(s.lhSupply).toBe(1)
})

it('Bơi né giữ ẩn, cùng cầu mất vệt khi đi ô và không hồi quyền sau Quy Nguyên', () => {
  let s = use(floodScenario(), 'LH-V:0')
  s = passTwice(s)
  s = E.step(s, cast(s, 'LT-P:1', [2]))
  const sworn = act(s, 'swim', 2)
  expect(sworn.men[2]).toMatchObject({ p: 2, f: false, swam: true })
  expect(wakeAt(sworn, 2)).toMatchObject({ mode: 'swim' })
  expect(E.visible(sworn, 1).men[2].id).toBeNull()
  expect(wakeAt(E.visible(sworn, 1), 2)).toEqual(wakeAt(sworn, 2))
  const own = { ...sworn, who: 0 as const }
  const reset = act(own, 'reset', 2)
  expect(wakeAt(reset, 2)).toBeUndefined()
  expect(swimAvailable(reset, 2)).toBe(false)
})

it('Nghe Sóng chọn cùng một cầu hai lần, đòn đánh chọn mốc và dự báo đích thật', () => {
  const listen = lamHaiFixture(lamHaiCases.find((x) => x.code === 'LH-T2:0')!, 0)
  const legal = E.legal(listen.s)
  const option = legal.find(listen.matches)!
  expect(aimOptions(legal, option, [1]).next).toContain(1)
  expect(aimOptions(legal, option, [1, 1]).exact).toContain(option)
  expect(aimOptions(legal, option, [2, 1]).exact).toHaveLength(0)
  const hit = lamHaiFixture(lamHaiCases.find((x) => x.code === 'LH-T2:3')!, 0)
  const a = cast(hit.s, 'LH-T2:3', [1])
  if (a.kind !== 'cast') throw Error('Thiếu Vệt Nước')
  expect([...landings(hit.s, a, 0)]).toEqual([
    [5, 5],
    [2, 1],
  ])
  expect(specificCaption(hit.s, a)).toContain('Q · Xanh nhạt')
  raiseField(hit.s, 'flood', 1, 'own', 2)
  const pending = E.step(hit.s, a)
  expect(E.legal(pending).filter((reply) => reply.kind === 'swim')).toEqual([
    { kind: 'swim', i: 5 },
  ])
  const missed = act(pending, 'swim', 5)
  expect(missed.men[5].p).toBe(2)
  expect(missed.men[2].p).toBe(1)
  expect(wakeAt(missed, 1)).toBeUndefined()
})

it('Hai vệt mất khi khai, một đích Bơi né được và đích còn lại phải chịu đẩy', () => {
  const { s } = lamHaiFixture(lamHaiCases.find((x) => x.code === 'LH-F1:3')!, 0)
  raiseField(s, 'flood', 1, 'own', 2)
  const pending = E.step(s, cast(s, 'LH-F1:3', [1, 2]))
  expect(pending.lhWakes).toBeUndefined()
  const next = act(pending, 'swim', 5)
  expect(next.men.slice(5, 7).map((m) => m.p)).toEqual([2, 5])
  expect(next.lhWakes).toBeUndefined()
})

it.each([2, 3])('Nước Lên Đèn trả lại Lực từ %i và chỉ hồi đúng đèn L2', (force) => {
  const { s } = lamHaiFixture(lamHaiCases.find((x) => x.code === 'LH-F1:2')!, 0)
  s.men[0].n = force
  const next = use(s, 'LH-F1:2', [1])
  expect(next.men[0].n).toBe(force)
  expect(next.men[0].used & 4).toBe(force === 2 ? 0 : 4)
  expect(terrainOf(next, 0)).toBe('water')
  expect(activeFields(next)[0].expires).toBe(s.turn + 2)
})

it('Vua Bơi né có thể nhận Thánh Tính sau khi chiêu địch giải quyết', () => {
  let s = scenario(lhForms.holy)
  s = promote(s, lhForms.holy)
  s.men[0].p = 2
  const foe = s.men.findIndex((m) => m.id === 'LT-P')
  ;[s.men[4], s.men[foe]] = [s.men[foe], s.men[4]]
  s.men[4].p = 2
  s.men[4].n = 1
  s.who = 1
  const ready = E.step(s, cast(s, 'LT-P:1', [0]))
  const next = act(ready, 'swim', 0)
  expect(next.men[0]).toMatchObject({ p: 2, n: 1 })
  expect(next.lhSupply).toBe(1)
})

it('Thạch Đê chặn Uy đẩy đơn ở cầu kề và Uy giữ dấu đã dùng', () => {
  const s = initial('LH', 'LH')
  Object.assign(s, { phase: 'pre', at: 0, who: 0, cmd: 0 })
  Object.assign(s.men[0], { n: 3 })
  Object.assign(s.men[2], { p: 2 })
  Object.assign(s.men[6], { p: 4 })
  Object.assign(s.men[7], { p: 2, n: 3, form: lhForms.guard, f: true, known: true })
  raiseField(s, 'flood', 0, 'own', 2)
  raiseField(s, 'flood', 1, 'own', 2)
  spendSwim(s, 2)
  leaveWake(s, 2, 'glide')
  const reply = E.step(s, cast(s, 'LH-V:4', [2]))
  expect(E.legal(reply).map((a) => a.code ?? a.kind)).toEqual(['allow', 'LH-T3-VS:4'])
  const blocked = E.step(reply, cast(reply, 'LH-T3-VS:4', [6]))
  expect(blocked.men[6].p).toBe(3)
  expect(blocked.men[7].usedUltimate).toBe(true)
  expect(blocked.ult[0]).toBe(true)
  expect(blocked.seals).toEqual([3, 3])
  expect(wakeAt(blocked, 2)).toBeUndefined()
})

it('Đội ghép dùng nước do Kéo Bão tạo để Lướt một Tướng ngoài Lam Hải', () => {
  const home = ['PB-V', 'LH-T1', 'PB-T2', 'LT-H']
  const rival = initial('LT', 'LH').teams[0]
  const s = E.init([home, rival], [...home, ...rival])
  Object.assign(s, {
    phase: 'pre',
    at: 0,
    cmd: 3,
    storm: { owner: 1, remaining: 3, pulled: 0 },
    weather: 'storm',
  })
  Object.assign(s.men[1], { p: 1, f: true, known: true, form: lhForms.buoy })
  Object.assign(s.men[2], { p: 1, n: 1 })
  s.men[3].p = 1
  const water = ready(s, 'PB-T2:1')
  expect(water.storm?.remaining).toBe(2)
  const next = use(water, 'LH-T1-VS:0', [3])
  expect(next.men[3]).toMatchObject({ id: 'LT-H', p: 2, f: false })
  expect(wakeAt(next, 3)).toMatchObject({ mode: 'glide', position: 2 })
  expect(swimAvailable(next, 3)).toBe(false)
})

it.each([lhForms.holy, lhForms.divine])(
  '%s Hộ Giá thoái vị và Quy Nguyên cấp lại Gọi Nước',
  (form) => {
    const raised = promote(scenario(form), form)
    expect(raised.men[0]).toMatchObject({ id: 'LH-V', n: 0, form, f: true })
    const edge = structuredClone(raised)
    Object.assign(edge, { at: 0, phase: 'move', cmd: 0, ult: [true, false] })
    Object.assign(edge.men[0], { n: 2, p: 4 })
    const guarded = act(edge, 'move', 0, 1)
    expect(guarded.men[0]).toMatchObject({ p: 0, n: 2, f: true })
    expect(guarded.men[0].form).toBeUndefined()
    expect(guarded.ult[0]).toBe(true)
    const reset = act(guarded, 'reset', 0)
    expect(reset.ult[0]).toBe(false)
    expect(E.legal(act(reset, 'pass')).some((a) => a.code === 'LH-V:0')).toBe(true)
  },
)

it.each([0, 1] as const)(
  'PvP phe %i · Vệt Triều theo từng nhịp, giữ kín quân và có trong replay',
  (side) => {
    const lane = (i: number) => i ^ (side * 4)
    let setup = passTwice(use(floodScenario(side), 'LH-V:0'))
    setup = E.step(setup, cast(setup, 'LT-P:1', [lane(2)]))
    const room = create('P')
    room.seats.push({ name: 'Q' })
    room.first = 0
    room.game = setup
    const before = (viewer: Side | -1) => present(room, viewer, 'TEST', 1, 0).battle!
    apply(room, side, { op: 'play', key: rules.actionKey({ kind: 'swim', i: lane(2) }) })
    for (const viewer of [0, 1, -1] as const) {
      const battle = before(viewer)
      const wake = wakeAt(battle.s, lane(2))
      expect(wake).toMatchObject({ lane: lane(2), position: 2, mode: 'swim' })
      const shown = battle.events
        .flatMap((event) => event.frames)
        .filter(({ state }) => wakeAt(state, lane(2)))
      expect(shown.length).toBeGreaterThan(0)
      for (const { state } of shown)
        expect(state.men[lane(2)].id).toBe(viewer === side ? 'LH-V' : '')
      expect(battle.s.men[lane(2)].f).toBe(false)
    }
    apply(room, opposite(side), { op: 'resign' })
    expect(before(-1).replay).toBeUndefined()
    const archive = decodeReplays(encodeReplays([before(side).replay!]))[0]
    const beat = archive.beats.find((b) => b.board.lhWakes?.length)!
    expect(wakeAt(displayBoard(beat.board, archive), lane(2))?.mode).toBe('swim')
  },
)

it('PvP kết ván Khép Hải Khẩu và nhập lại replay có kết quả tự khai', () => {
  const state = scenario(lhForms.emperor)
  const room = create('P')
  room.seats.push({ name: 'Q' })
  room.first = 0
  room.game = state
  const action = take(state, (a) => a.kind === 'promote' && a.form === lhForms.emperor)
  apply(room, 0, { op: 'play', key: rules.actionKey(action) })
  for (const viewer of [0, 1, -1] as const) {
    const battle = present(room, viewer, 'TEST', 1, 0).battle!
    expect(battle.outcome).toContain('Khép Hải Khẩu')
    expect(battle.s).toMatchObject({ won: 0, cmd: state.cmd, seals: state.seals })
    if (viewer < 0) expect(battle.replay).toBeUndefined()
    else {
      const archive = decodeReplays(encodeReplays([battle.replay!]))[0]
      expect(archive.beats.some((b) => b.board.lhWakes?.length === 2)).toBe(true)
      expect(archive.beats.at(-1)?.board).toMatchObject({ won: 0, winReason: 'closeHarbor' })
    }
  }
})

it('Tải ván giữa quyền đáp giữ phần tiêu vệt và phí đã trả', () => {
  const { s } = lamHaiFixture(lamHaiCases.find((x) => x.code === 'LH-F1:3')!, 0)
  const pending = E.step(s, cast(s, 'LH-F1:3', [1, 2]))
  store(playerKey, { me: 0, bot: 'LT', difficulty: 'hard', s: pending, history: [] })
  const resumed = restoreMatch()!
  store(playerKey, null, true)
  expect(resumed.s).toEqual(pending)
  expect(resumed.s.lhWakes).toBeUndefined()
  expect(resumed.s.men[0].n).toBe(1)
  expect(act(resumed.s, 'decree').men.map((m) => m.p)).toEqual(s.men.map((m) => m.p))
})
