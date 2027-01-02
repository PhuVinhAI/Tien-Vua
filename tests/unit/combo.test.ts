// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import type { Action, CastAction, Side, State } from '../../src/core/model'

import { RULES_REVISION } from '../../src/core/skills/types'
import { E, list } from '../../src/features/duel/match'
import { relayMark, tsForms } from '../../src/core/tuSac'
import { decodeReplays, displayBoard, encodeReplays } from '../../src/features/replay/format'
import { scenario, signalScenario } from '../../studio/scenarios'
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
for (const side of [0, 1] as const) {
  const seat = side ? 'Q' : 'P'

  it(seat + ' · Hậu Cần lấy mốc cho Cung thủ và phát động Tên Sát Mép', () => {
    const { s, lane, man, aim } = setup('TC', 'XP', '22223220', side)
    man(s, 0).n = 1
    Object.assign(man(s, 2), { n: 1, f: true, known: true })
    const retreat = cast(s, 'TC-V:0', [lane(2)], 1)
    expect(skills(blocked(s, retreat), 'TC-V:1')).toHaveLength(0)
    const back = ready(s, retreat)
    expect(aim(back, 'TC-V:1', 2)).toBeDefined()
    expect(skills(back, 'TC-C:3')).toHaveLength(0)
    const stocked = ready(back, aim(back, 'TC-V:1', 2))
    expect(man(stocked, 0).n).toBe(1)
    expect(man(stocked, 2).n).toBe(2)
    const arrow = resolve(stocked, aim(stocked, 'TC-C:2', 2))
    expect(man(arrow, 6).p).toBe(4)
    expect(man(arrow, 2).n).toBe(1)
    delete man(back, 2).tcRetreat
    expect(skills(back, 'TC-V:1')).toHaveLength(0)
  })
}

it.each([0, 1] as const)(
  'PvP phe %i · dấu kín theo từng nhịp, công khai sau khi lộ và giữ trong tệp replay',
  (side) => {
    const s = signalScenario('ts-recover', side)
    const home = side * 4
    const foe = 4 - home
    s.phase = 'move'
    s.men[home + 3].p = 3
    const room = create('P')
    room.seats.push({ name: 'Q' })
    room.first = 0
    room.game = s
    const move = rules.legal(s).find((a) => a.kind === 'move' && a.n === 1)!
    apply(room, side, { op: 'play', key: rules.actionKey(move) })
    const mark = { lane: foe, position: 2 }
    const board = (viewer: -1 | Side) => present(room, viewer, 'TEST', 1, 0).battle!
    for (const viewer of [-1, 0, 1] as const) {
      const battle = board(viewer)
      expect(relayMark(battle.s, side)).toEqual(viewer === side ? mark : undefined)
      expect(
        battle.events.flatMap((e) => e.frames).every((f) => !f.text.includes('Dấu chuyền')),
      ).toBe(true)
    }
    const a = cast(room.game, 'TS-V:2', [home + 3, foe + 2], undefined, rules)
    apply(room, side, { op: 'play', key: rules.actionKey(a) })
    expect(room.game.ask).toBe('block')
    for (const viewer of [-1, 0, 1] as const) {
      const battle = board(viewer)
      expect(battle.s.pending).toMatchObject({ code: 'TS-V:2', relay: mark })
      expect(relayMark(battle.s, side)).toBeUndefined()
      for (const f of battle.events.flatMap((e) => e.frames)) {
        if (viewer !== side && !f.state.men[home].f) {
          expect(relayMark(f.state, side)).toBeUndefined()
          expect(f.state.men[home].id).toBe('')
        }
      }
    }
    apply(room, (1 - side) as Side, { op: 'play', key: rules.actionKey({ kind: 'allow' }) })
    expect(room.game.men[foe + 2].p).toBe(5)
    expect(room.tape.every((entry) => entry.before.rulesRevision === RULES_REVISION)).toBe(true)
    apply(room, (1 - side) as Side, { op: 'resign' })
    expect(board(-1).replay).toBeUndefined()
    const archive = decodeReplays(encodeReplays([board(side).replay!]))[0]
    const markBeat = archive.beats.find((b) => b.board.tsMarks?.[side])
    expect(markBeat).toBeDefined()
    const saved = displayBoard(markBeat!.board, archive)
    expect(relayMark(saved, side)).toEqual(mark)
    expect(relayMark(E.visible(saved, (1 - side) as Side), side)).toBeUndefined()
  },
)

it('PvP xuất chiến thắng Khép Phổ với số Ấn, lệnh và vị trí trước lúc lên', () => {
  const s = scenario(tsForms.emperor)
  const room = create('P')
  room.seats.push({ name: 'Q' })
  room.first = 0
  room.game = s
  const a = rules.legal(s).find((v) => v.kind === 'promote' && v.form === tsForms.emperor)!
  apply(room, 0, { op: 'play', key: rules.actionKey(a) })
  for (const viewer of [-1, 0, 1] as const) {
    const battle = present(room, viewer, 'TEST', 1, 0).battle!
    expect(battle.outcome).toContain('Khép Phổ')
    expect(battle.s).toMatchObject({
      won: 0,
      winReason: 'closePalette',
      cmd: s.cmd,
      seals: s.seals,
    })
    expect(battle.s.men.map((m) => m.p)).toEqual(s.men.map((m) => m.p))
    expect(battle.events.flatMap((e) => e.frames).some((f) => f.detail === 'mandate')).toBe(true)
    if (viewer === -1) expect(battle.replay).toBeUndefined()
    else {
      const archive = decodeReplays(encodeReplays([battle.replay!]))[0]
      expect(archive.beats.at(-1)?.board).toMatchObject({ won: 0, winReason: 'closePalette' })
    }
  }
})
