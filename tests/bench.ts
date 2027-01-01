import books from '../src/data/catalog.json' with { type: 'json' }
import { createArena } from '../src/core/engine.ts'
import { createStrategists } from '../src/core/ai.ts'
import { profiles } from '../src/core/strategies.ts'
import { botClaimsDraw } from '../src/core/repetition.ts'
const E = createArena(books)
const B = createStrategists(E)
const { init, legal, step, visible, actionKey } = E
const stock = profiles.map((id) =>
  books.find((c) => c.id === id && c.kind === 'deck')!.members.map((u) => u.id),
)
const shuffled = (orig: string[]) => {
  const a = orig.slice()
  for (let j = a.length - 1; j > 0; j--) {
    let k = Math.floor(Math.random() * (j + 1))
    ;[a[j], a[k]] = [a[k], a[j]]
  }
  return a
}
function sim(i: number, j: number, eff: number, detail = false) {
  const teams = [stock[i], stock[j]],
    p = [profiles[i], profiles[j]]
  let s = init(teams, teams.flatMap(shuffled)),
    moves = 0,
    nodes = 0,
    skills: string[][] = [[], []],
    ms = 0,
    peak = 0
  for (; moves < 340 && s.won < 0; moves++) {
    if (s.drawWindow) {
      s = E.decideDraw(s, botClaimsDraw(s.drawWindow))
      if (s.won >= 0) break
    }
    const t = s.at,
      options = legal(s)
    if (!options.length) throw Error('no action')
    const dt = performance.now()
    const r =
      options.length === 1 ? { action: options[0], nodes: 1 } : B.think(visible(s, t), p[t], eff)
    const dur = performance.now() - dt
    ms += dur
    peak = Math.max(peak, dur)
    nodes += r.nodes
    if (!r.action || !options.some((a) => actionKey(a) === actionKey(r.action)))
      throw Error('bad action')
    const a = r.action,
      log: string[] = []
    if (a.kind === 'cast') skills[t].push(a.code)
    if (detail && a.kind !== 'pass')
      console.log(
        s.turn,
        t,
        s.phase,
        actionKey(a),
        a.code || '',
        r.nodes,
        Math.round(dur),
        s.men.map((m) => m.p).join(''),
        s.seals.join(),
      )
    s = step(s, a, log)
  }
  console.log(
    p.join('/'),
    s.won,
    s.turn,
    moves,
    skills.map((m) => m.length),
    ms.toFixed(0),
    peak.toFixed(0),
    nodes,
    skills.map((m) => [...new Set(m)].join()),
  )
}
if (process.argv[2] === 'all')
  for (let a = 0; a < profiles.length; a++)
    for (let b = 0; b < profiles.length; b++) sim(a, b, +process.argv[3])
else sim(+process.argv[2], +process.argv[3], +process.argv[4], true)
