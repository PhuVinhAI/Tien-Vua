import type { ComputedRef, Ref } from 'vue'
import type { State } from '../../core/model.ts'
import { formById } from '../../core/promotion'
import { markedGate, siegeAt, tcForms, threeGates } from '../../core/thuThanh'
import { tsForms } from '../../core/tuSac'
import { colors } from '../../domain/catalog'
import { royalSkillLabels } from '../../domain/types'
import passiveMark from '../../assets/thanh-tinh.svg'
import lawMark from '../../assets/than-luat.svg'
import type { PromotionPreview, RoyalSkillKind, Skill, SkillDisplay } from '../../domain/types'
import { royalFormCard } from '../../ui/royalForm'
import type { usePlayback } from '../replay/useReplay'

export type PresentedPiece = {
  name: string
  formId?: string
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
  public?: true
  description?: string
  facts?: readonly { label: string; value: string }[]
}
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
  const man = state.men[lane]
  if (man.tcRetreat)
    effects.push({
      id: 'tc-retreat',
      label: 'Mốc rút',
      icon: passiveMark,
      public: true,
      tone: 'benefit',
      description:
        'Quân vừa lùi đúng một ô về hàng 1 hoặc 2 do chiêu phe mình. Mất mốc khi đổi ô hoặc sang đợt.',
      facts: [{ label: 'Cửa bắn', value: markedGate(state, lane) ? 'Đang mở' : 'Chưa mở' }],
    })
  if (man.form === tcForms.divine && man.f && state.won < 0) {
    const siege = state.tcSiege?.lane === lane ? state.tcSiege : undefined
    effects.push({
      id: 'tc-siege',
      label: 'Tam Môn',
      icon: lawMark,
      public: true,
      tone: siege?.lost ? 'harm' : 'benefit',
      description:
        'Vua ở ô 3, ba Tướng ở ô 2, có ít nhất một Vô Song. Ba địch đối cửa ở ô 3–4. Giữ thế qua trọn lượt địch.',
      facts: [
        {
          label: 'Giữ thành',
          value: siege?.lost
            ? 'Đã mất mốc'
            : siegeAt(state, lane)
              ? 'Đã qua lượt địch'
              : siege
                ? 'Đang giữ trong lượt địch'
                : threeGates(state, lane)
                  ? 'Chờ đầu lượt địch'
                  : 'Chưa đủ thế',
        },
      ],
    })
  }
  if (man.form === tsForms.divine && man.f && state.won < 0) {
    const proof = state.tsMandate?.lane === lane ? state.tsMandate : undefined
    const named = (color?: number) => (color === undefined ? 'Chưa Nối' : colors[color])
    effects.push({
      id: 'ts-mandate',
      label: 'Khép Phổ',
      icon: lawMark,
      public: true,
      tone: 'benefit',
      description:
        'Trong lượt đã bắt đầu ở dạng Tán Kỳ Vương, Nối thành công trên hai màu khác nhau ở hai đợt.',
      facts: [
        { label: 'Trước Cú chính', value: named(proof?.pre) },
        { label: 'Sau Cú chính', value: named(proof?.post) },
      ],
    })
  }
  return effects.concat(presentPiece(state, lane)?.effects ?? [])
}

export function publicRoyalSkills(state: State, lane: number): RoyalPieceSkills | undefined {
  const man = state.men[lane]
  if (!man?.id || !man.f || man.p > 4 || state.won >= 0) return
  const presented = presentPiece(state, lane)?.royalSkills
  if (presented) return presented
  const form = formById(man.form)
  if (!form?.king || !form.royalSkills) return
  const cards: RoyalPieceSkills = {}
  for (const { id } of royalMarks) {
    const data = form.royalSkills[id]
    const supply =
      form.id === tsForms.holy || form.id === tsForms.divine
        ? state.tsSupply
        : form.id === tcForms.holy || form.id === tcForms.divine
          ? state.tcSupply
          : undefined
    const supplied = id === 'passive' && (supply ?? 0) & (1 << (lane >> 2))
    const card = royalFormCard(
      id,
      supplied && data ? { ...data, when: data.when + ' Phe đã nhận Lực trong lượt này.' } : data,
    )
    if (card) cards[id] = { ...card, tier: 0, from: lane, targets: [] }
  }
  return cards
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
