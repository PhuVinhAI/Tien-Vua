import { bname, checkSet } from './bookRules'
import { skillForce } from '../core/model'
export { bname, checkSet, modes, uyName } from './bookRules'
import { branches } from '../core/promotion'
import { computed, ref, shallowRef, shallowReactive } from 'vue'
import { choiceSide, fixedBridge } from '../core/orders.ts'
import catalog from '../data/catalog.json' with { type: 'json' }
import rules from '../data/rulesData.json'
import type { Book, Unit, Skill } from './types'
import { read, store } from './storage'
import { say } from './navigation'
export const types: Record<string, string[]> = rules.types
export const sides = ['P', 'Q'],
  colors = ['Vàng', 'Xanh nhạt', 'Xanh dương', 'Hồng'],
  inks = ['#ecb12a', '#82dfd5', '#3183ea', '#e679ac']
export const four = [0, 1, 2, 3],
  levels = [...four, 4],
  swatches = [0, 2, 1, 3]
export const label = (i: number) => sides[i >> 2] + ' · ' + colors[i % 4]
export function orderLabel(cmd: number) {
  const team = choiceSide(cmd)
  return fixedBridge(cmd)
    ? label(cmd)
    : team === null
      ? 'Chờ chỉ định'
      : 'Chọn màu phe ' + sides[team]
}
export const full = (b: Book) => b.kind === 'deck'
export const squad = (b: Book) =>
  !full(b) && [3, 4].includes(b.members.length) && b.members.every((u) => !u.king)
// Four officers give four playable trios. Keep the original three first.
export const reserves = (b: Book) =>
  squad(b) && b.members.length === 4 ? b.members.map((u) => u.id).reverse() : ['']
// Imported packs replace the list. The immutable units need no nested proxies.
export const books = shallowRef<Book[]>(shallowReactive([...catalog]))
export const units = computed<Unit[]>(() =>
  books.value.flatMap((b) => b.members.map((m) => ({ ...m, set: b.id }))),
)
const index = computed(() => new Map(units.value.map((x) => [x.id, x])))
export const by = (id: string) => index.value.get(id)!
const bookIndex = computed(() => new Map(books.value.map((b) => [b.id, b])))
export const group = (id: string) => bookIndex.value.get(id)!
export const skills = computed(() =>
  ([...units.value, ...branches] as Unit[]).flatMap((u) =>
    u.skills.flatMap((r, b) =>
      r.reveal
        ? [
            { u, r, b },
            { u, r: r.reveal, b },
          ]
        : [{ u, r, b }],
    ),
  ),
)
export const norm = (x: string) =>
  x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').trim()
// Build the accent-insensitive text only on the first search. A replaced pack
// invalidates the computed index. Each form is a separate searchable document.
export function searchable<T>(
  rows: () => T[],
  describe: (item: T) => string | string[],
  query: () => string,
) {
  const documents = computed(() =>
    rows().map((row) => {
      const text = describe(row)
      return (Array.isArray(text) ? text : [text]).map(norm)
    }),
  )
  return computed(() => {
    const q = norm(query())
    if (!q) return rows()
    const words = q.split(/\s+/)
    const index = documents.value
    return rows().filter((_, i) =>
      index[i].some((text) => words.every((word) => text.includes(word))),
    )
  })
}
export const recall = ref('')
export const rankColor = (b: number, r: Skill) =>
  r.type === 'I' ? 'decree' : b === 4 ? 'gold' : 'jade'
export const costText = (r: Skill) =>
  r.type === 'I'
    ? 'Miễn phí'
    : 'ASN'.includes(r.type)
      ? 'Lộ khi khai'
      : r.type === 'V'
        ? 'Tự trục xuất'
        : r.cost + ' Lực'

export const cdText = (r: Skill, b: number) =>
  (
    ({
      I: 'Khai là tính đã dùng. Bị chặn thì mất hiệu ứng. Sang lượt mình hoặc Quy Nguyên chính Vua sẽ hồi Vương Lệnh, kể cả ngay trong lượt.',
      L: 'Một lần trong đợt vừa lộ trên cầu. Chỉ có cơ hội mới khi ẩn lại rồi lộ lần nữa.',
      R: 'Một lần cho lần rơi này.',
      B: 'Một lần ở dạng hiện tại, kể cả khi bị chặn. Quy Nguyên Vua cấp lại quyền VU gốc. Cần tích lại 3 Lực và đúng thế.',
      T: 'Một lần mỗi ván ở Tướng này. Quy Nguyên rồi lên lại Vô Song để nhận lại quyền.',
      K: 'Một lần mỗi ván ở Tướng này. Quy Nguyên rồi lên lại Vô Song để nhận lại quyền.',
      M: 'Khai ngay sau khi lên Thiên Đế và kết thúc ván.',
      V: 'Quân rời Vực ngay khi khai.',
    }) as Record<string, string>
  )[r.type] ||
  (r.oncePerTurn
    ? 'Một lần mỗi lượt, sang lượt mới mở lại.'
    : b === 0 && 'XUC'.includes(r.type)
      ? 'Hồi khi sang lượt. Không có đèn L0.'
      : b === 0
        ? 'Sau QN, khi còn ẩn và đủ điều kiện. Sự kiện của quân khác vẫn được tính nếu còn hợp lệ trong cùng đợt.'
        : 'Hồi khi sang lượt hoặc khi đèn thứ ' + b + ' tắt rồi sáng lại. Vẫn phải đủ điều kiện.')
const timings: Record<string, string> = {
  A: 'Lượt mình · Còn ẩn trên cầu',
  S: 'Cả hai lượt · Còn ẩn trên cầu',
  N: 'Khi địch khai chiêu · Còn ẩn trên cầu',
  X: 'Lượt mình · Trên cầu',
  U: 'Cả hai lượt · Trên cầu',
  I: 'Lượt mình · Vua còn ẩn trên cầu. Ra lệnh trước hoặc sau cú chính. Giữ kín màu Vua',
  V: 'Cả hai lượt · Trong Vực',
  R: 'Đợt vừa rơi · Còn trong Vực, đủ Lực yêu cầu khi rơi và khi khai',
  L: 'Đợt vừa lộ · Còn trên cầu',
  C: 'Khi địch khai chiêu · Trên cầu',
  B: 'Lượt mình · Vua trên cầu, đủ 3 Lực và đúng thế. Khai là lộ Vua',
  T: 'Lượt mình · Tướng Vô Song trên cầu, đủ 3 Lực',
  K: 'Khi địch khai chiêu · Tướng Vô Song trên cầu, đủ 3 Lực',
  M: 'Ngay sau khi lên Thiên Đế · Giải quyết tức thì',
}
export function whenText(r: Skill) {
  return timings[r.type] + (r.when ? '. ' + r.when : '')
}
export const download = (n: string, s: string, m: string) => {
  let a = document.createElement('a'),
    u = URL.createObjectURL(new Blob([s], { type: m }))
  a.href = u
  a.download = n
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(u), 30000)
}
export function jsonFile(list = books.value, n = 'Tien-Vua-Du-Lieu.json') {
  download(
    n,
    JSON.stringify({ format: 'tien-vua/1', collections: list }, null, 2),
    'application/json',
  )
}
export function csv(a: typeof skills.value) {
  if (!a.length) return say('Không có chiêu trong bộ lọc.')
  const rows = [
    [
      'Bộ hoặc pack',
      'Mã quân',
      'Quân',
      'Vai',
      'Sở trường',
      'Mã chiêu',
      'Tên chiêu',
      'Loại',
      'Lực cần có',
      'Lực phải trả',
      'Phí khi khai',
      'Khi khai',
      'Hiệu ứng',
      'Dùng lại',
      'Lý do đặt phí',
    ],
    ...a.map(({ u, r, b }) => [
      group(u.set).name,
      u.id,
      u.name,
      u.king ? 'Vua' : 'Tướng',
      u.role,
      bname(b, r, u.id),
      r.name,
      types[r.type][0],
      skillForce(r, b),
      r.cost,
      costText(r),
      whenText(r),
      r.text,
      cdText(r, b),
      r.why,
    ]),
  ]
  download(
    'Tien-Vua-Chieu.csv',
    '\uFEFF' +
      rows
        .map((row) =>
          row
            .map((x) => {
              let v = String(x ?? '')
              if (/^\s*[=+\-@]/.test(v)) v = "'" + v
              return '"' + v.replaceAll('"', '""') + '"'
            })
            .join(','),
        )
        .join('\r\n'),
    'text/csv;charset=utf-8',
  )
}

export function register(list: Book[]) {
  const updated = [...books.value]
  for (const item of list) updated.push(checkSet(item, updated))
  if (store('additions', updated.slice(catalog.length))) books.value = shallowReactive(updated)
  else throw Error('Không lưu được bộ quân mới.')
}
const savedAdditions = read<Book[]>('additions', [])
for (const item of savedAdditions) {
  try {
    books.value.push(checkSet(item, books.value))
  } catch (e) {
    if (!read('additions-legacy', null)) store('additions-legacy', savedAdditions)
    say(String(e))
  }
}
