import { by, sides } from './catalog'
import { desk, HOST, valid, validSeat, resetTeam } from './desk'
// Permanent first-edition codebook. New packs must not change the order or these radices.
// Each half of 32^3 holds 3 kings × 4 slots × 12 × 11 × 10 ordered lineups.
const codeLetters = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const shortKings = ['XP-V', 'LT-V', 'TC-V']
const shortOfficers = [
  'XP-K',
  'XP-G',
  'XP-T',
  'LT-C',
  'LT-H',
  'LT-P',
  'TC-L',
  'TC-C',
  'TC-S',
  'HB1-QS',
  'HB1-HV',
  'HB1-DK',
]
const longTeamCode = (t: number, ids: string[]) => ['TV1-' + sides[t], ...ids].join('/')
// Unused 3-character prefixes are the escape range for a fourth digit.
// With Chưởng kỳ, encode its slot among the officers, then two old officer IDs.
// This leaves all 31,680 first-edition strings and their side bits intact.
const flag = 'HB1-CK'
const legacyCount = 15840
const flagCount = 3 * 4 * 3 * 12 * 11
export function teamCode(t: number, ids: string[]) {
  if (![0, 1].includes(t) || !valid(ids)) throw Error('Đội cần đúng một Vua và ba tướng khác nhau.')
  const pos = ids.findIndex((id) => by(id).king),
    king = shortKings.indexOf(ids[pos])
  if (king < 0) return longTeamCode(t, ids)
  const officers = ids.filter((_, j) => j !== pos)
  const slot = officers.indexOf(flag)
  const pool = shortOfficers.slice()
  let n = king * 4 + pos
  if (slot >= 0) {
    n = n * 3 + slot
    officers.splice(slot, 1)
  }
  for (const id of officers) {
    const j = pool.indexOf(id)
    if (j < 0) return longTeamCode(t, ids)
    n = n * pool.length + j
    pool.splice(j, 1)
  }
  const prefix = slot < 0 ? n : legacyCount + (n >> 5)
  return (
    codeLetters[16 * t + (prefix >> 10)] +
    codeLetters[(prefix >> 5) & 31] +
    codeLetters[prefix & 31] +
    (slot < 0 ? '' : codeLetters[n & 31])
  )
}
function shortPrefix(str: string) {
  const [a, b, c] = [...str.slice(0, 3).toUpperCase()].map((ch) => codeLetters.indexOf(ch))
  return { t: a >> 4, n: (a & 15) * 1024 + b * 32 + c }
}
function readShortTeam(str: string) {
  if (!/^[2-9a-hj-np-z]{3,4}$/i.test(str))
    throw Error('Mã cần 3 hoặc 4 ký tự. Không dùng 0, 1, I hoặc O.')
  let { t, n } = shortPrefix(str)
  const extended = n >= legacyCount
  if (extended !== (str.length === 4))
    throw Error(extended ? 'Mã này cần ký tự thứ tư.' : 'Mã đội này chỉ có 3 ký tự.')
  if (extended) {
    n = (n - legacyCount) * 32 + codeLetters.indexOf(str[3].toUpperCase())
    if (n >= flagCount) throw Error('Mã này chưa được dùng. Hãy kiểm tra lại mã đội.')
  }
  const indexes = []
  for (const radix of extended ? [11, 12] : [10, 11, 12]) {
    indexes.unshift(n % radix)
    n = Math.floor(n / radix)
  }
  const pool = shortOfficers.slice(),
    ids = indexes.map((j) => pool.splice(j, 1)[0])
  if (extended) {
    ids.splice(n % 3, 0, flag)
    n = Math.floor(n / 3)
  }
  ids.splice(n % 4, 0, shortKings[Math.floor(n / 4)])
  return { t, ids }
}
export function parseTeamCodes(raw: string, r: number) {
  if (!validSeat(r)) throw Error('Chọn vai trong Ghép đội trước khi nhập mã.')
  const text = raw.trim().replace(/\s*\/\s*/g, '/')
  const parts = text.split(/\s+/)
  if (r === HOST && /^[a-z0-9]{6,8}$/i.test(text)) {
    const split = shortPrefix(text).n >= legacyCount ? 4 : 3
    parts.splice(0, 1, text.slice(0, split), text.slice(split))
  }
  if (parts.length > (r === HOST ? 2 : 1))
    throw Error(r === HOST ? 'Chỉ nhập một mã P và một mã Q.' : 'Chỉ nhập mã của đối thủ ở đây.')
  const seen = new Set()
  return parts.map((line) => {
    let t: number, ids: string[]
    if (line.includes('/')) {
      const [tag, ...list] = line.split('/')
      if (!/^TV1-[PQ]$/i.test(tag)) throw Error('Mã dài cần bắt đầu bằng TV1-P/ hoặc TV1-Q/.')
      t = sides.indexOf(tag.slice(-1).toUpperCase())
      ids = list
    } else {
      const decoded = readShortTeam(line)
      t = decoded.t
      ids = decoded.ids
    }
    if (t === r) throw Error('Đây là mã của phe bạn. Hãy nhập mã phe ' + sides[1 - r] + '.')
    if (seen.has(t)) throw Error('Có hai mã cùng phe ' + sides[t] + '. Hãy kiểm tra lại.')
    seen.add(t)
    if (ids.length !== 4 || ids.some((id) => !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(id)))
      throw Error('Mã phe ' + sides[t] + ' cần đủ bốn mã quân, ngăn cách bằng dấu /.')
    if (new Set(ids).size !== 4)
      throw Error('Phe ' + sides[t] + ' có quân bị trùng. Hãy chép lại mã đội.')
    const missing = ids.filter((id) => !by(id))
    if (missing.length)
      throw Error(
        'Máy này chưa có ' +
          missing.map((id) => id.slice(0, 48)).join(', ') +
          '. Hãy thêm bộ hoặc pack tương ứng trước.',
      )
    if (!valid(ids)) throw Error('Phe ' + sides[t] + ' cần đúng một Vua và ba tướng khác nhau.')
    return { t, ids }
  })
}
export function publicSheet(s: string[][]) {
  return s
    .map(
      (a, t) =>
        'Phe ' +
        sides[t] +
        '\\n' +
        a.map((id, k) => k + 1 + ' · ' + by(id).name + ' (' + id + ')').join('\\n'),
    )
    .join('\\n\\n')
    .replaceAll('\\n', '\n')
}

export function importTeams(raw: string) {
  const entries = parseTeamCodes(raw, desk.seat)
  for (const { t, ids } of entries) {
    resetTeam(t, ids, desk.seat === HOST)
    desk.receivedCodes[t] = teamCode(t, ids)
  }
}
