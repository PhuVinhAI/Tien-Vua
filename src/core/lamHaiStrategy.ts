import { swimAvailable, terrainOf } from './fieldEffects.ts'
import { hasLamHai, inRows, lhForms, lhPromotionMet, wakeAt } from './lamHai.ts'
import { sideOf, type Action, type CastAction, type Side, type State } from './model.ts'
import type { Strategy } from './strategies.ts'

const charges = new Set([
  'LH-V:1',
  'LH-T1:0',
  'LH-T1:1',
  'LH-T1:2',
  'LH-T1:3',
  'LH-T2:0',
  'LH-F1:1',
  'LH-T1-VS:1',
  'LH-T1-VS:2',
  'LH-T2-VS:0',
])
const defense = new Set(['LH-T3:0L', 'LH-T3:2', 'LH-T3-VS:0', 'LH-T3-VS:2', 'LH-T3-VS:4'])
const usesWake = new Set([
  'LH-V:2',
  'LH-V:4',
  'LH-T2:1',
  'LH-T2:3',
  'LH-T3:3',
  'LH-F1:3',
  'LH-F1:4',
  'LH-F2:1',
  'LH-F2:2',
  'LH-F2:3',
  'LH-F2:4',
  'LH-T2-VS:1',
  'LH-T2-VS:3',
  'LH-T2-VS:4',
  'LH-T3-VS:3',
])
const pushes: Readonly<Record<string, number | undefined>> = {
  'LH-V:2': 2,
  'LH-V:3': 2,
  'LH-V:4': 3,
  'LH-T2:1': 1,
  'LH-T2:2': 2,
  'LH-T2:3': 3,
  'LH-T3:1': 1,
  'LH-T3:3': 2,
  'LH-F1:3': 2,
  'LH-F1:4': 2,
  'LH-F2:1': 2,
  'LH-F2:2': 3,
  'LH-F2:3': 3,
  'LH-F2:4': 3,
  'LH-T2-VS:1': 2,
  'LH-T2-VS:2': 2,
  'LH-T2-VS:3': 3,
  'LH-T2-VS:4': 3,
  'LH-T3-VS:1': 1,
  'LH-T3-VS:3': 2,
}

function pressure(s: State, lane: number) {
  const p = s.men[lane ^ 4].p
  return inRows(p, 3, 4) ? 15 : p === 2 ? 8 : p === 1 ? 3 : 0
}

export function lamHaiValue(s: State, side: Side, home: number[]) {
  const lanes = home.filter((i) => s.men[i].p < 5)
  const water = terrainOf(s, side) === 'water'
  const marks = s.lhWakes?.filter((w) => sideOf(w.lane) === side) ?? []
  let value = 0
  for (const i of lanes) {
    const unit = s.men[i]
    switch (unit.id) {
      case 'LH-V':
        if (!unit.f && !s.orders[side] && !water) value += 5
        if (unit.n >= 2 && !unit.form && marks.some((w) => w.mode === 'swim')) value += 10
        break
      case 'LH-T1':
        if (!unit.f && unit.p <= 1) value += 6
        if (unit.l && water && lanes.some((j) => j !== i && s.men[j].p <= 1 && swimAvailable(s, j)))
          value += 10
        break
      case 'LH-T2':
        if (unit.n >= 2 && unit.p >= (water ? 1 : 2)) value += pressure(s, i)
        if (marks.length && (!unit.f || unit.n > 0)) value += 8
        break
      case 'LH-T3':
        if (unit.n && water && inRows(unit.p, 1, 3) && swimAvailable(s, i)) value += 7
        break
    }
  }
  for (const w of marks)
    value += 5 + pressure(s, w.lane) - (s.cmd === w.lane && s.phase !== 'post' ? 6 : 0)
  return value
}

export function lamHaiThrone(s: State, side: Side, king: number) {
  const marks = s.lhWakes?.filter((w) => sideOf(w.lane) === side) ?? []
  if (s.men[king].form === lhForms.holy)
    return 80 + marks.length * 5 + (lhPromotionMet(s, king, lhForms.divine) ? 18 : 0)
  return 119 + marks.length * 8 + (lhPromotionMet(s, king, lhForms.emperor) ? 100 : 0)
}

function chargeTarget(a: CastAction) {
  if (a.code === 'LH-T2:0' || a.code === 'LH-T1:3' || a.code === 'LH-T1-VS:2') return a.a[1]
  return a.code === 'LH-T2-VS:0' ? a.i : a.a[0]
}

function glidePlan(s: State, lane: number) {
  const next = s.men[lane].p + 1
  const advancing = s.cmd === lane && s.phase === 'pre'
  return 6 + pressure(s, lane) + (next === 2 ? 5 : 0) - (advancing ? 8 : 0) - (next === 4 ? 8 : 0)
}

export function lamHaiPlan(s: State, a: Action) {
  if (a.kind === 'promote') {
    if (a.form === lhForms.emperor) return 120
    if (a.form === lhForms.holy || a.form === lhForms.divine) return 11
    if (a.form.startsWith('LH-')) return 7
  }
  if (a.kind === 'swim' && hasLamHai(s.teams[s.at])) return 6 + pressure(s, a.i)
  if (a.kind !== 'cast' || !a.code.startsWith('LH-')) return 0
  const [x, y] = a.a
  if (charges.has(a.code)) {
    const target = chargeTarget(a)
    const m = s.men[target]
    return (
      5 +
      (m.n === 1 || m.id === 'LH-V' ? 6 : 0) -
      (wakeAt(s, target) && a.code !== 'LH-T2:0' ? 4 : 0)
    )
  }
  if (defense.has(a.code))
    return 5 + (s.men[x].id.endsWith('-V') || a.code === 'LH-T3-VS:4' ? 8 : 0)
  switch (a.code) {
    case 'LH-V:0':
    case 'LH-F1:0':
      if (x !== undefined) return glidePlan(s, x)
      return s.men.some((m, i) => sideOf(i) === s.at && inRows(m.p, 2, 4)) ? 11 : 6
    case 'LH-T1:0L':
    case 'LH-F1:2':
    case 'LH-F2:0':
    case 'LH-T1-VS:0':
      return glidePlan(s, x)
    case 'LH-T1-VS:3':
      return glidePlan(s, y) + 5
    case 'LH-T1-VS:4':
      return glidePlan(s, x) + glidePlan(s, y)
    case 'LH-T3:0':
    case 'LH-T2:0L':
      return 8
    case 'LH-T3:1':
    case 'LH-T3-VS:1':
      if (x === a.i) return glidePlan(s, x)
      break
  }
  const distance = pushes[a.code]
  if (!distance) return 0
  const score = a.hits.reduce((total, j) => {
    const steps = a.code === 'LH-T2-VS:4' && j === y ? 1 : distance
    const fall = s.men[j].p + steps > 4
    const threat = fall ? 16 : 5
    return total + (a.b < 4 && swimAvailable(s, j) ? Math.round(threat / 2) : threat)
  }, 0)
  if (
    usesWake.has(a.code) &&
    s.lhMandate !== undefined &&
    sideOf(s.lhMandate) === s.at &&
    lhPromotionMet(s, s.lhMandate, lhForms.emperor)
  )
    return score - 12
  return score
}

export function lamHaiStrategy(indices: number[][]): Strategy {
  return {
    width: 5,
    depth: 6,
    extend(s, a, side) {
      if (a.kind === 'move') {
        if (sideOf(a.i) !== side) return !!wakeAt(s, a.i ^ 4)
        return s.men[a.i].p + a.n === 1 || !!wakeAt(s, a.i)
      }
      return lamHaiPlan(s, a) > 0
    },
    shape: (s, side) => lamHaiValue(s, side, indices[side]),
    plan: lamHaiPlan,
  }
}
