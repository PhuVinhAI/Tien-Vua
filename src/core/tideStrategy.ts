import { canRescue, type Action, type State } from './model.ts'
import type { Strategy } from './strategies.ts'

const rescues = new Set(['HT-V:3', 'HT-N:1', 'HT-N:3', 'HT-A:0', 'HT-A:4'])

export function tideValue(s: State, home: number[]) {
  const m = s.men
  const anchor = m[home.find((i) => m[i].id === 'HT-N') ?? -1]
  const king = m[home.find((i) => m[i].id === 'HT-V') ?? -1]
  const ready =
    (anchor?.p === 3 && anchor.n >= 1 && !(anchor.used & 2)) ||
    (king?.p === 3 && !king.form && king.n === 3 && !(king.used & 8)) ||
    (king?.form === 'HT-A' && !(king.used & 1) && home.some((i) => m[i] !== king && m[i].p === 3))
  let v = 0
  if (anchor) {
    if (!anchor.f && anchor.p === 0) v += 7
    if (anchor.n && anchor.p > 0 && anchor.p <= 3) v += [0, 6, 14, 31][anchor.p]
  }
  for (const i of home) {
    const u = m[i],
      across = m[i ^ 4].p
    if (ready && canRescue(u)) v += 30 + (u.n >= 2 ? 12 : 0)
    if (u.id !== 'HT-L' || u.n < 2 || across < 3 || across > 4) continue
    if (u.rescue === 'fresh' && !(u.used & 4)) v += 38
    else if (ready && u.p >= 2 && u.p < 5) v += u.p === 4 ? 24 : 12
  }
  return v
}

export function tidePlan(s: State, a: Action) {
  if (a.kind !== 'cast') return 0
  if (rescues.has(a.code)) {
    const i = a.code === 'HT-A:0' ? a.a[1] : a.a[0]
    return s.men[i].id === 'HT-L' && s.men[i].n >= 2 ? 22 : 9
  }
  if (a.code === 'HT-V:0' || a.code === 'HT-H:0' || a.code === 'HT-H:3') {
    const u = s.men[a.a[0]]
    if (u.id === 'HT-L' && u.n < 2) return 12
    if (u.id === 'HT-N' && u.p <= 2) return 10
  }
  if (a.code === 'HT-L:2' || a.code === 'HT-L:3') return 14
  return a.code === 'HT-N:0' ? 10 : 0
}

export function tideStrategy(indices: number[][]): Strategy {
  return {
    width: 5,
    depth: 6,
    extend(s, a, t) {
      if (a.kind === 'move')
        return a.i >> 2 === t && s.men[a.i].id === 'HT-L' && s.men[a.i].p + a.n > 4
      return a.kind === 'cast' && (rescues.has(a.code) || tidePlan(s, a) > 0)
    },
    shape: (s, t) => tideValue(s, indices[t]),
    plan: tidePlan,
  }
}
