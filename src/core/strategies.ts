import { signalStrategy } from './signalStrategy.ts'
import { tideStrategy } from './tideStrategy.ts'
import { lamHaiStrategy } from './lamHaiStrategy.ts'
import { phucBaoStrategy } from './phucBaoStrategy.ts'
import { commandSide } from './orders.ts'
import type { Action, Man, State, Side } from './model.ts'
import type { Engine } from './engine.ts'
import { xungPhongPlan, xungPhongShape } from './xungPhongStrategy.ts'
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
export function createProfiles({
  cards,
  indices,
  currentOrder,
}: Engine): Record<Profile, Strategy> {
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
      extend(s, a, t) {
        if (s.xpRules) {
          return (
            a.kind === 'promote' ||
            ['XP-K94:0', 'XP-K94:0L', 'XP-T94:0', 'XP-T94:2', 'XP-TVS:2', 'XP-TVS:4'].includes(
              a.code ?? '',
            )
          )
        }
        // Keep a pursuit line alive through the pre/post move boundary.
        if (a.kind === 'move' && a.i >> 2 !== t && s.men[a.i].p + a.n <= 4) {
          const h = unit(s, t, 'XP-K')
          return h.p < 5 && (!h.f || available(h, 3) || (available(h, 2) && a.n === 2))
        }
        return (
          a.code === 'XP-T:0' || a.code === 'XP-K:0' || a.code === 'XP-K:1' || a.code === 'XP-G:0'
        )
      },
      shape(s, t) {
        if (s.xpRules) return xungPhongShape(s, t, cards)
        const m = s.men,
          foe = 1 - t,
          horse = unit(s, t, 'XP-K'),
          scout = unit(s, t, 'XP-T'),
          king = unit(s, t, 'XP-V')
        const lance = indices[t].find((i) => m[i].id === 'XP-G')
        if (lance === undefined) throw Error('Bộ của máy thiếu Giáo úy.')
        const g = m[lance],
          op = m[lance ^ 4]
        let v = 0
        if (horse.p < 5) {
          if (s.main >= 0 && s.main >> 2 === foe) {
            const x = m[s.main],
              reach =
                (!horse.f ? 1 : 0) +
                (s.steps === 2 && available(horse, 2) ? 2 : 0) +
                (available(horse, 3) ? 3 : 0)
            v += reach ? 15 + reach * 7 + (x.p + reach >= 5 ? 25 : 0) : 0
          }
          if (s.phase !== 'post' && s.who === t && commandSide(currentOrder(s)) === foe)
            v += !horse.f ? 12 : horse.n >= 2 ? 9 : 0
          if (!horse.f) v += 8
        }
        if (g.p < 5 && op.p < 5) {
          const hit = available(g, 3) ? 3 : available(g, 2) ? 2 : available(g, 1) || !g.f ? 1 : 0
          if (hit) v += (isKing(op) && op.known ? 14 : 3) + hit * 4 + (op.p + hit >= 5 ? 18 : 0)
          if (!scout.f && scout.p < 5 && g.p !== op.p && g.n < 3) v += 8
        }
        const aligned = troop(s, t).filter((i) => m[i].p && m[i].p === m[i ^ 4].p).length
        if (!king.form && king.n === 3 && !s.ult[t]) v += aligned >= 2 ? 61 : aligned * 9
        for (const i of troop(s, foe)) {
          const x = m[i]
          if (countAt(s, foe, x.p) > 1 && x.p > 0 && (king.n >= 2 || !king.f))
            v += x.p >= 3 ? 12 : 4
          if (!king.form && available(king, 3) && x.p > 0 && x.p + 3 >= 5) v += isKing(x) ? 29 : 6
        }
        return v
      },
      plan(s, a, t) {
        if (s.xpRules) return xungPhongPlan(s, a, cards)
        const m = s.men,
          foe = 1 - t,
          h = unit(s, t, 'XP-K')
        if (a.kind === 'move' && a.i >> 2 === foe && h.p < 5) {
          const post = m[a.i].p + a.n
          if (post === 4 && !h.f) return 15
          if (a.n === 2 && post < 5 && h.n + (!h.f ? 1 : 0) >= 2) return 12
        }
        if (a.code === 'XP-T:0L') return m[a.a[0]].n === 2 ? 13 : 6
        if (a.code === 'XP-T:1') return isKing(m[a.a[0]]) ? 9 : 0
        if (a.code === 'XP-T:0') {
          const who = m[a.a[0]],
            dest = m[a.a[0] ^ 4]
          return (
            (who.id === 'XP-K' && who.n === 1 ? 12 : who.id === 'XP-G' ? 9 : who.n === 2 ? 8 : 2) +
            (dest.p < who.p ? 5 : 0)
          )
        }
        if (a.code === 'XP-V:0' && countAt(s, foe, m[a.a[0]].p) > 1 && m[a.a[0]].p > 1) return 8
        if (a.code === 'XP-G:0' && !m[a.i ^ 4].known) return 10
        if (a.code === 'XP-K:0' || a.code === 'XP-K:2') return 9
        if (a.code === 'XP-K:1' && h.n < 3 && countAt(s, t, m[a.a[0]].p)) return 9
        return 0
      },
    },
    LT: {
      width: 5,
      depth: 6,
      extend(s, a) {
        // A positioning move matters most when the resulting row can be attacked.
        if (['LT-C:0', 'LT-C:0L', 'LT-H:0', 'LT-H:2', 'LT-P:0'].includes(a.code ?? '')) return true
        if (a.kind !== 'move') return false
        const cell = s.men[a.i].p + a.n
        return cell <= 4 && countAt(s, a.i >> 2, cell) > 0
      },
      shape(s, t) {
        const k = unit(s, t, 'LT-V'),
          judge = unit(s, t, 'LT-P'),
          artist = unit(s, t, 'LT-H'),
          painter = unit(s, t, 'LT-C')
        let v = 0
        for (let p = 1; p < 5; p++) {
          const ours = countAt(s, t, p),
            theirs = countAt(s, 1 - t, p)
          if (ours >= 2) {
            v += !k.f && !s.orders[t] ? 14 : 4
            if (!k.form && k.p === p && k.n === 3) v += 32
            if (artist.p === p && artist.n) v += 6
          }
          if (theirs >= 2) {
            if (available(judge, 2) || (judge.p === 5 && judge.n === 3)) v += p >= 3 ? 32 : 17
            if (!k.form && k.p === p && !s.ult[t] && k.n === 3) v += 80
            if (judge.l) v += 10
          }
          if (k.p === p && k.n && theirs) v += k.n === 2 ? 21 : 9
        }
        if (artist.p < 5 && !artist.f && artist.p !== k.p) v += 14
        if (painter.p < 5 && !painter.f) v += 7
        if (painter.l && k.p === 2) v += 10
        if (k.n === 2 && artist.p < 5 && artist.p !== k.p && (!artist.f || artist.n >= 2)) v += 19
        return v
      },
      plan(s, a, t) {
        const m = s.men,
          k = unit(s, t, 'LT-V')
        if (
          a.kind === 'move' &&
          a.i >> 2 === t &&
          countAt(s, t, m[a.i].p + a.n) &&
          m[a.i].p + a.n < 4
        )
          return 7
        if (a.kind !== 'cast') return 0
        const j = m[a.a[0]]
        if (a.code === 'LT-C:0') return j.id === 'LT-H' && !j.f ? 16 : j.p > 2 ? 9 : 1
        if (a.code === 'LT-C:0L')
          return (j.p < 2 ? 8 : 0) + (k.p === 2 || countAt(s, 1 - t, 2) ? 9 : 0)
        if (a.code === 'LT-H:0' || a.code === 'LT-H:2')
          return (j.id === 'LT-V' ? 11 : j.id === 'LT-P' ? 9 : 3) + (j.n > 0 && j.n < 3 ? 6 : 0)
        if (a.code === 'LT-P:0') return (!j.known ? 6 : 0) + (j.p >= 2 ? 8 : 0)
        return a.hits.length >= 2 ? 8 : 0
      },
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
