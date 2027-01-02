import { identityOf } from '../../domain/identities'
import { skillForce, type Action, type State } from '../../core/model'
import { isBlockSkill, isPeerUltimate } from '../../core/xungPhong'
import { E, activeUnit, identity, known, skillOf } from './match'
import { fixedBridge, nextCommand, resolveCommand, tileColor } from '../../core/orders'
import { colors, sides, orderLabel } from '../../domain/catalog'
import { canRespondWithDiemSac } from '../../core/skills/deckTS'
import { defaultWeather, stormCallWait, weatherOf } from '../../core/weather'
import { shiftWatch } from '../../core/thuThanh'

// Only the public decision point is shared. A player can change their aim locally.
type DecisionPoint = Pick<State, 'phase' | 'ask' | 'who' | 'at' | 'pass'>
export function rivalDecision(s: DecisionPoint, actor = 'Đối thủ') {
  if (s.ask === 'block')
    return {
      title: 'Đáp chiêu',
      detail: actor + ' đang cân nhắc cách đáp chiêu.',
      cue: 'Chờ đáp chiêu',
    }
  if (s.ask === 'fork')
    return { title: 'Chọn đích', detail: actor + ' đang chọn quân chịu đẩy.', cue: 'Chờ chọn đích' }
  if (s.ask === 'gift')
    return { title: 'Trao Lực', detail: actor + ' đang chọn quân nhận 1 Lực thưởng.' }
  if (s.phase === 'open') return { title: 'Mở màn', detail: actor + ' đang chọn màu mở màn cho P.' }
  if (s.phase === 'move') return { title: 'Cú chính', detail: actor + ' đang tính cú đẩy chính.' }
  const title = s.phase === 'pre' ? 'Đầu lượt' : 'Cuối lượt'
  if (s.pass) return { title, detail: actor + ' đang cân nhắc ra chiêu hoặc kết thúc đợt.' }
  return {
    title,
    detail:
      s.at === s.who
        ? actor + ' đang cân nhắc ra chiêu hoặc nhường quyền.'
        : actor + ' đang cân nhắc có nên chen chiêu.',
  }
}

// The caller supplies legal actions for the local seat only. Never infer an
// opponent's available reactions from the board or from their AI search.
export function playerDecision(s: DecisionPoint, actions: readonly Action[], rival = 'đối thủ') {
  const kinds = new Set(actions.map((a) => a.kind))
  if (s.ask === 'block') {
    if (!kinds.has('decree') && !kinds.has('cast'))
      return { title: 'Cho qua', detail: 'Chỉ có thể cho qua chiêu này.' }
    const replies = [
      kinds.has('cast') && 'Dùng chiêu chặn',
      kinds.has('decree') && 'Kháng Chỉ',
    ].filter(Boolean)
    return { title: 'Đáp chiêu', detail: replies.join(', ') + ' hoặc cho qua.' }
  }
  if (s.ask === 'fork') return { title: 'Chọn đích', detail: 'Chọn một trong hai quân chịu đẩy.' }
  if (s.ask === 'gift') return { title: 'Trao Lực', detail: 'Chạm quân sáng để trao 1 Lực thưởng.' }
  if (s.phase === 'open')
    return { title: 'Chọn màu', detail: 'Chạm một cầu của P để chọn màu mở màn.' }
  if (s.phase === 'move') {
    const one = new Set(actions.map((a) => a.i)).size === 1
    return {
      title: 'Đẩy chính',
      detail: one ? 'Chạm ô sáng để chọn số bước đẩy.' : 'Chọn cầu sáng rồi chạm ô muốn đẩy tới.',
    }
  }
  const commands = []
  if (kinds.has('cast')) commands.push(s.at === s.who ? 'Ra chiêu' : 'Chen chiêu')
  if (kinds.has('promote')) commands.push('Thăng Vị')
  if (kinds.has('banish')) commands.push('Tiễn tướng')
  if (kinds.has('reset')) commands.push('Quy Nguyên')
  const pass = !s.pass
    ? 'nhường quyền'
    : s.phase === 'pre'
      ? s.who === s.at
        ? 'chuyển sang đẩy chính'
        : 'để ' + rival + ' đẩy chính'
      : 'sang lượt của ' + (s.who === s.at ? rival : 'bạn')
  if (!commands.length)
    return {
      title: s.pass ? 'Kết đợt' : 'Nhường quyền',
      detail: s.pass
        ? 'Chọn “' + passLabel(s) + '” để kết thúc đợt.'
        : 'Bạn chỉ có thể nhường quyền.',
    }
  return {
    title: commands[0],
    detail: commands.join(', ') + (kinds.has('pass') ? ' hoặc ' + pass : '') + '.',
  }
}

export function passLabel(s: Pick<State, 'ask' | 'pass' | 'phase'>) {
  if (s.ask === 'block') return 'Cho qua'
  if (!s.pass) return 'Nhường quyền'
  return s.phase === 'pre' ? 'Đẩy chính' : 'Sang lượt'
}
export function commandText(s: State, me: number) {
  if (s.phase === 'open') return 'Q chọn màu mở màn của P'
  const cmd = E.currentOrder(s)
  const stage = s.phase === 'post' ? 'Lệnh kế' : 'Cú chính'
  const who = fixedBridge(cmd) && known(s, me, cmd) ? ' · ' + identity(s, me, cmd) : ''
  if (
    s.phase === 'move' &&
    fixedBridge(cmd) &&
    shiftWatch(s, cmd).length &&
    E.legal(s).some((a) => a.kind === 'move' && a.i !== cmd)
  )
    return stage + ' · Luật Chuyển Ca · Đẩy Vua 1 hoặc chọn hậu vệ để đẩy 2'
  return stage + ' · ' + orderLabel(cmd) + who
}
export function forecastMove(s: State, me: number, x: Extract<Action, { kind: 'move' }>) {
  const end = s.men[x.i].p + x.n
  const command = nextCommand(s.who, x.i, x.n, end)
  const order = resolveCommand(command, (i) => s.men[i].p < 5)
  const side = x.i >> 2
  const king = known(s, me, x.i) && E.cards[s.men[x.i].id].king
  const lost = end > 4 && king && !s.seals[side]
  let detail = order === command ? '' : orderLabel(command) + ' vắng quân'
  if (x.n === 2 && x.i !== s.cmd && fixedBridge(s.cmd))
    detail = 'Luật Chuyển Ca · Hậu vệ chịu thay Vua'
  if (end > 4 && king && !lost) {
    detail =
      (s.seals[side] === 1 ? 'Ấn cuối' : '−1 Ấn') +
      ' · ' +
      (s.men[x.i].form ? 'Thoái Vị' : 'Hộ Giá') +
      ' · Giữ ' +
      s.men[x.i].n +
      ' Lực'
  }
  return {
    destination: end > 4 ? 'Rơi xuống Vực' : 'Ô ' + end + ' · ' + colors[tileColor(x.i, end)],
    next: lost ? 'Phe ' + sides[side] + ' thua' : orderLabel(order),
    detail: lost ? 'Vua hết Ấn' : detail,
    terminal: lost,
    color: end > 4 ? undefined : tileColor(x.i, end),
  }
}
export function responses(choices: Action[]) {
  // Collapse alternate targets of the same counter, not different eligible sources.
  const result = new Map<string, Extract<Action, { kind: 'cast' }>>()
  for (const a of choices)
    if (a.kind === 'cast' && isBlockSkill(skillOf(a).type)) result.set(a.i + '/' + a.code, a)
  return [...result.values()]
}

export function lockHint(s: State, i: number, b: number, canAct: boolean) {
  const m = s.men[i],
    u = activeUnit(s, i),
    base = u.skills[b]
  const r = b === 0 && m.f && base.reveal ? base.reveal : base
  const side = i >> 2
  if (m.p === 6) return 'Đã trục xuất'
  if (r.type === 'B' && s.ult[side]) return 'Đã dùng VU'
  if (isPeerUltimate(r.type) && m.usedUltimate) return 'Đã dùng Tuyệt Kỹ'
  if (r.type === 'I') {
    if (m.f) return 'Vua đã lộ'
    if (s.orders[side]) return 'Đã ra lệnh'
  }
  if (m.f && 'ASN'.includes(r.type)) return 'Quân đã lộ'
  if (r.type === 'L' && (!m.f || !m.l)) return m.f ? 'Đã hết dịp Lộ' : 'Chờ lộ'
  if ((r.type === 'V' || r.type === 'R') !== (m.p === 5))
    return m.p === 5 ? 'Đang ở Vực' : 'Cần ở Vực'
  if (r.type === 'R' && m.r < b) return 'Cần rơi đủ Lực'
  const callsStorm = (u.id === 'PB-V' && b === 0) || (u.id === 'PB-T1' && b === 3)
  if (callsStorm) {
    const wait = stormCallWait(s)
    if (wait) return 'Còn ' + wait + ' lượt hồi'
  }
  if (m.used & (1 << b)) return 'Đã dùng trong lượt'
  const need = skillForce(r, b)
  if (m.n < need) return 'Thiếu ' + (need - m.n) + ' Lực'
  if (!canAct || s.at !== side) return 'Chưa đến quyền'
  if (s.ask === 'block' && !isBlockSkill(r.type)) return 'Chỉ được chặn'
  if (isBlockSkill(r.type) && s.ask !== 'block') return 'Chờ chặn'
  if (s.phase === 'move') return 'Đang đẩy chính'
  if (s.ask === 'gift') return 'Cần trao Lực'
  if (s.ask === 'fork') return 'Chọn quân chịu đẩy'
  if (s.phase === 'open') return 'Chờ mở màn'
  if ('AIXBTM'.includes(r.type) && s.who !== side) return 'Chờ lượt mình'
  if (callsStorm && weatherOf(s) !== defaultWeather) return 'Chờ Trời Quang'
  if (u.id === 'TS-V' && b === 1 && s.who !== side) {
    const friendly = E.indices[side].filter((j) => s.men[j].p < 5)
    if (friendly.length !== 3) return 'Cần đúng một tướng ở Vực hoặc đã trục xuất'
    if (!canRespondWithDiemSac(friendly, s.men)) return 'Chờ quân nhà trên cầu vừa bị đẩy'
  }
  const info = identityOf(u.id)
  if (r !== base) return info?.revealNeed ?? 'Thiếu đích Lộ'
  return info?.needs[b] || 'Thiếu đích hợp lệ'
}
