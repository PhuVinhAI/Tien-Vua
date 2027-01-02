import { formById, promotionRank } from '../core/promotion.ts'
import type { Book, Piece, Skill } from './types.ts'
export function uyName(formId?: string) {
  const rank = promotionRank(formById(formId))
  if (rank?.tone === 'holy') return 'Thánh Uy'
  if (rank?.tone === 'divine') return 'Thần Uy'
}

export const bname = (b: number, skill?: Pick<Skill, 'type'>, formId?: string) =>
  skill?.type === 'I'
    ? 'VL'
    : skill?.type === 'M'
      ? 'Thiên Mệnh'
      : skill?.type === 'T' || skill?.type === 'K'
        ? 'Tuyệt Kỹ'
        : b === 4
          ? (uyName(formId) ?? 'VU')
          : 'L' + b
export const modes = {
  rush: 'Song kiếm',
  link: 'Liên kết',
  wall: 'Khiên',
  wave: 'Sóng',
  vexillum: 'Cờ Tứ Sắc',
  leaf: 'Lá',
  moon: 'Trăng',
}
// Catalog format: a deck is playable by itself. Packs feed the same unit index.
const retiredPack = 'HB1'
const retiredOfficers = new Set(['HB1-QS', 'HB1-HV', 'HB1-DK', 'HB1-CK'])
export const retiredOfficer = (id: string) => retiredOfficers.has(id)
export const retiredPackText = 'Hợp Binh đã rời danh mục.'

const requireValid = (ok: unknown, msg: string) => {
    if (!ok) throw Error(msg)
  },
  validText = (v: unknown) => typeof v === 'string' && v.trim().length > 0,
  code = (v: string) => validText(v) && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(v)
export function checkSet(c: Book, existing: Book[]) {
  requireValid(c && ['deck', 'pack'].includes(c.kind), 'Chọn loại bộ hoặc pack.')
  requireValid(
    code(c.id) && validText(c.name),
    'Cần tên và mã bộ. Dùng chữ Latin không dấu, số, gạch nối, gạch dưới hoặc dấu chấm cho mã.',
  )
  requireValid(c.id !== retiredPack, retiredPackText)
  requireValid(
    !existing.some((b) => b.id === c.id),
    'Trùng mã bộ ' + c.id + '. Dữ liệu cũ được giữ nguyên.',
  )
  requireValid(Array.isArray(c.members) && c.members.length, 'Cần có ít nhất 1 quân.')
  if (c.kind === 'deck')
    requireValid(
      c.members.length === 4 && c.members.filter((u) => u.king === true).length === 1,
      'Bộ hoàn chỉnh phải có đúng 1 Vua và 3 tướng.',
    )
  if (typeof c.style !== 'string' || !Object.hasOwn(modes, c.style)) c.style = 'wave'
  if (c.plays !== undefined)
    requireValid(
      Array.isArray(c.plays) && c.plays.every(validText),
      'Mục plays phải là danh sách cách đánh.',
    )
  if (c.matchups !== undefined)
    requireValid(
      Array.isArray(c.matchups) &&
        c.matchups.every(
          (m) => code(m.target) && [m.title, m.play, m.reply, m.why].every(validText),
        ),
      'Thiếu thông tin kèo đối đầu.',
    )
  let ids = new Set(existing.flatMap((b) => b.members.map((u) => u.id)))
  for (const u of c.members) {
    requireValid(
      code(u.id),
      'Kiểm tra mã quân. Dùng chữ Latin không dấu hoặc số, không có khoảng trắng.',
    )
    requireValid(!retiredOfficer(u.id), retiredPackText)
    requireValid(
      !formById(u.id) && !ids.has(u.id),
      'Trùng mã quân ' + u.id + '. Đặt mã mới để giữ riêng hai hồ sơ.',
    )
    ids.add(u.id)
    requireValid(
      validText(u.name) && validText(u.role) && typeof u.king === 'boolean',
      'Quân ' + u.id + ' cần tên, vai và sở trường.',
    )
    requireValid(
      Array.isArray(u.skills) && (u.skills.length === 4 || (u.king && u.skills.length === 5)),
      'Nhập L0–L3 cho ' + u.id + '. Chỉ Vua có thể có Vương Uy.',
    )
    checkSlots(u)
  }
  return c
}
export function checkSlots(u: Piece, form = false) {
  const emperor = form && u.king && u.skills.length === 1
  u.skills.forEach((s, b) => {
    const prefix = u.id + ' · ' + bname(b, s) + ' · ',
      ok = emperor
        ? ['M']
        : b === 4
          ? u.king
            ? ['B']
            : form
              ? ['T', 'K']
              : []
          : b === 0
            ? form
              ? ['X', 'U', 'C']
              : u.king
                ? ['I']
                : ['A', 'S', 'N', 'L']
            : ['X', 'U', 'C', 'V', 'R']
    requireValid(
      s && ok.includes(s.type),
      prefix + 'Loại chiêu không đúng vị trí trong bộ kỹ năng.',
    )
    if (s.reveal !== undefined) {
      const e = s.reveal
      requireValid(
        b === 0 &&
          !u.king &&
          'ASN'.includes(s.type) &&
          e &&
          e.type === 'L' &&
          e.cost === 0 &&
          validText(e.name) &&
          validText(e.text) &&
          e.reveal === undefined &&
          !e.blocksBP &&
          (!e.trigger || ['one', 'two', 'ahead', 'last'].includes(e.trigger)),
        prefix + 'Chỉ Sân L0 được ghép thêm một chiêu Lộ có tên, hiệu ứng và phí 0.',
      )
    }
    requireValid(validText(s.name) && validText(s.text), prefix + 'Cần tên và hiệu ứng.')
    requireValid(
      s.minForce === undefined ||
        (Number.isInteger(s.minForce) && s.minForce >= s.cost && s.minForce <= Math.min(3, b)),
      prefix + 'Ngưỡng Lực không hợp lệ.',
    )
    requireValid(
      Number.isInteger(s.cost) &&
        s.cost >= 0 &&
        s.cost <= Math.min(3, b) &&
        (b !== 4 || s.cost === 3) &&
        (s.type !== 'V' || s.cost === 0),
      prefix + 'Phí Lực không hợp lệ.',
    )
    requireValid(
      !s.trigger || ['one', 'two', 'ahead', 'last'].includes(s.trigger),
      prefix + 'Điều kiện cú chính không hợp lệ.',
    )
    requireValid(
      s.blocksBP === undefined ||
        (typeof s.blocksBP === 'boolean' && (!s.blocksBP || 'NCK'.includes(s.type))),
      prefix + 'Chỉ chiêu Chặn được đánh dấu khắc chế Vương Uy.',
    )
  })
}
