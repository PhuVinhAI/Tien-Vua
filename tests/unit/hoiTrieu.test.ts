// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import { engine as E, initial, scenario } from '../../studio/scenarios'
import { createStrategists } from '../../src/core/ai'
import { canRescue, opposite, type CastAction, type Side, type State } from '../../src/core/model'
import { afterFall } from '../../src/core/orders'
import { formsOf } from '../../src/core/promotion'
import { replayArena } from '../../src/core/replay'
import {
  COMBO_REVISION,
  HOI_TRIEU_BALANCE_REVISION,
  HOI_TRIEU_REVISION,
  RULES_REVISION,
} from '../../src/core/skills/types'
import { teamCode, parseTeamCodes } from '../../src/domain/codes'
import { store } from '../../src/domain/storage'
import { caption, list, skillOf, type Match } from '../../src/features/duel/match'
import { aimOptions, landings } from '../../src/features/duel/targeting'
import { framesFrom, recordAction } from '../../src/features/duel/recording'
import { restoreMatch } from '../../src/features/duel/useMatch'
import { apply, create, present } from '../../server/game'

const skill = (s: State, code: string, targets?: number[]) => {
  const a = E.legal(s).find(
    (a): a is CastAction =>
      a.kind === 'cast' && a.code === code && (!targets || a.a.join() === targets.join()),
  )
  if (!a) throw Error('Thiếu chiêu ' + code)
  return a
}
const act = (
  s: State,
  kind: 'pass' | 'allow' | 'decree' | 'move' | 'banish' | 'gift' | 'reset',
) => {
  const a = E.legal(s).find((a) => a.kind === kind)
  if (!a) throw Error('Thiếu nước ' + kind)
  return E.step(s, a)
}
const cast = (s: State, code: string, targets?: number[]) => E.step(s, skill(s, code, targets))
const has = (s: State, code: string) => E.legal(s).some((a) => a.code === code)
const cells = (s: State) => s.men.map((m) => m.p).join('')

const cases = [
  ['HT-V:0', '01000000', '02000000', 2],
  ['HT-V:1', '00200000', '00200000', 2],
  ['HT-V:2', '01000300', '02000500', 1],
  ['HT-V:3', '30500000', '40200000', 0],
  ['HT-V:4', '00200020', '00100050', 0],
  ['HT-N:0', '00000000', '01000000', 1],
  ['HT-N:1', '03500000', '04200000', 2],
  ['HT-N:2', '04200000', '03200000', 1],
  ['HT-N:3', '03500030', '04200040', 0],
  ['HT-L:0', '00100000', '00200000', 1],
  ['HT-L:1', '00200000', '00200000', 2],
  ['HT-L:2', '00200030', '00200050', 1],
  ['HT-L:3', '00500020', '00500030', 2],
  ['HT-H:0', '00200000', '00200000', 2],
  ['HT-H:1', '04200000', '03200000', 2],
  ['HT-H:2', '04100000', '01400000', 2],
  ['HT-H:3', '01000000', '03000000', 2],
] as const

it.each(cases)(
  '%s · thẻ, chọn đích, phí, chặn và kết quả trên bàn',
  (code, before, after, force) => {
    let s = initial('HT', 'XP')
    if (code === 'HT-N:2') delete s.xpRules
    s.phase = 'pre'
    s.at = s.who = 0
    s.cmd = 0
    for (const [i, m] of s.men.entries()) {
      m.p = Number(before[i])
      m.n = 1
      if (m.p === 5) Object.assign(m, { fallen: true, f: true, known: true, r: 3 })
    }
    const i = s.men.findIndex((m) => m.id === code.split(':')[0])
    s.men[i].n = code.endsWith(':0') ? 0 : code === 'HT-L:1' ? 1 : 3
    if (['HT-V:1', 'HT-V:4', 'HT-N:2', 'HT-L:2', 'HT-H:1'].includes(code))
      Object.assign(s.men[2], { rescue: 'fresh', known: true, f: true })
    if (code === 'HT-L:1' || code === 'HT-H:0') {
      s.phase = 'post'
      s.main = 2
      s.steps = 2
    }
    if (code === 'HT-N:2') {
      s.who = s.at = 1
      s = cast(s, 'XP-V:0', [2])
    }
    const a = skill(s, code)
    const text = skillOf(a)
    const path: number[] = []
    const legal = E.legal(s)
    for (const x of a.a) {
      expect(aimOptions(legal, a, path).next).toContain(x)
      path.push(x)
    }
    expect(aimOptions(legal, a, path).exact).toContainEqual(a)
    expect(caption(s, 0, a)).not.toContain('undefined')
    const pending = E.step(s, a)
    let result = pending
    if (pending.ask === 'block') {
      if (a.i >= 0) expect(pending.men[i].n).toBe(s.men[i].n - text.cost)
      const blocked = act(pending, 'decree')
      expect(cells(blocked)).toBe(before)
      expect(blocked.men[i].n).toBe(pending.men[i].n)
      expect(blocked.at).toBe(0)
      result = act(pending, 'allow')
    }
    expect(cells(result)).toBe(after)
    const chargedTarget = ['HT-V:0', 'HT-V:1', 'HT-H:0', 'HT-H:3'].includes(code)
    expect(result.men[chargedTarget ? a.a[0] : i].n).toBe(force)
    if (code === 'HT-V:0') expect(result.men[i].f).toBe(false)
    if (code === 'HT-V:4') expect(result.ult).toEqual([true, false])
  },
)

function rescueBoard(side: Side) {
  const s = scenario('ht-rescue')
  s.men[1].p = 3
  if (side) {
    s.teams.reverse()
    s.men = [...s.men.slice(4), ...s.men.slice(0, 4)]
    s.who = s.at = 0
    s.cmd = 6
  }
  return s
}

it.each([0, 1] as const)('Phe %i · rơi, cứu, giữ Lực, đối thủ chen rồi phản công', (side) => {
  const offset = side * 4,
    anchor = offset + 1,
    diver = offset + 2,
    king = diver ^ 4,
    enemy = opposite(side)
  let s = rescueBoard(side)
  s.men[diver].used = 2
  s.seals[enemy] = 1
  s = act(s, 'move')
  expect(s.at).toBe(side)
  expect(s.cmd).toBe(afterFall(side))
  expect(canRescue(s.men[diver])).toBe(true)
  expect(landings(s, skill(s, 'HT-N:1'), side)).toEqual(
    new Map([
      [anchor, 4],
      [diver, 2],
    ]),
  )
  const pending = cast(s, 'HT-N:1', [diver])
  expect(pending.at).toBe(enemy)
  expect(pending.men[anchor]).toMatchObject({ p: 3, n: 0, f: true })
  const blocked = act(pending, 'decree')
  expect(blocked.men[diver].p).toBe(5)
  expect(blocked.at).toBe(side)
  const saved = act(pending, 'allow')
  expect(saved.men[diver]).toMatchObject({
    p: 2,
    n: 2,
    used: 2,
    f: true,
    known: true,
    r: -1,
    d: '',
    l: false,
    rescue: 'fresh',
  })
  expect(saved.men[diver].fallen).toBeUndefined()
  expect(saved.men[anchor].p).toBe(4)
  expect(saved.at).toBe(enemy)
  const retreat = skill(saved, 'TC-V:0', [king])
  expect(retreat.distance).toBe(1)
  const escaped = act(E.step(saved, retreat), 'allow')
  expect(escaped.men[king].p).toBe(2)
  expect(has(escaped, 'HT-L:2')).toBe(false)
  s = act(saved, 'pass')
  expect(s.at).toBe(side)
  const finished = act(cast(s, 'HT-L:2', [king]), 'allow')
  expect(finished.men[king].p).toBe(0)
  expect(finished.seals[enemy]).toBe(0)
  expect(finished.won).toBe(-1)
  expect(finished.cmd).toBe(afterFall(side))
})

it('Thợ lặn giữ đòn Rơi đã dùng và không được cứu hai lần trong cùng đợt', () => {
  let s = initial('HT', 'XP')
  delete s.xpRules
  Object.assign(s, { phase: 'move', who: 1, at: 1, cmd: 2 })
  Object.assign(s.men[0], { p: 3, n: 3 })
  Object.assign(s.men[1], { p: 3, n: 1 })
  Object.assign(s.men[2], { p: 4, n: 3 })
  s.men[4].n = 3
  s.men[6].p = 2
  s = act(s, 'move')
  s = act(cast(s, 'HT-L:3', [6]), 'allow')
  expect(s.men[6].p).toBe(3)
  expect(s.men[2]).toMatchObject({ p: 5, n: 2, used: 8, r: -1, fallen: true })
  s = act(s, 'pass')
  s = act(cast(s, 'HT-N:1', [2]), 'allow')
  expect(s.men[2]).toMatchObject({ p: 2, n: 2, used: 8, rescue: 'fresh' })
  const counter = act(cast(s, 'XP-V:3', [2]), 'allow')
  expect(counter.men[2]).toMatchObject({ p: 5, n: 2, rescue: 'spent', fallen: true })
  expect(has(counter, 'HT-V:3')).toBe(false)
  expect(canRescue(counter.men[2])).toBe(false)
  const next = act(act(counter, 'pass'), 'pass')
  expect(next.men[2].rescue).toBeUndefined()
  expect(next.men[2].fallen).toBeUndefined()
  expect(has(next, 'HT-V:3')).toBe(false)
})

it('Mỏ neo ghép Cung thủ, lệnh và mã đội dài giữ đúng thứ tự', () => {
  const team = ['HT-V', 'HT-N', 'TC-C', 'HT-H']
  expect(parseTeamCodes(teamCode(0, team), 1)).toEqual([{ t: 0, ids: team }])
  const teams = [team, list('TC')]
  let s = E.init(teams, teams.flat())
  Object.assign(s, { phase: 'move', who: 0, at: 0, cmd: 2 })
  Object.assign(s.men[1], { p: 3, n: 1 })
  Object.assign(s.men[2], { p: 4, n: 2 })
  s.men[6].p = 3
  s = act(s, 'move')
  s = act(cast(s, 'HT-N:1', [2]), 'allow')
  s = act(s, 'pass')
  expect(has(s, 'TC-C:2')).toBe(true)
  const t = act(cast(s, 'TC-C:2', [6]), 'allow')
  expect(t.men[6].p).toBe(5)
  expect(t.cmd).toBe(afterFall(0))
})

it('Lực đầu tiên đến từ Sân ở gốc, lệnh Vua tiến cả khi đích đầy Lực', () => {
  let s = initial('HT', 'TC')
  s = E.step(s, E.legal(s)[0])
  expect(s.men.every((m) => m.n === 0)).toBe(true)
  expect(has(s, 'HT-V:0')).toBe(false)
  s = act(cast(s, 'HT-N:0'), 'allow')
  expect(s.men[1]).toMatchObject({ p: 1, n: 1, f: true })
  s = act(s, 'pass')
  s.men[1].n = 3
  s = act(cast(s, 'HT-V:0', [1]), 'allow')
  expect(s.men[1]).toMatchObject({ p: 2, n: 3 })
  expect(E.visible(s, 1).men[0].id).toBeNull()
})

it.each([0, 1] as const)('Phe %i · Dẫn triều đẩy đối diện Tướng đang lộ', (side) => {
  const s = E.step(side ? initial('TC', 'HT') : initial('HT', 'TC'), { kind: 'open', i: 0 })
  s.at = s.who = side
  const ally = 4 * side + 1,
    enemy = ally ^ 4
  Object.assign(s.men[ally], { p: 1, n: 1, f: true, known: true })
  s.ult = [true, false]

  const order = skill(s, 'HT-V:0', [ally])
  expect(order).toMatchObject({ i: -1, a: [ally], hits: [enemy] })
  expect(aimOptions(E.legal(s), order, [ally]).exact).toEqual([order])
  expect(landings(s, order, side)).toEqual(
    new Map([
      [ally, 2],
      [enemy, 2],
    ]),
  )
  expect(caption(s, side, order)).toContain('Đẩy')

  const pending = E.step(s, order)
  expect(pending.at).toBe(opposite(side))
  const blocked = act(pending, 'decree')
  expect(blocked.men).toEqual(s.men)
  expect(blocked.orders[side]).toBe(true)
  const allowed = act(pending, 'allow')
  expect(allowed.men[ally]).toMatchObject({ p: 2, n: 2 })
  expect(allowed.men[enemy]).toMatchObject({ p: 2, n: 0, f: false })
  expect(allowed.cmd).toBe(s.cmd)
  expect(allowed.seals).toEqual(s.seals)
  expect(allowed.ult).toEqual(s.ult)
  expect(E.visible(allowed, opposite(side)).men[4 * side].id).toBeNull()
})

it.each([
  { from: 1, revealed: false, across: 0, to: 2 },
  { from: 3, revealed: true, across: 0, to: 0 },
  { from: 2, revealed: true, across: 5, to: 3 },
  { from: 2, revealed: true, across: 6, to: 3 },
])(
  'Dẫn triều từ ô $from, lộ $revealed, đối diện ô $across chỉ di chuyển quân nhà',
  ({ from, revealed, across, to }) => {
    const s = scenario('ht-order')
    Object.assign(s.men[1], { p: from, f: revealed, known: revealed })
    s.men[5].p = across
    const order = skill(s, 'HT-V:0', [1])
    expect(order.hits).toEqual([])
    expect(caption(s, 0, order)).not.toContain('Đẩy')
    const allowed = act(E.step(s, order), 'allow')
    expect(allowed.men[1]).toMatchObject({ p: to, n: 2 })
    expect(allowed.men[5]).toEqual(s.men[5])
  },
)

it('Dẫn triều qua mép mở cửa Đỡ hộ và xử lý Ấn cuối', () => {
  const s = scenario('ht-order')
  ;[s.men[4], s.men[5]] = [s.men[5], s.men[4]]
  s.men[1].p = 2
  s.men[4].n = 1
  s.men[5].p = 3
  s.seals[1] = 1
  s.ult[1] = true
  const order = skill(s, 'HT-V:0', [1])
  expect(landings(s, order, 0)).toEqual(
    new Map([
      [1, 3],
      [5, 5],
    ]),
  )
  const pending = E.step(s, order)
  const blocked = cast(pending, 'TC-L:1', [5])
  expect(cells(blocked)).toBe(cells(s))
  expect(blocked.men[1].n).toBe(1)

  const guarded = act(pending, 'allow')
  expect(guarded.men[5]).toMatchObject({ p: 0, known: true })
  expect(guarded.seals[1]).toBe(0)
  expect(guarded.ult).toEqual(s.ult)
  expect(guarded.won).toBe(-1)

  const unguarded = act({ ...pending, seals: [3, 0] }, 'allow')
  expect(unguarded.men[5].p).toBe(6)
  expect(unguarded.won).toBe(0)
})

it.each([3, 4])('Dẫn triều rút quân ở ô %i, giữ kín Vua và cho địch quyền chặn', (from) => {
  const s = E.step(initial('HT', 'TC'), { kind: 'open', i: 0 })
  s.men[0].p = from
  s.men[0].n = 1
  const order = skill(s, 'HT-V:0', [0])
  expect(order.i).toBe(-1)
  expect(landings(s, order, 0)).toEqual(new Map([[0, 0]]))
  const pending = E.step(s, order)
  const blocked = act(pending, 'decree')
  expect(blocked.men[0]).toMatchObject({ p: from, n: 1, f: false })
  const allowed = act(pending, 'allow')
  expect(allowed.men[0]).toMatchObject({ p: 0, n: 2, d: 'back', f: false, known: false })
  expect(allowed.orders).toEqual([true, false])
  expect(allowed.seals).toEqual(s.seals)
  expect(allowed.cmd).toBe(s.cmd)
  expect(E.visible(allowed, 1).men[0].id).toBeNull()
  expect(
    replayArena(E, HOI_TRIEU_REVISION)
      .legal(s)
      .some((a) => a.code === 'HT-V:0'),
  ).toBe(false)
})

it('Ở ô 2 chỉ mở Kéo dây, giữ cơ hội chặn và giới hạn một lần cứu mỗi đợt', () => {
  const s = act(rescueBoard(0), 'move')
  const old = replayArena(E, HOI_TRIEU_REVISION)
  s.men[1].p = 2
  s.men[1].n = 3
  s.men[0].p = 2
  s.men[0].n = 3
  expect(old.legal(s).some((a) => a.code === 'HT-N:1')).toBe(false)
  expect(has(s, 'HT-N:3')).toBe(false)
  expect(has(s, 'HT-V:3')).toBe(false)
  const pending = cast(s, 'HT-N:1', [2])
  const blocked = act(pending, 'decree')
  expect(blocked.men[1]).toMatchObject({ p: 2, n: 2, f: true })
  expect(blocked.men[2].p).toBe(5)
  const allowed = act(pending, 'allow')
  expect(allowed.men[1]).toMatchObject({ p: 4, n: 2 })
  expect(allowed.men[2]).toMatchObject({ p: 2, n: 2, rescue: 'fresh' })
  expect(allowed.cmd).toBe(s.cmd)
  s.men[2].rescue = 'spent'
  expect(has(s, 'HT-N:1')).toBe(false)
})

it.each([
  [HOI_TRIEU_REVISION, 0],
  [HOI_TRIEU_BALANCE_REVISION, 0],
  [RULES_REVISION, 2],
] as const)('Tải lại Dẫn triều đang chờ đáp đã khai theo luật %i', (revision, enemyPosition) => {
  localStorage.clear()
  const s = scenario('ht-order')
  s.men[1].p = 2
  const arena = replayArena(E, revision)
  const order = arena.legal(s).find((a) => a.code === 'HT-V:0' && a.a[0] === 1)!
  const m: Match = { s, me: 0, bot: 'TC', history: [], difficulty: 'normal' }
  recordAction(m, order, revision)
  m.s = arena.step(s, order)
  store('duel.v1', m)
  const saved = restoreMatch()!
  expect(saved.s).toEqual(m.s)
  expect(saved.s.pendingRevision).toBe(revision)
  const allow = E.legal(saved.s).find((a) => a.kind === 'allow')!
  recordAction(saved, allow)
  saved.s = E.step(saved.s, allow)
  expect(saved.s.men[1]).toMatchObject({ p: 3, n: 2, d: 'up' })
  expect(saved.s.men[5].p).toBe(enemyPosition)
  const revisions = [{ from: 0, revision }]
  if (revision !== RULES_REVISION) revisions.push({ from: 1, revision: RULES_REVISION })
  expect(saved.recording?.[0].revisions).toEqual(revisions)
  const frame = framesFrom(saved, s.turn).at(-1)
  expect(frame?.state.men[1]).toMatchObject({ p: 3, n: 2 })
  expect(frame?.state.men[5].p).toBe(enemyPosition)
  localStorage.clear()
})

it('Chỉ Triều Vương có hai TV1 và máy tìm được nước kéo ở cả hai ghế', () => {
  expect(formsOf('HT-V').map(({ id }) => id)).toEqual(['HT-A', 'HT-B'])
  for (const id of list('HT').slice(1)) expect(formsOf(id)).toEqual([])
  const ai = createStrategists(E)
  for (const side of [0, 1] as const) {
    const s = act(rescueBoard(side), 'move')
    s.seals[opposite(side)] = 0
    const view = E.visible(s, side)
    expect(view.men[(side * 4) ^ 4].id).toBeNull()
    const a = ai.think(view, 'HT', 0.35, 'normal').action
    expect(E.legal(s)).toContainEqual(a)
    expect(ai.think(view, 'HT', 0.4, 'hard').action.code).toBe('HT-N:1')
    const king = s.men[(side * 4 + 2) ^ 4]
    king.known = king.f = true
    expect(ai.think(E.visible(s, side), 'HT', 0.35, 'normal').action.code).toBe('HT-N:1')
  }
})

it('Lưu giữa nhịp kéo và phát lại qua các mốc luật, trọng tài giữ góc nhìn riêng', () => {
  localStorage.clear()
  const start = rescueBoard(0),
    m: Match = { s: start, me: 0, bot: 'TC', history: [], difficulty: 'normal' }
  const main = E.legal(m.s).find((a) => a.kind === 'move')!
  recordAction(m, main, COMBO_REVISION)
  m.s = E.step(m.s, main)
  const rescue = skill(m.s, 'HT-N:1')
  recordAction(m, rescue)
  m.s = E.step(m.s, rescue)
  store('duel.v1', m)
  const saved = restoreMatch()!
  expect(saved.s).toEqual(m.s)
  expect(saved.s.pendingRevision).toBe(RULES_REVISION)
  const allow = E.legal(saved.s).find((a) => a.kind === 'allow')!
  recordAction(saved, allow)
  saved.s = E.step(saved.s, allow)
  const frame = framesFrom(saved, saved.s.turn).find((f) => f.fx === 'rescue')!
  expect(frame.state.men[2]).toMatchObject({ p: 2, n: 2, rescue: 'fresh' })
  expect(saved.recording?.[0].revisions).toEqual([
    { from: 0, revision: COMBO_REVISION },
    { from: 1, revision: RULES_REVISION },
  ])

  const room = create('P')
  room.seats.push({ name: 'Q' })
  room.game = start
  room.first = 0
  for (const a of [main, rescue, allow])
    apply(room, room.game.at, { op: 'play', key: E.actionKey(a) })
  for (const viewer of [-1, 0, 1] as const) {
    const battle = present(room, viewer, 'ABC', 1, 0).battle!
    const f = battle.events.flatMap((e) => e.frames).find(({ fx }) => fx === 'rescue')!
    expect(f.state.men[2]).toMatchObject({ id: 'HT-L', p: 2, rescue: 'fresh' })
    if (viewer !== 0) expect(f.state.men[0].id).toBe('')
    if (viewer !== 1) expect(f.state.men[6].id).toBe('')
  }
  localStorage.clear()
})
