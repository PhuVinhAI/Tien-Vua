import { branches, formById } from '../core/promotion'
import { computed, ref } from 'vue'
import { choiceSide, fixedBridge } from '../core/orders.ts'
import catalog from '../data/catalog.json'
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
export const seats = ['Tôi là P', 'Tôi là Q', 'Chủ trò']
export const full = (b: Book) => b.kind === 'deck'
export const squad = (b: Book) =>
  !full(b) && [3, 4].includes(b.members.length) && b.members.every((u) => !u.king)
// Four officers give four playable trios. Keep the original three first.
export const reserves = (b: Book) =>
  squad(b) && b.members.length === 4 ? b.members.map((u) => u.id).reverse() : ['']
export const books = ref<Book[]>(catalog)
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
export const hit = (value: string, q: string) =>
  norm(q)
    .split(/\s+/)
    .every((w) => norm(value).includes(w))
export const recall = ref('')
export const bname = (b: number) => (b === 4 ? 'VU' : 'L' + b)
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
      V: 'Quân rời Vực ngay khi khai.',
    }) as Record<string, string>
  )[r.type] ||
  (b === 0 && 'XUC'.includes(r.type)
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
}
export function whenText(r: Skill) {
  return timings[r.type] + (r.when ? '. ' + r.when : '')
}
export const modes = {
  rush: 'Song kiếm',
  link: 'Liên kết',
  wall: 'Khiên',
  wave: 'Sóng',
  leaf: 'Lá',
  moon: 'Trăng',
}
// Catalog format: a deck is playable by itself. Packs feed the same unit index.
export function checkSet(c: Book, existing: Book[]) {
  const require = (ok: unknown, msg: string) => {
      if (!ok) throw Error(msg)
    },
    validText = (v: unknown) => typeof v === 'string' && v.trim().length > 0,
    code = (v: string) => validText(v) && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(v)
  require(c && ['deck', 'pack'].includes(c.kind), 'Chọn loại bộ hoặc pack.')
  require(code(c.id) &&
    validText(
      c.name,
    ), 'Cần tên và mã bộ. Dùng chữ Latin không dấu, số, gạch nối, gạch dưới hoặc dấu chấm cho mã.')
  require(!existing.some((b) => b.id === c.id), 'Trùng mã bộ ' +
    c.id +
    '. Dữ liệu cũ được giữ nguyên.')
  require(Array.isArray(c.members) && c.members.length, 'Cần có ít nhất 1 quân.')
  if (full(c))
    require(c.members.length === 4 &&
      c.members.filter((u) => u.king === true).length ===
        1, 'Bộ hoàn chỉnh phải có đúng 1 Vua và 3 tướng.')
  if (typeof c.style !== 'string' || !Object.hasOwn(modes, c.style)) c.style = 'wave'
  if (c.plays !== undefined)
    require(Array.isArray(c.plays) &&
      c.plays.every(validText), 'Mục plays phải là danh sách cách đánh.')
  if (c.matchups !== undefined)
    require(Array.isArray(c.matchups) &&
      c.matchups.every(
        (m) => code(m.target) && [m.title, m.play, m.reply, m.why].every(validText),
      ), 'Thiếu thông tin kèo đối đầu.')
  let ids = new Set(existing.flatMap((b) => b.members.map((u) => u.id)))
  for (const u of c.members) {
    require(code(
      u.id,
    ), 'Kiểm tra mã quân. Dùng chữ Latin không dấu hoặc số, không có khoảng trắng.')
    require(!formById(u.id) && !ids.has(u.id), 'Trùng mã quân ' +
      u.id +
      '. Đặt mã mới để giữ riêng hai hồ sơ.')
    ids.add(u.id)
    require(validText(u.name) && validText(u.role) && typeof u.king === 'boolean', 'Quân ' +
      u.id +
      ' cần tên, vai và sở trường.')
    require(Array.isArray(u.skills) &&
      (u.skills.length === 4 || (u.king && u.skills.length === 5)), 'Nhập L0–L3 cho ' +
      u.id +
      '. Chỉ Vua có thể có Vương Uy.')
    u.skills.forEach((s, b) => {
      const prefix = u.id + ' · ' + bname(b) + ' · ',
        ok =
          b === 4
            ? ['B']
            : b === 0
              ? u.king
                ? ['I']
                : ['A', 'S', 'N', 'L']
              : ['X', 'U', 'C', 'V', 'R']
      require(s && ok.includes(s.type), prefix + 'Loại chiêu không đúng vị trí trong bộ kỹ năng.')
      if (s.reveal !== undefined) {
        const e = s.reveal
        require(b === 0 &&
          !u.king &&
          'ASN'.includes(s.type) &&
          e &&
          e.type === 'L' &&
          e.cost === 0 &&
          validText(e.name) &&
          validText(e.text) &&
          e.reveal === undefined &&
          !e.blocksBP &&
          (!e.trigger || ['one', 'two', 'ahead', 'last'].includes(e.trigger)), prefix +
          'Chỉ Sân L0 được ghép thêm một chiêu Lộ có tên, hiệu ứng và phí 0.')
      }
      require(validText(s.name) && validText(s.text), prefix + 'Cần tên và hiệu ứng.')
      require(Number.isInteger(s.cost) &&
        s.cost >= 0 &&
        s.cost <= Math.min(3, b) &&
        (b !== 4 || s.cost === 3) &&
        (s.type !== 'V' || s.cost === 0), prefix + 'Phí Lực không hợp lệ.')
      require(!s.trigger || ['one', 'two', 'ahead', 'last'].includes(s.trigger), prefix +
        'Điều kiện cú chính không hợp lệ.')
      require(s.blocksBP === undefined ||
        (typeof s.blocksBP === 'boolean' && (!s.blocksBP || 'NC'.includes(s.type))), prefix +
        'Chỉ chiêu Chặn được đánh dấu khắc chế Vương Uy.')
    })
  }
  return c
}
const download = (n: string, s: string, m: string) => {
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
      bname(b),
      r.name,
      types[r.type][0],
      Math.min(3, b),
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
  if (store('additions', updated.slice(catalog.length))) books.value = updated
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
