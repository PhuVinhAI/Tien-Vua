import fs from 'node:fs'
import path from 'node:path'
import { branches } from '../src/core/promotion.ts'
import sets from '../src/data/catalog.json' with { type: 'json' }
import rules from '../src/data/rulesData.json' with { type: 'json' }
const root = path.resolve(import.meta.dirname, '..')
const engine = fs.readFileSync(path.join(root, 'src/core/engine.ts'), 'utf8')
const [legal, resolve] = [engine.indexOf('function legal('), engine.indexOf('function resolve(')]
if (legal < 0 || resolve <= legal) throw Error('Không tìm thấy hai hàm xử lý chiêu')
const types: Record<string, string[]> = rules.types
const registered = new Set<string>()
const body: string[] = []
const line = (pos: number) => engine.slice(0, pos).split('\n').length
const md = (x: string) => String(x).replaceAll('|', '\\|').replace(/\r?\n/g, ' ')
function anchor(index: number) {
  if (index < 0) return '—'
  return '[' + line(index) + '](../src/core/engine.ts#L' + line(index) + ')'
}
for (const c of [...sets, { id: 'TV1', name: 'Thăng Vị', members: branches }]) {
  body.push(
    '## ' + c.name + ' · ' + c.id,
    '',
    '| Quân | Mã | Chiêu | Loại | Phí | Điều kiện | Xử lý |',
    '|---|---|---|---|---|---:|---:|',
  )
  for (const m of c.members)
    for (const [b, skill] of m.skills.flatMap((r, b) => [
      [String(b), r] as const,
      ...('reveal' in r && r.reveal ? [['0L', r.reveal] as const] : []),
    ])) {
      const key = m.id + ':' + b
      const token = "case '" + key + "'"
      const cond = engine.indexOf(token, legal),
        effect = engine.indexOf(token, resolve)
      if (cond === -1 || cond >= resolve || effect === -1)
        throw Error('Thiếu điều kiện hoặc hiệu ứng tự động cho ' + key)
      if (!types[skill.type]) throw Error('Loại chiêu chưa đăng ký ' + key)
      const cost =
        skill.type === 'I'
          ? 'Miễn phí · 1/lượt'
          : skill.type === 'V'
            ? 'Trục xuất'
            : 'ASN'.includes(skill.type)
              ? 'Lộ'
              : skill.cost + ' Lực'
      registered.add(key)
      body.push(
        '| ' +
          [m.name, key, skill.name, types[skill.type][0], cost, anchor(cond), anchor(effect)]
            .map(md)
            .join(' | ') +
          ' |',
      )
    }
  body.push('')
}
for (const m of engine.matchAll(/case '([\w.-]+:\d+L?)'/g))
  if (!registered.has(m[1])) throw Error('Có code nhưng thiếu thẻ ' + m[1])
const title = [
  '# Chỉ mục ' + registered.size + ' chiêu',
  '',
  'Tạo từ mã nguồn bằng `npm run skills`. Hai cột cuối dẫn đến `legal` và `resolve`. Các nhánh dùng chung hiệu ứng có thể trỏ tới cùng một dòng. Phí Lực tách biệt với ngưỡng Lực để mở chiêu.',
  '',
]
const output = path.join(root, 'docs', 'SKILLS.md')
fs.mkdirSync(path.dirname(output), { recursive: true })
fs.writeFileSync(output, [...title, ...body].join('\n') + '\n')
console.log(registered.size + ' chiêu có nhánh điều kiện và xử lý.')
