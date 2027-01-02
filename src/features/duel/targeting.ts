import type { SkillCode } from '../../core/skills/index.ts'
import { castStepText, type Action, type CastAction, type State } from '../../core/model.ts'
import { E, known } from './match'
import { placementLane } from '../../core/tuSac'

// The engine already enumerates every legal action. Keep the original objects for
// useMatch, which rejects reconstructed actions. For unordered pairs, any tap order is valid.
type AimProfile = { hints: string[]; orderedRoles?: string[]; prefix?: number }
const attackRoad: AimProfile = {
  hints: [
    'Chọn Tướng mở đường',
    'Chọn địch ở đầu cầu',
    'Chọn thêm Tướng ở cầu thứ hai',
    'Chọn địch ở đầu cầu thứ hai',
  ],
  orderedRoles: ['Mở đường', 'Đòn chính', 'Mở đường thứ hai', 'Đòn phụ'],
}
const judgment: AimProfile = {
  hints: ['Chọn địch chịu đòn 2 bước', 'Chọn địch chịu đòn 1 bước'],
  orderedRoles: ['Đẩy 2', 'Đẩy 1'],
}
const watchAnchor: AimProfile = { hints: ['Chọn hậu vệ để nhắm địch ở cầu đối diện'] }
const watchTransfer: AimProfile = {
  hints: ['Chọn hậu vệ của cửa', 'Chọn đồng minh nhận Lực'],
  orderedRoles: ['Cửa', 'Nhận Lực'],
}
const watchSwap: AimProfile = {
  hints: ['Chọn tiền vệ', 'Chọn hậu vệ'],
  orderedRoles: ['Lùi', 'Tiến'],
}
const watchRecall: AimProfile = {
  hints: ['Chọn quân nhà ở ô 3–4', 'Chọn thêm quân về ô 2', 'Chọn quân thứ ba nếu muốn'],
  orderedRoles: ['Về ô 2', 'Về ô 2', 'Về ô 2'],
}
const swapForGeneral: AimProfile = {
  hints: ['Chọn Tướng sẽ ghép cặp và nhận Lực', 'Chọn quân nhà để đổi ô'],
  orderedRoles: ['Tướng nhận Lực', 'Đổi ô'],
}
const liftRow: AimProfile = {
  hints: ['Chọn Tướng sẽ nhận Lực', 'Chọn cặp thứ hai', 'Chọn cặp thứ ba nếu muốn'],
  orderedRoles: ['Tướng nhận Lực', 'Nâng cặp', 'Nâng cặp'],
  prefix: 1,
}
const rigTide: AimProfile = {
  hints: ['Chọn đồng minh lên mép giữ dây', 'Chọn đồng minh về ô 2'],
  orderedRoles: ['Đầu giữ', 'Đầu về'],
}
const pullTide: AimProfile = {
  hints: ['Chọn đồng minh lên mép giữ dây', 'Chọn Tướng vừa rơi trong Vực'],
  orderedRoles: ['Đầu giữ', 'Kéo lên'],
}
const rescueTide: AimProfile = { hints: ['Chọn Tướng vừa rơi trong Vực'] }
const tidalTarget: AimProfile = { hints: ['Chọn cầu nhà có Vệt Triều'] }
const twoWakes: AimProfile = { hints: ['Chọn cầu mang vệt thứ nhất', 'Chọn cầu mang vệt thứ hai'] }
const wakeAndBridge: AimProfile = {
  hints: ['Chọn cầu nhà có Vệt Triều', 'Chọn cầu nhà kề bên'],
  orderedRoles: ['Dùng vệt', 'Cầu kề'],
}
const glide: AimProfile = { hints: ['Chọn quân còn quyền Bơi né để Lướt'] }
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
  'LH-V:2': { hints: ['Chọn cầu có vệt do Bơi né'] },
  'LH-V:4': tidalTarget,
  'LH-T1:0L': glide,
  'LH-T1:2': tidalTarget,
  'LH-T2:0': {
    hints: ['Chọn cầu mang vệt làm mốc', 'Chọn Ốc Ngọc hoặc quân mang vệt nhận Lực'],
    orderedRoles: ['Mốc vệt', 'Nhận Lực'],
  },
  'LH-T2:1': tidalTarget,
  'LH-T2:3': tidalTarget,
  'LH-T3:1': { hints: ['Chọn địch đối diện để đẩy, hoặc Gác Bờ để Lướt'] },
  'LH-T3:3': tidalTarget,
  'LH-F1:0': glide,
  'LH-F1:1': tidalTarget,
  'LH-F1:2': glide,
  'LH-F1:3': twoWakes,
  'LH-F1:4': wakeAndBridge,
  'LH-F2:0': { hints: ['Chọn Tướng tuyến thấp để Lướt Triều'] },
  'LH-F2:1': tidalTarget,
  'LH-F2:2': tidalTarget,
  'LH-F2:3': twoWakes,
  'LH-F2:4': wakeAndBridge,
  'LH-T1-VS:0': glide,
  'LH-T1-VS:2': {
    hints: ['Chọn quân có vệt để rút', 'Chọn quân khác nhận thêm Lực'],
    orderedRoles: ['Rút · Có thể nhận Lực', 'Nhận Lực'],
  },
  'LH-T1-VS:3': {
    hints: ['Chọn quân tuyến trước lùi 2', 'Chọn quân tuyến sau để Lướt và nhận Lực'],
    orderedRoles: ['Lùi 2', 'Lướt · Nhận Lực'],
  },
  'LH-T1-VS:4': { hints: ['Chọn đồng minh đầu tiên để Lướt', 'Chọn đồng minh thứ hai để Lướt'] },
  'LH-T2-VS:0': tidalTarget,
  'LH-T2-VS:1': tidalTarget,
  'LH-T2-VS:3': tidalTarget,
  'LH-T2-VS:4': {
    hints: ['Chọn vệt đối diện địch ô 2–4', 'Chọn địch ở mép trên cầu kề'],
    orderedRoles: ['Mốc đẩy 3', 'Đẩy 1'],
  },
  'LH-T3-VS:1': { hints: ['Chọn địch đối diện để đẩy, hoặc Thạch Đê để Lướt'] },
  'LH-T3-VS:3': tidalTarget,
  'HT-V:2': rigTide,
  'HT-V:3': rescueTide,
  'HT-N:1': rescueTide,
  'HT-N:3': { hints: ['Chọn đầu về ở mép hoặc trong Vực, có địch đối diện ở ô 2–3'] },
  'HT-A:0': pullTide,
  'HT-A:2': rigTide,
  'HT-A:4': pullTide,
  'HT-B:0': rigTide,
  'HT-B:2': rigTide,
  'HT-N-VS:1': rescueTide,
  'HT-N-VS:3': { hints: ['Chọn đầu về ở mép hoặc trong Vực, có địch đối diện ở ô 2–3'] },
  'HT-H-VS:2': {
    hints: ['Chọn đầu giữ hoặc quân vừa lùi để cấp Lực', 'Chọn đầu về để cấp Lực'],
    orderedRoles: ['Nhận Lực', 'Nhận Lực'],
  },
  'HT-H-VS:4': {
    hints: ['Chọn người ở mép', 'Chọn người ở ô 2'],
    orderedRoles: ['Rút', 'Nhận 2 Lực'],
  },
  'TS-V:2': {
    hints: ['Chọn đồng minh giữ màu dấu để nạp Lực', 'Chọn đích Nối khác quân mang dấu'],
    orderedRoles: ['Nhận Lực', 'Đích Nối'],
  },
  'TS-A:2': {
    hints: ['Chọn người giữ màu dấu hoặc màu liền sau', 'Chọn đích Nối khác quân mang dấu'],
    orderedRoles: ['Nhận Lực', 'Đích Nối'],
  },
  'TS-B:2': {
    hints: ['Chọn đồng minh ngoài gốc để nạp Lực', 'Chọn đích Nối khác quân mang dấu'],
    orderedRoles: ['Nhận Lực', 'Đích Nối'],
  },
  'TS-X:3': {
    hints: ['Chọn đích Nối ở ô 1–3', 'Chọn địch trên màu ô đáp của đích Nối'],
    orderedRoles: ['Đẩy 1', 'Đẩy 2'],
  },
  'TS-X-VS:3': {
    hints: ['Chọn đích Nối ở ô 1–3', 'Chọn địch trên màu ô đáp của đích Nối'],
    orderedRoles: ['Đẩy 1', 'Đẩy 3'],
  },
  'TS-X-VS:4': {
    hints: ['Chọn đích Nối', 'Chọn địch trên màu khác đang được nhà giữ'],
    orderedRoles: ['Đẩy 3', 'Đẩy 2'],
  },
  'TS-D:0': { hints: ['Chọn đồng minh dời một ô về màu Thợ dệt'] },
  'TS-D:0L': { hints: ['Chọn đồng minh cùng màu để dời sang màu trống'] },
  'TS-D:2': { hints: ['Chọn đồng minh có đường tới màu còn thiếu'] },
  'TS-D:3': {
    hints: ['Chọn quân ở ô 3–4', 'Có thể chọn quân thứ hai khác màu'],
    orderedRoles: ['Rút · Có thể nhận Lực', 'Rút'],
  },
  'TS-D-VS:2': {
    hints: ['Chọn đồng minh thứ nhất và ô đáp', 'Chọn đồng minh thứ hai tới màu trống khác'],
    orderedRoles: ['Dời & cấp Lực', 'Dời & cấp Lực'],
  },
  'TS-D-VS:3': { hints: ['Chọn quân ở ô 2–4', 'Có thể chọn quân thứ hai khác màu'], prefix: 2 },
  'TS-V:1': { hints: ['Chọn địch cùng màu ô với Vua'] },
  'TS-V:3': { hints: ['Chọn địch ở màu ô phe nhà có', 'Chọn màu thứ hai có quân nhà'] },
  'TS-A:4': {
    hints: ['Chọn địch cùng màu ô với Vua', 'Chọn địch trên màu liền sau'],
    orderedRoles: ['Đẩy 3', 'Đẩy 1'],
  },
  'TS-B:3': { hints: ['Chọn địch ở màu ô phe nhà có', 'Chọn màu thứ hai', 'Chọn màu thứ ba'] },
  'LT-V:0': { hints: ['Chọn quân nhà để ghép cặp', 'Chọn quân nhà ở cầu thứ hai'] },
  'LT-V:2': { hints: ['Chọn một quân nhà', 'Chọn quân nhà để đổi ô và tạo cặp'] },
  'LT-V:3': {
    hints: ['Chọn quân nhà làm mốc', 'Chọn quân nhà đưa về hàng mốc', 'Chọn quân nhà thứ hai'],
    orderedRoles: ['Hàng mốc', 'Đặt vào hàng', 'Đặt vào hàng'],
    prefix: 1,
  },
  'LT-V:4': liftRow,
  'LT-C:1': { hints: ['Chọn quân vừa đi Cú chính để trả về ô cũ'] },
  'LT-C:3': { hints: ['Chọn Tướng nhà vừa rơi trong Vực'] },
  'LT-H:2': { hints: ['Chọn đồng minh cùng hàng để cấp 2 Lực'] },
  'LT-P:0': { hints: ['Chọn địch còn ẩn trong một cặp ngang'] },
  'LT-P:2': judgment,
  'LT-V-SV:2': swapForGeneral,
  'LT-V-SV:3': { hints: ['Chọn quân thuộc hàng gương cần giữ ô'] },
  'LT-V-SV:4': liftRow,
  'LT-V-TV:2': swapForGeneral,
  'LT-V-TV:3': {
    hints: ['Chọn cặp làm mốc', 'Chọn cặp sẽ đưa về hàng mốc'],
    orderedRoles: ['Hàng mốc', 'Đặt cặp'],
  },
  'LT-V-TV:4': {
    hints: ['Chọn cặp làm mốc', 'Chọn cầu ở hàng ngay phía Vực'],
    orderedRoles: ['Hàng mốc', 'Cầu phía trước'],
  },
  'LT-C-VS:1': { hints: ['Chọn quân vừa đi Cú chính để trả về cặp cũ'] },
  'LT-C-VS:3': { hints: ['Chọn Tướng nhà vừa rơi trong Vực'] },
  'LT-C-VS:4': {
    hints: ['Chọn cặp làm mốc', 'Chọn quân nhà của cặp sẽ đặt và nhận Lực'],
    orderedRoles: ['Hàng mốc', 'Đặt cặp · +1 Lực'],
  },
  'LT-H-VS:2': { hints: ['Chọn đồng minh nhận Lực', 'Chọn đồng minh thứ hai để chia Lực'] },
  'LT-P-VS:2': judgment,
  'TC-V:0': { hints: ['Chọn quân nhà đứng cùng hàng 2–3 để lùi 1'] },
  'TC-V:1': { hints: ['Chọn hậu vệ vừa rút để nhận 1 Lực'] },
  'TC-V:4': watchRecall,
  'TC-A:4': watchRecall,
  'TC-B:0': {
    hints: ['Chọn đồng minh ngang Vua', 'Chọn thêm đồng minh nếu muốn'],
    orderedRoles: ['Lùi 1', 'Lùi 1'],
  },
  'TC-B:1': {
    hints: ['Chọn hậu vệ nhận 2 Lực', 'Chọn hậu vệ nhận 1 Lực nếu muốn'],
    orderedRoles: ['+2 Lực', '+1 Lực'],
  },
  'TC-B:2': watchRecall,
  'TC-B:3': {
    hints: ['Chọn quân được che', 'Chọn quân được che thứ hai nếu muốn'],
    orderedRoles: ['Che', 'Che'],
  },
  'TC-B:4': watchRecall,
  'TC-L:0L': { hints: ['Chọn đồng minh ngang Lính gác để lùi 1'] },
  'TC-C:0': watchAnchor,
  'TC-C:1': watchAnchor,
  'TC-C:2': watchAnchor,
  'TC-C:3': watchAnchor,
  'TC-C-VS:0': watchAnchor,
  'TC-C-VS:1': watchAnchor,
  'TC-C-VS:2': watchAnchor,
  'TC-C-VS:3': {
    hints: ['Chọn hậu vệ có địch chịu đẩy 2', 'Chọn hậu vệ cùng hàng có địch chịu đẩy 1'],
    orderedRoles: ['Đẩy 2', 'Đẩy 1'],
  },
  'TC-C-VS:4': watchAnchor,
  'TC-S:0': watchSwap,
  'TC-S:1': watchTransfer,
  'TC-S:2': watchSwap,
  'TC-S:3': { hints: ['Chọn hậu vệ vừa rút', 'Chọn tiền vệ'], orderedRoles: ['Hậu vệ', 'Tiền vệ'] },
  'TC-S-VS:1': watchTransfer,
  'TC-S-VS:2': watchSwap,
  'TC-S-VS:4': watchSwap,
} satisfies Partial<Record<SkillCode, AimProfile>>
const aimProfiles: Readonly<Record<string, AimProfile | undefined>> = profiles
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
  a.n ?? a.distance ?? (a.code && optionalStep.has(a.code) ? 0 : undefined)
export function castChoiceLabel(a: CastAction) {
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
  const profile = a.code && aimProfiles[a.code]
  const sequential = profile ? (profile.prefix ?? !!profile.orderedRoles) : false
  return narrowAim(list, sequential, path)
}
export function narrowAim(list: Action[], sequential: boolean | number, path: number[]) {
  const prefix = sequential === true ? Infinity : sequential || 0
  const candidates = !path.length
    ? list
    : list.filter((x) => {
        const r = route(x)
        return path.every((j, k) => (k < prefix ? r[k] === j : r.slice(prefix).includes(j)))
      })
  const exact = candidates.filter((x) => route(x).length === path.length)
  const next = new Set<number>()
  for (const option of candidates) {
    const r = route(option)
    if (path.length < prefix) {
      if (r.length > path.length) next.add(r[path.length])
    } else for (const j of r.slice(prefix)) if (!path.includes(j)) next.add(j)
  }
  return { exact, next: [...next], candidates, sequential }
}
export type CellChoice = { lane: number; cell: number }

export function aimCells(
  list: Action[],
  sequential: boolean | number,
  path: number[],
  chosen: number[],
) {
  const take = (prefix: number[]) =>
    narrowAim(
      list.filter((a) => prefix.every((cell, n) => cell === a.cells?.[n])),
      sequential,
      path,
    )
  const cells = chosen.slice()
  let field = take(cells)
  for (let n = cells.length; n < path.length; n++) {
    const sample = field.candidates.find((a): a is CastAction => a.kind === 'cast' && !!a.cells)
    if (!sample) break
    const options = [...new Set(field.candidates.flatMap((a) => a.cells?.[n] ?? []))]
    if (options.length > 1) {
      const lane = placementLane(sample, n)
      return {
        ...field,
        next: [],
        exact: [],
        cells,
        options: options.map((cell) => ({ lane, cell })),
      }
    }
    if (!options.length) break
    cells.push(options[0])
    field = take(cells)
  }
  return { ...field, cells, options: [] as CellChoice[] }
}
export function roleBadges(a: Action | undefined, path: number[], next: number[], fixed: boolean) {
  const badges = new Map<number, string>()
  if (a?.kind !== 'cast') return badges
  const tags = aimProfiles[a.code]?.orderedRoles
  path.forEach((i, n) => {
    const text = tags?.[n]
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
  if (a.kind === 'cast') {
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
