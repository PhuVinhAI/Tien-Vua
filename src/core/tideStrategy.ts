import { canRigTide, diverRetreat, htForms, htPromotionMet, tideLine } from './hoiTrieu.ts'
import { canRescue, sideOf, type Action, type CastAction, type State } from './model.ts'
import type { Strategy } from './strategies.ts'

const selfRig = new Set(['HT-V:3', 'HT-N:1', 'HT-N:3', 'HT-N-VS:1', 'HT-N-VS:3'])
const pairedRig = new Set(['HT-V:2', 'HT-A:0', 'HT-A:2', 'HT-A:4', 'HT-B:0', 'HT-B:2'])
const opening = new Set([
  'HT-N:0',
  'HT-N:0L',
  'HT-L:0',
  'HT-H:0L',
  'HT-H:3',
  'HT-H-VS:0',
  'HT-H-VS:3',
])
const supply = new Set(['HT-V:1', 'HT-A:1', 'HT-B:1', 'HT-H:0', 'HT-H:2', 'HT-H-VS:2'])
const defense = new Set(['HT-N:2', 'HT-A:3', 'HT-N-VS:2', 'HT-N-VS:4'])
const trim = new Set(['HT-H:1', 'HT-H-VS:1', 'HT-H-VS:4'])

const diver = (id: string) => id === 'HT-L'
const usefulReturn = (s: State, lane: number) => {
  const m = s.men[lane]
  const across = s.men[lane ^ 4].p
  return diver(m.id) && across >= 3 && across <= 4 ? (m.n >= 2 ? 27 : 12) : 0
}
function rigValue(s: State, anchor: number, returning: number) {
  const next = s.men[returning]
  const gain = next.p === 5 ? 15 + 3 * next.n : 4 + 4 * (next.p - 3)
  return gain + usefulReturn(s, returning) - (s.cmd === anchor ? 14 : 4)
}

export function tideValue(s: State, home: number[]) {
  const side = sideOf(home[0])
  const line = tideLine(s, side)
  let value = line ? usefulReturn(s, line.returning) + 4 - (s.cmd === line.anchor ? 11 : 0) : 0
  const m = s.men
  const anchor = home.find((i) => m[i].id === 'HT-N')
  if (anchor !== undefined && canRigTide(s, side) && m[anchor].n && m[anchor].p < 4) {
    const p = m[anchor].p
    if (p >= 2 || (p >= 1 && m[anchor].form === htForms.anchor)) {
      value += 10
      for (const i of home) if (canRescue(m[i])) value += Math.max(0, rigValue(s, anchor, i)) * 0.5
    }
  }
  for (const i of home) {
    if (diver(m[i].id) && diverRetreat(s, i) && m[i ^ 4].p === 4) value += usefulReturn(s, i)
    if (m[i].form === htForms.divine) {
      if (s.htMandate?.withdrawn !== undefined && s.htMandate.lane === i) value += 14
      if (htPromotionMet(s, i, htForms.emperor)) value += 130
    }
  }
  return value
}

function strikeValue(s: State, a: CastAction) {
  return a.hits.reduce((score, i) => {
    const enemy = s.men[i]
    if (enemy.p < 3 || enemy.p > 4) return score + 4
    const side = sideOf(i)
    const king = s.teams[side][0] === enemy.id
    return score + (king ? (s.seals[side] ? 20 : 68) : 10)
  }, 0)
}

export function tidePlan(s: State, a: Action) {
  if (a.kind === 'promote' && a.form.startsWith('HT-')) return a.form === htForms.emperor ? 180 : 19
  if (a.kind !== 'cast' || !a.code.startsWith('HT-')) return 0
  if (selfRig.has(a.code)) return rigValue(s, a.i, a.a[0])
  if (pairedRig.has(a.code)) return rigValue(s, a.a[0], a.a[1]) + (a.code === 'HT-B:2' ? 5 : 0)
  if (defense.has(a.code)) return s.pending ? strikeValue(s, s.pending) : 0
  if (trim.has(a.code)) return s.cmd === a.a[0] ? 18 : 8
  if (a.hits.length) return strikeValue(s, a) + (a.tide ? 9 : 0)
  if (supply.has(a.code))
    return a.a.reduce((score, i) => score + (s.men[i].n < 3 ? 4 + 2 * s.men[i].n : 0), 0)
  if (a.code === 'HT-V:0') return 5 + (s.men[a.a[0]].p >= 3 ? 8 : 0)
  if (a.code === 'HT-L:0L') return s.men[a.i ^ 4].p === 4 ? 12 : 4
  if (opening.has(a.code)) return 7
  return 5
}

export function tideStrategy(indices: number[][]): Strategy {
  return {
    width: 5,
    depth: 6,
    extend(s, a, side) {
      if (a.kind !== 'move') return tidePlan(s, a) > 0
      if (s.men[a.i].p + a.n <= 4 || sideOf(a.i) !== side) return false
      return indices[side].some((i) => s.men[i].id === 'HT-N' && s.men[i].n > 0 && s.men[i].p < 4)
    },
    shape: (s, side) => tideValue(s, indices[side]),
    plan: tidePlan,
  }
}
