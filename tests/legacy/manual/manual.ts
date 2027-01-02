import { openingKey, registerStart } from '../../../src/core/repetition'
import type { ForwardKind, ManualGame } from '../types'
import { formById, promotionError } from '../../../src/core/promotion.ts'
import { createArena } from '../../../src/core/engine.ts'
import books from '../../../src/data/catalog.json'
import { afterFall, canPush, resolveCommand, nextCommand } from '../../../src/core/orders.ts'
import { shallowRef } from 'vue'
import { blank, desk as d, mayMark, cleanMarks, ownMarks, gameForSeat, ready } from '../desk'
import { validSeat } from '../../../src/domain/codes'
import {
  label,
  orderLabel,
  sides,
  by as currentUnit,
  colors,
  four,
} from '../../../src/domain/catalog'
import { say } from '../../../src/domain/navigation'
import type { Unit } from '../../../src/domain/types'
import { STORM_RECALL_REVISION } from '../../../src/core/skills/types.ts'
import { legacyXpUnit } from '../../../src/core/xungPhong.ts'
const rules = createArena(books, STORM_RECALL_REVISION)
const by = (id: string): Unit => {
  const legacy = legacyXpUnit(id)
  return legacy ? { ...legacy, set: 'XP' } : currentUnit(id)
}
export const lanes = Array.from({ length: 8 }, (_, i) => i),
  zones = ['Gốc 0', 'Ô 1', 'Ô 2', 'Ô 3', 'Mép 4', 'Vực', 'Trục xuất']
export function newGame() {
  return beginBoard(d.slots, d.seat, d.marks)
}
export function beginBoard(teams: string[][], seat: number, marks: number[][], blind = false) {
  if (!validSeat(seat) || !ready(teams) || (d.G && !confirm('Thay bàn đang ghi bằng một ván mới?')))
    return false
  d.past = []
  d.G = {
    seat,
    ids: teams.map((a) => a.slice()),
    marks: ownMarks(marks, seat),
    forms: lanes.map(() => null),
    advanced: lanes.map(() => false),
    dropped: lanes.map(() => false),
    orders: [false, false],
    ult: [false, false],
    bp: null,
    hp: [3, 3],
    turn: 1,
    q: -1,
    after: false,
    win: -1,
    p: lanes.map(() => 0),
    lv: lanes.map(() => 0),
    show: lanes.map(() => 0),
    note: (blind ? 'Hai đội đã chốt kín. ' : '') + 'Q chọn màu của P để mở màn.',
    used: lanes.map(() => [false, false, false, false]),
    retreat: lanes.map(() => false),
    exposed: lanes.map(() => false),
    fell: lanes.map(() => -1),
    last: -1,
    steps: 0,
  }
  return true
}
export const boardCommand = (g: ManualGame) => resolveCommand(g.q, (i) => g.p[i] < 5)
export const boardTarget = (g: ManualGame, i: number) => canPush(g.q, i, (j) => g.p[j] < 5)
export function manual(G: ManualGame) {
  const dialog = shallowRef<{ i: number; n: number; main: boolean; dest: number } | null>(null)
  function reveal(i: number, n = 0, main = false, dest = -1) {
    dialog.value = { i, n, main, dest }
  }
  const shown = (i: number): Unit | null => {
    if (!G.show[i]) return null
    const u = by(G.ids[i >> 2][G.show[i] - 1]),
      form = formById(G.forms?.[i] ?? undefined)
    return form?.base === u.id ? form : u
  }
  const owesReward = () => !!G.reward?.some((x) => x > 0)
  function markStart() {
    registerStart(
      G,
      openingKey(
        (G.turn - 1) % 2,
        G.q,
        G.hp,
        G.ult,
        lanes.map((i) => [G.p[i], G.lv[i], !!G.show[i], !!remembered(i), G.forms?.[i]]),
      ),
    )
  }
  function draw(byAgreement = false) {
    if (
      G.win !== -1 ||
      G.q < 0 ||
      G.q === 8 ||
      G.bp ||
      owesReward() ||
      (!byAgreement && !(G.drawWindow && G.drawWindow >= 3))
    )
      return false
    save()
    G.win = 2
    G.note = byAgreement ? 'Hai bên đồng ý hòa.' : 'Hòa do lặp thế đầu lượt ít nhất ba lần.'
    return true
  }
  function save(action = true) {
    d.past.push(JSON.stringify(G))
    if (action) delete G.drawWindow
    if (d.past.length > 200) d.past.shift()
    G.note = ''
  }
  function repaint() {
    dialog.value = null
  }
  function undo() {
    if (d.past.length) {
      d.G = gameForSeat(JSON.parse(d.past.pop()!), d.G!.seat, d.past)
      repaint()
    }
  }
  function clearEvents() {
    G.advanced = lanes.map(() => false)
    G.motion = lanes.map(() => '')
    G.dropped = lanes.map(() => false)
    G.retreat = lanes.map(() => false)
    G.exposed = lanes.map(() => false)
    G.fell = lanes.map(() => -1)
    G.last = -1
    G.steps = 0
  }
  function cleanTurn() {
    G.used = lanes.map(() => [false, false, false, false])
    clearEvents()
  }
  function setLevel(i: number, val: number) {
    const old = G.lv[i],
      back: string[] = []
    if (!Number.isInteger(val) || val < 0 || val > 3) return back
    G.lv[i] = val
    for (let b = old + 1; b <= val; b++) {
      if (G.used[i][b]) {
        G.used[i][b] = false
        back.push('L' + b)
      }
    }
    return back
  }
  function adjust(prop: string, i: number, val: number) {
    if (
      prop !== 'lv' ||
      G.win !== -1 ||
      G.q < 0 ||
      G.p[i] === 6 ||
      G.lv[i] === val ||
      !Number.isInteger(val) ||
      val < 0 ||
      val > 3
    )
      return
    const old = G.lv[i]
    save()
    recordBPEffect()
    const back = setLevel(i, val)
    let remain = [1, 2, 3].filter((b) => G.used[i][b]).map((b) => 'L' + b)
    G.note =
      label(i) +
      ' · ' +
      old +
      ' → ' +
      val +
      ' Lực.' +
      (back.length ? ' Hồi ' + back.join(', ') + '. Kiểm tra lại điều kiện trước khi khai.' : '') +
      (remain.length ? ' Chưa hồi ' + remain.join(', ') + '.' : '')
    repaint()
  }
  function order(n: number) {
    if (n < 0 || n > 3 || G.q !== -1 || G.win !== -1) return
    save()
    G.q = n
    markStart()
    G.note = 'Lệnh mở màn của P là ' + colors[n] + '.'
    repaint()
  }
  function resumeFall(t: number) {
    if (G.q !== 8 || G.win !== -1 || (t !== 0 && t !== 1)) return
    save()
    G.q = afterFall(t)
    G.note = 'Khôi phục lệnh sau khi quân ' + sides[t] + ' rơi. ' + orderLabel(G.q) + '.'
    repaint()
  }
  function next() {
    if (G.win !== -1 || !G.after || G.bp || G.q === 8 || owesReward()) return
    save()
    G.turn++
    G.orders = [false, false]
    G.after = false
    cleanTurn()
    delete G.observedReset
    markStart()
    G.note =
      'Lượt mới. Xóa dấu đã dùng của cả hai phe, giữ nguyên lượng Lực. Các sự kiện của đợt trước đã hết.'
    repaint()
  }
  // A re-hidden piece still owns its original number. Unrevealed numbers stay private.
  function fixedNumber(i: number) {
    return remembered(i) || matchMarks(i >> 2).indexOf(i % 4) + 1
  }
  function numberFits(i: number, k: number) {
    const fixed = fixedNumber(i)
    return (
      (!fixed || fixed === k) &&
      !lanes.some((j) => j !== i && j >> 2 === i >> 2 && fixedNumber(j) === k)
    )
  }
  function qnOff(t: number) {
    if (!G || G.win !== -1 || G.q < 0) return 'Chỉ dùng trong ván đang chơi.'
    if ((G.turn - 1) % 2 !== t) return 'Chỉ dùng trong lượt mình.'
    if (G.bp) return 'Cần xử lý xong Vương Uy.'
    if (G.reward?.some((n) => n > 0)) return 'Trao xong Lực thưởng trước khi Quy Nguyên.'
    if (G.hp[t] < 1) return 'Đã hết Ấn.'
    return ''
  }
  function qnTarget(i: number) {
    return lanes.includes(i) && !qnOff(i >> 2) && !(G.p[i] >= 5 && shown(i)?.king)
  }
  const kingNumber = (t: number) => G.ids[t].indexOf(commander(t).id) + 1
  function askKing(i: number) {
    const t = i >> 2
    return (
      mayMark(G.seat, t) &&
      !fixedNumber(i) &&
      G.p[i] < 5 &&
      numberFits(i, kingNumber(t)) &&
      (G.orders[t] || G.ult[t])
    )
  }
  function quyNguyen(i: number, kingConfirmed = false) {
    if (!qnTarget(i)) return false
    const t = i >> 2,
      u = shown(i)!,
      was = G.p[i],
      fixed = fixedNumber(i),
      isKing = fixed ? fixed === kingNumber(t) : kingConfirmed && askKing(i)
    if (kingConfirmed && !isKing) return false
    save()
    G.hp[t]--
    if (G.show[i]) {
      G.qnNumbers ??= lanes.map(() => 0)
      G.qnNumbers[i] = G.show[i]
    }
    // Keep the public possibility independent of the private colour assignment.
    if (
      !remembered(i) &&
      G.orders[t] &&
      !lanes.some((j) => j >> 2 === t && remembered(j) === kingNumber(t))
    ) {
      G.observedReset ??= [false, false]
      G.observedReset[t] = true
    }
    if (isKing && mayMark(G.seat, t)) {
      G.lockedKings ??= [-1, -1]
      G.lockedKings[t] = i % 4
      G.marks[t][kingNumber(t) - 1] = i % 4
    }
    if (isKing) {
      G.ult[t] = false
      G.orders[t] = false
    }
    if (G.forms) G.forms[i] = null
    if (G.advanced) G.advanced[i] = false
    if (G.motion) G.motion[i] = ''
    if (G.dropped) G.dropped[i] = false
    G.p[i] = 0
    G.show[i] = 0
    G.retreat ??= lanes.map(() => null)
    G.retreat[i] = false
    G.lv[i] = 0
    G.used[i] = [false, false, false, false]
    G.exposed[i] = false
    G.fell[i] = -1
    if (G.last === i) {
      G.last = -1
      G.steps = 0
    }
    G.note =
      label(i) +
      ' · Quy Nguyên từ ' +
      zones[was] +
      '. Về gốc, ẩn, 0 Lực. Che lại bảng số.' +
      (u?.king ? ' Về TV0, hồi Vương Lệnh và Vương Uy.' : '') +
      ' Phe ' +
      sides[t] +
      ' còn ' +
      G.hp[t] +
      ' Ấn. Đến quyền phe ' +
      sides[1 - t] +
      '.'
    repaint()
    return true
  }

  const commander = (t: number) => G.ids[t].map(by).find((u) => u.king)!
  const throne = (t: number) => lanes.some((i) => i >> 2 === t && !!G.forms?.[i])
  function tvOff(i: number, id: string) {
    const t = i >> 2
    if (
      !lanes.includes(i) ||
      G.win !== -1 ||
      G.q < 0 ||
      G.q === 8 ||
      G.bp ||
      G.reward?.some((x) => x > 0) ||
      (G.turn - 1) % 2 !== t
    )
      return 'Chờ đến quyền trong lượt mình.'
    if (
      throne(t) ||
      (G.show[i] && !shown(i)?.king) ||
      lanes.some((x) => x !== i && x >> 2 === t && shown(x)?.king)
    )
      return 'Chọn đúng Vua TV0.'
    return promotionError(id, commander(t).id, i, G.lv[i], {
      p: G.p,
      main: G.after ? G.last : -1,
      steps: G.steps,
      seals: G.hp,
    })
  }
  function promote(i: number, id: string) {
    if (tvOff(i, id)) return false
    const t = i >> 2,
      k = kingNumber(t)
    if (!numberFits(i, k)) {
      say('Màu đã chọn không khớp với bảng kín.')
      return false
    }
    save()
    G.forms ??= lanes.map(() => null)
    G.forms[i] = id
    G.show[i] = k
    G.exposed[i] = false
    G.lv[i] = 0
    G.used[i] = [false, false, false, false]
    G.ult[t] = false
    G.orders[t] = false
    G.note =
      label(i) +
      ' công khai Vua, Thăng Vị thành ' +
      shown(i)!.name +
      '. Về 0 Lực. Đến quyền phe ' +
      sides[1 - t] +
      '.'
    repaint()
    return true
  }
  function orderOff(t: number) {
    if (G.win !== -1 || G.q < 0 || (G.turn - 1) % 2 !== t) return 'Chưa đến lượt.'
    if (G.orders[t] && (mayMark(G.seat, t) || !G.observedReset?.[t])) return 'Đã ra lệnh lượt này.'
    if (G.bp || G.reward?.some((n) => n > 0)) return 'Cần xử lý xong hiệu ứng đang chờ.'
    if (lanes.some((i) => i >> 2 === t && shown(i)?.king)) return 'Vua đã lộ.'
    const us = lanes.filter((i) => i >> 2 === t && G.p[i] < 5)
    const enemy = lanes.filter((i) => i >> 2 !== t && G.p[i] < 5)
    switch (commander(t).id) {
      case 'XP-V':
        if (!enemy.length) return 'Cần một địch trên cầu.'
        break
      case 'TC-V':
        if (!us.some((i) => G.p[i] > 0)) return 'Cần quân nhà ngoài gốc.'
        break
      case 'LT-V':
        if (!us.some((i) => G.p[i] > 0 && us.some((j) => j !== i && G.p[i] === G.p[j])))
          return 'Cần cặp quân nhà ngoài gốc.'
        if (enemy.length < 2) return 'Cần hai địch trên cầu.'
    }
    return ''
  }
  function command(t: number) {
    if (orderOff(t)) return false
    save()
    G.orders[t] = true
    if (G.observedReset) G.observedReset[t] = false
    const r = commander(t).skills[0]
    G.note =
      'Phe ' +
      sides[t] +
      ' khai Vương Lệnh · ' +
      r.name +
      '. Giữ kín màu Vua. Nếu không bị chặn, ghi tay kết quả. ' +
      r.text
    repaint()
    return true
  }
  function payOff(t: number) {
    return G.bp ? 'Vương Uy miễn nhiễm Kháng Chỉ.' : G.hp[t] < 1 ? 'Đã hết Ấn.' : ''
  }
  function specialBlock(i: number, b: number, u: Unit) {
    return !!(
      G.bp &&
      !G.bp.resolving &&
      i >> 2 !== G.bp.side &&
      u?.skills[b]?.blocksBP === true &&
      'NC'.includes(u.skills[b].type)
    )
  }
  function recordBPEffect() {
    if (G.bp) G.bp.resolving = true
  }
  function startBPResolution() {
    if (!G.bp || G.bp.resolving || G.win !== -1) return
    save()
    G.bp.resolving = true
    G.note = 'Bắt đầu thực hiện ' + G.bp!.name + '. Ghi kết quả rồi hoàn tất.'
    repaint()
  }
  function finishBP() {
    if (!G.bp?.resolving || G.win !== -1) return
    save()
    let name = G.bp!.name
    if (G.bp.restoreSeal && G.bp.fallenEnemy && !G.hp[G.bp.side]) {
      G.hp[G.bp.side] = 1
      name += ' · hồi 1 Ấn'
    }
    G.bp = null
    G.note = 'Đã xử lý ' + name + '. Các chiêu nối tiếp có thể bị Kháng Chỉ như bình thường.'
    repaint()
  }
  function pay(t: number) {
    if (G.q < 0 || G.win !== -1 || payOff(t)) return
    save()
    G.hp[t]--
    G.note =
      sides[t] +
      ' đã trả 1 Ấn để dùng Kháng Chỉ. Bỏ hiệu ứng bị chặn, giữ nguyên phí và trạng thái lộ.'
    repaint()
  }
  function flip(i: number, k: number, n = 0, main = false, dest = -1, asSkill = false) {
    if (G.win !== -1 || G.q < 0 || G.show[i] || !Number.isInteger(k) || k < 1 || k > 4) return
    if (main && (asSkill || dest !== 5 || !validMove(i, n) || G.p[i] + n !== dest)) return
    if (!numberFits(i, k)) {
      say('ID không khớp với bảng kín.')
      return
    }
    const u = by(G.ids[i >> 2][k - 1]),
      r = u.skills[0]
    if (asSkill && (u.king || dest !== -1 || (r.type === 'A' && i >> 2 !== (G.turn - 1) % 2)))
      return
    if (asSkill && !eligible0(i, u)) return
    save()
    const blockedBP = asSkill && specialBlock(i, 0, u) ? G.bp!.name : null
    if (blockedBP) G.bp = null
    else if (!asSkill && !(dest === -1 && u.skills.some((_, b) => specialBlock(i, b, u))))
      recordBPEffect()
    G.show[i] = k
    G.exposed[i] = dest === -1
    G.note = label(i) + ' lộ ' + u.name + '.'
    if (asSkill)
      G.note +=
        ' Khai ' +
        r.name +
        '. ' +
        (blockedBP ? 'Đã chặn ' + blockedBP + '. Không hoàn lại phí Vương Uy. ' : '') +
        'Không tốn Lực. ' +
        (r.type === 'N' ? 'Xử lý ngay. ' : 'Nếu không bị chặn, ghi tay kết quả. ') +
        r.text
    if (dest >= 0) resolveMove(i, dest, main, n)
    repaint()
  }
  function selectPosition(i: number, n: number, kind: ForwardKind = 'up') {
    if (
      G.win !== -1 ||
      G.q < 0 ||
      G.p[i] >= 5 ||
      !Number.isInteger(n) ||
      n < 0 ||
      n > 5 ||
      n === G.p[i]
    ) {
      return
    }
    if (n === 5 && !G.show[i]) {
      reveal(i, 0, false, 5)
      return
    }
    save()
    recordBPEffect()
    G.note = label(i) + ' · ' + zones[G.p[i]] + ' → ' + zones[n] + '. '
    resolveMove(i, n, false, 0, kind)
    repaint()
  }
  function canMain(i: number) {
    return G.win === -1 && !G.after && !G.bp && !owesReward() && boardTarget(G, i)
  }
  function validMove(i: number, n: number) {
    return canMain(i) && [1, 2].includes(n) && G.p[i] + n <= 5
  }
  function mainMove(i: number, n: number) {
    if (!validMove(i, n)) return
    let dest = G.p[i] + n
    if (dest === 5 && !shown(i)) {
      reveal(i, n, true, dest)
      return
    }
    save()
    resolveMove(i, dest, true, n)
    repaint()
  }
  function resolveMove(
    i: number,
    dest: number,
    main: boolean,
    n: number,
    kind: ForwardKind = 'up',
  ) {
    let t = i >> 2,
      u = shown(i)!,
      from = G.p[i]
    G.p[i] = dest
    if (!main && dest !== from) {
      G.retreat ??= lanes.map(() => null)
      G.retreat[i] = dest < 5 && dest < from
    }
    if (main) {
      clearEvents()
      G.after = true
      if (dest < 5) {
        G.last = i
        G.steps = n
      }
      let actor = (G.turn - 1) % 2
      G.q = nextCommand(actor, i, n, dest)
      G.note += label(i) + ' · Đẩy chính ' + n + ' bước. Lệnh sau → ' + orderLabel(G.q) + '. '
    }
    G.advanced ??= lanes.map(() => false)
    G.advanced[i] = dest < 5 && dest > from
    G.motion ??= lanes.map(() => '')
    G.motion[i] = G.advanced[i] ? (main ? 'pushed' : kind) : ''
    if (!main && G.advanced[i])
      G.note += {
        up: 'Tiến hoặc đặt.',
        swap: 'Tiến do đổi chỗ.',
        hit: 'Bị chiêu đẩy đơn.',
        pushed: 'Bị đẩy hoặc tự đẩy.',
      }[kind]
    if (main && dest === 5)
      G.note += 'Phe ' + sides[u.king ? (G.turn - 1) % 2 : t] + ' mở đợt sau cú chính. '
    if (dest !== 5) return
    if (G.bp?.restoreSeal && t !== G.bp.side) G.bp.fallenEnemy = true
    G.dropped ??= lanes.map(() => false)
    G.dropped[i] = true
    G.exposed[i] = false
    if (G.last === i) G.last = -1
    if (u.king) {
      if (G.hp[t] === 0) {
        G.win = 1 - t
        G.p[i] = 6
        G.lv[i] = 0
        G.fell[i] = -1
        G.exposed[i] = false
        G.used[i] = [false, false, false, false]
        G.note =
          'Vua ' + sides[t] + ' rơi khi đã hết Ấn và bị trục xuất. Phe ' + sides[1 - t] + ' thắng.'
      } else {
        G.hp[t]--
        G.p[i] = 0
        G.note += 'Phe ' + sides[t] + ' dùng 1 Ấn để Hộ Giá. '
        if (G.forms?.[i]) {
          G.forms[i] = null
          G.note +=
            u.name +
            ' thoái vị về TV0. ' +
            shown(i)!.name +
            ' về gốc, giữ ' +
            G.lv[i] +
            ' Lực. ' +
            (G.ult[t] ? 'VU gốc bị khóa. ' : 'Quyền VU chưa dùng chuyển về dạng gốc. ')
        } else {
          G.note += u.name + ' về gốc, giữ Lực. '
        }
        G.note +=
          'Vua vẫn lộ và giữ nguyên trạng thái VU. ' +
          (G.hp[t] ? 'Còn ' + G.hp[t] + ' Ấn.' : 'Vừa dùng Ấn cuối. Vua vẫn còn trên cầu.')
      }
    } else {
      G.fell[i] = G.lv[i]
      G.note += u.name + ' vào Vực với ' + G.lv[i] + ' Lực. Kiểm tra chiêu Rơi. Chưa có Lực thưởng.'
    }
  }
  function banish(i: number, asFee = false): void {
    if (G.win !== -1 || G.p[i] !== 5 || (!asFee && (G.bp || owesReward()))) return
    if (!asFee && (G.turn - 1) % 2 !== i >> 2) return
    if (!asFee && !lanes.some((j) => j !== i && j >> 2 === i >> 2 && G.p[j] < 6 && G.lv[j] < 3)) {
      say('Không còn quân nào nhận được Lực.')
      return
    }
    if (!asFee) save()
    if (G.retreat) G.retreat[i] = false
    G.reward = G.reward || [0, 0]
    G.reward[i >> 2]++
    G.p[i] = 6
    G.lv[i] = 0
    G.fell[i] = -1
    G.exposed[i] = false
    G.used[i] = [false, false, false, false]
    G.note =
      shown(i)!.name +
      ' bị trục xuất. ' +
      (asFee ? 'Giải quyết chiêu hoặc chặn trước. ' : '') +
      'Chọn thêm 1 Lực thưởng cho một quân ' +
      sides[i >> 2] +
      ' còn trên cầu hoặc trong Vực nếu còn chỗ.'
    if (!asFee) repaint()
  }
  // Board events belong to the piece that moved. Using a skill never consumes
  // another piece's event. A null record denotes an older, partly recorded round.
  function mainOff(i: number, tr: string | undefined) {
    if (!tr) return ''
    const j = G.last
    if (!G.after || j < 0 || G.p[j] >= 5 || j >> 2 === i >> 2)
      return 'Cần quân địch vừa đi cú chính và chưa rơi.'
    if (tr === 'one' && G.steps !== 1) return 'Cần cú chính 1 bước.'
    if (tr === 'two' && G.steps !== 2) return 'Cần cú chính 2 bước.'
    if (tr === 'ahead' && G.p[j] <= G.p[i]) return 'Quân địch vừa đi phải đứng trước quân khai.'
    return ''
  }
  // Project public board events only. Reactions to a pending cast are refereed at the table.
  function boardEvent(i: number, u: Unit, b: number) {
    const slot = u.skills[b]
    const r = (G.show[i] && slot.reveal) || slot
    if (
      r.type === 'C' ||
      r.type === 'N' ||
      r.type === 'I' ||
      (!rules.cards[u.id] && !formById(u.id))
    )
      return ''
    const ids = lanes.map((x) =>
      G.show[x] ? G.ids[x >> 2][G.show[x] - 1] : G.ids[x >> 2].find((id) => !by(id).king)!,
    )
    const s = rules.init(G.ids, ids)
    // When checking an unrevealed Sân option, use its candidate identity only in this projection.
    if (!G.show[i]) s.men[i].id = u.id
    s.at = i < 4 ? 0 : 1
    s.who = G.turn % 2 ? 0 : 1
    s.phase = G.after ? 'post' : 'pre'
    s.seals = G.hp
    s.main = G.last
    s.steps = G.steps
    s.men.forEach((m, x) => {
      // Imported units have no automatic effects. Preserve only their role for other casters' target checks.
      if (!rules.cards[m.id]) m.id = by(m.id).king ? 'XP-V' : 'XP-K'
      m.p = G.p[x]
      m.f = m.known = !!G.show[x]
      m.n = G.lv[x]
      m.form = G.forms?.[x] ?? undefined
      m.d = G.retreat?.[x]
        ? 'back'
        : G.motion?.[x] || (G.advanced?.[x] ? (x === G.last ? 'pushed' : 'up') : '')
      m.l = G.exposed[x]
      m.r = G.fell[x]
      m.fallen = G.dropped?.[x] ?? G.fell[x] >= 0
    })
    const actionCode = u.id + ':' + (r !== slot ? '0L' : b)
    return rules.legal(s).some((a) => a.kind === 'cast' && a.i === i && a.code === actionCode)
      ? ''
      : r.when || 'Chưa có thế cờ hoặc mục tiêu phù hợp.'
  }
  function eventOff(i: number, u: Unit, b: number) {
    if (G.forms?.[i] || u.id === 'HB1-CK') return boardEvent(i, u, b)
    const reveal = b === 0 && !!G.show[i] && !!u.skills[0].reveal
    const main = mainOff(i, reveal ? u.skills[0].reveal?.trigger : u.skills[b].trigger)
    if (main) return main
    const friends = lanes.filter((j) => i >> 2 === j >> 2 && G.p[j] < 5)
    const allies = friends.filter((j) => j !== i)
    const foes = lanes.filter((j) => i >> 2 !== j >> 2 && G.p[j] < 5)
    const ahead = (j: number) => G.p[j] > 0,
      same = (j: number) => G.p[j] === G.p[i],
      opposite = (j: number) => j ^ 4
    const moved = (j: number) => G.retreat?.[j] !== false
    const key = u.id
    if (key === 'HB1-DK') {
      if (b === 0 && !allies.some(ahead)) return 'Cần đồng minh ngoài gốc để lùi.'
      if (b === 1 && !allies.some((j) => !same(j))) return 'Cần đồng minh khác hàng để đổi chỗ.'
      if (
        b === 2 &&
        !allies.some(
          (j) => moved(j) && G.lv[j] < 3 && G.p[opposite(j)] < 5 && G.lv[opposite(j)] > 0,
        )
      )
        return 'Cần đồng minh vừa lùi còn thiếu Lực và địch đối diện trên cầu có Lực.'
      if (
        b === 3 &&
        !allies.some((j) => moved(j) && opposite(j) !== G.last && G.p[opposite(j)] < 5)
      )
        return 'Cần đồng minh vừa lùi, đối diện một địch khác quân vừa đi cú chính.'
    }
    if (key === 'HB1-HV') {
      if (b === 0 && !allies.some((j) => G.p[j] === G.p[i] + 2))
        return 'Cần đồng minh ở trước đúng 2 ô.'
      if (
        (b === 1 || b === 2 || b === 3) &&
        !allies.some((j) => same(j) && (b === 2 || ahead(j)) && (b !== 1 || G.lv[j] < 3))
      )
        return b === 1
          ? 'Cần đồng minh cùng hàng ngoài gốc còn thiếu Lực.'
          : b === 2
            ? 'Cần đồng minh cùng hàng.'
            : 'Cần đồng minh cùng hàng ngoài gốc.'
    }
    const pair = (a: number) => foes.some((j) => j !== a && G.p[j] === G.p[a])
    const aligned = (a: number) => G.p[a] === G.p[opposite(a)]
    if (key === 'XP-T') {
      if (reveal && !allies.some((a) => aligned(a) && G.lv[a] < 3))
        return 'Cần đồng minh ngang đối diện còn chỗ nhận Lực.'
      if (!reveal && b === 0 && !friends.some((j) => G.p[opposite(j)] < 5 && !aligned(j)))
        return 'Cần một quân nhà khác hàng với địch đối diện.'
      if (b === 1 && !allies.some((a) => aligned(a) && ahead(a)))
        return 'Cần đồng minh ngoài gốc ngang đối diện.'
    }
    if (key === 'LT-C') {
      if (b === 0 && !(reveal ? foes : friends).some((j) => G.p[j] !== 2))
        return 'Cần đích chưa ở ô 2.'
      if (b === 1 && ![friends, foes].every((list) => list.some((j) => G.p[j] === 2)))
        return 'Cần cả hai phe cùng có quân ở ô 2.'
    }
    if (
      key === 'LT-P' &&
      b === 0 &&
      !foes.some((j) => pair(j) && (!G.show[j] || G.p[j] < 4 || G.lv[i] < 3))
    )
      return 'Cần cặp địch cùng hàng còn chịu hiệu ứng.'
    if (key === 'HB1-QS') {
      if (reveal)
        return foes.some((j) => ahead(j) && !shown(j) && pair(j))
          ? ''
          : 'Cần một địch ẩn đứng cùng hàng với đồng đội ngoài gốc.'
      if (b === 1 && !foes.some((j) => ahead(j) && shown(j) && pair(j) && G.lv[j] > 0))
        return 'Cần địch đã lộ, có Lực và có đồng đội cùng hàng ngoài gốc.'
      if (b === 0 && !foes.some((a) => foes.some((j) => G.p[a] + 1 === G.p[j])))
        return 'Cần hai quân địch cách nhau 1 hàng.'
      if (b === 3 && !foes.some((a) => ahead(a) && pair(a)))
        return 'Cần hai địch cùng hàng ngoài gốc.'
      if (b === 2 && !foes.some((a) => foes.some((j) => [1, 2].includes(G.p[a] - G.p[j]))))
        return 'Cần một địch đi sau mục tiêu 1 hoặc 2 ô.'
    }
    if (key === 'TC-C') {
      if ((b === 0 || b === 1) && !friends.some(moved))
        return 'Trong đợt này cần có quân nhà vừa lùi.'
      if ((b === 0 || b === 3) && !foes.some(ahead)) return 'Cần địch ngoài gốc.'
      if (
        b === 3 &&
        (!friends.some((j) => moved(j) && !ahead(j)) || friends.filter((j) => !ahead(j)).length < 2)
      )
        return 'Cần một quân nhà vừa lùi về gốc và có đồng đội ở đó.'
    }
    if (key === 'TC-V' && b === 1 && !allies.some((j) => moved(j) && !ahead(j) && G.lv[j] < 3))
      return 'Cần đồng minh vừa lùi về gốc còn thiếu Lực.'
    return boardEvent(i, u, b)
  }
  function reasonOff(i: number, b: number) {
    const u = shown(i)!,
      r = u?.skills[b]?.reveal ?? u?.skills[b],
      t = i >> 2
    if (!r || G.win !== -1 || G.q < 0) return 'Chưa thể khai.'
    if (G.bp && (r.type === 'L' || !specialBlock(i, b, u)))
      return 'Vương Uy đang xử lý. Chỉ chiêu chuyên khắc chế Vương Uy được chen trước khi thực hiện.'
    const c = r.type,
      onTurn = (G.turn - 1) % 2 === t
    if (G.p[i] === 6) return 'Đã trục xuất.'
    if (c === 'I') return 'Vua đã lộ. Chỉ ra Vương Lệnh khi còn ẩn.'
    if (b === 0 && 'ASN'.includes(c))
      return 'Sân cần còn ẩn. Nếu vừa lật để khai, xử lý ngay trên bàn.'
    if ('RV'.includes(c) !== (G.p[i] === 5))
      return 'RV'.includes(c) ? 'Cần ở Vực.' : 'Cần ở trên cầu.'
    if (b === 4 && G.ult[t])
      return 'Đã dùng VU ở dạng này. Quy Nguyên Vua để lấy lại quyền dùng VU gốc.'
    if (c === 'L' && !G.exposed[i]) return 'Chỉ khai một lần trong đợt vừa lộ trên cầu.'
    if (c === 'R' && G.fell[i] < b)
      return 'Chỉ khai một lần trong đợt vừa rơi với đủ ' + b + ' Lực lúc rơi.'
    if (!onTurn && 'AIXB'.includes(c)) return 'Chỉ khai trong lượt phe ' + sides[t] + '.'
    if (G.lv[i] < Math.min(3, b))
      return 'Chưa đủ Lực. Cần ' + Math.min(3, b) + ' Lực trước khi khai.'
    if (b === 0 && G.used[i][0]) return 'L0 đã dùng trong lượt.'
    if (G.used[i][b])
      return (
        'L' +
        b +
        ' đã dùng trong lượt. Đèn thứ ' +
        b +
        ' phải tắt rồi sáng lại, hoặc chờ sang lượt.'
      )
    return eventOff(i, u, b)
  }
  function cast(i: number, b: number) {
    if (reasonOff(i, b)) return false
    const u = shown(i)!,
      t = i >> 2,
      r = u.skills[b].reveal ?? u.skills[b],
      c = r.type,
      cost = r.cost,
      was = G.lv[i]
    save()
    if ((b > 0 || G.forms?.[i]) && b <= 3 && !'LRV'.includes(c)) G.used[i][b] = true
    if (c === 'L') G.exposed[i] = false
    if (c === 'R') G.fell[i] = -1
    const blockedBP = c !== 'L' && specialBlock(i, b, u) ? G.bp!.name : null
    if (c === 'B') {
      G.ult[t] = true
      G.bp = {
        side: t,
        name: r.name,
        resolving: false,
        ...(u.id === 'TC-B' ? { restoreSeal: true } : {}),
      }
    } else if (blockedBP) G.bp = null
    setLevel(i, was - cost)
    if (c === 'V') banish(i, true)
    const paid =
      c === 'V'
        ? 'Đã tự trục xuất.'
        : cost
          ? 'Trả ' + cost + ' Lực, còn ' + G.lv[i] + '.'
          : 'Không tốn Lực. Giữ ' + was + ' Lực.'
    G.note =
      label(i) +
      ' · ' +
      r.name +
      '. ' +
      (blockedBP ? 'Đã chặn ' + blockedBP + '. Không hoàn lại phí Vương Uy. ' : '') +
      paid +
      ' ' +
      (c === 'B'
        ? 'Miễn nhiễm Kháng Chỉ và Chặn thường. Chỉ chiêu chuyên khắc chế mới được chặn. Ghi tay kết quả rồi bấm Hoàn tất Vương Uy. '
        : c === 'C'
          ? 'Xử lý chiêu chặn. '
          : 'Nếu không bị chặn, ghi tay kết quả. ') +
      r.text +
      (c === 'V' ? ' Dù bị chặn, sau khi xử lý hãy thưởng 1 Lực cho một quân nhà còn chỗ.' : '')
    repaint()
    return true
  }

  function eligible0(i: number, u: Unit) {
    return (
      (!G.bp || specialBlock(i, 0, u)) &&
      !u.king &&
      !G.show[i] &&
      G.p[i] < 5 &&
      'ASN'.includes(u.skills[0].type) &&
      (u.skills[0].type !== 'A' || (G.turn - 1) % 2 === i >> 2) &&
      !eventOff(i, u, 0)
    )
  }
  function offerNumber(i: number, k: number) {
    const assigned = fixedNumber(i)
    // A partially filled private sheet cannot rule out other hidden IDs in public.
    return assigned ? assigned === k : !lanes.some((j) => j >> 2 === i >> 2 && remembered(j) === k)
  }
  function rewardable(t: number) {
    return lanes.filter((i) => i >> 2 === t && G.p[i] < 6 && G.lv[i] < 3)
  }
  function grant(t: number, i: number) {
    if (!G.reward?.[t] || G.win >= 0) return
    if (i === -1 && rewardable(t).length) return
    if (i !== -1 && !rewardable(t).includes(i)) return
    save()
    recordBPEffect()
    G.reward[t]--
    if (i === -1) G.note = 'Không còn chỗ nhận Lực. Bỏ 1 Lực thưởng.'
    else {
      let back = setLevel(i, G.lv[i] + 1)
      G.note =
        label(i) + ' nhận 1 Lực thưởng.' + (back.length ? ' Hồi ' + back.join(', ') + '.' : '')
    }
    repaint()
  }
  function remembered(i: number) {
    return G.show[i] || G.qnNumbers?.[i] || 0
  }
  function matchMarks(t: number) {
    // Revealed units, including ones hidden again by QN, have priority.
    const a = blank()
    for (const c of four) {
      const id = remembered(4 * t + c)
      if (id) a[id - 1] = c
    }
    if (!mayMark(G.seat, t)) return a
    for (const [k, c] of cleanMarks(G.marks?.[t]).entries()) {
      if (c !== -1 && a[k] === -1 && !a.includes(c)) a[k] = c
    }
    return a
  }
  function frozenMark(t: number, k: number, a: number[]) {
    return (
      a[k] >= 0 &&
      (remembered(4 * t + a[k]) === k + 1 ||
        (mayMark(G.seat, t) && G.lockedKings?.[t] === a[k] && k + 1 === kingNumber(t)))
    )
  }

  return {
    dialog,
    reveal,
    draw,
    owesReward,
    shown,
    save,
    undo,
    adjust,
    order,
    next,
    fixedNumber,
    qnOff,
    qnTarget,
    quyNguyen,
    askKing,
    tvOff,
    promote,
    throne,
    commander,
    orderOff,
    command,
    payOff,
    startBPResolution,
    finishBP,
    pay,
    flip,
    selectPosition,
    canMain,
    resumeFall,
    mainMove,
    banish,
    eventOff,
    reasonOff,
    cast,
    eligible0,
    offerNumber,
    rewardable,
    grant,
    remembered,
    matchMarks,
    frozenMark,
  }
}
