// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { apply, create, present, rules } from '../../server/game'
import { registerRules, skillRules } from '../../src/core/skills'
import { slotsOf } from '../../src/core/skills/slots'
import { RULES_REVISION } from '../../src/core/skills/types'
import type { Action, State } from '../../src/core/model'
import { allBranches, qualifies } from '../../src/core/promotion'
import { legacyXp } from '../../src/core/xungPhong'
import { replayArena } from '../../src/core/replay'
import { E, list, skillOf, type Match } from '../../src/features/duel/match'
import { framesFrom, recordAction } from '../../src/features/duel/recording'
import { landings } from '../../src/features/duel/targeting'

it('every printed skill has one rule, including Lộ and all promoted forms', () => {
  const ids = [...Object.values(E.cards), ...allBranches, ...legacyXp]
    .flatMap(slotsOf)
    .map((s) => s.code)
  expect(ids.sort()).toEqual(Object.keys(skillRules).sort())
  const duplicate = { 'XP-B:3': skillRules['XP-B:3'] }
  expect(() => registerRules([duplicate, duplicate])).toThrow(/trùng/)
})

// Hold P at 0123 with full king force while varying Q's four positions.
function setup(row: string) {
  const teams = [list('XP'), list('XP')]
  const s = E.init(teams, teams.flat())
  delete s.xpRules
  s.phase = 'pre'
  s.cmd = 0
  s.at = s.who = 0
  s.men.forEach((m, i) =>
    Object.assign(m, { p: Number(('0123' + row)[i]), n: i ? 1 : 3, f: true, known: true }),
  )
  return s
}
function ready(row = '1105') {
  const s = setup(row)
  s.men[0].form = 'XP-B'
  s.men[7].fallen = true
  return s
}
function choose(s: State, code: string, ids?: number[]): Action {
  const a = E.legal(s).find(
    (v) =>
      (v.code === code || v.kind === code || (v.kind === 'promote' && v.form === code)) &&
      (!ids || v.a?.join() === ids.join()),
  )
  if (!a) throw Error('Missing ' + code)
  return a
}
const cells = (s: State) =>
  s.men
    .slice(4)
    .map((x) => x.p)
    .join('')
function unopposed(s: State, a: Action) {
  let t = E.step(s, a)
  if (t.ask === 'block') t = E.step(t, choose(t, 'allow'))
  if (t.at === 1 && !t.ask && t.won < 0) t = E.step(t, choose(t, 'pass'))
  return t
}
describe('Dư chấn · XP-B:3', () => {
  it.each([
    ['1105', '3305'],
    ['1115', '4445'],
    ['2225', '0555'],
    ['3305', '0505'],
  ])('freezes row size at declaration · %s', (row, result) => {
    const s = ready(row)
    const a = choose(s, 'XP-B:3')
    const description = skillOf(a)
    expect(description.cost).toBe(2)
    expect(description.text).toContain('số địch trong hàng lúc khai')
    expect(description.brief).not.toContain('cộng 1')
    const next = unopposed(s, a)
    expect(cells(next)).toBe(result)
    expect(next.men[0].n).toBe(1)
    expect(cells(s)).toBe(row)
  })
  it('allows counterplay and predicts exactly two steps for a pair', () => {
    const s = ready()
    const a = choose(s, 'XP-B:3')
    expect([...landings(s, a, 0)]).toEqual([
      [4, 3],
      [5, 3],
    ])
    const waiting = E.step(s, a)
    expect(waiting.ask).toBe('block')
    const denied = E.step(waiting, choose(waiting, 'decree'))
    expect(denied.seals).toEqual([3, 2])
    expect(cells(denied)).toBe('1105')
    expect(denied.men[0].n).toBe(1)
  })
  it('requires a fresh fall, a surviving row and the full L3 threshold', () => {
    for (const alter of [
      (s: State) => (s.men[0].n = 2),
      (s: State) => (s.men[7].fallen = false),
      (s: State) => (s.men[7].p = 6),
      (s: State) => (s.men[4].p = 2),
    ]) {
      const s = ready()
      alter(s)
      expect(E.legal(s).some((x) => x.code === 'XP-B:3')).toBe(false)
    }
  })
  it('preserves all 30 routes while reducing triple crossings in the 625 layouts', () => {
    let eligible = 0,
      links = 0,
      triples = 0
    for (let n = 0; n < 625; n++) {
      const s = setup(n.toString(5).padStart(4, '0'))
      if (!qualifies('XP-B', 0, { p: s.men.map((m) => m.p), main: -1, steps: 0, seals: s.seals }))
        continue
      eligible++
      const start = unopposed(s, choose(s, 'XP-B'))
      let linked = false,
        triple = false
      for (const a of E.legal(start).filter((a) => a.code === 'XP-B:0')) {
        const t = unopposed(start, a)
        for (const b of E.legal(t).filter((a) => a.code === 'XP-B:1')) {
          const u = unopposed(t, b)
          for (const c of E.legal(u).filter((a) => a.code === 'XP-B:3')) {
            linked = true
            const v = unopposed(u, c)
            const crossed = v.men.slice(4).filter((m) => m.p >= 5).length + 3 - v.seals[1]
            if (crossed >= 3) triple = true
          }
        }
      }
      if (linked) links++
      if (triple) triples++
    }
    expect({ eligible, links, triples }).toEqual({ eligible: 412, links: 30, triples: 12 })
  })
  it('plays old and current local records with their original movement', () => {
    for (const historical of [false, true]) {
      const m: Match = { me: 0, bot: 'XP', difficulty: 'normal', history: [], s: ready() }
      const engine = historical ? replayArena(E) : E
      for (const code of ['XP-B:3', 'allow']) {
        const a = choose(m.s, code)
        recordAction(m, a)
        m.s = engine.step(m.s, a)
      }
      const record = m.recording![0]
      if (historical) delete record.revisions
      const expected = historical ? '4405' : '3305'
      expect(cells(m.s)).toBe(expected)
      // Append a new action to the same turn, preserving the two existing keys.
      const pass = choose(m.s, 'pass')
      recordAction(m, pass)
      expect(record.revisions?.at(-1)).toEqual({
        from: historical ? 2 : 0,
        revision: RULES_REVISION,
      })
      for (const offset of [0, 1, 2])
        expect(cells(framesFrom(m, 1, offset).at(-1)!.state)).toBe(expected)
    }
  })
  it('shares rules with the referee and supports old spectator events', () => {
    const r = create('P')
    r.seats.push({ name: 'Q' })
    r.game = ready()
    r.first = 0
    for (const code of ['XP-B:3', 'allow']) {
      const s = r.game
      apply(r, s.at, { op: 'play', key: rules.actionKey(choose(s, code)) })
    }
    expect(cells(r.game)).toBe('3305')
    const shown = () =>
      present(r, -1, 'ABC', 1, 0)
        .battle!.events.find((e) => e.id === 2)!
        .frames.at(-1)!
        .state.men.slice(4)
        .map((x) => x.p)
        .join('')
    expect(shown()).toBe('3305')
    for (const entry of r.tape) entry.revision = 85
    expect(shown()).toBe('3305')
    for (const entry of r.tape) delete entry.revision
    expect(shown()).toBe('4405')
    expect(cells(r.game)).toBe('3305')
  })
})
