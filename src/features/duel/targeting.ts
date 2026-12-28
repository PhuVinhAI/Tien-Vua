import type { Action, State } from '../../core/model.ts'
import { E, known } from './match'

// The engine already enumerates every legal action. Keep the original objects for
// useMatch, which rejects reconstructed actions. For unordered pairs, any tap order is valid.
const ordered = new Set([
  'XP-A:2',
  'XP-B:0',
  'XP-B:1',
  'XP-T:3',
  'LT-V:2',
  'LT-P:0',
  'TC-A:2',
  'TC-B:2',
  'HB1-QS:2',
])
export function route(a: Action) {
  if (a.kind === 'cast') return a.a
  if (a.i != null) return [a.i]
  return []
}
export function aimOptions(choices: Action[], a: Action, path: number[]) {
  const list = choices.filter(
    (x) =>
      x.kind === a.kind &&
      x.code === a.code &&
      (x.kind !== 'cast' || x.i === a.i) &&
      (x.kind !== 'promote' || (a.kind === 'promote' && x.form === a.form && x.i === a.i)),
  )
  const sequential = !!a.code && ordered.has(a.code)
  const candidates = list.filter((x) => {
    const r = route(x)
    return path.every((j, k) => (sequential ? r[k] === j : r.includes(j)))
  })
  const exact = candidates.filter((x) => route(x).length === path.length)
  const next = new Set<number>()
  for (const option of candidates) {
    const r = route(option)
    if (sequential) {
      if (r.length > path.length) next.add(r[path.length])
    } else for (const j of r) if (!path.includes(j)) next.add(j)
  }
  return { exact, next: [...next], candidates, sequential }
}
export function roleHint(code: string | undefined, n: number) {
  const messages: Record<string, string[]> = {
    'XP-A:2': ['Chọn quân dẫn đầu', 'Chọn địch để cướp Lực'],
    'XP-B:0': ['Chọn quân sẽ lùi', 'Chọn quân sẽ bị đẩy'],
    'XP-B:1': ['Chọn địch vừa bị đẩy', 'Chọn địch cùng hàng'],
    'XP-T:3': ['Chọn quân cần đặt', 'Chọn quân làm mốc'],
    'LT-V:2': ['Chọn địch bị đẩy 2 bước', 'Chọn địch bị đẩy 1 bước'],
    'LT-P:0': ['Chọn quân bị soi', 'Chọn quân tiến lên'],
    'TC-A:2': ['Chọn đồng minh vừa lùi', 'Chọn địch để phản công'],
    'TC-B:2': ['Chọn Tướng trong Vực', 'Chọn địch bị đẩy'],
    'HB1-CK:0': ['Chọn đồng minh đứng trên ô khác màu'],
    'HB1-CK:1': ['Chọn đồng minh cùng màu ô để trao Lực'],
    'HB1-CK:2': ['Chọn địch có Lực trên ô cùng màu'],
    'HB1-CK:3': ['Chọn đồng minh cùng màu ô', 'Chọn đồng minh thứ hai cùng màu ô'],
    'HB1-QS:2': ['Chọn quân làm mốc', 'Chọn quân bị kéo'],
  }
  return messages[code ?? '']?.[n] ?? (n ? 'Chọn thêm một cầu sáng' : 'Chạm cầu sáng để chọn')
}
// A public projection of direct movement. Never resolve a hidden piece's identity
// or forecast what happens after crossing the edge. No hidden bot decisions are run.
export function landings(s: State, a: Action | undefined, me: number) {
  const marks = new Map<number, number>()
  if (!a) return marks
  if (a.kind === 'move') marks.set(a.i, Math.min(5, s.men[a.i].p + a.n))
  if (a.kind === 'reset') marks.set(a.i, 0)
  if (a.kind === 'cast' && a.code !== 'HB1-QS:3') {
    const visible = { ...s, men: s.men.map((m, i) => (known(s, me, i) ? m : { ...m, id: 'XP-K' })) }
    // A fall is recorded before Hộ Giá can move a known King back to the start.
    const forecast = (state: State, command: Action) =>
      E.step(
        state,
        command,
        undefined,
        (_, __, effect, indices) => {
          if (effect === 'fall') for (const i of indices) marks.set(i, 5)
        },
        false,
      )
    let result = forecast(visible, a)
    if (result.ask === 'block') result = forecast(result, { kind: 'allow' })
    s.men.forEach((m, i) => {
      const p = result.men[i].p
      if (m.p !== p && m.p < 5 && !marks.has(i)) marks.set(i, Math.min(5, p))
    })
  }
  return marks
}
