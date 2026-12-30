import fs from 'node:fs'
import path from 'node:path'
import { checkId, combine, template, validate, type Content, type Draft } from './contentData.ts'
import { profiles } from '../src/core/strategies.ts'

const root = path.resolve(import.meta.dirname, '..')
const folder = path.join(root, 'drafts')
const files = { books: 'catalog', forms: 'promotions', identities: 'identities' }
const keys = Object.keys(files) as (keyof Content)[]
const file = (key: keyof Content) => path.join(root, 'src', 'data', files[key] + '.json')
const read = (p: string) => fs.readFileSync(p, 'utf8')
const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n'

function save(before: Record<keyof Content, string>, data: Content) {
  const changed = keys.filter((k) => json(data[k]) !== before[k])
  const stage = fs.mkdtempSync(path.join(root, 'src', 'data', '.content-'))
  const done: (keyof Content)[] = []
  try {
    for (const key of changed) fs.writeFileSync(path.join(stage, key), json(data[key]))
    for (const key of keys)
      if (read(file(key)) !== before[key]) throw Error('Dữ liệu vừa thay đổi, hãy kiểm tra lại.')
    for (const key of changed) {
      fs.renameSync(path.join(stage, key), file(key))
      done.push(key)
    }
  } catch (e) {
    for (const key of done.reverse()) fs.writeFileSync(file(key), before[key])
    throw e
  } finally {
    fs.rmSync(stage, { recursive: true, force: true })
  }
}

function summary(data: Content, only?: string) {
  for (const b of data.books) {
    if (only && b.id !== only) continue
    const forms = data.forms.filter((f) => f.set === b.id)
    const units = [...b.members, ...forms]
    const countries = new Set(b.members.map((u) => data.identities[u.id].country))
    const codes = units.flatMap((u) =>
      u.skills.flatMap((s, i) => [u.id + ':' + i, ...(s.reveal ? [u.id + ':0L'] : [])]),
    )
    console.log(
      [
        b.id,
        b.kind,
        b.name,
        b.members.length + ' quân',
        forms.length + ' nhánh',
        codes.length + ' chiêu',
        [...countries].join(', '),
      ].join(' · '),
    )
    if (only) console.log('Mã cần viết luật và kiểm thử\n' + codes.join(' '))
  }
}

function main(args: string[]) {
  const [action, first, id, amount] = args
  const before = {
    books: read(file('books')),
    forms: read(file('forms')),
    identities: read(file('identities')),
  }
  const current: Content = {
    books: JSON.parse(before.books),
    forms: JSON.parse(before.forms),
    identities: JSON.parse(before.identities),
  }
  if (action === 'check' && args.length === 1) {
    validate(current)
    summary(current)
    const decks = current.books.filter((b) => b.kind === 'deck').map((b) => b.id)
    if (JSON.stringify([...profiles].sort()) !== JSON.stringify(decks.sort()))
      throw Error(
        'Đối chiếu profiles và chiến thuật trong src/core/strategies.ts với các bộ ' +
          decks.join(', '),
      )
    return
  }
  if (action === 'new' && args.length >= 3 && args.length <= 4) {
    const draft = template(first, id, amount === undefined ? undefined : Number(amount))
    if (current.books.some((b) => b.id === id)) throw Error('Trùng mã bộ ' + id)
    fs.mkdirSync(folder, { recursive: true })
    fs.writeFileSync(path.join(folder, id + '.json'), json(draft), { flag: 'wx' })
    console.log(
      'Đã tạo drafts/' +
        id +
        '.json. Điền theo docs/CONTENT.md rồi chạy npm run content -- preview ' +
        id,
    )
    return
  }
  if ((action === 'preview' || action === 'apply') && args.length === 2) {
    checkId(first)
    const draft: Draft = JSON.parse(read(path.join(folder, first + '.json')))
    const merged = combine(current, draft, first)
    summary(merged, first)
    if (action === 'preview') console.log('Bản nháp hợp lệ. Chưa ghi dữ liệu.')
    else {
      save(before, merged)
      console.log(
        'Đã nhập dữ liệu. Tiếp tục viết luật, AI, UI và kiểm thử theo docs/CONTENT.md trước khi phát hành.',
      )
    }
    return
  }
  throw Error(
    'Dùng new deck ID [số nhánh], new pack ID [số tướng], preview ID, apply ID hoặc check. Xem docs/CONTENT.md.',
  )
}
try {
  main(process.argv.slice(2))
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}
