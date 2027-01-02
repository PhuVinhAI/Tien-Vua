import { skillRules, type SkillCode } from '../../core/skills/index.ts'
import { castStepText, type Action, type CastAction, type State } from '../../core/model.ts'
import { E, known } from './match'

// The engine already enumerates every legal action. Keep the original objects for
// useMatch, which rejects reconstructed actions. For unordered pairs, any tap order is valid.
type AimProfile = { hints: string[]; orderedRoles?: string[] }
const attackRoad: AimProfile = {
  hints: [
    'Chọn Tướng mở đường',
    'Chọn địch ở đầu cầu',
    'Chọn thêm Tướng ở cầu thứ hai',
    'Chọn địch ở đầu cầu thứ hai',
  ],
  orderedRoles: ['Mở đường', 'Đòn chính', 'Mở đường thứ hai', 'Đòn phụ'],
}
// A pair with named roles must be selected in order. Symmetric pairs can
// provide hints without assigning an order to the two taps.
const profiles = {
  'XP-V94:2': attackRoad,
  'XP-V94:3': attackRoad,
  'XP-V94:4': attackRoad,
  'XP-THANH:2': attackRoad,
  'XP-THANH:3': attackRoad,
  'XP-THANH:4': attackRoad,
  'XP-THAN:2': attackRoad,
  'XP-THAN:3': attackRoad,
  'XP-THAN:4': attackRoad,
  'XP-DE:0': {
    hints: ['Chọn mũi đối diện Vua địch', 'Chọn mũi hợp kích', 'Chọn Vua địch'],
    orderedRoles: ['Tiễn Vua', 'Hợp kích', 'Trục xuất'],
  },
  'XP-KVS:4': {
    hints: ['Chọn Tướng đang mở đường', 'Chọn Tướng ngang Vua để tiến'],
    orderedRoles: ['Mũi đang mở', 'Mũi thứ hai'],
  },
  'PB-V:4': {
    hints: ['Chọn địch ở ô 3', 'Chọn địch ở ô 4 trên cầu liền kề'],
    orderedRoles: ['Ô 3 · Đẩy 2', 'Ô 4 · Đẩy 2'],
  },
  'PB-F1:3': { hints: ['Chọn địch ở ô 2–3', 'Chọn địch ở ô 2–3 trên cầu liền kề'] },
  'PB-F1:4': { hints: ['Chọn địch ở ô 3–4', 'Chọn địch ở ô 3–4 trên cầu liền kề'] },
  'PB-F2:3': {
    hints: ['Chọn đồng minh ở ô 3–4 để lùi', 'Chọn đồng minh ở ô 1 để tiến và nhận Lực'],
    orderedRoles: ['Lùi về ô 2', 'Tiến tới ô 2 · +1 Lực'],
  },
  'PB-F2:4': {
    hints: ['Chọn quân nhà ở ô 2–3 có địch đối diện', 'Chọn quân nhà thứ hai cùng hàng'],
  },
  'LH-T1:3': {
    hints: ['Chọn đồng minh ở ô 3–4 để lùi', 'Chọn đồng minh ở ô 0–1 để tiến và nhận Lực'],
    orderedRoles: ['Lùi 2', 'Tiến 1 · +1 Lực'],
  },
  'LH-V:4': {
    hints: ['Chọn quân nhà ở ô 2–4 có địch đối diện', 'Chọn quân nhà thứ hai cùng hàng'],
  },
  'LH-F1:3': {
    hints: ['Chọn quân nhà ở ô 2–3 có địch đối diện', 'Chọn quân nhà thứ hai cùng hàng'],
  },
  'LH-F1:4': { hints: ['Chọn quân nhà ở ô 3–4 để đưa về ô 1', 'Chọn quân nhà thứ hai cùng hàng'] },
  'LH-F2:3': { hints: ['Chọn đồng minh ngang hàng Vua để ép cầu đối diện'] },
  'LH-F2:4': { hints: ['Chọn địch thứ hai ở ô 3–4 để đẩy cùng địch đối diện Vua'] },
  'HT-N:1': { hints: ['Chọn Tướng vừa rơi trong Vực'] },
  'HT-N:3': { hints: ['Chọn Tướng vừa rơi có địch đối diện ở ô 2–4'] },
  'HT-V:3': { hints: ['Chọn Tướng vừa rơi trong Vực'] },
  'HT-A:0': {
    hints: ['Chọn đồng minh ở ô 3 để giữ dây', 'Chọn Tướng vừa rơi trong Vực'],
    orderedRoles: ['Giữ dây', 'Kéo lên'],
  },
  'HT-A:2': {
    hints: ['Chọn đồng minh ở mép 4', 'Chọn đồng minh vừa được kéo lên'],
    orderedRoles: ['Lùi 1', 'Nhận Lực'],
  },
  'HT-A:4': { hints: ['Chọn Tướng vừa rơi trong Vực'] },
  'HT-H:2': {
    hints: ['Chọn đồng minh ở mép 4', 'Chọn đồng minh ở ô 1–2'],
    orderedRoles: ['Rời mép', 'Lên mép'],
  },
  'TS-V:2': {
    hints: ['Chọn bạn cùng màu ô với Vua', 'Chọn địch cùng màu ô với Vua'],
    orderedRoles: ['Nhận Lực', 'Đẩy 2'],
  },
  'TS-X:3': {
    hints: ['Chọn địch cùng màu ô ở 0–2', 'Chọn địch đứng trên màu ô đáp'],
    orderedRoles: ['Đẩy 2', 'Đẩy 3'],
  },
  'TS-D:0': { hints: ['Chọn đồng minh cần đổi màu ô'] },
  'TS-D:2': { hints: ['Chọn đồng minh có đường tới màu còn thiếu'] },
  'TS-D:3': { hints: ['Chọn quân nhà ngoài gốc', 'Chọn quân thứ hai cùng màu ô'] },
  'TS-V:1': { hints: ['Chọn địch cùng màu ô với Vua'] },
  'TS-V:3': { hints: ['Chọn địch ở màu ô phe nhà có', 'Chọn màu thứ hai có quân nhà'] },
  'TS-A:4': { hints: ['Chọn bạn cùng màu ô với Vua', 'Chọn bạn thứ hai cùng màu ô'] },
  'TS-B:3': { hints: ['Chọn địch ở màu ô phe nhà có', 'Chọn màu thứ hai', 'Chọn màu thứ ba'] },
  'XP-A:2': {
    hints: ['Chọn quân dẫn đầu', 'Chọn địch để cướp Lực'],
    orderedRoles: ['Dẫn đầu', 'Mất Lực'],
  },
  'XP-B:0': { hints: ['Chọn quân sẽ lùi', 'Chọn quân sẽ bị đẩy'], orderedRoles: ['Lùi', 'Đẩy'] },
  'XP-B:1': {
    hints: ['Chọn địch vừa bị đẩy', 'Chọn địch cùng hàng'],
    orderedRoles: ['Vừa đẩy', 'Đẩy'],
  },
  'XP-T:3': { hints: ['Chọn quân cần đặt', 'Chọn quân làm mốc'], orderedRoles: ['Đặt', 'Mốc'] },
  'LT-V:2': {
    hints: ['Chọn địch bị đẩy 2 bước', 'Chọn địch bị đẩy 1 bước'],
    orderedRoles: ['Đẩy 2', 'Đẩy 1'],
  },
  'LT-P:0': {
    hints: ['Chọn một địch đang có đồng đội cùng hàng để soi', 'Chọn địch tiến lên'],
    orderedRoles: ['Soi', 'Tiến'],
  },
  'TC-V:1': { hints: ['Chọn đồng minh ở gốc để nhận 1 Lực'] },
  'TC-A:2': {
    hints: ['Chọn đồng minh vừa lùi', 'Chọn địch để phản công'],
    orderedRoles: ['Vừa lùi', 'Đẩy'],
  },
  'TC-B:2': { hints: ['Chọn Tướng trong Vực', 'Chọn địch bị đẩy'], orderedRoles: ['Tiễn', 'Đẩy'] },
  'HB1-CK:0': { hints: ['Chọn đồng minh đứng trên ô khác màu'] },
  'HB1-CK:1': { hints: ['Chọn đồng minh cùng màu ô để trao Lực'] },
  'HB1-CK:2': { hints: ['Chọn địch có Lực trên ô cùng màu'] },
  'HB1-CK:3': { hints: ['Chọn đồng minh cùng màu ô', 'Chọn đồng minh thứ hai cùng màu ô'] },
  'HB1-QS:2': { hints: ['Chọn quân làm mốc', 'Chọn quân bị kéo'], orderedRoles: ['Mốc', 'Kéo'] },
} satisfies Partial<Record<SkillCode, AimProfile>>
const aimProfiles: Readonly<Record<string, AimProfile | undefined>> = profiles
// The forward Dệt lối keeps its original action key, which omits distance.
const optionalStep = new Set<string>([
  'XP-V94:3',
  'XP-K94:3',
  'XP-KVS:3',
  'XP-THANH:3',
  'XP-THANH:4',
  'XP-THAN:3',
  'XP-GVS:0',
  'XP-GVS:2',
])
export const choiceDistance = (a: Action) =>
  a.n ??
  a.distance ??
  (a.code === 'TS-D:2' ? 1 : a.code && optionalStep.has(a.code) ? 0 : undefined)
export function castChoiceLabel(a: CastAction) {
  if (a.code === 'TS-D:2') return a.distance === -1 ? 'Lùi 1' : 'Tiến 1'
  if (optionalStep.has(a.code)) return a.distance ? castStepText(a) : 'Giữ ô'
  return '−' + a.distance
}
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
  const sequential = !!a.code && !!aimProfiles[a.code]?.orderedRoles
  return narrowAim(list, sequential, path)
}
export function narrowAim(list: Action[], sequential: boolean, path: number[]) {
  const candidates = !path.length
    ? list
    : list.filter((x) => {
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
export function roleBadges(a: Action | undefined, path: number[], next: number[], fixed: boolean) {
  const badges = new Map<number, string>()
  if (a?.kind !== 'cast') return badges
  const tags = aimProfiles[a.code]?.orderedRoles
  path.forEach((i, n) => {
    const text =
      tags?.[n] ??
      (a.code === 'XP-B:2' && path.length === 2 && a.a.includes(i)
        ? 'Đẩy ' + (a.a.indexOf(i) + 1)
        : undefined)
    if (text) badges.set(i, n + 1 + ' · ' + text)
    else if (fixed) badges.set(i, 'Đã chọn')
  })
  if (tags?.[path.length])
    for (const i of next) badges.set(i, path.length + 1 + ' · ' + tags[path.length])
  return badges
}

export function roleHint(code: string | undefined, n: number) {
  return (
    aimProfiles[code ?? '']?.hints[n] ?? (n ? 'Chọn thêm một cầu sáng' : 'Chạm cầu sáng để chọn')
  )
}
// A public projection of direct movement. Never resolve a hidden piece's identity
// or forecast what happens after crossing the edge. No hidden bot decisions are run.
export function landings(s: State, a: Action | undefined, me: number) {
  const marks = new Map<number, number>()
  if (!a) return marks
  if (a.kind === 'move') marks.set(a.i, Math.min(5, s.men[a.i].p + a.n))
  if (a.kind === 'reset') marks.set(a.i, 0)
  if (a.kind === 'cast' && !skillRules[a.code]?.chooseVictim) {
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
      if (m.p !== p && (m.p < 5 || result.men[i].rescue === 'fresh') && !marks.has(i))
        marks.set(i, Math.min(5, p))
    })
  }
  return marks
}
