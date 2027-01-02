import ts from 'typescript'
import fs from 'node:fs'
import path from 'node:path'
import { allBranches } from '../src/core/promotion.ts'
import { legacyXp } from '../src/core/xungPhong.ts'
import sets from '../src/data/catalog.json' with { type: 'json' }
import rules from '../src/data/rulesData.json' with { type: 'json' }
import { skillRules } from '../src/core/skills/index.ts'
import { slotsOf } from '../src/core/skills/slots.ts'
const root = path.resolve(import.meta.dirname, '..')
const types: Record<string, string[]> = rules.types
const registered = new Set<string>()
const body: string[] = []
// The runtime registry decides which rules exist. Parse source only to link
// each entry to the correct module and detect files omitted from registration.
const folder = path.join(root, 'src/core/skills')
const locations = new Map<string, string>()
for (const file of fs.readdirSync(folder).filter((name) => name.endsWith('.ts'))) {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(path.join(folder, file), 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  )
  function visit(node: ts.Node) {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isStringLiteral(node.name) &&
      node.name.text.includes(':')
    ) {
      const code = node.name.text
      if (locations.has(code)) throw Error('Mã chiêu xuất hiện ở hai nơi ' + code)
      if (!skillRules[code]) throw Error('Chưa đăng ký ' + code + ' trong ' + file)
      const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1
      locations.set(
        code,
        '[' + file + ' · ' + line + '](../src/core/skills/' + file + '#L' + line + ')',
      )
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
}
const md = (x: string) => String(x).replaceAll('|', '\\|').replace(/\r?\n/g, ' ')
for (const c of [
  ...sets,
  { id: 'TV', name: 'Thăng Vị', members: allBranches.filter((form) => !form.untilRevision) },
  {
    id: 'XP',
    name: 'Xung Phong trong bản ghi trước luật 94',
    members: [...legacyXp, ...allBranches.filter((form) => form.untilRevision)],
  },
]) {
  body.push(
    '## ' + c.name + ' · ' + c.id,
    '',
    '| Quân | Mã | Chiêu | Loại | Phí | Điều kiện và hiệu ứng |',
    '|---|---|---|---|---|---|',
  )
  for (const m of c.members)
    for (const { code: key, skill } of slotsOf(m)) {
      if (registered.has(key)) throw Error('Thẻ bị trùng ' + key)
      const source = locations.get(key)
      if (!skillRules[key] || !source) throw Error('Thiếu luật hoặc vị trí mã nguồn ' + key)
      if (!skill.brief?.trim()) throw Error('Thiếu tóm tắt trên sân cho ' + key)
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
          [m.name, key, skill.name, types[skill.type][0], cost, source].map(md).join(' | ') +
          ' |',
      )
    }
  body.push('')
}
for (const key of Object.keys(skillRules))
  if (!registered.has(key)) throw Error('Có luật nhưng thiếu thẻ ' + key)
const title = [
  '# Chỉ mục ' + registered.size + ' chiêu',
  '',
  'Tạo từ mã nguồn bằng `npm run skills`. Cột cuối dẫn đến cặp `targets` và `resolve` của từng mã trong `src/core/skills/`. Phí Lực tách biệt với ngưỡng Lực để mở chiêu.',
  '',
]
const output = path.join(root, 'docs', 'SKILLS.md')
fs.mkdirSync(path.dirname(output), { recursive: true })
fs.writeFileSync(output, [...title, ...body].join('\n') + '\n')
console.log(registered.size + ' chiêu khớp thẻ, điều kiện và hiệu ứng.')
