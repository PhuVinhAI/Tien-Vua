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
import { isMirror, ltForms } from '../src/core/lienTran.ts'
import { tcForms } from '../src/core/thuThanh.ts'
import { closePaletteCode, tsForms } from '../src/core/tuSac.ts'
import { closeTideCode, htForms } from '../src/core/hoiTrieu.ts'
import { closeHarborCode, lhForms } from '../src/core/lamHai.ts'
import { scenario } from '../studio/scenarios.ts'
import { signalCases, signalFixture } from './tuSacCases.ts'
import { tideCases, tideFixture } from './hoiTrieuCases.ts'
import { lamHaiCases, lamHaiFixture } from './lamHaiCases.ts'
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
  promoted = branches
    .filter((f) => ['XP', 'LT', 'TC', 'TS', 'HT', 'LH'].includes(f.set) && f.skills[0].type !== 'M')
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
    }
  }
  if (s.men[s.main].p === 5) s.main = -1
  if (s.main >= 0) {
    const to = s.men[s.main].p
    const from = to - s.steps
    if (from >= 0) s.ltMain = isMirror(from, s.men[s.main ^ 4].p) ? { to, paired: true } : { to }
  }
  if (phucBao && r % 2 === 0) {
    for (const m of s.men) {
      if (m.p >= 5 || !m.id.startsWith('XP-')) continue
      const variants = formsOf(m.id).filter((f) => f.id !== xpForms.emperor)
      m.form = variants[(r >> 1) % variants.length].id
      m.f = m.known = true
      m.l = false
      m.promotedTurn = s.turn - 1
    }
  }
  if (teams.flat().some((id) => id.startsWith('TC-'))) {
    for (const [i, m] of s.men.entries()) {
      if ((m.p === 1 || m.p === 2) && m.d === 'back') m.tcRetreat = true
      if ((m.p === 2 || m.p === 3) && m.d === 'hit') m.tcPushed = true
      if (!phucBao || m.p >= 5 || !m.id.startsWith('TC-') || (i + (r >> 1)) % 3 === 0) continue
      const variants = formsOf(m.id).filter((form) => form.id !== tcForms.emperor)
      m.form = variants[(r >> 1) % variants.length].id
      m.f = m.known = true
      m.l = false
    }
    if (r % 3 === 0 && s.main >= 4 && s.ltMain && s.steps === 2) s.who = 1
  }
  if (phucBao && r % 2 === 0) {
    for (const m of s.men) {
      if (!m.id.startsWith('LT-') || m.p === 6) continue
      const variants = formsOf(m.id).filter((f) => f.id !== ltForms.emperor)
      m.form = variants[(r >> 1) % variants.length].id
      m.f = m.known = true
      m.l = false
      m.promotedTurn = s.turn - 1
    }
  }
  exercise(s, r > 1000)
}
function exercise(s: State, cap = false) {
  for (const a of legal(s)) {
    if (a.kind !== 'cast') continue
    if (cap && (coverage[a.code] || 0) > 50) continue
    const log: string[] = [],
      trace: Parameters<Recorder>[] = []
    let x = step(s, a, log, (...args) => trace.push(args))
    assert.deepEqual(step(s, a), x)
    verify(x)
    tests++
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
// Keep rare Rơi, multi-target Tuyệt Kỹ and rescue counter windows deterministic.
const lt = stock[profiles.indexOf('LT')],
  ht = stock[profiles.indexOf('HT')]
const mirrored = () => {
  const s = init([lt, ht], [...lt, ...ht])
  Object.assign(s, { phase: 'pre', at: 0, cmd: 0 })
  for (const i of [0, 1, 3, 4, 5, 7]) s.men[i].p = 2
  return s
}
const fallenArtist = mirrored()
Object.assign(fallenArtist.men[2], { p: 5, n: 3, r: 3, fallen: true, f: true, known: true })
exercise(fallenArtist)
fallenArtist.men[2].form = ltForms.painter
exercise(fallenArtist)
const promotedArtist = mirrored()
Object.assign(promotedArtist.men[2], { p: 2, form: ltForms.painter, n: 3, f: true, known: true })
promotedArtist.men[6].p = 2
exercise(promotedArtist)
const savedAlly = mirrored()
savedAlly.men[3].n = 1
Object.assign(savedAlly.men[5], { p: 4, n: 2 })
Object.assign(savedAlly.men[7], { rescue: 'fresh', f: true, known: true })
exercise(savedAlly)
const crossbow = init(
  [stock[profiles.indexOf('TC')], lt],
  [...stock[profiles.indexOf('TC')], ...lt],
)
Object.assign(crossbow, { phase: 'pre', at: 0, cmd: 2 })
for (const [i, p] of [2, 1, 1, 1, 0, 2, 3, 0].entries()) crossbow.men[i].p = p
Object.assign(crossbow.men[2], {
  form: tcForms.archer,
  n: 3,
  f: true,
  known: true,
  tcRetreat: true,
})
crossbow.men[1].tcRetreat = true
exercise(crossbow)
const mirrorReply = base(1, 1)
Object.assign(mirrorReply, { who: 1, at: 1 })
for (const i of [0, 1, 4, 5]) mirrorReply.men[i].p = 2
Object.assign(mirrorReply.men[0], { form: ltForms.holy, n: 3, f: true, known: true })
mirrorReply.men[7].n = 1
exercise(mirrorReply)
const guardReply = base(0, 1)
Object.assign(guardReply, { who: 1, at: 1 })
for (const i of [0, 1, 4, 5]) guardReply.men[i].p = 2
Object.assign(guardReply.men[2], { p: 1, form: xpForms.guard, n: 3, f: true, known: true })
guardReply.men[7].n = 2
exercise(guardReply)
for (const entry of signalCases) {
  for (const side of [0, 1] as const) {
    const { s, matches } = signalFixture(entry, side)
    assert(legal(s).some(matches), entry[0])
    exercise(s)
  }
}
for (const entry of tideCases) {
  for (const side of [0, 1] as const) {
    const { s, matches } = tideFixture(entry, side)
    assert(legal(s).some(matches), entry[0])
    exercise(s)
  }
}
for (const entry of lamHaiCases) {
  for (const side of [0, 1] as const) {
    const { s, matches } = lamHaiFixture(entry, side)
    assert(legal(s).some(matches), entry.code)
    exercise(s)
  }
}
const tide = scenario(htForms.emperor)
const ascend = legal(tide).find((a) => a.kind === 'promote' && a.form === htForms.emperor)!
assert(ascend)
const finished = step(tide, ascend)
assert.equal(finished.winReason, 'closeTide')
verify(finished)
tests++
coverage[closeTideCode] = 1
const palette = scenario(tsForms.emperor)
const enthrone = legal(palette).find((a) => a.kind === 'promote' && a.form === tsForms.emperor)!
assert(enthrone)
const victory = step(palette, enthrone)
assert.equal(victory.winReason, 'closePalette')
verify(victory)
tests++
coverage[closePaletteCode] = 1
const harbor = scenario(lhForms.emperor)
const takeHarbor = legal(harbor).find((a) => a.kind === 'promote' && a.form === lhForms.emperor)!
assert(takeHarbor)
const sealedHarbor = step(harbor, takeHarbor)
assert.equal(sealedHarbor.winReason, 'closeHarbor')
verify(sealedHarbor)
tests++
coverage[closeHarborCode] = 1
const expected = [...all, ...promoted, closePaletteCode, closeTideCode, closeHarborCode]
console.log(
  tests,
  'transitions,',
  Object.keys(coverage).length,
  'tested; missing',
  expected.filter((x) => !coverage[x]),
)
assert.equal(new Set(all).size, all.length)
assert.equal(all.filter((code) => /^(XP|LT|TC)-/.test(code)).length, 54)
assert.equal(all.filter((code) => code.startsWith('TS-')).length, 18)
assert.equal(all.filter((code) => code.startsWith('HT-')).length, 20)
assert.equal(all.filter((code) => code.startsWith('LH-')).length, 20)
assert.equal(all.filter((code) => code.startsWith('PB-')).length, 17)
assert.deepEqual(Object.keys(coverage).sort(), expected.sort())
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
s = base(2, 0)
s.men[5].p = 2
s.men[0].p = 2
s.men[1].p = 1
s.men[2].p = 1
s.men[1].tcRetreat = true
s = act(s, 'TC-C:0')
s = act(s, 'decree')
s = act(s, 'reset', (a) => a.i === 2)
s = act(s, 'pass')
assert.equal(s.men[1].tcRetreat, true)
assert(!legal(s).some((a) => a.code === 'TC-C:0'))
s = base()
s.men[1].p = s.men[5].p = 1
s.men[3].n = 0
s.men[0].used = 2
s = act(s, 'XP-T94:0', (a) => a.a?.[0] === 0)
s = act(s, 'allow')
assert.equal(s.men[0].used, 0)
s = base(1, 2)
s.men[1].n = 0
s.men[6].p = 2
s.men[0].p = 1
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
