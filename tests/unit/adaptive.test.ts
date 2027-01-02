import { expect, it } from 'vitest'
import { createStrategists } from '../../src/core/ai.ts'
import { createArena, type State, type Action } from '../../src/core/engine.ts'
import { createBotHandler } from '../../src/features/duel/bot'
import sets from '../../src/data/catalog.json'

const E = createArena(sets)
const ai = createStrategists(E)
function position(team: string[], positions: number[], force: number[], revealed: number[]) {
  const teams = [team, ['TC-V', 'TC-S', 'LT-C', 'XP-G']]
  const s = E.init(teams, teams.flat())

  s.at = 0
  s.phase = 'pre'
  s.cmd = 2
  s.seals = [2, 0]
  s.men.forEach((m, i) => {
    m.p = positions[i] ?? 0
    m.n = force[i] ?? 0
    m.known = m.f = i >= 4 || revealed.includes(i)
  })
  return s
}
function retreat() {
  const s = position(['TC-V', 'TC-C', 'LH-T1', 'LT-P'], [2, 1, 0, 2, 4], [0, 0, 1], [0])
  s.phase = 'post'
  s.main = 4
  s.steps = 2
  return s
}
const takeAim = position(
  ['TC-V', 'XP-T', 'TC-C', 'TC-L'],
  [1, 0, 2, 3, 3, 0, 1, 1],
  [0, 0, 1],
  [0, 2],
)
takeAim.men[0].tcRetreat = true
function next(s: State, action: Action) {
  expect(E.legal(s).map(E.actionKey)).toContain(E.actionKey(action))
  return E.step(s, action)
}
function signalTeam() {
  const setup = position(['TC-V', 'TS-D', 'TS-X', 'XP-K'], [0, 2, 0, 0, 2, 0, 0, 4], [0, 0, 1], [0])
  ;[setup.men[4].id, setup.men[7].id] = [setup.men[7].id, setup.men[4].id]
  Object.assign(setup, { cmd: 4, phase: 'move' })
  return next(setup, { kind: 'move', i: 4, n: 1 })
}
const cases = [
  {
    name: 'Nhuộm Cờ đưa Xạ kỳ vào màu dấu để dùng Xuyên Sắc',
    s: signalTeam(),
    line: ['TS-D:0', 'TS-X:2'],
  },
  {
    name: 'Đổi Gác mở Tên Qua Cửa',
    s: position(['TC-V', 'TC-S', 'TC-C', 'XP-K'], [2, 1, 1, 2, 4], [], [0]),
    line: ['TC-S:0', 'TC-C:0'],
  },
  {
    name: 'Tiếp Sức trao đúng Lực cho Tên Sát Mép',
    s: takeAim,
    line: ['XP-T94:0', 'TC-C:2'],
  },
  {
    name: 'Chấm son cấp Lực để Phán quan dùng Đồng án',
    s: position(['LT-V', 'LT-H', 'TC-L', 'LT-P'], [3, 0, 0, 3, 3, 0, 0, 3], [0, 0, 0, 1], [0]),
    line: ['LT-H:0', 'LT-P:2'],
  },
  {
    name: 'Dời Phao sau cú chính mở Tên Qua Cửa',
    s: retreat(),
    line: ['LH-T1:1', 'TC-C:0'],
  },
]
for (const level of ['normal', 'hard'] as const) {
  it.each(cases)('Máy ' + level + ' · $name', ({ s, line }) => {
    const choose = (state: State) =>
      ai.think(E.visible(state, state.at), 'custom', 0.85, level).action
    const first = choose(s)
    expect(first.code).toBe(line[0])
    const firstResolved = next(next(s, first), { kind: 'allow' })
    const again = next(firstResolved, { kind: 'pass' })
    const second = choose(again)
    expect(second.code).toBe(line[1])
    expect(next(next(again, second), { kind: 'allow' }).won).toBe(0)
  })
}
it('Kháng Chỉ chặn Dời Phao làm mất Tên Qua Cửa và máy phải tính lại', () => {
  const s = retreat()
  s.seals = [1, 2]
  const pick = (v: State) => ai.think(E.visible(v, v.at), 'custom', 0.4, 'normal').action
  const opener = pick(s)
  expect(opener.code).toBe('LH-T1:1')
  const denied = next(next(s, opener), { kind: 'decree' })
  expect(denied.at).toBe(0)
  expect(E.legal(denied).map((a) => a.code)).not.toContain('TC-C:0')
  const fresh = pick(denied)
  expect(fresh.code).not.toBe('TC-C:0')
  next(denied, fresh)
})
it('Mở cơ hội dùng Tên Qua Cửa khi Vua địch còn Ấn', () => {
  const s = retreat()
  s.seals = [1, 2]
  const pick = (v: State) => ai.think(E.visible(v, v.at), 'custom', 0.4, 'normal').action
  const again = next(next(next(s, pick(s)), { kind: 'allow' }), { kind: 'pass' })
  const shot = pick(again)
  expect(shot.code).toBe('TC-C:0')
  const after = next(next(again, shot), { kind: 'allow' })
  expect(after.won).toBe(-1)
  expect(after.seals).toEqual([1, 1])
})
it('Worker và đường tính từng phần nhận đúng góc nhìn của Q, kể cả khi hai đội giống nhau', () => {
  const squad = ['PB-T1', 'TC-C', 'LT-V', 'XP-T']
  const s = E.init([squad, squad], [...squad, ...squad.slice().reverse()])
  s.phase = 'pre'
  s.at = s.who = 1
  s.cmd = 3
  s.men[6].p = 2
  const other = structuredClone(s)
  ;[other.men[0], other.men[2]] = [other.men[2], other.men[0]]
  const view = E.visible(s, 1)
  expect(view).toEqual(E.visible(other, 1))
  expect(view.men.slice(0, 4).every((u) => u.id === null)).toBe(true)
  const worker = createBotHandler()
  for (const difficulty of ['easy', 'normal', 'hard'] as const) {
    const response = worker({ view, profile: 'custom', effort: 0.4, difficulty, id: 8, sets })
    const task = ai.search(E.visible(other, 1), 'custom', 0.4, difficulty)
    let part = task.next()
    while (!part.done) part = task.next()
    expect(part.value.action).toEqual(response.action)
    next(s, response.action)
  }
})
