import { castSkill, sideOf, type Action, type Side, type State, type Unit } from './model.ts'
import { siegeAt, inWatchRange, tcForms, threeGates, watchEnemy, watchPairs } from './thuThanh.ts'
import type { Strategy } from './strategies.ts'

const prep = new Set([
  'TC-V:0',
  'TC-V:2',
  'TC-L:0',
  'TC-L:0L',
  'TC-L:2',
  'TC-S:0',
  'TC-S:2',
  'TC-A:0',
  'TC-A:2',
  'TC-B:0',
  'TC-B:2',
  'TC-L-VS:0',
  'TC-L-VS:2',
  'TC-S-VS:2',
  'TC-S-VS:4',
])
const supply = new Set([
  'TC-V:1',
  'TC-A:1',
  'TC-B:1',
  'TC-S:1',
  'TC-S:3',
  'TC-S-VS:0',
  'TC-S-VS:1',
  'TC-S-VS:3',
])
const volley = new Set([
  'TC-C:0',
  'TC-C:2',
  'TC-C:3',
  'TC-C-VS:1',
  'TC-C-VS:2',
  'TC-C-VS:3',
  'TC-C-VS:4',
])
const aim = new Set(['TC-C:1', 'TC-C-VS:0'])

export function thuThanhShape(s: State, t: Side) {
  if (!s.teams[t].some((id) => id.startsWith('TC-'))) return 0
  const home = s.men.slice(t * 4, t * 4 + 4)
  const idx = (id: string) => home.findIndex((unit) => unit.id === id)
  const bow = idx('TC-C')
  const guards = idx('TC-L')
  const supplyUnit = idx('TC-S')
  const pairs = watchPairs(s, t)
  const rears = new Set(pairs.filter(({ rear }) => watchEnemy(s, rear)).map(({ rear }) => rear))
  let score = Math.min(pairs.length, 4) * 4
  if (bow >= 0 && home[bow].p < 5) {
    const unit = home[bow]
    for (const rear of rears) {
      if (inWatchRange(s, t * 4 + bow, rear))
        score += (s.men[rear].tcRetreat ? 11 : 4) + (s.men[rear ^ 4].p >= 3 ? 6 : 0)
    }
    if (unit.n >= 2) score += 6
  }
  if (guards >= 0 && home[guards].p < 5) {
    const guard = home[guards]
    if (guard.p <= 2 && !guard.f && home.some((unit) => unit !== guard && unit.p === guard.p))
      score += 7
    if (pairs.some(({ front }) => front === t * 4 + guards)) score += 6 + 3 * guard.n
  }
  if (supplyUnit >= 0 && home[supplyUnit].p < 5 && rears.size) score += 4 + 4 * home[supplyUnit].n
  return score
}

export function thuThanhThrone(s: State, lane: number) {
  const king = s.men[lane]
  const rear = watchPairs(s, sideOf(lane)).filter((pair) => pair.front === lane)
  return (
    (king.form === tcForms.holy ? 75 : 114) +
    rear.length * 10 +
    (threeGates(s, lane) ? 50 + (siegeAt(s, lane) && king.n === 3 ? 140 : 0) : 0)
  )
}

export function thuThanhPlan(s: State, a: Action, t: Side, cards: Record<string, Unit>) {
  if (a.kind === 'promote')
    return a.form === tcForms.emperor ? 240 : a.form.startsWith('TC-') ? 12 : 0
  if (a.kind !== 'cast' || !a.code.startsWith('TC-')) return 0
  if (s.ask === 'block' && s.pending) {
    const exposed = s.pending.hits.some((j) => s.men[j].p >= 3)
    const siege = s.tcSiege && !s.tcSiege.lost && sideOf(s.tcSiege.lane) === t
    return (exposed ? 17 : 5) + (siege ? 36 : 0) - (a.b === 4 && !exposed ? 8 : 0)
  }
  if (volley.has(a.code)) {
    return a.hits.reduce((score, j) => {
      const target = s.men[j]
      return (
        score +
        7 +
        (target.p >= 3 ? 9 : 0) +
        (target.p >= 3 && target.f && cards[target.id].king ? 14 : 0)
      )
    }, 0)
  }
  if (aim.has(a.code)) return s.men[a.a[0] ^ 4].p >= 3 ? 10 : 3
  if (supply.has(a.code)) {
    const list = a.code === 'TC-S:1' || a.code === 'TC-S-VS:1' ? [a.a[1]] : a.a
    return list.reduce((score, j) => score + (s.men[j].n === 1 || s.men[j].n === 2 ? 8 : 4), 0)
  }
  if (prep.has(a.code)) {
    if (a.code === 'TC-L:0') return 13
    const king = a.a.some((j) => cards[s.men[j].id].king && s.men[j].p >= 3)
    const opening = a.a.some((j) => watchEnemy(s, j) && s.men[j].p >= 2)
    return (king ? 12 : 0) + (opening ? 10 : 4)
  }
  if (castSkill(cards, a).type === 'B')
    return a.a.some((j) => cards[s.men[j].id].king && s.men[j].p === 4) ? 14 : 0
  return 0
}

export function thuThanhStrategy(cards: Record<string, Unit>): Strategy {
  return {
    width: 4,
    depth: 7,
    extend: (s, a, t) =>
      a.kind === 'promote' ||
      (a.kind === 'cast' && (prep.has(a.code) || supply.has(a.code) || !!s.ask)) ||
      (a.kind === 'pass' && s.men.some((m, i) => sideOf(i) === t && !!m.tcRetreat)),
    shape: thuThanhShape,
    plan: (s, a, t) => thuThanhPlan(s, a, t, cards),
  }
}
