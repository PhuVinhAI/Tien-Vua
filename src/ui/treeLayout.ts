// Positions are expressed in thousandths of one viewport, independently on each axis.
// Adding leaves extends the world rather than squeezing buttons into the original view.
export interface TreeEntry {
  id: string
  parent?: string
}
export type TreePoint = { x: number; y: number }
export function treeLayout(entries: readonly TreeEntry[]) {
  if (entries[0]?.parent) throw new Error('Gốc Thăng Vị không có nhánh cha')
  const root = entries[0]?.id
  const parent = new Map<string, string>()
  const children = new Map<string, string[]>()
  for (const item of entries) {
    if (children.has(item.id)) throw new Error('Trùng mã nhánh ' + item.id)
    children.set(item.id, [])
  }
  for (const item of entries.slice(1)) {
    const id = item.parent ?? root
    const siblings = children.get(id)
    if (!siblings) throw new Error('Thiếu nhánh cha ' + id)
    siblings.push(item.id)
    parent.set(item.id, id)
  }
  let depth = 0,
    leaves = 0
  const positions = new Map<string, TreePoint>()
  function visit(id: string, level: number): number {
    depth = Math.max(depth, level)
    const xs = children.get(id)!.map((k) => visit(k, level + 1))
    const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : 230 + 540 * leaves++
    positions.set(id, { x, y: level })
    return x
  }
  if (root) visit(root, 0)
  if (positions.size !== entries.length) throw new Error('Vòng lặp trong cây Thăng Vị')
  const width = Math.max(1000, 460 + (leaves - 1) * 540)
  const height = Math.max(1000, 557 + depth * 443)
  for (const point of positions.values()) {
    if (leaves === 1) point.x = 500
    point.y = depth ? height - 340 - point.y * 443 : 435
  }
  const points = entries.map((e) => ({ id: e.id, ...positions.get(e.id)! }))
  const lines = points.slice(1).map(({ id, x, y }) => {
    const a = positions.get(parent.get(id)!)!
    const d = x - a.x,
      fork = a.y - 145
    const side = Math.sign(d)
    const path =
      Math.abs(d) > 470
        ? [
            'M',
            a.x,
            a.y,
            'V',
            fork,
            'Q',
            a.x,
            fork - 35,
            a.x + side * 45,
            fork - 35,
            'H',
            x - side * 175,
            'Q',
            x - side * 125,
            fork - 35,
            x - side * 125,
            y + 135,
            'Q',
            x - side * 125,
            y,
            x,
            y,
          ].join(' ')
        : d === 0
          ? 'M' + a.x + ' ' + a.y + 'V' + y
          : // Outer siblings turn below the label row. Each path meets its endpoint at the side.
            [
              'M',
              a.x,
              a.y,
              'V',
              fork,
              'C',
              a.x,
              fork - 77,
              x - 0.43 * d,
              y + 219,
              x - 0.43 * d,
              y + 127,
              'Q',
              x - 0.42 * d,
              y,
              x,
              y,
            ].join(' ')
    return { id, path, from: a, fork }
  })
  function ancestors(id: string) {
    const ids = new Set<string>()
    while (parent.has(id)) {
      ids.add(id)
      id = parent.get(id)!
    }
    return ids
  }
  return { width, height, points, lines, ancestors }
}
