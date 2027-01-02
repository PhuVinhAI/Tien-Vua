// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import type { Action, CastAction, Side, State } from '../../src/core/model'

import { RULES_REVISION } from '../../src/core/skills/types'
import { E, list } from '../../src/features/duel/match'
import { apply, create, present, rules } from '../../server/game'
const assertAction = (a: Action | undefined, label: string) => {
  if (!a) throw Error('Không có nước hợp lệ · ' + label)
  return a
}
const cast = (
  s: State,
  code: string,
  targets: number[],
  distance?: CastAction['distance'],
  engine = E,
) =>
  assertAction(
    engine
      .legal(s)
      .find((a) => a.code === code && a.a?.join() === targets.join() && a.distance === distance),
    code + ' ' + targets.join(),
  ) as CastAction
function act(s: State, kind: Action['kind'], i?: number) {
  return E.step(
    s,
    assertAction(
      E.legal(s).find((a) => a.kind === kind && (i == null || a.i === i)),
      kind,
    ),
  )
}
const resolve = (s: State, a: CastAction) => act(E.step(s, a), 'allow')
const ready = (s: State, a: CastAction) => act(resolve(s, a), 'pass')
const blocked = (s: State, a: CastAction) => act(E.step(s, a), 'decree')
const skills = (s: State, code: string, engine = E) =>
  engine.legal(s).filter((a) => a.code === code)

function setup(home: string | string[], away: string, cells: string, side: Side) {
  const team = typeof home === 'string' ? list(home) : home
  const teams = side ? [list(away), team] : [team, list(away)]
  const s = E.init(teams, teams.flat())

  const lane = (i: number) => i ^ (4 * side)
  const man = (state: State, i: number) => state.men[lane(i)]
  const aim = (state: State, code: string, ...targets: number[]) =>
    cast(state, code, targets.map(lane))
  Object.assign(s, { phase: 'pre', turn: side + 3, who: side, at: side, cmd: lane(0) })
  Array.from(cells, Number).forEach((p, i) => {
    man(s, i).p = p
  })
  return { s, lane, man, aim }
}
function pushTwo(s: State, i: number) {
  const move = act(act(s, 'pass'), 'pass')
  return E.step(
    move,
    assertAction(
      E.legal(move).find((a) => a.kind === 'move' && a.i === i && a.n === 2),
      'cú chính +2',
    ),
  )
}

for (const side of [0, 1] as const) {
  const seat = side ? 'Q' : 'P'

  it(seat + ' · Hậu cần lấy mốc về gốc và nạp cho Cung thủ', () => {
    const { s, lane, man, aim } = setup('TC', 'XP', '12023200', side)
    man(s, 0).n = 1
    Object.assign(man(s, 2), { n: 2, f: true, known: true })
    const retreat = cast(s, 'TC-V:0', [lane(3)], 2)
    expect(skills(blocked(s, retreat), 'TC-V:1')).toHaveLength(0)
    const back = ready(s, retreat)
    expect(aim(back, 'TC-V:1', 3)).toBeDefined()
    expect(skills(back, 'TC-C:3')).toHaveLength(0)
    const stocked = ready(back, aim(back, 'TC-V:1', 2))
    expect(man(stocked, 0).n).toBe(0)
    expect(man(stocked, 2).n).toBe(3)
    const rain = resolve(stocked, aim(stocked, 'TC-C:3', 4, 5))
    expect(rain.seals[1 - side]).toBe(2)
    expect(man(rain, 5).p).toBe(4)
    man(back, 3).n = 3
    expect(skills(back, 'TC-V:1').map((a) => a.a)).toEqual([[lane(2)]])
    man(back, 3).d = 'up'
    expect(skills(back, 'TC-V:1')).toHaveLength(0)
  })

  it(seat + ' · Dệt lối tách màu ở mép và giữ được quyền lên Tán Kỳ', () => {
    const { s, lane, man, aim } = setup('TS', 'XP', '01400123', side)
    man(s, 0).n = 3
    man(s, 1).n = man(s, 2).n = 2
    expect(aim(s, 'TS-X:2', 7)).toBeDefined()
    const t = ready(s, cast(s, 'TS-D:2', [lane(2)], -1))
    expect(man(t, 2)).toMatchObject({ p: 3, n: 3, d: 'back' })
    expect(skills(t, 'TS-V:4')).toHaveLength(1)
    expect(E.legal(t).some((a) => a.kind === 'promote' && a.form === 'TS-B')).toBe(true)
    expect(E.legal(t).some((a) => a.kind === 'promote' && a.form === 'TS-A')).toBe(false)
    const denied = blocked(s, cast(s, 'TS-D:2', [lane(2)], -1))
    expect(man(denied, 2)).toMatchObject({ p: 4, n: 2 })
    expect(skills(denied, 'TS-V:4')).toHaveLength(0)
    expect(aim(denied, 'TS-X:2', 7)).toBeDefined()
    expect(aim(s, 'TS-D:2', 0)).toBeDefined()
    const both = setup('TS', 'XP', '10100000', side).s
    man(both, 1).n = 2
    const forward = aim(both, 'TS-D:2', 0)
    const back = cast(both, 'TS-D:2', [lane(0)], -1)
    expect(E.actionKey(forward)).not.toBe(E.actionKey(back))
    expect(man(resolve(both, forward), 0).p).toBe(2)
    expect(man(resolve(both, back), 0).p).toBe(0)
    man(both, 1).p = 2
    expect(skills(both, 'TS-D:2').some((a) => a.distance === -1 && a.a?.[0] === lane(0))).toBe(
      false,
    )
    const cluster = setup('TS', 'XP', '10300000', side).s
    man(cluster, 0).n = 3
    expect(E.legal(cluster).some((a) => a.kind === 'promote' && a.form === 'TS-A')).toBe(true)
    expect(aim(cluster, 'TS-V:2', 1, 5)).toBeDefined()
  })

  it(seat + ' · Rút nhanh chỉ nạp Du kích khi đưa đồng minh về gốc', () => {
    const team = ['TC-V', 'TC-C', 'HB1-DK', 'LT-P']
    const { s, lane, man, aim } = setup(team, 'XP', '01020000', side)
    s.cmd = lane(4)
    const opening = pushTwo(s, lane(4))
    const rescue = aim(opening, 'HB1-DK:0', 1)
    expect(man(blocked(opening, rescue), 2).n).toBe(0)
    const far = ready(opening, aim(opening, 'HB1-DK:0', 3))
    expect(man(far, 3).p).toBe(1)
    expect(man(far, 2).n).toBe(0)
    const t = ready(opening, rescue)
    expect(man(t, 1)).toMatchObject({ p: 0, d: 'back' })
    expect(man(t, 2).n).toBe(1)
    expect(aim(t, 'TC-C:0', 4)).toBeDefined()
    const reset = act(act(t, 'reset', lane(2)), 'pass')
    expect(reset.seals[side]).toBe(2)
    expect(man(reset, 2)).toMatchObject({ n: 0, f: false })
    expect(man(ready(reset, aim(reset, 'HB1-DK:0', 3)), 2).n).toBe(0)

    const pre = act(t, 'pass')
    const enemy = act(act(pre, 'pass'), 'pass')
    const move = assertAction(
      E.legal(enemy).find((a) => a.kind === 'move' && a.n === 1),
      'cú chính +1',
    )
    const after = act(E.step(enemy, move), 'pass')
    expect(aim(after, 'HB1-DK:1', 3)).toBeDefined()
    const oneStep = { ...opening, steps: 1 }
    expect(skills(oneStep, 'HB1-DK:0')).toHaveLength(0)
  })
}

it('PvP nhận đúng hướng Dệt lối và phát lại với góc nhìn riêng của hai ghế và khán giả', () => {
  const { s } = setup('TS', 'XP', '10100000', 0)
  s.men[1].n = 2
  const room = create('P')
  room.seats.push({ name: 'Q' })
  room.first = 0
  room.game = s
  const a = cast(s, 'TS-D:2', [0], -1)
  apply(room, 0, { op: 'play', key: rules.actionKey(a) })
  expect(room.game!.ask).toBe('block')
  apply(room, 1, { op: 'play', key: rules.actionKey({ kind: 'allow' }) })
  expect(room.game!.men[0]).toMatchObject({ p: 0, n: 1, f: false })
  expect(room.tape.slice(0, 2).map((entry) => entry.before.rulesRevision)).toEqual([
    RULES_REVISION,
    RULES_REVISION,
  ])
  for (const seat of [-1, 0, 1] as const) {
    const battle = present(room, seat, 'TEST', 1, 0).battle!
    const frames = battle.events.flatMap((event) => event.frames)
    expect(frames.at(-1)!.state.men[0].p).toBe(0)
    expect(frames.at(-1)!.state.men[0].id).toBe(seat === 0 ? 'TS-V' : '')
  }
})
