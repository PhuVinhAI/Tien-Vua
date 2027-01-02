// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import type { Action, CastAction, Side, State } from '../../src/core/model'
import { replayArena } from '../../src/core/replay'
import { COMBO_REVISION, RULES_REVISION, TU_SAC_REVISION } from '../../src/core/skills/types'
import { E, list, type Match } from '../../src/features/duel/match'
import { framesFrom, recordAction } from '../../src/features/duel/recording'
import { restoreMatch } from '../../src/features/duel/useMatch'
import { store } from '../../src/domain/storage'
import { apply, create, present, rules } from '../../server/game'

const old = replayArena(E, TU_SAC_REVISION)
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
  delete s.xpRules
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
  it(seat + ' · Chạy đà chỉ nạp khi đến hàng có đồng minh', () => {
    const { s, lane, man, aim } = setup('XP', 'LT', '00030000', side)
    s.cmd = lane(4)
    const opening = pushTwo(s, lane(4))
    const first = aim(opening, 'XP-K:0', 4)
    expect(skills(blocked(opening, first), 'XP-K:1')).toHaveLength(0)
    const follow = ready(opening, first)
    const charge = aim(follow, 'XP-K:1', 4)
    const t = ready(follow, charge)
    expect(man(t, 1)).toMatchObject({ p: 3, n: 2 })
    expect(man(old.step(old.step(follow, charge), { kind: 'allow' }), 1).n).toBe(1)
    expect(man(blocked(follow, charge), 1)).toMatchObject({ p: 0, n: 1 })
    const hit = resolve(t, aim(t, 'XP-K:2', 4))
    expect(hit.seals[1 - side]).toBe(2)
    expect(hit.ult).toEqual([false, false])
    man(follow, 3).p = 2
    const lone = ready(follow, aim(follow, 'XP-K:1', 4))
    expect(man(lone, 1)).toMatchObject({ p: 3, n: 1 })
    expect(skills(lone, 'XP-K:2')).toHaveLength(0)
  })

  it(seat + ' · Xử án giữ hàng cho Đồng án và Thiên kính', () => {
    const { s, lane, man, aim } = setup('LT', 'XP', '20002200', side)
    man(s, 0).n = 3
    man(s, 3).n = 2
    man(s, 4).n = 1
    const revealed = ready(s, aim(s, 'LT-P:1', 4, 5))
    const action = aim(revealed, 'LT-P:0', 4)
    expect(action.a).toEqual([lane(4)])
    const kept = ready(revealed, action)
    expect(man(kept, 4)).toMatchObject({ p: 2, f: true })
    expect(man(kept, 5)).toMatchObject({ p: 2, f: false })
    expect(man(kept, 3).n).toBe(2)
    const judgment = resolve(kept, aim(kept, 'LT-P:2', 4, 5))
    expect([man(judgment, 4).p, man(judgment, 5).p]).toEqual([3, 3])
    const mirrors = E.step(kept, aim(kept, 'LT-V:4', 4, 5))
    expect(mirrors.seals[1 - side]).toBe(2)
    expect(man(mirrors, 5).p).toBe(5)
    const denied = blocked(revealed, action)
    expect(man(denied, 3)).toMatchObject({ n: 1, l: false })
    expect(skills(denied, 'LT-P:2')).toHaveLength(0)
    man(revealed, 5).p = 3
    expect(skills(revealed, 'LT-P:0').some((a) => a.a?.includes(lane(4)))).toBe(false)
    man(revealed, 5).p = 2
    man(revealed, 3).n = 3
    Object.assign(man(revealed, 4), { f: true, known: true })
    expect(skills(revealed, 'LT-P:0').some((a) => a.a?.includes(lane(4)))).toBe(false)
    expect(aim(revealed, 'LT-P:0', 5)).toBeDefined()
  })

  it(seat + ' · Hậu cần lấy mốc về gốc và nạp cho Cung thủ', () => {
    const { s, lane, man, aim } = setup('TC', 'XP', '12023200', side)
    man(s, 0).n = 1
    Object.assign(man(s, 2), { n: 2, f: true, known: true })
    const retreat = cast(s, 'TC-V:0', [lane(3)], 2)
    expect(skills(blocked(s, retreat), 'TC-V:1')).toHaveLength(0)
    const back = ready(s, retreat)
    expect(skills(back, 'TC-V:1', old).map((a) => a.a)).toEqual([[lane(3)]])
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
    expect(E.actionKey(forward)).toBe(
      old.actionKey(cast(both, 'TS-D:2', [lane(0)], undefined, old)),
    )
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
    expect(man(old.step(old.step(opening, rescue), { kind: 'allow' }), 2).n).toBe(0)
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

it.each([COMBO_REVISION, RULES_REVISION])(
  'Một Xử án luật 86 đang chờ đáp giữ hai đích khi phát tiếp theo luật %i',
  (revision) => {
    localStorage.clear()
    const { s } = setup('LT', 'XP', '20002200', 0)
    Object.assign(s.men[3], { f: true, known: true, l: true, n: 1 })
    const a = cast(s, 'LT-P:0', [4, 5], undefined, old)
    const match: Match = { s, bot: 'XP', me: 0, history: [], difficulty: 'normal' }
    recordAction(match, a, TU_SAC_REVISION)
    match.s = old.step(s, a)
    expect(match.s.pendingRevision).toBeUndefined()
    store('duel.v1', match)
    const restored = restoreMatch()!
    const allow = assertAction(
      E.legal(restored.s).find((move) => move.kind === 'allow'),
      'Cho qua',
    )
    recordAction(restored, allow, revision)
    restored.s = replayArena(E, revision).step(restored.s, allow)
    expect(restored.s.men[5].p).toBe(3)
    expect(restored.recording![0].revisions).toEqual([
      { from: 0, revision: TU_SAC_REVISION },
      { from: 1, revision },
    ])
    expect(framesFrom(restored, s.turn, 1).at(-1)!.state.men[5].p).toBe(3)
    const modern = E.step(s, cast(s, 'LT-P:0', [4]))
    expect(modern.pendingRevision).toBe(RULES_REVISION)
    expect(act(JSON.parse(JSON.stringify(modern)), 'allow').men[5].p).toBe(2)
    localStorage.clear()
  },
)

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
  expect(room.tape.slice(0, 2).map((entry) => entry.revision)).toEqual([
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
