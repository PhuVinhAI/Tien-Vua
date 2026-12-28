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
}
export interface ThinkResponse {
  id: number
  action: Action
  elapsed: number
  nodes: number
}

export function createBotHandler() {
  let ai: ReturnType<typeof createStrategists> | undefined
  return ({ sets, view, profile, effort, difficulty, id }: ThinkRequest): ThinkResponse => {
    if (!ai) {
      if (!sets?.length) throw new Error('Thiếu bộ quân để khởi tạo máy.')
      ai = createStrategists(createArena(sets))
    }
    const then = performance.now()
    const result = ai.think(view, profile, effort, difficulty)
    return { id, action: result.action, elapsed: performance.now() - then, nodes: result.nodes }
  }
}
