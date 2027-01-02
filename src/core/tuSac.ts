import type { CastAction, Observation, Side, State } from './model.ts'
import { nextCommand, tileColor } from './orders.ts'

export const tsForms = {
  holy: 'TS-A',
  divine: 'TS-B',
  emperor: 'TS-V-TD',
  weaver: 'TS-D-VS',
  archer: 'TS-X-VS',
  guard: 'TS-H-VS',
} as const
export const closePaletteCode = 'TS-V-TD:4'
export const closePaletteText = 'Thiên Mệnh · Khép Phổ · Hai màu Nối và đủ bốn màu nhà.'

export type RelayMark = Readonly<{ lane: number; position: number }>
type Pieces = Observation['men']
type Position = (i: number) => number
const lanes = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
] as const

export const hasTuSac = (ids: string[]) => ids.some((id) => id.startsWith('TS-'))
export const guarding = (p: number) => p >= 1 && p <= 4
export const markColor = (mark: RelayMark) => tileColor(mark.lane, mark.position)
export const followingColor = (color: number) => (color + 1) % 4
const movingGuard = new Set<string>(['TS-H:2', 'TS-H-VS:0', 'TS-H-VS:1', 'TS-H-VS:2'])
export const placementLane = (a: CastAction, n: number) => (movingGuard.has(a.code) ? a.i : a.a[n])
export const onColor = (pos: Position, i: number, color: number) =>
  guarding(pos(i)) && tileColor(i, pos(i)) === color
export const guards = (pos: Position, pool: readonly number[], color: number) =>
  pool.some((i) => onColor(pos, i, color))
export const heldColors = (pos: Position, pool: readonly number[]) =>
  new Set(pool.filter((i) => guarding(pos(i))).map((i) => tileColor(i, pos(i))))

export function relayMark(state: Pick<State, 'tsMarks' | 'tsRelayed'>, side: Side) {
  return (state.tsRelayed ?? 0) & (1 << side) ? undefined : (state.tsMarks?.[side] ?? undefined)
}

export function relayTargets(men: Pieces, mark: RelayMark) {
  const enemy = mark.lane < 4 ? 0 : 1
  return lanes[enemy].filter((i) => i !== mark.lane && onColor((j) => men[j].p, i, markColor(mark)))
}

export function publicRelay(men: Pieces, side: Side) {
  return lanes[side].some((i) => {
    const man = men[i]
    return man.p < 5 && man.f && man.id?.startsWith('TS-')
  })
}

export function setRelay(state: State, side: Side, mark?: RelayMark) {
  if (!mark && !state.tsMarks?.[side]) return
  const marks: [RelayMark | null, RelayMark | null] = [
    state.tsMarks?.[0] ?? null,
    state.tsMarks?.[1] ?? null,
  ]
  marks[side] = mark ?? null
  if (marks.some(Boolean)) state.tsMarks = marks
  else delete state.tsMarks
}

export function projectRelay(state: State, viewer: Side | -1) {
  for (const side of [0, 1] as const) {
    if (side === viewer || publicRelay(state.men, side)) continue
    setRelay(state, side)
    for (const lane of lanes[side]) delete state.men[lane].tsShoved
    if (state.tsRelayed) {
      state.tsRelayed &= ~(1 << side)
      if (!state.tsRelayed) delete state.tsRelayed
    }
  }
}

export function updateRelayOnMove(state: State, lane: number, leaving = false) {
  const pos = (i: number) => (leaving && i === lane ? 5 : state.men[i].p)
  for (const side of [0, 1] as const) {
    const mark = state.tsMarks?.[side]
    if (mark && (mark.lane === lane || !guards(pos, lanes[side], markColor(mark))))
      setRelay(state, side)
  }
}

export function trackRelayPush(state: State, side: Side, lane: number) {
  const position = state.men[lane].p
  const eligible =
    !((state.tsRelayed ?? 0) & (1 << side)) &&
    guarding(position) &&
    guards((i) => state.men[i].p, lanes[side], tileColor(lane, position))
  const mark = eligible ? { lane, position } : undefined
  setRelay(state, side, mark)
  return mark
}

export const tsLawSource = (men: Pieces, side: Side) =>
  lanes[side].find((i) => men[i].form === tsForms.divine && men[i].f && men[i].p < 5)

export function relayCommand(state: Observation, actor: Side, lane: number, steps: number) {
  const to = state.men[lane].p + steps
  const ordinary = nextCommand(actor, lane, steps, to)
  if (
    steps !== 2 ||
    lane >> 2 === actor ||
    !guarding(to) ||
    tsLawSource(state.men, actor) === undefined ||
    !guards((i) => state.men[i].p, lanes[actor], tileColor(lane, to))
  )
    return ordinary
  return actor * 4 + tileColor(lane, to)
}

export const oneStepCells = (position: number) => [position - 1, position + 1].filter(guarding)
export const newColorCells = (pos: Position, i: number, colors: ReadonlySet<number>) =>
  oneStepCells(pos(i)).filter((cell) => !colors.has(tileColor(i, cell)))
export function tsPromotionMet(
  state: State,
  i: number,
  form: string,
  isUnrivaled: (form?: string) => boolean,
) {
  const { men } = state
  const side = (i >> 2) as Side
  const pos = (j: number) => men[j].p
  const home = lanes[side]
  const foe = lanes[1 - side]
  const allies = home.filter((j) => j !== i)
  const position = pos(i)
  const shade = tileColor(i, position)
  const mark = relayMark(state, side)
  const color = mark ? markColor(mark) : -1
  const inMiddle = position >= 1 && position <= 3
  const peer = (j: number) => isUnrivaled(men[j].form)
  switch (form) {
    case tsForms.holy:
      return (
        inMiddle &&
        !!mark &&
        color === shade &&
        guards(pos, allies, shade) &&
        relayTargets(men, mark).length > 0
      )
    case tsForms.divine: {
      if (!inMiddle) return false
      const otherColors = allies.filter((j) => guarding(pos(j)) && tileColor(j, pos(j)) !== shade)
      return heldColors(pos, otherColors).size >= 2 && otherColors.some(peer)
    }
    case tsForms.emperor: {
      const proof = state.tsMandate
      return (
        state.phase === 'post' &&
        (position === 2 || position === 3) &&
        heldColors(pos, home).size === 4 &&
        allies.some(peer) &&
        proof?.lane === i &&
        proof.pre !== undefined &&
        proof.post !== undefined &&
        proof.pre !== proof.post
      )
    }
    case tsForms.weaver: {
      const colors = heldColors(pos, home)
      return (
        inMiddle &&
        heldColors(pos, allies).size >= 2 &&
        allies.some((j) => pos(j) < 5 && newColorCells(pos, j, colors).length > 0)
      )
    }
    case tsForms.archer:
      return (
        guarding(position) &&
        !!mark &&
        shade === color &&
        relayTargets(men, mark).some((j) => pos(j) >= 2)
      )
    case tsForms.guard:
      return (
        guarding(position) &&
        allies.some(
          (j) =>
            pos(j) >= 2 &&
            onColor(pos, j, shade) &&
            (guards(pos, foe, shade) || (pos(j ^ 4) >= 2 && pos(j ^ 4) <= 4)),
        )
      )
    default:
      return false
  }
}
