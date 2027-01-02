import { createArena, type Engine } from './engine.ts'
import {
  COMBO_REVISION,
  DAN_TRIEU_REVISION,
  HOI_TRIEU_BALANCE_REVISION,
  HOI_TRIEU_REVISION,
  LAM_HAI_REVISION,
  PHUC_BAO_REVISION,
  RULES_REVISION,
  STORM_RECALL_REVISION,
  TU_SAC_REVISION,
} from './skills/types.ts'
import catalog from '../data/catalog.json' with { type: 'json' }

// Only recorded actions use old rules. A save can span an upgrade in the middle
// of a turn. Never select the live ruleset from a command supplied by a player.
const oldArenas = new Map<number, Engine>()
export function replayArena(live: Engine, revision: number = 84): Engine {
  if (revision === RULES_REVISION) return live
  if (
    ![
      84,
      85,
      TU_SAC_REVISION,
      COMBO_REVISION,
      HOI_TRIEU_REVISION,
      HOI_TRIEU_BALANCE_REVISION,
      DAN_TRIEU_REVISION,
      LAM_HAI_REVISION,
      PHUC_BAO_REVISION,
      STORM_RECALL_REVISION,
    ].includes(revision)
  )
    throw Error('Phiên bản luật của bản ghi chưa được hỗ trợ.')
  let engine = oldArenas.get(revision)
  if (!engine) {
    engine = createArena(catalog, revision)
    oldArenas.set(revision, engine)
  }
  return engine
}
