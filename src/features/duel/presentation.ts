import type { ComputedRef, Ref } from 'vue'
import type { State } from '../../core/model.ts'
import { formById, type Branch } from '../../core/promotion'
import { royalSkillLabels } from '../../domain/types'
import passiveMark from '../../assets/thanh-tinh.svg'
import lawMark from '../../assets/than-luat.svg'
import type { PromotionPreview, RoyalSkillKind, Skill, SkillDisplay } from '../../domain/types'
import type { usePlayback } from '../replay/useReplay'

export type PresentedPiece = {
  name: string
  form: string | null
  formInName?: boolean
  showForce?: boolean
  royalSkills?: RoyalPieceSkills
  effects?: readonly PieceBadge[]
}
type PresentedBoard = Partial<Record<number, PresentedPiece>>

// Only the renderer sees authored names. The board and roster IDs remain independent.
const presentations = new WeakMap<State, PresentedBoard>()
export function presentBoard(state: State, pieces: PresentedBoard) {
  presentations.set(state, pieces)
  return state
}

export function presentPiece(state: State, lane: number) {
  return presentations.get(state)?.[lane]
}

export type PresentedCard = {
  skill: Skill
  tier: number
  display: SkillDisplay
  from: number
  targets: number[]
}
export type RoyalPieceSkills = Partial<Record<RoyalSkillKind, PresentedCard>>
export type PieceBadge = {
  id: string
  label: string
  icon: string
  tone?: 'benefit' | 'harm'
  card?: PresentedCard
  description?: string
  facts?: readonly { label: string; value: string }[]
}
type RoyalFormSkill = NonNullable<NonNullable<Branch['royalSkills']>[RoyalSkillKind]>
const royalMarks = [
  { id: 'passive', icon: passiveMark },
  { id: 'law', icon: lawMark },
] as const

export function publicPieceEffects(state: State, lane: number): PieceBadge[] {
  const cards = publicRoyalSkills(state, lane)
  const effects: PieceBadge[] = []
  for (const { id, icon } of royalMarks) {
    const card = cards?.[id]
    if (card) effects.push({ id, icon, label: royalSkillLabels[id], tone: 'benefit', card })
  }
  return effects.concat(presentPiece(state, lane)?.effects ?? [])
}

function formCard(
  kind: RoyalSkillKind,
  data: RoyalFormSkill | undefined,
  from: number,
): PresentedCard | undefined {
  if (!data) return
  return {
    skill: { name: data.name, text: data.text, type: 'X', cost: 0 },
    tier: 0,
    display: {
      theme: kind,
      rank: royalSkillLabels[kind],
      when: data.when,
      counter: data.counter ?? null,
    },
    from,
    targets: [],
  }
}

export function publicRoyalSkills(state: State, lane: number): RoyalPieceSkills | undefined {
  const man = state.men[lane]
  if (!man?.id || !man.f || man.p > 4 || state.won >= 0) return
  const presented = presentPiece(state, lane)?.royalSkills
  if (presented) return presented
  const form = formById(man.form)
  if (form?.king && form.royalSkills)
    return {
      passive: formCard('passive', form.royalSkills.passive, lane),
      law: formCard('law', form.royalSkills.law, lane),
    }
}

export type ScriptedReview = {
  arena: Ref<HTMLElement | undefined>
  playback: ReturnType<typeof usePlayback>
  card: ComputedRef<PresentedCard | undefined>
  viewer?: number
  promotion: ComputedRef<{ from: number; tree: PromotionPreview } | undefined>
  reading: ComputedRef<boolean>
  title: ComputedRef<string>
  caption: ComputedRef<string>
  clock: ComputedRef<number>
}
