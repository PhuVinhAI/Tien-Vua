import { terrainOf } from './fieldEffects.ts'
import { isUnrivaled } from './lienTran.ts'
import { sideOf, type Observation, type Side, type State } from './model.ts'

export const lhForms = {
  holy: 'LH-F1',
  divine: 'LH-F2',
  emperor: 'LH-V-TD',
  buoy: 'LH-T1-VS',
  shell: 'LH-T2-VS',
  guard: 'LH-T3-VS',
} as const
export const closeHarborCode = 'LH-V-TD:0'
export const closeHarborText = 'Thiên Mệnh · Khép Hải Khẩu · Hai cầu kề cùng giữ Vệt Triều.'

export type TideWake = Readonly<{
  lane: number
  position: number
  mode: 'glide' | 'swim'
  phase: 'pre' | 'post'
}>

export const hasLamHai = (team: readonly string[]) => team.some((id) => id.startsWith('LH-'))
export const inRows = (p: number, first: number, last: number) => p >= first && p <= last
export const adjacentBridges = (a: number, b: number) => Math.abs((a % 4) - (b % 4)) === 1
export const wakeAt = (s: Pick<Observation, 'lhWakes'>, lane: number) =>
  s.lhWakes?.find((wake) => wake.lane === lane)
export const wakeLawSource = (men: Observation['men'], side: Side) =>
  men.findIndex((m, i) => sideOf(i) === side && m.p < 5 && m.f && m.form === lhForms.divine)

export function keepWakes(s: State, keep: (wake: TideWake) => boolean) {
  if (!s.lhWakes) return
  const wakes = s.lhWakes.filter(keep)
  if (wakes.length) s.lhWakes = wakes
  else delete s.lhWakes
}

export function leaveWake(s: State, lane: number, mode: TideWake['mode']) {
  const { phase } = s
  const position = s.men[lane].p
  if (s.won >= 0 || !inRows(position, 1, 4) || (phase !== 'pre' && phase !== 'post')) return false
  keepWakes(s, (wake) => wake.lane !== lane)
  s.lhWakes = [...(s.lhWakes ?? []), { lane, position, mode, phase }].sort(
    (a, b) => a.lane - b.lane,
  )
  return true
}

export function loseWakeLaw(s: State, lane: number) {
  if (s.lhMandate === lane) delete s.lhMandate
  if (s.phase !== 'pre')
    keepWakes(s, (wake) => wake.phase === 'post' || sideOf(wake.lane) !== sideOf(lane))
}

export function lhPromotionMet(s: Observation, lane: number, form: string) {
  const side = sideOf(lane)
  if (terrainOf(s, side) !== 'water') return false
  const { men } = s
  const p = men[lane].p
  const wakes = s.lhWakes?.filter((wake) => sideOf(wake.lane) === side) ?? []
  const otherWake = (first: number, last: number) =>
    wakes.some((w) => w.lane !== lane && inRows(w.position, first, last))
  const threaten = (w: TideWake, first: number, last: number, enemyFrom: number) =>
    inRows(w.position, first, last) && inRows(men[w.lane ^ 4].p, enemyFrom, 4)
  switch (form) {
    case lhForms.holy:
      return inRows(p, 1, 2) && otherWake(2, 3)
    case lhForms.divine:
      return inRows(p, 2, 3) && wakes.some((w) => w.position >= 2 && isUnrivaled(men[w.lane].form))
    case lhForms.emperor: {
      if (s.phase !== 'post' || s.lhMandate !== lane || !inRows(p, 2, 3)) return false
      const flanks = wakes.filter((w) => w.lane !== lane && threaten(w, 2, 3, 3))
      return flanks.some(
        (a) =>
          a.phase === 'pre' &&
          flanks.some(
            (b) =>
              b.phase === 'post' &&
              adjacentBridges(a.lane, b.lane) &&
              (isUnrivaled(men[a.lane].form) || isUnrivaled(men[b.lane].form)),
          ),
      )
    }
    case lhForms.buoy:
      return inRows(p, 1, 3) && otherWake(2, 3)
    case lhForms.shell:
      return inRows(p, 2, 3) && wakes.some((w) => threaten(w, 2, 4, 2))
    case lhForms.guard:
      return inRows(p, 2, 3) && otherWake(3, 4)
    default:
      return false
  }
}
