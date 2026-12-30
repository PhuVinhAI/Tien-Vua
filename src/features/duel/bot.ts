import { createArena, type Action, type Masked, type SetInfo } from '../../core/engine.ts'
import type { Difficulty } from '../../core/difficulty'
import { createStrategists, type BotProfile } from '../../core/ai.ts'

export interface ThinkRequest {
  id: number
  /** The first request initializes a single worker for this match. */
  sets?: SetInfo[]
  view: Masked
  profile: BotProfile
  effort: number
  difficulty: Difficulty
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
  let ai: ReturnType<typeof createStrategists> | undefined
  return ({
    sets,
    view,
    profile,
    effort,
    difficulty,
    id,
    rankMoves,
  }: ThinkRequest): ThinkResponse => {
    if (!ai) {
      if (!sets?.length) throw new Error('Thiếu bộ quân để khởi tạo máy.')
      ai = createStrategists(createArena(sets))
    }
    const then = performance.now()
    const result = ai.think(view, profile, effort, difficulty)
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
