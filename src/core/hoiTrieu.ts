import { sideOf, type Observation, type Side, type State } from './model.ts'
import { formById } from './promotion.ts'

export const htForms = {
  holy: 'HT-A',
  divine: 'HT-B',
  emperor: 'HT-V-TD',
  anchor: 'HT-N-VS',
  diver: 'HT-L-VS',
  pilot: 'HT-H-VS',
} as const
export const closeTideCode = 'HT-V-TD:0'
export const closeTideText = 'Thiên Mệnh · Đóng Cửa Triều · Đã dựng dây rút rồi kéo Tướng vừa rơi.'

export type TideLine = Readonly<{ anchor: number; returning: number; mode: 'withdraw' | 'rescue' }>

export const hasHoiTrieu = (team: readonly string[]) => team.some((id) => id.startsWith('HT-'))
export const tideLawSource = (men: Observation['men'], side: Side) =>
  men.findIndex((m, i) => sideOf(i) === side && m.p < 5 && m.f && m.form === htForms.divine)

export const tideLine = (s: Pick<Observation, 'htLines'>, side: Side) =>
  s.htLines?.[side] ?? undefined
export const canRigTide = (s: Pick<Observation, 'htRigged'>, side: Side) =>
  !((s.htRigged ?? 0) & (1 << side))

export function setTideLine(s: State, side: Side, line?: TideLine) {
  if (!line && !tideLine(s, side)) return
  const lines: [TideLine | null, TideLine | null] = [s.htLines?.[0] ?? null, s.htLines?.[1] ?? null]
  lines[side] = line ?? null
  if (lines.some(Boolean)) s.htLines = lines
  else delete s.htLines
}

export function rigTide(s: State, line: TideLine) {
  const side = sideOf(line.anchor)
  setTideLine(s, side, line)
  s.htRigged = (s.htRigged ?? 0) | (1 << side)
  if (s.htMandate && s.who === side && s.phase === 'pre' && line.mode === 'withdraw')
    s.htMandate = { ...s.htMandate, withdrawn: line.returning }
}

export function cutTideAt(s: State, lane: number) {
  const side = sideOf(lane)
  const line = tideLine(s, side)
  if (line?.anchor === lane || line?.returning === lane) setTideLine(s, side)
}

export function invalidateTideFall(s: State, lane: number) {
  if (s.htMandate?.fallen === lane) {
    const { fallen: _, ...proof } = s.htMandate
    s.htMandate = proof
  }
}

export const stillAtMainLanding = (s: Observation, lane: number) =>
  s.main === lane && s.ltMain?.to === s.men[lane].p && s.men[lane].p < 5

export function diverRetreat(s: Observation, lane: number) {
  const m = s.men[lane]
  return m.p === 2 && (m.htRetreat ?? 0) >= 3 && canRigTide(s, sideOf(lane))
}

export function tideReplyLane(s: Observation, lane: number, steps: number) {
  if (steps !== 2 || s.men[lane].p !== 3 || s.men[lane ^ 4].p > 4) return
  const ruler = tideLawSource(s.men, sideOf(lane))
  // The active ruler is public. Every other lane of the same side is a general.
  if (ruler !== -1 && ruler !== lane) return lane ^ 4
}

const inRow = (p: number, first: number, last: number) => p >= first && p <= last
const unrivaled = (form?: string) => !!form && formById(form)?.king === false

export function htPromotionMet(s: Observation, lane: number, form: string) {
  const side = sideOf(lane)
  const line = tideLine(s, side)
  const { p } = s.men[lane]
  const ally = (position: number) =>
    s.men.some((m, i) => sideOf(i) === side && i !== lane && m.p === position)
  const advancedLine =
    line && (unrivaled(s.men[line.anchor].form) || unrivaled(s.men[line.returning].form))
  switch (form) {
    case htForms.holy:
      return inRow(p, 1, 2) && !!line
    case htForms.divine:
      return inRow(p, 1, 3) && !!advancedLine
    case htForms.emperor: {
      const proof = s.htMandate
      return (
        s.phase === 'post' &&
        inRow(p, 2, 3) &&
        proof?.lane === lane &&
        proof.withdrawn !== undefined &&
        proof.fallen !== undefined &&
        line?.mode === 'rescue' &&
        line.returning === proof.fallen &&
        line.returning !== proof.withdrawn &&
        !!advancedLine &&
        inRow(s.men[line.returning ^ 4].p, 3, 4)
      )
    }
    case htForms.anchor:
      return p === 3 && ally(4)
    case htForms.diver:
      return (
        p === 2 &&
        ((line?.returning === lane && inRow(s.men[lane ^ 4].p, 3, 4)) ||
          (diverRetreat(s, lane) && s.men[lane ^ 4].p === 4))
      )
    case htForms.pilot:
      return (
        inRow(p, 1, 2) &&
        ((!!line && line.anchor !== lane && line.returning !== lane) || (ally(2) && ally(3)))
      )
    default:
      return false
  }
}
