// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import { skillForce, type Action, type Side, type State } from '../../src/core/model'
import { createStrategists } from '../../src/core/ai'
import { raiseField } from '../../src/core/fieldEffects'
import { canRigTide, closeTideCode, htForms, rigTide, tideLine } from '../../src/core/hoiTrieu'
import { afterFall } from '../../src/core/orders'
import { slotsOf } from '../../src/core/skills/slots'
import { branches } from '../../src/core/promotion'
import { engine as E, initial, scenario, tideScenario } from '../../studio/scenarios'
import { caption, skillOf } from '../../src/features/duel/match'
import { aimOptions, landings } from '../../src/features/duel/targeting'
import { forecastMove } from '../../src/features/duel/prompts'
import { store } from '../../src/domain/storage'
import { restoreMatch } from '../../src/features/duel/useMatch'
import { tideCases, tideFixture } from '../hoiTrieuCases'

function pick(s: State, code: string, targets?: number[], i?: number, n?: number) {
  const action = E.legal(s).find(
    (a) =>
      (a.code === code || a.kind === code || (a.kind === 'promote' && a.form === code)) &&
      (targets === undefined || a.a?.join() === targets.join()) &&
      (i === undefined || a.i === i) &&
      (n === undefined || a.n === n),
  )
  if (!action)
    throw Error('Thiếu nước ' + code + ' · ' + JSON.stringify(E.legal(s).map(E.actionKey)))
  return action
}
const play = (s: State, code: string, targets?: number[], i?: number, n?: number) =>
  E.step(s, pick(s, code, targets, i, n))
const pass = (s: State) => play(s, 'pass')
const accept = (s: State, code: string, ...targets: number[]) =>
  play(play(s, code, targets), 'allow')
const has = (s: State, code: string) =>
  E.legal(s).some((a) => a.code === code || (a.kind === 'promote' && a.form === code))
const finish = (s: State, action: Action) => {
  const frames: State[] = []
  const next = E.step(s, action, [], (beat) => frames.push(beat))
  expect(E.step(s, action)).toEqual(next)
  return next
}

it('Danh mục có đủ thế kiểm cho 46 mã, kể cả Lộ và Thiên Mệnh', () => {
  const ids = [...Object.values(E.cards), ...branches]
    .filter((unit) => unit.id.startsWith('HT-'))
    .flatMap(slotsOf)
    .map((slot) => slot.code)
  expect([...tideCases.map(([code]) => code), closeTideCode].sort()).toEqual(ids.sort())
})

for (const side of [0, 1] as const) {
  it.each(tideCases)(
    `Phe ${side} · %s · đích, vị trí, phí và cửa đáp`,
    (code, before, targets, after) => {
      const { s, i, lane, matches } = tideFixture([code, before, targets, after], side)
      const options = E.legal(s)
      const action = options.find(matches)!
      expect(action).toBeDefined()
      const card = skillOf(action)
      const need = skillForce(card, action.b)
      if (need > 0) {
        const low = structuredClone(s)
        low.men[i].n = need - 1
        expect(E.legal(low).some(matches)).toBe(false)
      }
      for (const [k, j] of action.a.entries())
        expect(aimOptions(options, action, action.a.slice(0, k)).next).toContain(j)
      expect(aimOptions(options, action, action.a).exact).toContain(action)
      const original = structuredClone(s)
      expect(caption(s, side, action)).not.toContain('undefined')
      landings(s, action, side)
      expect(s).toEqual(original)

      let next = finish(s, action)
      if (next.ask === 'block') {
        expect(next.men[i].n).toBe(s.men[i].n - card.cost)
        expect(next.at).toBe(1 - side)
        if (aCanDecree(next)) {
          const blocked = play(next, 'decree')
          expect(blocked.men.map((m) => m.p)).toEqual(s.men.map((m) => m.p))
          expect(blocked.men[i].n).toBe(s.men[i].n - card.cost)
          expect(blocked.seals[1 - side]).toBe(2)
          expect(blocked.at).toBe(side)
          if (action.tide) expect(tideLine(blocked, side)).toBeUndefined()
        }
        next = finish(next, pick(next, 'allow'))
      }
      expect(next.men.map((_, j) => next.men[lane(j)].p).join('')).toBe(after)
      expect(next.cmd).toBe(s.cmd)
      if (card.type === 'I') expect(next.men[i].f).toBe(false)
      if (card.type === 'B') expect(next.ult[side]).toBe(true)
      if (card.type === 'T' || card.type === 'K') expect(next.men[i].usedUltimate).toBe(true)
    },
  )
}
const aCanDecree = (s: State) => E.legal(s).some((a) => a.kind === 'decree')

it.each([0, 1] as const)(
  'Phe %i · Dẫn Triều giữ màu Vua và dự báo không lệch theo thân phận đích',
  (side) => {
    const s = side ? initial('TC', 'HT') : initial('HT', 'TC')
    const lane = (i: number) => i ^ (4 * side)
    Object.assign(s, { phase: 'pre', at: side, who: side, cmd: lane(2) })
    for (const [start, stop] of [
      [0, 1],
      [1, 2],
      [3, 2],
      [4, 2],
    ]) {
      s.men[lane(1)].p = start
      for (const shown of [true, false]) {
        Object.assign(s.men[lane(1)], { f: shown, known: shown, n: 1 })
        const incoming = pick(s, 'HT-V:0', [lane(1)])
        expect(incoming).toMatchObject({ i: -1, hits: [] })
        expect(landings(s, incoming, 1 - side)).toEqual(new Map([[lane(1), stop]]))
        const after = play(E.step(s, incoming), 'allow')
        expect(after.men[lane(1)]).toMatchObject({ p: stop, n: 2, f: shown })
        expect(after.men[lane(5)].p).toBe(0)
        expect(E.visible(after, (1 - side) as Side).men[lane(0)].id).toBeNull()
        expect(after.cmd).toBe(s.cmd)
      }
    }
  },
)

it('Đòn Ngược bị Bơi né vẫn tháo dây, hoặc bị Kháng Chỉ giữ phí và lần dựng', () => {
  let s = tideScenario('ht-rig')
  raiseField(s, 'flood', 1, 'own', 2)
  s = pass(accept(s, 'HT-V:2', 1, 2))
  s = pass(accept(s, 'HT-H:2', 2))
  const pending = play(s, 'HT-L:2', [6])
  expect(pending.pending?.tide).toEqual({ anchor: 1, returning: 2, mode: 'withdraw' })
  for (const result of [play(pending, 'decree'), play(pending, 'swim', undefined, 6)]) {
    expect(result.men[6].p).toBe(3)
    expect(result.men[2].n).toBe(0)
    expect(result.men[1].p).toBe(4)
    expect(tideLine(result, 0)).toBeUndefined()
    expect(canRigTide(result, 0)).toBe(false)
  }
  const saved = play(pending, 'allow')
  expect(saved.men[6]).toMatchObject({ p: 0, n: 1, f: true })
  expect(saved.seals[1]).toBe(0)
})

it('Dây đứt khi Quy Nguyên đầu dây, có thể giữ qua lên dạng tại chỗ', () => {
  let s = tideScenario('ht-rig')
  const blocked = play(play(s, 'HT-V:2', [1, 2]), 'decree')
  expect(canRigTide(blocked, 0)).toBe(true)
  s = pass(accept(s, 'HT-V:2', 1, 2))
  const reset = play(s, 'reset', undefined, 1)
  expect(tideLine(reset, 0)).toBeUndefined()
  expect(canRigTide(reset, 0)).toBe(false)
  s = pass(accept(s, 'HT-H:2', 2))
  s = play(s, htForms.diver)
  expect(tideLine(s, 0)?.returning).toBe(2)
  expect(s.men[2]).toMatchObject({ p: 2, n: 0, used: 0, form: htForms.diver })
  s = pass(s)
  s = pass(accept(s, 'HT-L-VS:0'))
  expect(s.men[2].n).toBe(1)
})

it('Từ mở màn, dàn hai đầu dây rồi ép Ấn bằng Đòn Ngược trong lượt 5', () => {
  let s = initial('HT', 'HT')
  ;[s.men[4], s.men[6]] = [s.men[6], s.men[4]]
  s = play(s, 'open', undefined, 2)
  s = pass(accept(s, 'HT-V:0', 0))
  s = accept(s, 'HT-N:0')
  s = play(pass(pass(s)), 'move', undefined, 2, 2)
  s = pass(accept(s, 'HT-H:0', 2))
  s = accept(s, 'HT-H:0L', 1)
  s = pass(pass(s))
  s = accept(s, 'HT-V:0', 6)
  s = play(pass(pass(s)), 'move', undefined, 4, 2)
  s = pass(pass(s))
  s = accept(s, 'HT-V:0', 0)
  s = play(pass(pass(s)), 'move', undefined, 2, 2)
  s = pass(pass(s))
  s = play(pass(pass(s)), 'move', undefined, 6, 2)
  s = pass(pass(s))
  expect(s).toMatchObject({ turn: 5, who: 0, cmd: 1 })
  expect(s.men.slice(0, 4).map(({ p, n }) => [p, n])).toEqual([
    [2, 2],
    [2, 1],
    [4, 1],
    [0, 0],
  ])
  s = pass(accept(s, 'HT-V:2', 1, 2))
  s = pass(accept(s, 'HT-V:1', 2))
  s = accept(s, 'HT-L:2', 6)
  expect(s.seals).toEqual([3, 2])
  expect(s.men[6]).toMatchObject({ p: 0, f: true })
  expect(s.cmd).toBe(1)
})

it.each([0, 1] as const)(
  'Phe %i · Cứu Tướng đội ghép, giữ Tuyệt Kỹ, Quy Nguyên không mở lần kéo thứ hai',
  (side) => {
    let s = tideScenario('ht-recover', side)
    const home = side * 4
    const diver = home + 2
    s.teams[side] = ['HT-V', 'HT-N', 'TC-C', 'HT-H']
    s.at = s.who = side
    Object.assign(s.men[diver], { id: 'TC-C', form: 'TC-C-VS', usedUltimate: true })
    s = play(pass(pass(s)), 'move', undefined, diver, 2)
    expect(s.men[diver]).toMatchObject({ p: 5, n: 2 })
    const pending = play(s, 'HT-N:1', [diver])
    s = play(pending, 'allow')
    expect(s.men[diver]).toMatchObject({ p: 2, n: 2, rescue: 'fresh', r: -1, usedUltimate: true })
    expect(s.cmd).toBe(afterFall(side))
    expect(tideLine(s, side)).toEqual({ anchor: home + 1, returning: diver, mode: 'rescue' })
    const reset = play(pass(s), 'reset', undefined, home + 1)
    expect(canRigTide(reset, side)).toBe(false)
  },
)

it('L2 ở 2 → 1 → 2 hồi, ở 3 → 2 → 3 giữ dấu đã dùng', () => {
  for (const first of [2, 3]) {
    let s = tideScenario('ht-rig')
    s.men[1].p = 4
    Object.assign(s.men[2], { p: 2, n: first, form: htForms.diver })
    rigTide(s, { anchor: 1, returning: 2, mode: 'withdraw' })
    s = pass(accept(s, 'HT-L-VS:2', 6))
    expect(s.men[2].n).toBe(first - 1)
    // Tiễn một Tướng ở Vực để nạp đèn trong cùng đợt.
    Object.assign(s.men[3], { p: 5, known: true, f: true })
    s = play(s, 'banish', undefined, 3)
    s = play(s, 'gift', undefined, 2)
    expect(s.men[2].n).toBe(first)
    expect(!!(s.men[2].used & 4)).toBe(first === 3)
    expect(canRigTide(s, 0)).toBe(false)
  }
})

it('Báo Đáy trước Kéo Dây giữ 2 Lực, xóa cửa Rơi và chống cứu lần hai', () => {
  let s = scenario('ht-rescue')
  s.men[2].n = 3
  s.men[6].p = 2
  s = play(s, 'move', undefined, 2, 1)
  expect(s.men[2]).toMatchObject({ p: 5, n: 3, r: 3 })
  s = pass(accept(s, 'HT-L:3', 6))
  expect(s.men[2]).toMatchObject({ p: 5, n: 2, r: -1 })
  s = accept(s, 'HT-N:1', 2)
  expect(s.men[2]).toMatchObject({ p: 2, n: 2, r: -1, rescue: 'fresh' })
  const again = structuredClone(s)
  again.at = 0
  Object.assign(again.men[2], { p: 5, fallen: true, rescue: 'spent' })
  Object.assign(again.men[1], { p: 3, n: 3, used: 0 })
  expect(has(again, 'HT-N:1')).toBe(false)
  expect(has(again, 'HT-L:3')).toBe(false)
})

it.each([0, 1] as const)(
  'Phe %i · Nước Bù, lệnh đối diện và Đóng Cửa Triều đi qua đúng hai đợt',
  (side) => {
    const lane = (i: number) => i ^ (4 * side)
    const start = tideScenario('ht-mandate', side)
    let s = accept(start, 'HT-B:2', lane(3), lane(1))
    expect(s.htSupply).toBe(1 << side)
    expect(s.men[lane(0)].n).toBe(3)
    expect(s.htMandate?.withdrawn).toBe(lane(1))
    s = pass(pass(s))
    const move = pick(s, 'move', undefined, lane(2), 2)
    expect(move.kind).toBe('move')
    if (move.kind !== 'move') return
    expect(E.mainCommand(s, move.i, move.n)).toBe(lane(6))
    expect(forecastMove(s, side, move).detail).toContain('Luật Đối Lưu')
    const alternate = play(s, 'move', undefined, lane(2), 1)
    expect(alternate.htMandate?.fallen).toBeUndefined()
    const empty = structuredClone(s)
    empty.men[lane(6)].p = 5
    expect(E.mainCommand(empty, move.i, move.n)).toBe(afterFall(side))
    s = E.step(s, move)
    expect(s.cmd).toBe(lane(6))
    expect(s.htMandate?.fallen).toBe(lane(2))
    s = pass(accept(s, 'HT-N-VS:1', lane(2)))
    const lostTarget = structuredClone(s)
    lostTarget.men[lane(6)].p = 2
    expect(has(lostTarget, htForms.emperor)).toBe(false)
    const late = { ...s, htMandate: undefined }
    expect(has(late, htForms.emperor)).toBe(false)
    const same = { ...s, htMandate: { ...s.htMandate!, withdrawn: lane(2) } }
    expect(has(same, htForms.emperor)).toBe(false)
    const ordinary = structuredClone(s)
    delete ordinary.men[lane(1)].form
    expect(has(ordinary, htForms.emperor)).toBe(false)
    const win = play(s, htForms.emperor)
    expect(win).toMatchObject({
      won: side,
      winReason: 'closeTide',
      cmd: s.cmd,
      seals: s.seals,
      at: side,
      ask: '',
    })
    expect(win.men.map((m) => m.p)).toEqual(s.men.map((m) => m.p))
    expect(win.men[lane(0)]).toMatchObject({ n: 0, form: htForms.emperor })
  },
)

it('Nước Bù không dùng lần cấp khi Vua đầy, rồi chỉ cấp một lần cùng lượt', () => {
  let s = tideScenario('ht-mandate')
  s.men[2].p = 4
  s.cmd = 3
  s = accept(s, 'HT-B:0', 3, 2)
  expect(s.htSupply).toBeUndefined()
  s = pass(pass(s))
  s = play(s, 'move', undefined, 3, 1)
  s.men[0].n = 2
  s = accept(s, 'HT-N-VS:1', 3)
  expect(s.men[0].n).toBe(3)
  expect(s.htSupply).toBe(1)
  const next = pass(pass(s))
  expect(next.htSupply).toBeUndefined()
})

it('Dẫn Triều và cú tháo dây phục hồi được khi tải ván chờ đáp', () => {
  const s = scenario('ht-order')
  const pending = play(s, 'HT-V:0', [1])
  localStorage.clear()
  store('duel.v1', { me: 0, s: pending, bot: 'TC', history: [], trace: [] })
  const restored = restoreMatch()
  expect(restored?.s.pending).toEqual(pending.pending)
  expect(play(restored!.s, 'allow').men[5].p).toBe(0)
  const rig = pass(accept(tideScenario('ht-rig'), 'HT-V:2', 1, 2))
  const feed = pass(accept(rig, 'HT-H:2', 2))
  const strike = play(feed, 'HT-L:2', [6])
  store('duel.v1', { me: 0, s: strike, bot: 'TC', history: [], trace: [] })
  expect(restoreMatch()?.s).toEqual(strike)
})

it.each([0, 1] as const)('Phe %i · AI chọn được nhịp cứu từ góc nhìn đã che', (side) => {
  const fallen = play(
    pass(pass(tideScenario('ht-recover', side))),
    'move',
    undefined,
    side * 4 + 2,
    2,
  )
  const ai = createStrategists(E)
  for (const difficulty of ['easy', 'normal', 'hard'] as const) {
    const choice = ai.think(E.visible(fallen, side), 'HT', 0.4, difficulty).action
    expect(E.legal(fallen).map(E.actionKey)).toContain(E.actionKey(choice))
    if (difficulty !== 'easy') expect(choice.code).toBe('HT-N:1')
  }
})
