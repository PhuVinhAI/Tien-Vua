import type { State, Action } from '../../core/model'
import { activeUnit, skillOf } from './match'

// Call only on a visible piece. Use the same variant for inspection and casting.
export function quickSkills(s: State, source: number, choices: Action[]) {
  const unit = activeUnit(s, source)
  return unit.skills.map((r, b) => {
    const a = choices.find(
      (x) => x.kind === 'cast' && x.b === b && (x.i === source || (x.i === -1 && unit.king)),
    )
    const show = s.men[source].f && r.reveal ? r.reveal : r
    return { r: a ? skillOf(a) : show, b, a }
  })
}
