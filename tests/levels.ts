/**
 * Reproducible league for comparing difficulty on every pair of starting decks.
 * Keep both positions constant and swap only the bots' difficulty.
 */
import assert from 'node:assert/strict'
import { createArena } from '../src/core/engine.ts'
import { createStrategists } from '../src/core/ai.ts'
import { profiles } from '../src/core/strategies.ts'
import type { Difficulty } from '../src/core/difficulty.ts'
import sets from '../src/data/catalog.json' with { type: 'json' }
const E = createArena(sets)
const B = createStrategists(E)
const teams = profiles.map((id) => sets.find((c) => c.id === id)!.members.map((m) => m.id))
let seed = 9993
function shuffle(ids: string[]) {
  const a = ids.slice()
  for (let j = a.length - 1; j > 0; j--) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const k = Math.floor((seed / 4294967296) * (j + 1))
    ;[a[k], a[j]] = [a[j], a[k]]
  }
  return a
}

const pairs: [Difficulty, Difficulty][] = [
  ['easy', 'normal'],
  ['easy', 'hard'],
  ['normal', 'hard'],
]
for (const levels of pairs) {
  const wins = [0, 0],
    byDeck = profiles.map(() => [0, 0]),
    nodes = [0, 0],
    moves = [0, 0],
    casts = [0, 0],
    turns: number[] = []
  for (const i of profiles.keys())
    for (const j of profiles.keys()) {
      const ids = shuffle(teams[i]).concat(shuffle(teams[j]))
      for (const swap of [0, 1]) {
        let s = E.init([teams[i], teams[j]], ids)
        // Rút quân is free once per turn. A withdrawal mirror can run past
        // the original sampling window. Keep a hard guard and report overruns.
        const cap = profiles[i] === 'TC' && profiles[j] === 'TC' ? 1000 : 460
        for (let step = 0; step < cap && s.won < 0; step++) {
          if (step === 460) console.warn('Ván dài', profiles[i], profiles[j], levels, swap, s.turn)
          const t = s.at,
            k = t ^ swap,
            opts = E.legal(s)
          const decision =
            opts.length === 1
              ? { action: opts[0], nodes: 1 }
              : B.think(E.visible(s, t), profiles[t ? j : i], 1, levels[k])
          assert(
            opts.some((o) => E.actionKey(o) === E.actionKey(decision.action)),
            'Nước không hợp lệ',
          )
          moves[k]++
          nodes[k] += decision.nodes
          if (decision.action.kind === 'cast') casts[k]++
          s = E.step(s, decision.action)
        }
        assert(s.won >= 0, 'Vượt quá ' + cap + ' hành động. Kiểm tra lại diễn biến.')
        const win = s.won ^ swap
        wins[win]++
        byDeck[s.won ? j : i][win]++
        turns.push(s.turn)
      }
    }
  console.log(
    JSON.stringify({
      levels,
      wins,
      byDeck,
      meanNodes: nodes.map((x, i) => Math.round(x / moves[i])),
      casts,
      turns,
    }),
  )
}
