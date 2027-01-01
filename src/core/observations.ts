import type { Man, Masked, Side, State } from './model.ts'

// Complete only identities allowed by the public lineup. Consecutive rotations
// put every hidden identity on every possible lane even in a small sample.
export function observationWorlds(view: Masked, indices: number[][], side: Side): State[] {
  const lanes = indices[1 - side]
  const hidden = lanes.filter((i) => view.men[i].id === null)
  const ids = view.teams[1 - side].filter((id) => !lanes.some((i) => view.men[i].id === id))
  if (ids.length !== hidden.length) throw Error('Bảng số sai')
  const worlds: State[] = []
  function complete(order: string[], shift: number) {
    const men = view.men.slice()
    hidden.forEach((lane, j) => {
      men[lane] = { ...men[lane], id: order[(j + shift) % order.length] }
    })
    if (!men.every((man): man is Man => man.id !== null))
      throw Error('Chưa đủ quân cho thế giả định.')
    worlds.push({ ...view, men })
  }
  function fill(order: string[], left: string[]) {
    if (!left.length) {
      for (let shift = 0; shift < Math.max(1, order.length); shift++) complete(order, shift)
      return
    }
    for (const id of left)
      fill(
        [...order, id],
        left.filter((other) => other !== id),
      )
  }
  fill(ids.slice(0, 1), ids.slice(1))
  return worlds
}
