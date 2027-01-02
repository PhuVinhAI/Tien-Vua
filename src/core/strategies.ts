import { signalStrategy } from './signalStrategy.ts'
import { tideStrategy } from './tideStrategy.ts'
import { lamHaiStrategy } from './lamHaiStrategy.ts'
import { phucBaoStrategy } from './phucBaoStrategy.ts'
import type { Action, State, Side } from './model.ts'
import type { Engine } from './engine.ts'
import { xungPhongPlan, xungPhongShape } from './xungPhongStrategy.ts'
import { lienTranExtend, lienTranPlan, lienTranShape } from './lienTranStrategy.ts'
import { thuThanhStrategy } from './thuThanhStrategy.ts'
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
    TC: thuThanhStrategy(cards),
  }

  return generals
}
