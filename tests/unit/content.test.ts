// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import {
  checkId,
  combine,
  template,
  validate,
  type Content,
  type Draft,
} from '../../tools/contentData'
import { historyText } from '../../src/core/historyNames'
import books from '../../src/data/catalog.json'
import { identities } from '../../src/domain/identities'
import { allBranches as forms, branches } from '../../src/core/promotion'
import { slotsOf } from '../../src/core/skills/slots'
import { profiles } from '../../src/core/strategies'
import { matchesOrigin, profileOf } from '../../src/domain/origins'
import { teamCode, parseTeamCodes } from '../../src/domain/codes'
import { units, skills } from '../../src/domain/catalog'
import { E, built, decks, recognised } from '../../src/features/duel/match'
import { rules, create, apply } from '../../server/game'
import { scenario, presets, type Preset } from '../../studio/scenarios'

const current: Content = { books, forms, identities }
function sample(kind = 'deck'): Draft {
  const draft = template(kind, 'ZX', 2)
  Object.assign(draft.book, { name: 'Thử nghiệm', tagline: 'Nội dung thử' })
  for (const [i, u] of [...draft.book.members, ...draft.forms].entries()) {
    u.name = 'Exemplum ' + String.fromCharCode(65 + i)
    u.role = 'Thử nghiệm'
    const info = draft.identities[u.id]
    if ('condition' in u) {
      u.condition = 'Đủ Lực'
      info.formName = 'Forma ' + String.fromCharCode(65 + i)
    } else
      Object.assign(info, {
        realName: 'Verus ' + String.fromCharCode(65 + i),
        country: 'Fulminia',
        bio: 'Thử.',
        mark: 'M0 0L8 8',
      })
    if ('emblem' in info) info.emblem = 'M1 1L9 9'
    u.skills.forEach((s) =>
      Object.assign(s, { name: 'Thử', brief: 'Chọn đích', text: 'Đẩy 1 bước.' }),
    )
    info.needs.fill('Cần đích')
  }
  return draft
}

it('Các mẫu trống chưa thể nhập. Cấm mã dùng làm đường dẫn', () => {
  expect(() => checkId('../Z')).toThrow()
  expect(() => template('pack', 'ZX', 0)).toThrow()
  expect(() => combine(current, template('deck', 'ZX'), 'ZX')).toThrow()
  expect(template('pack', 'ZX').book.members).toHaveLength(4)
  expect(template('deck', 'ZX').forms).toHaveLength(0)
})
it('Gộp một lần, giữ nguyên dữ liệu cũ, chặn ghi đè mã và hồ sơ', () => {
  const d = sample()
  const merged = combine(current, d, 'ZX')
  expect(merged.books.length).toBe(books.length + 1)
  expect(merged.forms.length).toBe(forms.length + 2)
  expect(identities['ZX-V']).toBeUndefined()
  expect(() => combine(merged, d, 'ZX')).toThrow('Trùng mã bộ')
  d.identities['XP-V'] = d.identities['ZX-V']
  expect(() => combine(current, d, 'ZX')).toThrow('Trùng hồ sơ')
})
it('Bộ dùng chung quốc gia. Pack được trộn quốc gia đã đăng ký', () => {
  const deck = sample(),
    pack = sample('pack')
  deck.identities['ZX-T1'].country = pack.identities['ZX-T1'].country = 'Vitrea'
  expect(() => combine(current, deck, 'ZX')).toThrow('cùng quốc gia')
  expect(() => combine(current, pack, 'ZX')).not.toThrow()
  pack.identities['ZX-T1'].country = '???'
  expect(() => combine(current, pack, 'ZX')).toThrow('Quốc gia')
})
it('Chặn sai nhánh, phí, SVG và lời nhắc Lộ bị thiếu', () => {
  const d = sample()
  const fail = () => combine(current, d, 'ZX')
  d.forms[0].parent = d.forms[0].id
  expect(fail).toThrow('vòng lặp')
  delete d.forms[0].parent
  d.forms[0].skills[4].cost = 2
  expect(fail).toThrow('Phí')
  d.forms[0].skills[4].cost = 3
  d.identities['ZX-T1'].mark = '<image />'
  expect(fail).toThrow('SVG')
  d.identities['ZX-T1'].mark = 'M0 0L1 1'
  delete d.identities['ZX-F1'].emblem
  expect(fail).toThrow('ZX-F1 · Cần biểu tượng SVG')
  d.identities['ZX-F1'].emblem = 'M1 1L9 9'
  const first = d.book.members[1].skills[0]
  first.reveal = { ...first, type: 'L' }
  expect(fail).toThrow('ZX-T1:0L')
  d.identities['ZX-T1'].revealNeed = 'Chờ lộ'
  expect(fail).not.toThrow()
})
it('Bộ, pack, Kho đội, máy, AI và trọng tài cùng nhận mọi quân chính thức', () => {
  validate(current)
  const base = books.flatMap((b) => b.members),
    ids = base.map((u) => u.id).sort()
  expect(built).toEqual(books)
  expect(decks.map((b) => b.id).sort()).toEqual([...profiles].sort())
  expect(units.value.map((u) => u.id).sort()).toEqual(ids)
  expect(Object.keys(E.cards).sort()).toEqual(ids)
  expect(Object.keys(rules.cards).sort()).toEqual(ids)
  const officers = base.filter((u) => !u.king)
  for (const unit of base) {
    const king = unit.king ? unit : base.find((x) => x.king)!
    const trio = unit.king
      ? officers.slice(0, 3)
      : [unit, ...officers.filter((u) => u !== unit).slice(0, 2)]
    const team = [king, ...trio].map((u) => u.id)
    expect(recognised(team), unit.id).toBe(true)
    expect(parseTeamCodes(teamCode(0, team), 1)[0].ids).toEqual(team)
    const room = create('Test')
    apply(room, 0, { op: 'team', ids: team })
    expect(room.seats[0].ids).toEqual(team)
    const origin = profileOf(unit.id)!
    expect(origin.path).toHaveLength(3)
    for (const place of origin.path) expect(matchesOrigin(unit.id, place)).toBe(true)
  }
})
it('Có đủ chiêu trong chỉ mục và đường Thăng Vị có thể thực hiện cho mọi nhánh', () => {
  const expected = [...books.flatMap((b) => b.members), ...branches]
    .flatMap(slotsOf)
    .map((slot) => slot.code)
  expect(
    skills.value
      .map(({ u, r, b }) => (u.skillKey ?? u.id) + ':' + b + (u.skills[b].reveal === r ? 'L' : ''))
      .sort(),
  ).toEqual(expected.sort())
  for (const f of forms) {
    expect(profileOf(f.id)).toBe(profileOf(f.base))
    expect(
      presets.map((x) => x.id),
      f.id,
    ).toContain(f.id)
    const state = scenario(f.id as Preset)
    expect(
      E.legal(state).some((a) => a.kind === 'promote' && a.form === f.id),
      f.id,
    ).toBe(true)
  }
})

it('Tách tên thật và tên dạng khỏi biệt danh trên bàn, thẻ và nhật ký', () => {
  const visibleText = JSON.stringify([books, forms])
  for (const [id, info] of Object.entries(identities)) {
    const name = info.formName ?? info.realName!
    const piece = [...books.flatMap((c) => c.members), ...forms].find((u) => u.id === id)!
    expect(visibleText).not.toContain(name)
    // Only the pre-v84 cast had Latin names written to game logs.
    if (/^(XP-[VKTGAB]$|TC-|LT-|HB1-)/.test(id))
      expect(historyText(name + ' khai chiêu')).toBe(piece.name + ' khai chiêu')
    else if (!id.startsWith('XP-'))
      expect(historyText(name + ' khai chiêu')).toBe(name + ' khai chiêu')
    expect(historyText(piece.name)).toBe(piece.name)
  }
  expect(historyText('Aurelius Venator → Aurelius Tonans → Aurelius')).toBe(
    'Liệp Vương → Chấn Vương → Bá Vương',
  )
  expect(historyText('IrisTeam')).toBe('IrisTeam')
  const d = sample()
  delete d.identities['ZX-V'].realName
  expect(() => combine(current, d, 'ZX')).toThrow('tên thật')
})
