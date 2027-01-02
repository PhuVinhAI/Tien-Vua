import { signalStrategy } from './signalStrategy.ts'
import { tideStrategy } from './tideStrategy.ts'
import { lamHaiStrategy } from './lamHaiStrategy.ts'
import { phucBaoStrategy } from './phucBaoStrategy.ts'
import type { Action, Man, State, Side } from './model.ts'
import type { Engine } from './engine.ts'
import { xungPhongPlan, xungPhongShape } from './xungPhongStrategy.ts'
import { lienTranExtend, lienTranPlan, lienTranShape } from './lienTranStrategy.ts'
export const profiles = ['XP', 'LT', 'TC', 'TS', 'HT', 'LH', 'PB'] as const
export type Profile = (typeof profiles)[number]
export type BotProfile = Profile | 'custom'
export function isProfile(id: string): id is Profile {
  return profiles.some((p) => p === id)
}
export interface Strategy {
  width: number
  depth: number
  extend(s: State, a: Action, t: Side): boolean
  shape(s: State, t: Side): number
  plan(s: State, a: Action, t: Side): number
}
export function createProfiles({ cards, indices }: Engine): Record<Profile, Strategy> {
  const troop = (s: State, t: number) => indices[t].filter((i) => s.men[i].p < 5)
  function unit(s: State, t: Side, id: string): Man {
    const m = s.men.find((m, i) => i >> 2 === t && m.id === id)
    if (!m) throw Error('Bộ của máy thiếu quân ' + id)
    return m
  }
  const available = (p: Man, b: number) => p.p < 5 && p.n >= b && !(p.used & (1 << b))
  const countAt = (s: State, t: number, p: number) =>
    indices[t].reduce((n, i) => n + Number(s.men[i].p === p), 0)
  const isKing = (m: Man) => cards[m.id].king
  // Each general evaluates different future formations, and orders its own tactical lines.
  const generals: Record<Profile, Strategy> = {
    TS: signalStrategy(indices),
    HT: tideStrategy(indices),
    LH: lamHaiStrategy(indices),
    PB: phucBaoStrategy({ cards, indices }),
    XP: {
      width: 4,
      depth: 6,
      extend: (_s, a) =>
        a.kind === 'promote' ||
        ['XP-K94:0', 'XP-K94:0L', 'XP-T94:0', 'XP-T94:2', 'XP-TVS:2', 'XP-TVS:4'].includes(
          a.code ?? '',
        ),
      shape: (s, t) => xungPhongShape(s, t, cards),
      plan: (s, a) => xungPhongPlan(s, a, cards),
    },
    LT: {
      width: 5,
      depth: 6,
      extend: lienTranExtend,
      shape: lienTranShape,
      plan: lienTranPlan,
    },
    TC: {
      width: 4,
      depth: 7,
      extend(s, a, t) {
        // Resolve the riposte after an exchange or defensive withdrawal.
        if (s.ask === 'block') return a.kind === 'cast'
        if (['TC-S:0', 'TC-S:2', 'TC-V:0', 'TC-V:1', 'TC-V:2', 'TC-V:3'].includes(a.code ?? ''))
          return true
        return a.kind === 'pass' && troop(s, t).some((i) => s.men[i].d === 'back')
      },
      shape(s, t) {
        const m = s.men,
          k = unit(s, t, 'TC-V'),
          archer = unit(s, t, 'TC-C'),
          guard = unit(s, t, 'TC-L'),
          messenger = unit(s, t, 'TC-S')
        const friends = troop(s, t),
          enemies = troop(s, 1 - t).filter((i) => m[i].p)
        const swap =
          messenger.p < 5 &&
          (!messenger.f || available(messenger, 2)) &&
          friends.some((i) => m[i].p !== messenger.p)
        let v = 0
        if (guard.p < 5) {
          if (!guard.f) v += 29
          if (guard.n && friends.some((i) => m[i] !== guard && m[i].p >= 3)) v += 15
          if (guard.n >= 2) v += 12
        }
        if (archer.p < 5) {
          const back = friends.some((i) => m[i].d === 'back')
          if (!archer.f && enemies.length) v += back ? 32 : swap ? 19 : 6
          if (available(archer, 2) && enemies.some((i) => m[i].p > archer.p)) v += 19
          if (available(archer, 3) && back && countAt(s, t, 0) >= 2) v += enemies.length * 16
        }
        if (swap && k.p > 0) v += 13
        if (k.n && friends.some((i) => m[i] !== k && m[i].d === 'back' && !m[i].p)) v += 7
        if (!k.form && !k.p && k.n === 3 && !s.ult[t] && countAt(s, t, 4) >= 2) v += 90
        return v
      },
      plan(s, a, t) {
        const m = s.men
        // In long defensive mirrors, interrupt a withdrawal to keep pressure.
        if (a.kind === 'decree' && s.pending?.code === 'TC-V:0' && s.turn >= 16) {
          const target = m[s.pending.a[0]]
          if (s.seals[t] >= 2 || (!s.seals[1 - t] && isKing(target))) return 220
        }
        if (a.code === 'TC-S:0') {
          const [x, y] = a.a,
            front = m[x].p > m[y].p ? x : y,
            back = front === x ? y : x
          return (
            (isKing(m[front]) ? 16 : isKing(m[back]) ? -14 : 3) + (m[back].id === 'TC-L' ? 7 : 0)
          )
        }
        if (a.code === 'TC-V:0')
          return (
            (a.distance === 2 ? 6 : 1) +
            (m[a.a[0]].p === a.distance ? 7 : 0) +
            (isKing(m[a.a[0]]) ? 6 : 0)
          )
        if (a.code === 'TC-V:2' || a.code === 'TC-V:3') return 16
        if (a.code === 'TC-V:1' && m[a.a[0]].id === 'TC-C' && m[a.a[0]].n === 2) return 9
        if (a.code === 'TC-L:0') return m[a.a[0]].p >= 2 || isKing(m[a.a[0]]) ? 15 : -3
        if (a.code === 'TC-C:0' || a.code === 'TC-C:3') return 11
        if (a.kind === 'gift' && ['TC-L', 'TC-C'].includes(m[a.i].id)) return 8
        return 0
      },
    },
  }

  return generals
}
