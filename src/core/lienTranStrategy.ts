import { closingFormation, isMirror, ltForms, mirrorAt, mirrorRow } from './lienTran.ts'
import { homeOf } from './xungPhong.ts'
import { fixedBridge } from './orders.ts'
import { sideOf, type Action, type Side, type State } from './model.ts'

const setups = new Set(['LT-V:0', 'LT-C:0', 'LT-C:0L', 'LT-V-SV:0', 'LT-C-VS:0'])
const supplies = new Set(['LT-H:0', 'LT-H:1', 'LT-H:2', 'LT-H-VS:0', 'LT-H-VS:1', 'LT-H-VS:2'])
const find = (s: State, lanes: number[], id: string) =>
  lanes.find((i) => s.men[i].id === id && s.men[i].p < 5)

export function lienTranShape(s: State, side: Side) {
  const lanes = homeOf(side * 4)
  const king = find(s, lanes, 'LT-V')
  const builder = find(s, lanes, 'LT-C')
  const painter = find(s, lanes, 'LT-H')
  const judge = find(s, lanes, 'LT-P')
  if (king === undefined && builder === undefined && painter === undefined && judge === undefined)
    return 0

  const { men } = s
  const pairs = lanes.filter((i) => mirrorAt(men, i))
  const rows = [1, 2, 3, 4].map((p) => pairs.filter((i) => men[i].p === p).length)
  const best = Math.max(...rows)
  const command = fixedBridge(s.cmd) && mirrorAt(men, s.cmd) ? s.cmd : -1
  let value = pairs.length * 4
  if (king !== undefined) {
    const ruler = men[king]
    value += best >= 2 ? 11 : 0
    if (ruler.p < 4 && mirrorRow(men, king)) value += 10 + ruler.n * 4
  }
  if (builder !== undefined) {
    const anchor = men[builder]
    if (
      !anchor.f &&
      lanes.some((i) => men[i].p < 5 && men[i ^ 4].p >= 1 && men[i ^ 4].p <= 3 && !mirrorAt(men, i))
    )
      value += 7
    if (anchor.n && command >= 0 && men[command].p < 4 && best >= 2) value += 12
  }
  if (painter !== undefined) {
    const artist = men[painter]
    const target = pairs.some((i) => i !== painter && men[i].n < 3)
    if (target && (!artist.f || artist.form)) value += 11
    if (artist.n >= 2 && mirrorRow(men, painter)) value += 11
  }
  if (judge !== undefined) {
    const striker = men[judge]
    if (striker.l && pairs.some((i) => !men[i ^ 4].f)) value += 8
    if (striker.n >= 2 && !(striker.used & (1 << 2))) {
      value += rows[2] >= 2 || rows[3] >= 2 ? 40 : best >= 2 ? 18 : 0
    }
    if (striker.n === 3 && pairs.some((i) => men[i].p >= 2 && men[i ^ 4].f)) value += 24
  }
  return value
}

export function lienTranPlan(s: State, action: Action, side: Side) {
  if (action.kind === 'promote') {
    if (action.form === ltForms.emperor) return 100
    if (action.form.startsWith('LT-')) return action.form === ltForms.holy ? 14 : 17
  }
  if (action.kind === 'move') {
    if (!s.teams[side].some((id) => id.startsWith('LT-'))) return 0
    const target = s.men[action.i]
    const to = target.p + action.n
    if (!isMirror(to, s.men[action.i ^ 4].p)) return 0
    const joins = homeOf(action.i).some(
      (i) => i !== action.i && s.men[i].p === to && mirrorAt(s.men, i),
    )
    return (joins ? 14 : 7) + (sideOf(action.i) === side && action.n === 1 ? 3 : 0)
  }
  if (action.kind !== 'cast') return 0
  if (setups.has(action.code)) return action.a.length === 2 ? 16 : 10
  if (supplies.has(action.code)) {
    const target = s.men[action.a[0]]
    const targetBonus = target.id === 'LT-P' && target.n === 1 ? 14 : target.id === 'LT-V' ? 9 : 5
    return (
      targetBonus +
      (action.code === 'LT-H:0' && mirrorRow(s.men, action.i) && s.men[action.i].p === target.p
        ? 9
        : 0)
    )
  }
  if (action.code === 'LT-C:1' || action.code === 'LT-C-VS:1') return 17
  if (action.code === 'LT-C:3' || action.code === 'LT-C-VS:3') return 14
  if (action.hits.length && action.code.startsWith('LT-P')) return 8 + action.hits.length * 4
  return 0
}

export function lienTranExtend(s: State, action: Action) {
  return (
    (action.kind === 'promote' && action.form.startsWith('LT-')) ||
    (action.kind === 'move' && isMirror(s.men[action.i].p + action.n, s.men[action.i ^ 4].p)) ||
    (action.kind === 'cast' && (setups.has(action.code) || supplies.has(action.code)))
  )
}

export function lienTranThrone(s: State, i: number) {
  const { men } = s
  const ruler = men[i]
  const pairs = homeOf(i).filter((lane) => mirrorAt(men, lane)).length
  if (ruler.form === ltForms.holy) return 85 + pairs * 6
  const ready = closingFormation(men, i)
  return (
    127 +
    pairs * 8 +
    (ready !== undefined ? 70 + (ready === s.ltMandate && ruler.n === 3 ? 175 : 0) : 0)
  )
}
