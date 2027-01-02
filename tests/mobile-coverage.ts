import assert from 'node:assert/strict'
import { CHOOSE_P, CHOOSE_Q } from '../src/core/orders.ts'
import books from '../src/data/catalog.json' with { type: 'json' }
import {
  createArena,
  type State,
  type Action,
  type Recorder,
  type Man,
} from '../src/core/engine.ts'
import { createStrategists } from '../src/core/ai.ts'
import { profiles } from '../src/core/strategies.ts'
import { raiseField, spendSwim } from '../src/core/fieldEffects.ts'
import { slotsOf } from '../src/core/skills/slots.ts'
import { branches, formsOf } from '../src/core/promotion.ts'
import { xpForms } from '../src/core/xungPhong.ts'
const E = createArena(books)
const B = createStrategists(E)
const { init, legal, step, visible, cards } = E
const stock = profiles.map((id) =>
  books.find((c) => c.kind === 'deck' && c.id === id)!.members.map((u) => u.id),
)
let seed = 935,
  rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
const roll = (n: number) => Math.floor(rand() * n),
  pick = <T>(a: T[]) => a[roll(a.length)],
  shuffle = <T>(a: T[]) => {
    let b = a.slice()
    for (let j = b.length - 1; j > 0; j--) {
      const k = roll(j + 1)
      ;[b[k], b[j]] = [b[j], b[k]]
    }
    return b
  }
const officers = Object.keys(cards).filter((id) => !cards[id].king)
const priorStock = stock.filter(([king]) => !/^(LH|PB)-/.test(king))
const priorOfficers = officers.filter((id) => !/^(LH|PB)-/.test(id))
const beforeStormStock = stock.filter(([king]) => king !== 'PB-V')
const beforeStormOfficers = officers.filter((id) => !id.startsWith('PB-'))
const armies = (rosters: string[][], available: string[]) =>
  shuffle([pick(rosters)[0], ...shuffle(available).slice(0, 3)])
const coverage: Record<string, number> = {},
  all = Object.values(cards)
    .flatMap(slotsOf)
    .map((slot) => slot.code),
  promotedXp = branches
    .filter((f) => f.set === 'XP' && f.id !== xpForms.emperor)
    .flatMap(slotsOf)
    .map((slot) => slot.code)
let tests = 0
function verify(s: State) {
  if (s.won < 0) assert(legal(s).length)
  for (const m of s.men) {
    assert(m.p <= 6 && m.p >= 0 && m.n >= 0 && m.n <= 3)
    if (m.p === 6) assert(m.n === 0)
    assert(!m.f || m.known)
  }
  assert(s.seals.every((n) => n >= 0 && n <= 3))
}
// Keep both earlier samples, then add Phục Bão and mixed teams in storm and water.
for (let r = 0; r < 21000; r++) {
  const expanded = r >= 7000
  const phucBao = r >= 14000
  const rosters = phucBao ? stock : expanded ? beforeStormStock : priorStock,
    available = phucBao ? officers : expanded ? beforeStormOfficers : priorOfficers,
    teams = [armies(rosters, available), armies(rosters, available)],
    s = init(teams, teams.flat())
  s.at = 0
  s.phase = 'post'
  s.main = (r % 2 ? 4 : 0) + roll(4)
  s.steps = 1 + roll(2)
  for (const m of s.men) {
    if (rand() < 0.14 && !cards[m.id].king) {
      m.p = 5
      m.r = 3
      m.fallen = true
      m.known = m.f = true
    } else m.p = roll(5)
    m.n = rand() < 0.55 ? 3 : roll(3)
    if (m.p < 5) m.f = m.known = rand() < 0.45
    m.l = m.f && m.p < 5
    m.d = pick<Man['d']>(['back', 'hit', 'swap'])
    if (m.p === 2 && !cards[m.id].king && r % 3 === 0) {
      m.rescue = 'fresh'
      m.f = m.known = true
      m.d = ''
      m.l = false
    }
  }
  if (expanded && r % 3 === 0 && teams.flat().some((id) => /^(LH|PB)-/.test(id))) {
    for (const side of [0, 1] as const) {
      const lanes = E.indices[side].filter((i) => s.men[i].p < 5)
      if (!lanes.length) continue
      raiseField(s, 'flood', side, 'own', 2)
      const swimmer = lanes[r % lanes.length]
      spendSwim(s, swimmer)
      s.men[swimmer].swam = true
    }
  }
  if (phucBao) {
    s.men[s.main].d = 'pushed'
    if (r % 5 === 0) {
      s.weather = 'storm'
      s.storm = { owner: 0, remaining: 3, pulled: 0 }
      s.stormCalls = 1
    }
  }
  if (s.men[s.main].p === 5) s.main = -1
  if (phucBao && s.xpRules && r % 2 === 0) {
    for (const m of s.men) {
      if (m.p >= 5 || !m.id.startsWith('XP-')) continue
      const variants = formsOf(m.id).filter((f) => f.id !== xpForms.emperor)
      m.form = variants[(r >> 1) % variants.length].id
      m.f = m.known = true
      m.l = false
      m.promotedTurn = s.turn - 1
    }
  }
  for (const a of legal(s)) {
    if (a.kind !== 'cast') continue
    if ((coverage[a.code] || 0) > 50 && r > 1000) continue
    const log: string[] = [],
      trace: Parameters<Recorder>[] = []
    let x = step(s, a, log, (...args) => trace.push(args))
    assert.deepEqual(step(s, a), x)
    verify(x)
    tests++
    if (x.ask === 'fork') x = step(x, pick(legal(x)))
    if (x.ask === 'block') {
      for (const b of legal(x)) {
        let y = step(x, b, log, (...args) => trace.push(args))
        verify(y)
        tests++
        assert.deepEqual(step(x, b), y)
        if (b.kind === 'cast') coverage[b.code] = (coverage[b.code] || 0) + 1
      }
    }
    coverage[a.code] = (coverage[a.code] || 0) + 1
  }
}
console.log(
  tests,
  'transitions,',
  Object.keys(coverage).length,
  'tested; missing',
  [...all, ...promotedXp].filter((x) => !coverage[x]),
)
assert.equal(new Set(all).size, all.length)
// Retain the original 70 and require every newly registered skill as well.
assert.equal(all.filter((code) => /^(XP|LT|TC|HB1)-/.test(code)).length, 70)
assert.equal(all.filter((code) => code.startsWith('TS-')).length, 17)
assert.equal(all.filter((code) => code.startsWith('HT-')).length, 17)
assert.equal(all.filter((code) => code.startsWith('LH-')).length, 17)
assert.equal(all.filter((code) => code.startsWith('PB-')).length, 17)
assert.deepEqual(Object.keys(coverage).sort(), [...all, ...promotedXp].sort())
function base(i = 0, j = 1) {
  let a = [stock[i], stock[j]],
    s = init(a, a.flat())
  s.phase = 'pre'
  s.at = 0
  return s
}
function act(s: State, code: string, fn: (a: Action) => boolean = () => true) {
  const a = legal(s).find((a) => (a.code === code || a.kind === code) && fn(a))
  assert(a, code)
  return step(s, a)
}
let s = base()
s.seals[1] = 1
s.men[4].p = 4
s.phase = 'move'
s.cmd = 4
s = act(s, 'move')
assert.equal(s.seals[1], 0)
assert.equal(s.won, -1)
assert.equal(s.cmd, CHOOSE_P)
assert.equal(s.main, -1)
assert.equal(s.men[4].p, 0)
s.phase = 'move'
s.men[4].p = 4
s.cmd = 4
s = act(s, 'move')
assert.equal(s.won, 0)
s = base()
delete s.xpRules
s.men[0].n = 3
s.men[0].p = s.men[1].p = s.men[4].p = s.men[5].p = 3
s = act(s, 'XP-V:4')
assert.equal(s.ask, '')
assert.equal(s.ult[0], true)
assert.equal(s.men[4].p, 0)
assert.equal(s.men[5].p, 5)
s = act(s, 'pass')
s = act(s, 'reset', (a) => a.i === 0)
assert(!s.ult[0] && !s.men[0].f && s.men[0].known)
s = base(0, 2)
delete s.xpRules
s.men[4].p = 4
s.men[0].n = 3
s = act(s, 'XP-V:3')
s = act(s, 'TC-L:0')
assert.equal(s.at, 0)
assert.equal(s.men[4].p, 4)
assert.equal(s.men[0].n, 0)
assert(s.men[0].f && s.men[5].f && s.men[5].n === 1)
s = base(1, 2)
s.men[3].n = 3
s.men[3].p = 5
s.men[3].f = s.men[3].known = true
s = act(s, 'LT-P:3')
s = act(s, 'decree')
assert.equal(s.ask, 'gift')
assert.equal(s.men[3].p, 6)
assert.equal(s.men[3].n, 0)
s = act(s, 'gift')
assert.equal(s.at, 0)
assert.equal(s.men[0].n, 1)
s = base(2, 0)
s.men[5].p = 2
s.men[1].d = 'back'
s = act(s, 'TC-C:0')
s = act(s, 'decree')
s = act(s, 'reset', (a) => a.i === 2)
s = act(s, 'pass')
assert(legal(s).some((a) => a.code === 'TC-C:0'))
s = base()
s.men[1].p = s.men[5].p = 1
s.men[3].n = 0
s.men[0].used = 2
s = act(s, 'XP-T94:0', (a) => a.a?.[0] === 0)
s = act(s, 'allow')
assert.equal(s.men[0].used, 0)
s = base(1, 2)
s.men[1].n = 0
s = act(s, 'LT-C:0', (a) => a.a?.[0] === 2)
s = act(s, 'allow')
s = act(s, 'pass')
assert(legal(s).some((a) => a.code === 'LT-C:0L'))
for (let p = 0; p < profiles.length; p++) {
  const a = base(p, 1),
    b = base(p, 1)
  ;[b.men[4], b.men[7]] = [b.men[7], b.men[4]]
  assert.deepEqual(visible(a, 0), visible(b, 0))
  assert.equal(B.worlds(visible(a, 0), 0).length, 24)
  const profile = profiles[p]
  a.phase = 'move'
  a.cmd = CHOOSE_Q
  a.seals[1] = 0
  a.men[4].p = 4
  a.men[4].known = a.men[4].f = true
  const r = B.think(visible(a, 0), profile, 0.45)
  assert.equal(step(a, r.action).won, 0)
}
console.log(
  'PASS: final seal, gate, VU, QN, event reuse, interruption, refresh, reveal, reward, secrecy, mate',
)
