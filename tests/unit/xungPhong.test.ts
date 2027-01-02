// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import type { Action, CastAction, State } from '../../src/core/model'
import { createStrategists } from '../../src/core/ai'
import catalog from '../../src/data/catalog.json'
import { replayArena } from '../../src/core/replay'
import { STORM_RECALL_REVISION } from '../../src/core/skills/types'
import { xpForms } from '../../src/core/xungPhong'
import { E, list, skillOf, type Match } from '../../src/features/duel/match'
import { createBotHandler } from '../../src/features/duel/bot'
import { framesFrom, recordAction } from '../../src/features/duel/recording'
import { captureBoard, displayBoard } from '../../src/features/replay/format'
import { scenario } from '../../studio/scenarios'

function pick(s: State, key: string, filter: (a: Action) => boolean = () => true) {
  const action = E.legal(s).find((a) => (a.code === key || a.kind === key) && filter(a))
  if (!action) throw Error(`Thiếu ${key} ở lượt ${s.turn}, ${s.phase}, quyền ${s.at}`)
  return action
}

const step = (s: State, key: string, filter?: (a: Action) => boolean) =>
  E.step(s, pick(s, key, filter))
function make() {
  const teams = [list('XP'), list('HT')]
  const ids = teams.flat()
  ;[ids[4], ids[5]] = [ids[5], ids[4]]
  return E.init(teams, ids)
}
function play(s: State, key: string, filter?: (a: Action) => boolean) {
  const actor = s.at
  let next = step(s, key, filter)
  if (next.ask === 'block') next = step(next, 'allow')
  if (next.won < 0 && actor !== next.at) next = step(next, 'pass')
  return next
}

function position(s: State, values: number[]) {
  s.men.forEach((man, i) => {
    man.p = values[i]
  })
  return s
}

function passWindow(s: State) {
  const phase = s.phase
  const turn = s.turn
  while (s.phase === phase && s.turn === turn) s = step(s, 'pass')
  return s
}

it('Mở Cầu, Lấy Đà và Tiếp Sức đưa Bá Vương tới 2 Lực trong lượt đầu', () => {
  let s = step(make(), 'open', (a) => a.i === 2)
  s = play(s, 'XP-K94:0')
  expect([s.men[1].p, s.men[5].p, s.men[1].n]).toEqual([1, 1, 0])
  s = play(s, 'XP-K94:0L')
  expect([s.men[1].p, s.men[1].n]).toEqual([1, 1])
  s = play(s, 'XP-T94:0', (a) => a.a?.[0] === 0)
  expect([s.men[0].n, s.men[3].n]).toEqual([1, 1])
  s = passWindow(s)
  s = step(s, 'move', (a) => a.i === 2 && a.n === 1)
  s = play(s, 'XP-V94:1')
  expect(s.men[0].n).toBe(2)
  expect(E.legal(s).some((a) => a.code === 'XP-V94:2')).toBe(true)
  s = passWindow(s)
  expect([s.turn, s.who, s.at]).toEqual([2, 1, 1])
})

it('Kháng Chỉ giữ địch ở gốc, Kỵ binh dùng Lộ và dựng lại đường ở lượt mình tiếp theo', () => {
  let s = step(make(), 'open', (a) => a.i === 2)
  s = step(step(s, 'XP-K94:0'), 'decree')
  expect([s.men[1].p, s.men[5].p, s.men[1].n]).toEqual([0, 0, 0])
  s = play(s, 'XP-K94:0L')
  expect([s.men[1].p, s.men[5].p, s.men[1].n]).toEqual([1, 0, 1])
  for (const lane of [2, 3]) {
    s = passWindow(s)
    s = step(s, 'move', (a) => a.i === lane && a.n === 1)
    s = passWindow(s)
  }
  expect(s.turn).toBe(3)
  s = play(s, 'XP-K94:1')
  expect([s.men[1].n, s.men[5].p]).toEqual([2, 1])
  s = play(s, 'XP-T94:0', (a) => a.a?.[0] === 0)
  expect(s.men[0].n).toBe(1)
})

it.each([2, 3])('Dồn Mép từ %s Lực chỉ hồi khi đèn L2 tắt', (stock) => {
  let s = scenario('xp-reload')
  s.men[0].n = stock
  s = play(s, 'XP-V94:2')
  expect([s.men[0].n, s.men[5].p]).toEqual([stock - 1, 4])
  s = play(s, 'XP-T94:2', (a) => a.a?.[0] === 0)
  expect(s.men[0].n).toBe(stock)
  expect(E.legal(s).some((a) => a.code === 'XP-V94:2')).toBe(stock === 2)
  if (stock === 2) {
    s = play(s, 'XP-V94:2')
    expect([s.seals[1], s.men[5].p]).toEqual([2, 0])
  }
})

it('Máy thoát vòng chuyền Lực với Nhân Vương khi thế cờ lặp trong đợt', () => {
  const teams = [['TC-V', 'XP-T', 'TC-C', 'HB1-DK'], list('HT')]
  let s = step(E.init(teams, teams.flat()), 'open')
  Object.assign(s.men[0], { f: true, known: true })
  Object.assign(s.men[1], { n: 2, f: true, known: true, d: 'back' })
  for (let i = 0; i < 2; i++) {
    s = play(s, 'XP-T94:2', (a) => a.a?.[0] === 0)
    s = play(s, 'TC-V:1', (a) => a.a?.[0] === 1)
  }
  const repeated = pick(s, 'XP-T94:2', (a) => a.a?.[0] === 0) as CastAction
  expect(s.recentCasts).toContain(E.castSignature(s, repeated))
  const view = E.visible(s, 0)
  const fallback = createStrategists(E).think(view, 'custom', 0.4, 'normal')
  const worker = createBotHandler()({
    sets: catalog,
    id: 1,
    view,
    profile: 'custom',
    effort: 0.4,
    difficulty: 'normal',
  })
  expect(worker.action).toEqual(fallback.action)
  expect(worker.action).not.toEqual(repeated)
  const after = passWindow(s)
  expect(after.phase).toBe('move')
  expect(after.recentCasts).toBeUndefined()
})

describe('Thăng Vị Xung Phong', () => {
  it.each(Object.values(xpForms))('%s cần đủ đúng dạng liền trước, Lực và quyền', (form) => {
    const s = scenario(form)
    const action = pick(s, 'promote', (a) => a.kind === 'promote' && a.form === form)
    const i = action.i!
    const short = structuredClone(s)
    short.men[i].n = 2
    expect(E.legal(short)).not.toContainEqual(action)
    const next = E.step(s, action)
    expect(next.men[i]).toMatchObject({
      id: s.men[i].id,
      form,
      p: s.men[i].p,
      f: true,
      known: true,
      n: 0,
    })
    expect(next.seals).toEqual(s.seals)
    expect(next.at).toBe(form === xpForms.emperor ? 0 : 1)
    expect(E.legal(next).some((a) => a.kind === 'promote' && a.form === form)).toBe(false)
  })

  it('Dẫn Lối kéo dài cầu đánh, Lệch Hàng mở đích cấp Lực và mất hiệu lực khi Thoái Vị', () => {
    let s = position(step(make(), 'open'), [1, 3, 2, 2, 1, 3, 1, 1])
    Object.assign(s.men[0], { form: xpForms.divine, n: 2, f: true, known: true })
    s.men[3].n = 2
    s = play(s, 'XP-THAN:2', (a) => a.a?.[0] === 1)
    expect(s.men[5].p).toBe(4)
    expect(s.men[0].n).toBe(1)
    const awaiting = step(s, 'XP-T94:2', (a) => a.a?.[0] === 0)
    s = play(s, 'XP-T94:2', (a) => a.a?.[0] === 0)
    expect(s.men[0].n).toBe(2)
    delete awaiting.men[0].form
    expect(step(awaiting, 'allow').men[0].n).toBe(1)
  })

  it.each([0, 1, 3])('Giữ cửa Thiên Đế qua tải lại và kết ván trước %s Ấn', (seals) => {
    const ready = scenario(xpForms.emperor)
    ready.seals[1] = seals
    const early = structuredClone(ready)
    delete early.mandateReady
    expect(E.legal(early).some((a) => a.kind === 'promote')).toBe(false)
    early.phase = 'post'
    early.who = early.at = 1
    const newTurn = step(step(early, 'pass'), 'pass')
    expect(newTurn.mandateReady).toBe(1)
    const broken = structuredClone(newTurn)
    broken.men[1].p = 3
    expect(E.legal(broken).some((a) => a.kind === 'promote')).toBe(false)
    const ascension = pick(
      newTurn,
      'promote',
      (a) => a.kind === 'promote' && a.form === xpForms.emperor,
    )
    const match: Match = { s: newTurn, me: 0, bot: 'LT', history: [], difficulty: 'normal' }
    recordAction(match, ascension)
    const next = E.step(newTurn, ascension)
    const saved = JSON.parse(JSON.stringify(next)) as State
    const [aim, ...other] = E.legal(saved)
    expect(other).toEqual([])
    expect(aim.code).toBe('XP-DE:0')
    expect(skillOf(aim).cost).toBe(0)
    match.s = saved
    recordAction(match, aim)
    const result = E.step(saved, aim)
    expect([result.won, result.seals[1], result.men[5].p]).toEqual([0, seals, 6])
    const frames = framesFrom(match, newTurn.turn)
    expect(frames.some((frame) => frame.detail === 'mandate')).toBe(true)
    expect(frames.at(-1)?.state).toMatchObject({ won: 0, seals: [3, seals] })
  })

  it('Tuyệt Kỹ giữ dấu sau khi nạp lại và cấp lại khi Quy Nguyên rồi lên Vô Song', () => {
    let s = scenario(xpForms.scout)
    s = play(s, 'promote', (a) => a.kind === 'promote' && a.form === xpForms.scout)
    s.men[3].n = 3
    s = play(s, 'XP-TVS:4')
    expect([s.men[0].n, s.men[3].usedUltimate, s.ult[0]]).toEqual([3, true, false])
    s.men[0].n = 1
    s.men[3].n = 3
    expect(E.legal(s).some((a) => a.code === 'XP-TVS:4')).toBe(false)
    const view = displayBoard(captureBoard(s), {
      teams: s.teams,
      lineup: s.men.map((m) => m.id),
    } as Parameters<typeof displayBoard>[1])
    expect(view.men[3].usedUltimate).toBe(true)
    s = play(s, 'reset', (a) => a.i === 3)
    expect(s.men[3].form).toBeUndefined()
    s.men[3].p = 1
    s.men[3].n = 3
    s = play(s, 'promote', (a) => a.kind === 'promote' && a.form === xpForms.scout)
    s.men[3].n = 3
    expect(E.legal(s).some((a) => a.code === 'XP-TVS:4')).toBe(true)
  })

  it('Giữ Cầu chặn đòn nhiều đích, đổi chỗ và tiêu đúng quyền của Giáo úy', () => {
    const state = scenario(xpForms.guard)
    Object.assign(state, { who: 1, at: 1 })
    Object.assign(state.men[2], { form: xpForms.guard, f: true, known: true })
    Object.assign(state.men[4], { p: 2, n: 3 })
    state.men[5].p = 2
    const attack = step(state, 'LT-V:3', (a) => a.a?.join() === '0,1')
    const fresh = step(attack, 'XP-GVS:4', (a) => a.a?.[0] === 0)
    expect(fresh.men[0].p).toBe(1)
    expect(fresh.men[1].p).toBe(2)
    expect(fresh.men[2]).toMatchObject({ p: 2, n: 0, usedUltimate: true })
    expect(fresh.ult).toEqual([false, false])
    expect(fresh.seals).toEqual([3, 3])
  })

  it.each([false, true])('Hộ Giá mang dấu Thần Uy đã dùng là %s về Vương Uy', (spent) => {
    const state = scenario(xpForms.emperor)
    Object.assign(state, { phase: 'move', cmd: 0 })
    state.men[0].p = 4
    state.men[1].p = 2
    state.men[5].p = 3
    state.ult[0] = spent
    const next = step(state, 'move')
    expect(next.men[0]).toMatchObject({ p: 0, n: 3, f: true })
    expect(next.men[0].form).toBeUndefined()
    expect(next.ult[0]).toBe(spent)
    const rebuilt = play(next, 'XP-KVS:0', (a) => a.a?.[0] === 0)
    expect(rebuilt.men[0].p).toBe(1)
    expect(E.legal(rebuilt).some((a) => a.code === 'XP-V94:4')).toBe(!spent)
  })

  it('Thần Luật cho Hộ vệ ghép đội chuyền Lực lệch một hàng ở cả hai phe', () => {
    for (const side of [0, 1] as const) {
      const home = ['XP-V', 'XP-K', 'HB1-HV', 'XP-T']
      const teams = side ? [list('HT'), home] : [home, list('HT')]
      const s = E.init(teams, teams.flat())
      Object.assign(s, { phase: 'pre', who: side, at: side, cmd: side * 4 })
      const king = side * 4,
        guard = king + 2
      Object.assign(s.men[king], { p: 1, form: xpForms.divine, f: true, known: true })
      Object.assign(s.men[guard], { p: 2, n: 1 })
      const trace: string[] = []
      const pending = step(s, 'HB1-HV:1', (a) => a.a?.[0] === king)
      const result = E.step(pending, pick(pending, 'allow'), trace)
      expect(result.men[king].n).toBe(1)
      expect(trace).toContain('Lệch Hàng')
      delete s.men[king].form
      expect(E.legal(s).some((a) => a.code === 'HB1-HV:1' && a.a[0] === king)).toBe(false)
    }
  })

  it('Bản ghi cũ và chiêu đang chờ giữ bộ luật Xung Phong trước đợt chỉnh', () => {
    const old = replayArena(E, STORM_RECALL_REVISION)
    let s = old.init(
      make().teams,
      make().men.map((m) => m.id),
    )
    s = old.step(s, old.legal(s)[0])
    const oldOrder = E.legal(s).find(
      (a): a is CastAction => a.kind === 'cast' && a.code === 'XP-V:0',
    )!
    expect(skillOf(oldOrder).name).toBe('Xé hàng')
    const pending = old.step(s, oldOrder)
    expect(E.step(pending, pick(pending, 'allow'))).toEqual(
      old.step(pending, pick(pending, 'allow')),
    )
  })
})
