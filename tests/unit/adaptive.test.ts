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
  delete s.xpRules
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
  const s = position(['TC-V', 'TC-C', 'HB1-DK', 'LT-P'], [0, 0, 0, 2, 4], [], [0])
  s.phase = 'post'
  s.main = 4
  s.steps = 2
  return s
}
function next(s: State, action: Action) {
  expect(E.legal(s).map(E.actionKey)).toContain(E.actionKey(action))
  return E.step(s, action)
}
const cases = [
  {
    name: 'Dựng cờ nối ba ô hồng để tung Tam kỳ',
    s: position(['TC-V', 'HB1-CK', 'TC-L', 'XP-K'], [3, 0, 1, 0, 3], [0, 2], [0, 2, 3]),
    line: ['HB1-CK:0', 'HB1-CK:3'],
  },
  {
    name: 'Dụ binh tạo cặp địch cho Đánh tạt',
    s: position(['XP-V', 'HB1-QS', 'TC-L', 'XP-K'], [0, 0, 0, 0, 3, 2], [2], [0]),
    line: ['HB1-QS:0', 'XP-V:2'],
  },
  {
    name: 'Nghênh cứu mở Tên đáp',
    s: position(['TC-V', 'HB1-HV', 'TC-C', 'XP-K'], [0, 0, 0, 2, 4], [], [0]),
    line: ['HB1-HV:0', 'TC-C:0'],
  },
  {
    name: 'Dẫn quân trao đúng Lực cho Tên dài',
    s: position(['TC-V', 'XP-T', 'TC-C', 'TC-L'], [0, 0, 2, 0, 3, 0, 1], [0, 0, 1], [0, 2]),
    line: ['XP-T:0', 'TC-C:2'],
  },
  {
    name: 'Chấm son tạo hàng cho Vương Lệnh Song kích',
    s: position(['LT-V', 'LT-H', 'TC-L', 'XP-K'], [0, 1, 0, 0, 4], [], []),
    line: ['LT-H:0', 'LT-V:0'],
  },
  {
    name: 'Rút nhanh sau cú chính hai bước mở Tên đáp',
    s: retreat(),
    line: ['HB1-DK:0', 'TC-C:0'],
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
it('Kháng Chỉ chặn Rút nhanh làm mất Tên đáp và máy phải tính lại', () => {
  const s = retreat()
  s.seals = [1, 2]
  const pick = (v: State) => ai.think(E.visible(v, v.at), 'custom', 0.4, 'normal').action
  const opener = pick(s)
  expect(opener.code).toBe('HB1-DK:0')
  const denied = next(next(s, opener), { kind: 'decree' })
  expect(denied.at).toBe(0)
  expect(E.legal(denied).map((a) => a.code)).not.toContain('TC-C:0')
  const fresh = pick(denied)
  expect(fresh.code).not.toBe('TC-C:0')
  next(denied, fresh)
})
it('Mở cơ hội dùng Tên đáp khi Vua địch còn Ấn', () => {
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
  const squad = ['HB1-HV', 'TC-C', 'LT-V', 'XP-T']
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
