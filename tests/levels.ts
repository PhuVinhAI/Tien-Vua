/**
 * Reproducible league for comparing difficulty on every pair of starting decks.
 * Keep both positions constant and swap only the bots' difficulty.
 */
import assert from 'node:assert/strict'
import { createArena } from '../src/core/engine.ts'
import { createStrategists } from '../src/core/ai.ts'
import { profiles } from '../src/core/strategies.ts'
import { botClaimsDraw } from '../src/core/repetition.ts'
import type { Difficulty } from '../src/core/difficulty.ts'
import sets from '../src/data/catalog.json' with { type: 'json' }
const E = createArena(sets)
const B = createStrategists(E)
const teams = profiles.map((id) => sets.find((c) => c.id === id)!.members.map((m) => m.id))
function opening(i: number, j: number) {
  let seed = 9993
  for (const ch of profiles[i] + '/' + profiles[j]) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
  function shuffle(ids: string[]) {
    const a = ids.slice()
    for (let j = a.length - 1; j > 0; j--) {
      seed = (seed * 1664525 + 1013904223) >>> 0
      const k = Math.floor((seed / 4294967296) * (j + 1))
      ;[a[k], a[j]] = [a[j], a[k]]
    }
    return a
  }
  return shuffle(teams[i]).concat(shuffle(teams[j]))
}

const pairs: [Difficulty, Difficulty][] = [
  ['easy', 'normal'],
  ['easy', 'hard'],
  ['normal', 'hard'],
]
const selected = process.argv.find((arg) => arg.startsWith('--deck='))?.slice(7)
assert(!selected || profiles.some((profile) => profile === selected), 'Mã bộ không có trong league')
for (const levels of pairs) {
  const wins = [0, 0],
    byDeck = profiles.map(() => [0, 0]),
    nodes = [0, 0],
    moves = [0, 0],
    casts = [0, 0],
    turns: number[] = []
  let draws = 0
  const unfinished: { teams: string[]; swap: number; turn: number }[] = []
  const games: { teams: string[]; ids: string[]; swap: number; result: number; turn: number }[] = []
  let wallShots = 0
  let threeGateWins = 0
  let lostSieges = 0
  let wallGuards = 0
  let wallOrders = 0
  for (const i of profiles.keys())
    for (const j of profiles.keys()) {
      if (selected && profiles[i] !== selected && profiles[j] !== selected) continue
      const ids = opening(i, j)
      for (const swap of [0, 1]) {
        let s = E.init([teams[i], teams[j]], ids)
        // Keep the longer defensive mirror window stable across comparisons.
        const cap = profiles[i] === 'TC' && profiles[j] === 'TC' ? 1000 : 460
        for (let step = 0; step < cap && s.won < 0; step++) {
          if (step === 460) console.warn('Ván dài', profiles[i], profiles[j], levels, swap, s.turn)
          if (s.drawWindow) {
            s = E.decideDraw(s, botClaimsDraw(s.drawWindow))
            if (s.won >= 0) break
          }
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
          const next = E.step(s, decision.action)
          if (selected === 'TC') {
            const action = decision.action
            if (action.code?.startsWith('TC-C') && action.hits?.length) wallShots++
            if (action.code === 'TC-V:0') wallOrders++
            if (next.tcSiege?.lost && !s.tcSiege?.lost) lostSieges++
            for (const side of [0, 1] as const)
              if (
                s.teams[side].includes('TC-V') &&
                next.seals[side] < s.seals[side] &&
                action.kind !== 'decree' &&
                action.kind !== 'reset'
              )
                wallGuards++
          }
          s = next
        }
        const lineup = [profiles[i], profiles[j]]
        if (s.won === 2) draws++
        else if (s.won === -1) unfinished.push({ teams: lineup, swap, turn: s.turn })
        else {
          const win = s.won ^ swap
          wins[win]++
          byDeck[s.won ? j : i][win]++
        }
        games.push({ teams: lineup, ids, swap, result: s.won, turn: s.turn })
        if (s.winReason === 'sealThreeGates') threeGateWins++
        turns.push(s.turn)
      }
    }
  console.log(
    JSON.stringify({
      levels,
      wins,
      draws,
      unfinished,
      byDeck,
      meanNodes: nodes.map((x, i) => Math.round(x / moves[i])),
      casts,
      turns,
      ...(selected === 'TC'
        ? { wallShots, threeGateWins, lostSieges, wallGuards, wallOrders }
        : {}),
      ...(process.argv.includes('--detail') ? { games } : {}),
    }),
  )
}
