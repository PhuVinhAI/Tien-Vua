// Optional coverage sweep, not a balance or win-rate benchmark.
import assert from 'node:assert/strict'
import { createArena } from '../src/core/engine.ts'
import { createStrategists } from '../src/core/ai.ts'
import { difficulties } from '../src/core/difficulty.ts'
import sets from '../src/data/catalog.json' with { type: 'json' }
const E = createArena(sets),
  ai = createStrategists(E)
const cards = Object.values(E.cards)
const kings = cards.filter((c) => c.king).map((c) => c.id)
const allies = cards.filter((c) => !c.king).map((c) => c.id)
const requested = process.argv[2]
assert(!requested || kings.includes(requested), 'Mã Vua không có trong kho.')
const n = allies.length
const perKing = (n * (n - 1) * (n - 2)) / 6
const selected = requested ? [requested] : kings
let checked = 0,
  decisions = 0,
  maxNodes = 0
for (const king of selected) {
  // A run for one king uses the same positions and opponents as the full sweep.
  let rosters = kings.indexOf(king) * perKing
  for (let i = 0; i < allies.length; i++)
    for (let j = i + 1; j < allies.length; j++)
      for (let k = j + 1; k < allies.length; k++) {
        const t = rosters % 2 === 0 ? 0 : 1
        const ids = [allies[k], king, allies[j], allies[i]]
        const teams = [ids, [kings[(rosters + 1) % kings.length], 'HB1-DK', 'LT-P', 'TC-L']]
        if (t) teams.reverse()
        const s = E.init(
          teams,
          teams.flatMap((team) => [team[2], team[0], team[3], team[1]]),
        )
        s.phase = rosters % 3 === 0 ? 'post' : 'pre'
        s.at = s.who = t
        s.cmd = 4 * (1 - t) + (rosters % 4)
        if (s.phase === 'post') {
          s.main = 4 * (1 - t) + 1
          s.steps = 2
        }
        s.men.forEach((u, index) => {
          u.p = [2, 3, 0, 1][index % 4]
          u.f = u.known = index % 4 === 1 || index % 4 === 3
          u.n = (index + rosters) % 3
        })
        const actions = E.legal(s).map(E.actionKey)
        const view = E.visible(s, t)
        for (const difficulty of difficulties) {
          const d = ai.think(view, 'custom', 0.4, difficulty)
          assert(
            actions.includes(E.actionKey(d.action)),
            JSON.stringify({ ids, difficulty, t, action: d.action }),
          )
          E.step(s, d.action)
          maxNodes = Math.max(maxNodes, d.nodes)
          decisions++
        }
        rosters++
        checked++
      }
}
assert.equal(checked, selected.length * perKing)
assert.equal(decisions, checked * difficulties.length)
console.log(JSON.stringify({ rosters: checked, decisions, maxNodes }))
