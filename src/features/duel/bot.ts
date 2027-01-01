import {
  createArena,
  type Action,
  type Engine,
  type Masked,
  type SetInfo,
} from '../../core/engine.ts'
import type { Difficulty } from '../../core/difficulty'
import { createStrategists, type BotProfile, type Decision } from '../../core/ai.ts'
import type { TrialId } from '../../core/trials/encounters'
import { thinkTrial } from '../../core/trials/search'

export interface ThinkRequest {
  id: number
  /** The first request initializes a single worker for this match. */
  sets?: SetInfo[]
  view: Masked
  profile: BotProfile
  effort: number
  difficulty: Difficulty
  trial?: TrialId
  trialPlayed?: readonly string[]
  // Advisor wants the ordering, not the bot's randomized pick.
  rankMoves?: boolean
}
export interface ThinkResponse {
  id: number
  action: Action
  elapsed: number
  nodes: number
  ranked?: string[]
}

export function createBotHandler() {
  let engine: Engine | undefined
  let ai: ReturnType<typeof createStrategists> | undefined
  return ({
    sets,
    view,
    profile,
    effort,
    difficulty,
    id,
    rankMoves,
    trial,
    trialPlayed,
  }: ThinkRequest): ThinkResponse => {
    if (!engine) {
      if (!sets?.length) throw new Error('Thiếu bộ quân để khởi tạo máy.')
      engine = createArena(sets)
    }
    const then = performance.now()
    const result: Pick<Decision, 'action' | 'nodes' | 'choices'> = trial
      ? thinkTrial(engine, view, trial, trialPlayed)
      : (ai ??= createStrategists(engine)).think(view, profile, effort, difficulty)
    const reply: ThinkResponse = {
      id,
      action: result.action,
      elapsed: performance.now() - then,
      nodes: result.nodes,
    }
    if (rankMoves) reply.ranked = result.choices?.map(([k]) => k)
    return reply
  }
}
