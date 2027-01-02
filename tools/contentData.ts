import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkSet, checkSlots, modes } from '../src/domain/bookRules.ts'
import { realms } from '../src/domain/origins.ts'
import type { Identity } from '../src/domain/identities.ts'
import type { Book, Piece, Skill } from '../src/domain/types.ts'
import type { Branch } from '../src/core/promotion.ts'
import { isPassiveId } from '../src/core/passives.ts'

export type Content = { books: Book[]; forms: Branch[]; identities: Record<string, Identity> }
export type Draft = Omit<Content, 'books'> & { book: Book }

function ensure(ok: unknown, message: string): asserts ok {
  if (!ok) throw Error(message)
}
const filled = (v: unknown) => typeof v === 'string' && v.trim().length > 0
const latin = (v: string) =>
  filled(v) && /^[\p{Script=Latin}\p{M} .’'-]+$/u.test(v) && /\p{Script=Latin}/u.test(v)
const pathData = (v?: string) =>
  !!v && /^[Mm][MmLlHhVvSsTtQqCcAaZz0-9.,\s+-]+$/.test(v) && /\d/.test(v)
const formArtDir = resolve(dirname(fileURLToPath(import.meta.url)), '../src/assets/forms')

export function checkId(id: string) {
  ensure(
    /^[A-Z][A-Z0-9_-]*$/.test(id) && typeof id === 'string',
    'Mã phải bắt đầu bằng A–Z, chỉ dùng A–Z, số, dấu - hoặc _.',
  )
}

export function template(kind: string, id: string, amount = kind === 'deck' ? 0 : 4): Draft {
  checkId(id)
  const deck = kind === 'deck'
  ensure(deck || kind === 'pack', 'Chọn deck hoặc pack.')
  ensure(
    Number.isSafeInteger(amount) && amount >= (deck ? 0 : 1),
    'Số nhánh hoặc số tướng không hợp lệ.',
  )
  const identities: Draft['identities'] = {}
  function piece(key: string, king: boolean, form = false): Piece {
    const skills = Array.from(
      { length: king ? 5 : 4 },
      (_, b): Skill => ({
        type: b === 4 ? 'B' : b ? 'X' : form ? 'X' : king ? 'I' : 'A',
        name: '',
        brief: '',
        cost: b === 4 ? 3 : 0,
        text: '',
      }),
    )
    identities[key] = {
      ...(form ? { formName: '' } : { realName: '', country: '', bio: '', mark: '' }),
      ...((form || !king) && { emblem: '' }),
      needs: skills.map(() => ''),
    }
    return { id: key, name: '', king, role: '', skills }
  }
  const members = Array.from({ length: deck ? 4 : amount }, (_, i) =>
    deck && !i ? piece(id + '-V', true) : piece(id + '-T' + (deck ? i : i + 1), false),
  )
  const forms = Array.from({ length: deck ? amount : 0 }, (_, i) => ({
    ...piece(id + '-F' + (i + 1), true, true),
    base: members[0].id,
    set: id,
    tag: 'TV1-' + (i < 26 ? String.fromCharCode(65 + i) : String(i + 1)),
    min: 1,
    condition: '',
  }))
  return { book: { id, kind, name: '', style: 'wave', tagline: '', members }, forms, identities }
}

function checkLocations() {
  const names = new Set<string>(),
    countries = new Set<string>()
  function register(place: { name: string; bio: string }) {
    ensure(
      latin(place.name) && filled(place.bio),
      'Thiếu tên Latin hoặc mô tả địa danh ' + place.name,
    )
    ensure(!names.has(place.name), 'Bộ lọc bị trùng địa danh ' + place.name)
    names.add(place.name)
  }
  for (const world of realms) {
    register(world)
    for (const region of world.regions) {
      register(region)
      for (const country of region.countries) {
        register(country)
        ensure(
          Object.hasOwn(modes, country.crest) && /^#[\da-f]{6}$/i.test(country.paint),
          'Kiểm tra huy hiệu và màu ' + country.name,
        )
        countries.add(country.name)
      }
    }
  }
  return countries
}

export function validate(data: Content) {
  const { books, forms, identities } = data
  const countries = checkLocations()
  const used = new Set<string>(),
    names = new Set<string>()
  function claim(id: string) {
    checkId(id)
    ensure(!used.has(id), 'Trùng mã ' + id)
    used.add(id)
  }
  const pieces = new Map<string, { book: Book; unit: Piece }>()
  function checkUnit(u: Piece, form = false) {
    claim(u.id)
    ensure(
      filled(u.name) && !names.has(u.name) && filled(u.role),
      u.id + ' · Kiểm tra biệt danh, tên trùng hoặc vai trò.',
    )
    names.add(u.name)
    const count = form && u.king && u.skills[0]?.type === 'M' ? 1 : u.king || form ? 5 : 4
    ensure(u.skills.length === count, u.id + ' · Cần đủ chiêu theo dạng.')
    const info = identities[u.id]
    ensure(
      info && Array.isArray(info.needs) && info.needs.length === u.skills.length,
      u.id + ' · Thiếu hồ sơ hoặc sai số lời nhắc.',
    )
    const fullName = form ? info.formName : info.realName
    ensure(
      fullName && latin(fullName) && fullName.trim() !== u.name.trim(),
      u.id + ' · Cần ' + (form ? 'tên dạng' : 'tên thật') + ' Latin riêng cho tab Mô tả.',
    )
    if (form) {
      ensure(
        !(
          'country' in info ||
          'bio' in info ||
          'mark' in info ||
          'realName' in info ||
          'passive' in info
        ),
        u.id + ' · Nhánh kế thừa hồ sơ gốc.',
      )
    } else {
      ensure(
        info.country && countries.has(info.country) && !('formName' in info),
        u.id + ' · Quốc gia chưa đăng ký trong origins.ts.',
      )
      ensure(filled(info.bio) && pathData(info.mark), u.id + ' · Thiếu mô tả hoặc phù hiệu SVG.')
      ensure(
        info.passive === undefined || isPassiveId(info.passive),
        u.id + ' · Bị động chưa đăng ký.',
      )
    }
    if (form || !u.king || info.emblem !== undefined)
      ensure(
        pathData(info.emblem) ||
          (form && info.emblem === undefined && existsSync(resolve(formArtDir, `${u.id}.svg`))),
        u.id + ' · Cần biểu tượng SVG cho bản đồ 2D.',
      )
    u.skills.forEach((s, b) => {
      const code = (u.skillKey ?? u.id) + ':' + b
      ensure(
        filled(s.brief) && filled(info.needs[b]),
        code + ' · Thiếu tóm tắt hoặc lời nhắc khi khóa.',
      )
      if (s.reveal)
        ensure(
          filled(s.reveal.brief) && filled(info.revealNeed),
          code + 'L · Thiếu tóm tắt hoặc lời nhắc Lộ.',
        )
    })
    ensure(u.skills[0].reveal || info.revealNeed === undefined, u.id + ' · Có lời nhắc Lộ dư.')
  }
  const previous: Book[] = []
  for (const book of books) {
    claim(book.id)
    ensure(
      Object.hasOwn(modes, book.style) && filled(book.tagline),
      book.id + ' · Kiểm tra style và tagline.',
    )
    checkSet(book, previous)
    previous.push(book)
    if (book.kind === 'deck') ensure(book.members[0].king, book.id + ' · Vua phải đứng đầu bộ.')
    for (const u of book.members) {
      checkUnit(u)
      pieces.set(u.id, { book, unit: u })
    }
    if (book.kind === 'deck')
      ensure(
        new Set(book.members.map((u) => identities[u.id].country)).size === 1,
        book.id + ' · Các quân trong bộ cần cùng quốc gia.',
      )
  }
  const byForm = new Map(forms.map((f) => [f.id, f]))
  const tags = new Set<string>()
  for (const f of forms) {
    const base = pieces.get(f.base)
    ensure(
      base && base.unit.king === f.king && base.book.id === f.set,
      f.id + ' · Sai quân gốc hoặc bộ của dạng.',
    )
    const tag = f.base + ':' + f.tag
    ensure(
      /^(TV[1-3]|TV1-[A-Z0-9]+)$/.test(f.tag) &&
        !tags.has(tag) &&
        filled(f.condition) &&
        Number.isInteger(f.min) &&
        f.min >= 0 &&
        f.min <= 3,
      f.id + ' · Kiểm tra tag, điều kiện và Lực Thăng Vị.',
    )
    tags.add(tag)
    const seen = new Set([f.id])
    let p = f.parent
    while (p !== undefined && p !== f.base) {
      const parent = byForm.get(p)
      ensure(
        parent && parent.base === f.base && !seen.has(p),
        f.id + ' · Sai nhánh cha hoặc vòng lặp.',
      )
      seen.add(p)
      p = parent.parent
    }
    checkSlots(f, true)
    checkUnit(f, true)
  }
  for (const id of Object.keys(identities))
    ensure(pieces.has(id) || byForm.has(id), 'Hồ sơ dư ' + id)
}

export function combine(current: Content, draft: Draft, id: string): Content {
  checkId(id)
  ensure(
    draft.book?.id === id && Array.isArray(draft.forms) && draft.identities,
    'Sai mã hoặc cấu trúc bản nháp ' + id,
  )
  ensure(!current.books.some((b) => b.id === id), 'Trùng mã bộ ' + id)
  for (const key of Object.keys(draft.identities))
    ensure(!Object.hasOwn(current.identities, key), 'Trùng hồ sơ ' + key)
  for (const f of draft.forms) ensure(f.set === id, 'Nhánh không thuộc bản nháp ' + id)
  validate(current)
  const data = {
    books: [...current.books, draft.book],
    forms: [...current.forms, ...draft.forms],
    identities: { ...current.identities, ...draft.identities },
  }
  validate(data)
  return data
}
