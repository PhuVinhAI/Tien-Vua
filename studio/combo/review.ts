import { computed, ref } from 'vue'
import type { Effect as ArenaEffect, State } from '../../src/core/model.ts'
import { CHOOSE_P, CHOOSE_Q } from '../../src/core/orders.ts'
import { formsOf, promotionRank } from '../../src/core/promotion.ts'
import { by, uyName } from '../../src/domain/catalog'
import { royalSkillLabels } from '../../src/domain/types'
import { beatDuration } from '../../src/features/duel/effects'
import { E, type Frame, type Match } from '../../src/features/duel/match'
import {
  presentBoard,
  type PresentedCard,
  type RoyalPieceSkills,
  type ScriptedReview,
} from '../../src/features/duel/presentation'
import { usePlayback, type PlaybackBeat } from '../../src/features/replay/useReplay'
import { formArt } from '../../src/ui/formArt'
import {
  lanes,
  royalCardsOn,
  type Board,
  type CaptureShot,
  type Card,
  type Effect,
  type Lane,
  type Promotion,
  type Scene,
  type Storyboard,
} from './storyboard.ts'

const effect: Record<Effect['kind'], ArenaEffect> = {
  move: 'travel',
  hit: 'strike',
  charge: 'charge',
  reveal: 'flip',
  block: 'block',
  promote: 'promote',
  ult: 'ult',
  fall: 'fall',
  abyss: 'abyss',
  seal: 'seal',
  return: 'return',
  rescue: 'rescue',
  finish: 'end',
  pass: 'pass',
  order: 'order',
  cast: 'cast',
  spend: 'spend',
  spell: 'spell',
  recharge: 'charge',
  allow: 'note',
  mandate: 'ult',
  law: 'spell',
  passive: 'spell',
  swim: 'swim',
}

const laneIndex = (lane: Lane) => lanes.indexOf(lane)
const draftArt = import.meta.glob<string>('./forms/*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})

function catalogFormId(piece: Board['pieces'][number], form: string | null = piece.form) {
  if (form) return formsOf(piece.id).find((entry) => entry.name === form)?.id
}

function displayBoard(board: Board, royalCards: Storyboard['royalCards']): State {
  const ids = board.pieces.map((piece) => piece.id)
  const team = (pieces: Board['pieces']) =>
    pieces.sort((a, b) => a.number - b.number).map((p) => p.id)
  const state = E.init([team(board.pieces.slice(0, 4)), team(board.pieces.slice(4))], ids)
  Object.assign(state, {
    turn: board.turn,
    who: board.side,
    at: board.actor,
    phase: board.phase,
    ask: board.reply ? 'block' : '',
    pass: board.pass,
    tsMarks: board.tsMarks,
    htLines: board.htLines,
    htRigged: board.htRigged,
    fields: board.fields,
    lhWakes: board.wakes,
    seals: board.seals,
    won: board.winner,
    cmd:
      board.order === null
        ? -1
        : typeof board.order === 'string'
          ? laneIndex(board.order)
          : board.order === 0
            ? CHOOSE_P
            : CHOOSE_Q,
  })
  for (const [i, piece] of board.pieces.entries()) {
    Object.assign(state.men[i], {
      p: piece.position,
      n: piece.force,
      f: piece.revealed,
      known: piece.revealed,
      form: catalogFormId(piece),
      swam: piece.swam,
    })
  }
  const skills = new Map<number, RoyalPieceSkills>()
  for (const { card } of royalCardsOn(board, royalCards)) {
    const from = laneIndex(card.source)
    const byKind = skills.get(from) ?? {}
    byKind[card.theme] = displayCard(card, board)
    skills.set(from, byKind)
  }
  return presentBoard(
    state,
    Object.fromEntries(
      board.pieces.map((piece, i) => [
        i,
        {
          name: piece.form ?? piece.name,
          formId: catalogFormId(piece),
          formTone:
            piece.formRank &&
            promotionRank({ king: piece.number === 1, tag: piece.formRank })?.tone,
          showForce: piece.showForce,
          royalSkills: skills.get(i),
        },
      ]),
    ),
  )
}

function displayCard(card: Card, board: Board): PresentedCard {
  const ordinary = /^L([0-3])$/.exec(card.rank)
  const from = laneIndex(card.source)
  const isUy = ['VU', 'Vương Uy', 'Thánh Uy', 'Thần Uy'].includes(card.rank)
  const uy =
    card.rank === 'VU'
      ? (uyName(catalogFormId(board.pieces[from])) ?? 'Vương Uy')
      : isUy
        ? card.rank
        : undefined
  const royal = isUy || card.theme === 'mandate' || ['Tuyệt Kỹ', 'Thiên Mệnh'].includes(card.rank)
  return {
    skill: {
      name: card.name,
      text: card.text,
      type: isUy ? 'B' : card.rank === 'VL' ? 'I' : 'X',
      cost: 0,
    },
    tier: ordinary ? Number(ordinary[1]) : royal ? 4 : 0,
    from,
    targets: card.targets.map(laneIndex),
    display: {
      rank:
        card.theme === 'passive' || card.theme === 'law'
          ? royalSkillLabels[card.theme]
          : (uy ?? card.rank),
      type: uy ?? card.kind,
      need: card.need,
      fee: card.fee,
      when: card.when,
      cooldown: card.cooldown,
      counter: card.counter ?? null,
      theme: card.theme,
    },
  }
}

type PresentedPromotion = NonNullable<ScriptedReview['promotion']['value']>

function displayPromotion(promotion: Promotion, board: Board): PresentedPromotion {
  const from = laneIndex(promotion.source)
  const piece = board.pieces[from]
  const base = by(piece.id)
  const formId = (i: number) => `${base.id}-draft-${i + 1}`
  const forms = promotion.path.map(({ name, need, when, role, artId }, i) => ({
    id: formId(i),
    art: artId
      ? (draftArt[`./forms/${artId}.svg`] ?? formArt(artId))
      : formArt(catalogFormId(piece, name)),
    base: base.id,
    parent: i ? formId(i - 1) : undefined,
    name,
    tag: `TV${i + 1}`,
    min: need,
    condition: when,
    set: base.set,
    king: base.king,
    role: role ?? '',
    skills: [],
  }))
  return {
    from,
    tree: {
      name: piece.name,
      forms,
      current: forms[promotion.path.findIndex((form) => form.name === piece.form)]?.id ?? base.id,
      destination: forms.at(-1)!.id,
      summary: promotion.summary,
    },
  }
}

function motionsFor(state: State, scene: Scene, base: Frame): Frame[] {
  return scene.effects.flatMap(({ kind, source, targets }) => {
    const from = source === undefined ? -1 : laneIndex(source)
    const selected = targets.length ? targets.map(laneIndex) : from < 0 ? [] : [from]
    if (kind === 'move') {
      if (scene.cut) return []
      return selected.flatMap((i) => {
        const prior = scene.before.pieces[i].position
        return prior === state.men[i].p
          ? []
          : [{ ...base, from: prior, fx: 'travel', targets: [i] }]
      })
    }
    const decreedBy =
      kind === 'block'
        ? scene.before.seals.findIndex((count, side) => count === scene.after.seals[side] + 1)
        : -1
    return [
      {
        ...base,
        fx: effect[kind],
        royal: kind === 'mandate' || kind === 'law' || kind === 'passive' ? kind : undefined,
        detail: kind === 'recharge' ? 'recharge' : kind === 'seal' ? 'guard' : undefined,
        from: kind === 'promote' ? (from < 0 ? selected[0] : from) : from,
        targets: selected,
        actor: decreedBy < 0 ? base.actor : decreedBy,
        action: decreedBy < 0 ? null : { kind: 'decree' },
      },
    ]
  })
}

type Shot = PlaybackBeat & {
  title: string
  caption: string
  clock: number
  card?: PresentedCard
  promotion?: PresentedPromotion
}

function buildShots(story: Storyboard): Shot[] {
  return story.scenes.flatMap((scene) => {
    const state = displayBoard(scene.after, story.royalCards)
    const card = scene.card && displayCard(scene.card, scene.before)
    const frame: Frame = {
      state,
      fx: card ? 'cast' : 'note',
      title: card?.skill.name ?? scene.title,
      text: scene.caption || scene.title,
      targets: card?.targets ?? [],
      from: card?.from ?? -1,
      actor: state.at,
      action: null,
    }
    const motions = motionsFor(state, scene, frame)
    const labels = {
      title: scene.title,
      caption: frame.text,
      clock: scene.after.clock * 1000,
      card,
    }
    const nativeMs = Math.max(950, ...motions.map((frame) => beatDuration(frame, 1)))
    const result = {
      ...labels,
      state,
      frame: state.won >= 0 && !motions.length && !card ? null : (motions[0] ?? frame),
      motions,
      duration: scene.seconds === undefined ? nativeMs : scene.seconds * 1000,
    }
    if (!scene.readSeconds) return [result]
    const before = displayBoard(scene.before, story.royalCards)
    return [
      {
        ...labels,
        state: before,
        frame: { ...frame, state: before, fx: motions[0]?.fx ?? 'cast' },
        motions: [],
        duration: scene.readSeconds * 1000,
        reading: true,
        promotion: scene.promotion && displayPromotion(scene.promotion, scene.before),
      },
      result,
    ]
  })
}

export function useComboReview(story: Storyboard) {
  const shots = buildShots(story)
  const me = story.viewFrom ?? 0
  const arena = ref<HTMLElement>()
  const history = shots
    .flatMap((shot, i) =>
      shot.reading
        ? []
        : [{ turn: shot.state.turn, t: shot.state.at, text: shot.caption, beat: i }],
    )
    .reverse()
  const playback = usePlayback(
    arena,
    me,
    shots.map((shot) => shot.state.turn),
    history,
    (i) => shots[i],
  )
  const shot = computed(() => shots[playback.cursor.value])
  const scripted: ScriptedReview = {
    arena,
    playback,
    card: computed(() => shot.value.card),
    viewer: story.viewFrom,
    promotion: computed(() => shot.value.promotion),
    reading: computed(() => !!shot.value.reading),
    title: computed(() => shot.value.title),
    caption: computed(() => shot.value.caption),
    clock: computed(() => shot.value.clock),
  }
  const match: Match = {
    me,
    bot: 'custom',
    botName: story.teams[1],
    audience: story.teams,
    difficulty: 'normal',
    s: shots[0].state,
    history: [],
  }
  const capture: CaptureShot[] = shots.map((shot) => ({
    label: (shot.reading ? 'Đọc · ' : '') + shot.title,
    duration: shot.duration!,
    motion: Math.max(0, ...(shot.motions ?? []).map((frame) => beatDuration(frame, 1))),
  }))
  return { match, scripted, capture }
}
