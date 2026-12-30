import { createArena, type Engine } from './engine.ts'
import { RULES_REVISION } from './skills/types.ts'
import catalog from '../data/catalog.json' with { type: 'json' }

// Only recorded actions use old rules. A save can span an upgrade in the middle
// of a turn. Never select the live ruleset from a command supplied by a player.
let oldArena: Engine | undefined
export function replayArena(live: Engine, revision: number = 84): Engine {
  if (revision === RULES_REVISION) return live
  if (revision === 84) return (oldArena ??= createArena(catalog, 84))
  throw Error('Phiên bản luật của bản ghi chưa được hỗ trợ.')
}
