import { branches, formById } from '../src/core/promotion.ts'
import { xpForms } from '../src/core/xungPhong.ts'
import { closingFormation, ltForms } from '../src/core/lienTran.ts'
import { tcForms } from '../src/core/thuThanh.ts'
import { htForms, rigTide } from '../src/core/hoiTrieu.ts'
import { leaveWake, lhForms } from '../src/core/lamHai.ts'
import { afterFall, choiceSide } from '../src/core/orders.ts'
import { tsForms } from '../src/core/tuSac.ts'
import { castSkill, castStepText, opposite } from '../src/core/model.ts'
import { raiseField, spendSwim } from '../src/core/fieldEffects.ts'
import sets from '../src/data/catalog.json' with { type: 'json' }
import { createArena, type Action, type State } from '../src/core/engine.ts'
import type { Profile } from '../src/core/ai.ts'
import type { Side } from '../src/core/model.ts'
export const engine = createArena(sets)
export const decks = sets.filter((c) => c.kind === 'deck')
export const presets = [
  { id: 'open', name: 'Mở màn' },
  ...branches.map(({ id, name }) => ({
    id,
    name: 'TV · ' + name,
  })),
  { id: 'xp-bridge', name: 'Xung Phong · Mở Cầu và Lấy Đà' },
  { id: 'xp-reload', name: 'Xung Phong · Hồi Dồn Mép' },
  { id: 'lt-judgment', name: 'Liên Trận · Dàn hàng cho Đồng án' },
  { id: 'lt-hold', name: 'Liên Trận · Giữ bốn cầu' },
  { id: 'tc-counter', name: 'Thủ Thành · Mở cửa phản đòn' },
  { id: 'tc-hold', name: 'Thủ Thành · Giữ Tam Môn' },
  { id: 'seal', name: 'Ấn cuối' },
  { id: 'missing', name: 'Quân nhận lệnh ở Vực' },
  { id: 'ts-missing', name: 'Tứ Sắc thiếu tướng' },
  { id: 'ts-relay', name: 'Tứ Sắc · Chuyền cờ ép Ấn' },
  { id: 'ts-recover', name: 'Tứ Sắc · Đổi màu sau Kháng Chỉ' },
  { id: 'ts-mandate', name: 'Tứ Sắc · Khép Phổ' },
  { id: 'ht-rescue', name: 'Hồi Triều · Kéo Thợ lặn' },
  { id: 'ht-retreat', name: 'Hồi Triều · Rút về ô 2' },
  { id: 'ht-order', name: 'Hồi Triều · Dẫn Triều' },
  { id: 'ht-rig', name: 'Hồi Triều · Rút dây ép Ấn' },
  { id: 'ht-recover', name: 'Hồi Triều · Kéo dây phản công' },
  { id: 'ht-mandate', name: 'Hồi Triều · Đóng Cửa Triều' },
  { id: 'lh-flood', name: 'Lam Hải · Triều Dâng' },
  { id: 'lh-breaker', name: 'Lam Hải · Lướt ép Ấn' },
  { id: 'lh-mandate', name: 'Lam Hải · Khép Hải Khẩu' },
  { id: 'pb-storm', name: 'Phục Bão · Gọi Bão và Kéo Bão' },
  { id: 'pb-recall', name: 'Phục Bão · Gọi bão lần nữa' },
  { id: 'pb-edge', name: 'Phục Bão · Hai Vua ở mép' },
  { id: 'fall', name: 'Sau cú chính làm P rơi' },
  { id: 'qn', name: 'Quy Nguyên' },
  { id: 'ult', name: 'Vương Uy' },
  { id: 'block', name: 'Kháng Chỉ' },
] as const
export type Preset = (typeof presets)[number]['id']

export function initial(p: Profile = 'XP', q: Profile = 'LT') {
  const teams = [p, q].map((id) => decks.find((d) => d.id === id)!.members.map((u) => u.id))
  return engine.init(teams, teams.flat())
}

export function tideScenario(id: 'ht-rig' | 'ht-recover' | 'ht-mandate', owner: Side = 0) {
  const s = owner === 0 ? initial('HT', 'TC') : initial('TC', 'HT')
  const home = owner * 4
  const foe = opposite(owner) * 4
  const lane = (i: number) => i ^ home
  const [king, guard, archer] = s.men.slice(foe, foe + 3)
  s.men.splice(foe, 3, archer, guard, king)
  const setup =
    id === 'ht-mandate'
      ? [
          [2, 3],
          [3, 1],
          [3, 2],
          [3, 1],
        ]
      : id === 'ht-recover'
        ? [
            [1, 1],
            [2, 1],
            [3, 2],
            [2, 1],
          ]
        : [
            [1, 2],
            [2, 1],
            [3, 1],
            [2, 2],
          ]
  setup
    .concat([
      [1, 1],
      [2, 0],
      [3, 1],
      [0, 0],
    ])
    .forEach(([p, n], i) => {
      const shown = i !== 7 && (i !== 0 || id !== 'ht-rig')
      Object.assign(s.men[lane(i)], { p, n, f: shown, known: shown })
    })
  const who = id === 'ht-recover' ? opposite(owner) : owner
  Object.assign(s, {
    who,
    at: who,
    phase: 'pre',
    turn: id === 'ht-mandate' ? 11 : id === 'ht-rig' ? 5 : 6,
    cmd: lane(2),
  })
  s.seals[opposite(owner)] = id === 'ht-recover' ? 0 : id === 'ht-rig' ? 1 : 3
  if (id === 'ht-mandate') {
    s.seals[owner] = 2
    s.men[home].form = htForms.divine
    s.men[home + 1].form = htForms.anchor
    s.htMandate = { lane: home }
  }
  return s
}

export function signalScenario(id: 'ts-relay' | 'ts-recover' | 'ts-mandate', owner: Side = 0) {
  const s = owner === 0 ? initial('TS', 'HT') : initial('HT', 'TS')
  const home = 4 * owner
  const foe = 4 * opposite(owner)
  const king = s.men[foe]
  s.men.splice(foe, 4, ...s.men.slice(foe + 1, foe + 4), king)
  const actual = (i: number) => i ^ home
  const layout = {
    'ts-relay': [1, 2, 0, 2, 2, 2, 0, 4],
    'ts-recover': [1, 2, 0, 4, 1, 2, 4, 0],
    'ts-mandate': [2, 2, 2, 2, 1, 3, 4, 1],
  }[id]
  Object.assign(s, {
    turn: id === 'ts-relay' ? 5 : id === 'ts-recover' ? 7 : 13,
    who: owner,
    at: owner,
    phase: 'pre',
    cmd: actual(id === 'ts-mandate' ? 7 : 4),
  })
  layout.forEach((pos, i) => {
    s.men[actual(i)].p = pos
  })
  s.seals[opposite(owner)] = 2
  if (id === 'ts-relay') {
    s.men[actual(2)].n = 1
    s.men[actual(7)].n = 1
  } else if (id === 'ts-recover') s.men[home].n = 2
  else {
    s.seals[owner] = 2
    for (const i of [0, 1, 2, 3]) Object.assign(s.men[actual(i)], { f: true, known: true })
    Object.assign(s.men[home], { form: tsForms.divine, n: 2 })
    Object.assign(s.men[actual(2)], { form: tsForms.archer, n: 3 })
    s.tsMandate = { lane: home }
  }
  return s
}

export function wallScenario(id: 'tc-counter' | 'tc-hold', owner: Side = 0): State {
  const s = owner === 0 ? initial('TC', 'LT') : initial('LT', 'TC')
  const home = owner * 4
  const enemy = opposite(owner) * 4
  const king = s.men[enemy]
  s.men.splice(enemy, 4, ...s.men.slice(enemy + 1, enemy + 4), king)
  if (id === 'tc-counter') {
    Object.assign(s, { who: owner, at: owner, phase: 'pre', turn: 5, cmd: home + 2 })
    for (const [i, row] of [2, 2, 1, 2].entries()) s.men[home + i].p = row
    for (const [i, row] of [0, 2, 1, 3].entries()) s.men[enemy + i].p = row
    s.men[home].n = 2
    s.men[home + 3].n = 1
    Object.assign(king, { n: 1, f: true, known: true })
  } else {
    Object.assign(s, {
      who: owner,
      at: opposite(owner),
      phase: 'post',
      pass: true,
      turn: 9,
      cmd: enemy,
    })
    Object.assign(s.men[home], { p: 3, n: 3, form: tcForms.divine, f: true, known: true })
    for (let i = 1; i <= 3; i++) {
      Object.assign(s.men[home + i], { p: 2, n: 1, f: true, known: true })
      Object.assign(s.men[enemy + i], { p: i === 2 ? 4 : 3, f: true, known: true })
    }
    s.men[home + 1].form = tcForms.guard
    king.n = 1
    s.seals[owner] = 2
    return engine.step(s, { kind: 'pass' })
  }
  return s
}
export function floodScenario(owner: Side = 0): State {
  const s = owner === 0 ? initial('LH', 'LT') : initial('LT', 'LH')
  const friendly = owner * 4,
    opposing = opposite(owner) * 4
  const [king, buoy, swimmer] = s.men.slice(friendly, friendly + 3)
  s.men.splice(friendly, 3, buoy, swimmer, king)
  Object.assign(s, { phase: 'post', at: owner, who: owner, cmd: friendly + 3 })
  s.men[friendly + 1].p = s.men[friendly + 2].p = 2
  Object.assign(s.men[opposing], { p: 2, n: 2 })
  s.men[opposing + 1].p = s.men[opposing + 2].p = 2
  s.men[opposing + 3].n = 2
  return s
}
export function lamHaiScenario(
  id: 'lh-open' | 'lh-breaker' | 'lh-mandate',
  owner: Side = 0,
): State {
  const s = owner ? initial('LT', 'LH') : initial('LH', 'LT')
  const home = owner * 4
  const foe = opposite(owner) * 4
  const [king, ...officers] = s.men.slice(foe, foe + 4)
  s.men.splice(foe, 4, ...officers, king)
  const lane = (i: number) => i ^ home
  if (id === 'lh-open') return s
  const mandate = id === 'lh-mandate'
  const positions = mandate ? [2, 1, 1, 2, 1, 3, 2, 2] : [1, 0, 2, 1, 1, 2, 2, 3]
  const forces = mandate ? [2, 1, 2, 1, 0, 0, 0, 1] : [2, 2, 3, 2, 0, 0, 1, 1]
  Object.assign(s, {
    turn: mandate ? 11 : 5,
    who: owner,
    at: owner,
    phase: 'pre',
    cmd: lane(mandate ? 6 : 1),
  })
  s.seals[owner] = mandate ? 2 : 3
  s.seals[opposite(owner)] = mandate ? 0 : 1
  for (const [i, p] of positions.entries()) {
    const revealed = i !== 7 && (mandate || i >= 2)
    Object.assign(s.men[lane(i)], { p, n: forces[i], f: revealed, known: revealed })
  }
  if (mandate) {
    s.men[home].form = lhForms.divine
    s.men[home + 1].form = lhForms.buoy
    s.lhMandate = home
  }
  return s
}

function lamHaiPromotionScenario(id: string) {
  const s = lamHaiScenario(id === lhForms.emperor ? 'lh-mandate' : 'lh-breaker')
  const f = formById(id)!
  const unit = s.men.find((m) => m.id === f.base)!
  const mark = (i: number) => {
    spendSwim(s, i)
    leaveWake(s, i, 'glide')
  }
  raiseField(s, 'flood', 0, 'own', 2)
  unit.n = f.min
  if (f.parent) Object.assign(unit, { form: f.parent, f: true, known: true })
  if (id === lhForms.emperor) {
    s.men[1].p = 2
    mark(1)
    s.phase = 'post'
    s.cmd = 1
    s.men[2].p = 2
    s.men[6].p = 3
    mark(2)
  } else {
    if (id === lhForms.divine) {
      unit.p = 2
      Object.assign(s.men[2], { form: lhForms.shell, f: true, known: true })
    }
    if (id === lhForms.buoy || id === lhForms.guard) unit.p = 2
    if (id === lhForms.guard) s.men[2].p = 3
    mark(2)
  }
  return s
}
export function stormScenario(owner: Side = 0): State {
  const s = owner === 0 ? initial('PB', 'LT') : initial('LT', 'PB')
  const home = owner * 4
  const away = opposite(owner) * 4
  Object.assign(s, { phase: 'post', at: owner, who: owner, cmd: away + 3, turn: 4 })
  s.men[home + 1].p = 1
  Object.assign(s.men[home + 2], { p: 2, n: 1 })
  s.men[away + 2].p = 3
  s.men[away + 3].p = 4
  return s
}
export function stormRecallScenario(owner: Side = 0): State {
  const s = initial('PB', 'PB')
  const away = opposite(owner)
  Object.assign(s, {
    phase: 'post',
    at: away,
    who: away,
    cmd: away * 4 + 3,
    turn: 6,
    weather: 'storm',
    storm: { owner, remaining: 1, pulled: 1 << owner },
  } satisfies Partial<State>)
  Object.assign(s.men[owner * 4], { form: 'PB-F1', f: true, known: true })
  for (const i of [1, 5]) Object.assign(s.men[i], { p: 2, n: 3 })
  for (const i of [2, 6]) Object.assign(s.men[i], { p: 2, n: 1 })
  return s
}
export function scenario(id: Preset, p: Profile = 'XP', q: Profile = 'LT'): State {
  if (id === 'ts-relay' || id === 'ts-recover' || id === 'ts-mandate') return signalScenario(id)
  if (id === 'lh-flood') return floodScenario()
  if (id === 'pb-storm') return stormScenario()
  if (id === 'pb-recall') return stormRecallScenario()
  if (id === 'lt-judgment' || id === 'lt-hold') {
    const s = initial('LT', 'HT')
    const defend = id === 'lt-hold'
    const positions = defend ? [3, 3, 4, 3, 3, 3, 4, 3] : [1, 2, 3, 1, 3, 3, 3, 1]
    const forces = defend ? [3, 1, 1, 2, 0, 1, 0, 0] : [2, 0, 0, 1, 1, 0, 0, 0]
    const shown = defend ? [0, 1, 2, 3, 5] : [3, 4]
    Object.assign(s, {
      turn: defend ? 12 : 5,
      phase: 'pre',
      who: defend ? 1 : 0,
      at: defend ? 1 : 0,
      cmd: defend ? 5 : 1,
    })
    for (const [i, m] of s.men.entries())
      Object.assign(m, {
        p: positions[i],
        n: forces[i],
        f: shown.includes(i),
        known: shown.includes(i),
      })
    if (defend) {
      s.men[0].form = ltForms.divine
      s.men[3].form = ltForms.judge
      s.seals[0] = 2
    }
    return s
  }
  if (id === 'pb-edge') {
    const original = initial('LT', 'XP')
    const teams = [[...original.teams[0].slice(0, 3), 'PB-T1'], original.teams[1]]
    const s = engine.init(teams, teams.flat())
    Object.assign(s, {
      phase: 'post',
      at: 0,
      who: 0,
      cmd: 2,
      seals: [0, 0],
      weather: 'storm',
      storm: { owner: 0, remaining: 1, pulled: 0 },
    } satisfies Partial<State>)
    for (const i of [0, 2, 3, 4]) s.men[i].p = 4
    return s
  }
  const f = formById(id)
  if (id === 'tc-counter' || id === 'tc-hold') return wallScenario(id)
  if (id === 'ht-rig' || id === 'ht-recover' || id === 'ht-mandate') return tideScenario(id)
  if (id === 'lh-breaker' || id === 'lh-mandate') return lamHaiScenario(id)
  if (f?.set === 'LH') return lamHaiPromotionScenario(id)
  if (id === 'ht-rescue') {
    const s = initial('HT', 'TC')
    ;[s.men[4], s.men[6]] = [s.men[6], s.men[4]]
    s.phase = 'move'
    s.at = s.who = 1
    s.cmd = 2
    Object.assign(s.men[1], { p: 2, n: 1 })
    Object.assign(s.men[2], { p: 4, n: 2 })
    s.men[6].p = 3
    s.men[7].p = 3
    return s
  }
  if (id === 'ht-retreat') {
    const s = initial('HT', 'XP')
    Object.assign(s, { phase: 'pre', at: 0, cmd: 0 })
    s.men[0].p = 3
    s.men[1].p = 4
    return s
  }
  if (id === 'ht-order') {
    const s = initial('HT', 'TC')
    Object.assign(s, { phase: 'pre', at: 0, cmd: 0 })
    Object.assign(s.men[1], { p: 1, n: 1, f: true, known: true })
    s.men[2].p = 1
    return s
  }
  const s = initial(f ? (f.set as Profile) : id === 'ts-missing' ? 'TS' : p, q)
  if (id === 'open') return s
  s.at = 0
  s.cmd = 0
  s.phase = 'pre'
  if (id === 'xp-bridge') return initial('XP', 'HT')
  if (id === 'xp-reload') {
    const match = initial('XP', 'HT')
    Object.assign(match, { phase: 'pre', at: 0, who: 0, cmd: 6, turn: 5 })
    ;[match.men[4], match.men[5]] = [match.men[5], match.men[4]]
    Object.assign(match.men[0], { p: 1, n: 2, f: true, known: true })
    Object.assign(match.men[1], { p: 2, f: true, known: true })
    Object.assign(match.men[3], { p: 1, n: 2, f: true, known: true })
    Object.assign(match.men[5], { p: 3, f: true, known: true })
    return match
  }
  if (f) {
    const setups: Record<string, number[]> = {
      [xpForms.horse]: [1, 2, 1, 1, 1, 2, 1, 1],
      [xpForms.scout]: [1, 2, 1, 1, 1, 2, 1, 1],
      [xpForms.guard]: [2, 2, 1, 1, 1, 2, 1, 1],
      [xpForms.holy]: [1, 2, 1, 1, 1, 2, 1, 1],
      [xpForms.divine]: [1, 2, 2, 1, 1, 2, 2, 1],
      [xpForms.emperor]: [3, 4, 4, 2, 1, 4, 1, 1],
      [ltForms.holy]: [2, 2, 0, 0, 2, 2, 0, 0],
      [ltForms.divine]: [3, 3, 2, 0, 3, 3, 2, 0],
      [ltForms.emperor]: [3, 3, 4, 3, 3, 3, 4, 3],
      [ltForms.builder]: [2, 2, 0, 0, 2, 2, 0, 0],
      [ltForms.painter]: [2, 2, 2, 0, 2, 2, 2, 0],
      [ltForms.judge]: [2, 0, 0, 2, 2, 0, 0, 2],
      [tcForms.holy]: [2, 1, 1, 2, 0, 3, 0, 0],
      [tcForms.divine]: [3, 2, 2, 0, 0, 3, 3, 0],
      [tcForms.emperor]: [3, 2, 2, 2, 1, 3, 4, 3],
      [tcForms.guard]: [2, 2, 1, 0, 0, 0, 0, 0],
      [tcForms.archer]: [2, 1, 1, 0, 0, 3, 0, 0],
      [tcForms.herald]: [2, 1, 0, 2, 0, 3, 0, 0],
      [tsForms.holy]: [1, 0, 3, 0, 1, 4, 2, 3],
      [tsForms.divine]: [1, 1, 1, 1, 0, 1, 2, 3],
      [tsForms.emperor]: [2, 2, 2, 2, 4, 4, 5, 3],
      [tsForms.weaver]: [2, 2, 0, 2, 0, 0, 0, 0],
      [tsForms.archer]: [0, 2, 1, 2, 3, 2, 1, 0],
      [tsForms.guard]: [3, 0, 0, 4, 3, 0, 0, 0],
      [htForms.holy]: [1, 4, 2, 1, 1, 0, 3, 0],
      [htForms.divine]: [1, 4, 2, 1, 0, 2, 3, 0],
      [htForms.emperor]: [2, 4, 2, 4, 0, 2, 3, 0],
      [htForms.anchor]: [1, 3, 4, 1, 0, 0, 3, 0],
      [htForms.diver]: [1, 4, 2, 2, 0, 0, 3, 0],
      [htForms.pilot]: [1, 2, 3, 1, 0, 0, 3, 0],
      'PB-F1': [1, 1, 2, 0, 3, 3, 2, 0],
      'PB-F2': [2, 1, 3, 2, 2, 1, 2, 3],
    }
    if (!setups[id]) throw Error('Thiếu thế Thăng Vị trong studio/scenarios.ts cho ' + id)
    setups[id].forEach((pos, i) => {
      s.men[i].p = pos
      if (pos >= 5) s.men[i].f = s.men[i].known = true
    })
    const promote = s.men.find((man) => man.id === f.base)!
    promote.n = f.min
    if (f.parent) Object.assign(promote, { form: f.parent, f: true, known: true })
    if (id === xpForms.holy || id === xpForms.emperor)
      Object.assign(s.men[1], { form: xpForms.horse, f: true, known: true })
    if (id === xpForms.emperor) {
      ;[s.men[4].id, s.men[5].id] = [s.men[5].id, s.men[4].id]
      Object.assign(s.men[2], { form: xpForms.guard, f: true, known: true })
      Object.assign(s.men[5], { f: true, known: true })
      s.mandateReady = 1
    }
    if (id === ltForms.judge) s.men[4].f = s.men[4].known = true
    if (id === ltForms.emperor) {
      Object.assign(s.men[3], { form: ltForms.judge, f: true, known: true })
      s.ltMandate = closingFormation(s.men, 0)
    }
    if (
      id === tcForms.holy ||
      id === tcForms.divine ||
      id === tcForms.archer ||
      id === tcForms.herald
    )
      s.men[1].tcRetreat = true
    if (id === tcForms.guard) s.men[2].tcRetreat = true
    if (id === tcForms.divine || id === tcForms.emperor)
      Object.assign(s.men[1], { form: tcForms.guard, f: true, known: true })
    if (id === tcForms.emperor) {
      s.turn = 11
      s.tcSiege = { lane: 0, turn: 10 }
    }
    if (id === tsForms.holy) s.tsMarks = [{ lane: 4, position: 1 }, null]
    if (id === tsForms.archer) s.tsMarks = [{ lane: 4, position: 3 }, null]
    if (id === tsForms.divine || id === tsForms.emperor)
      Object.assign(s.men[2], { form: tsForms.archer, f: true, known: true })
    if (id === tsForms.emperor) {
      s.phase = 'post'
      s.tsMandate = { lane: 0, pre: 1, post: 2 }
      s.tsRelayed = 1
    }
    if (id === htForms.divine || id === htForms.emperor)
      Object.assign(s.men[1], { form: htForms.anchor, f: true, known: true })
    if (id === htForms.emperor) {
      s.phase = 'post'
      s.htMandate = { lane: 0, withdrawn: 1, fallen: 2 }
    }
    if (
      id === htForms.holy ||
      id === htForms.divine ||
      id === htForms.emperor ||
      id === htForms.diver
    )
      rigTide(s, { anchor: 1, returning: 2, mode: id === htForms.emperor ? 'rescue' : 'withdraw' })
    if (id === 'PB-F2') raiseField(s, 'flood', 0, 'own', 2)
    if (id === 'PB-F1') {
      s.weather = 'storm'
      s.storm = { owner: 0, remaining: 2, pulled: 0 }
    }
    return s
  }
  if (id === 'seal') {
    s.men[4].p = 4
    s.cmd = 4
    s.phase = 'move'
    s.seals[1] = 1
  } else if (id === 'ts-missing') {
    const positions = [1, 1, 1, 6, 2, 2, 2, 2]
    s.men.forEach((m, i) => (m.p = positions[i]))
    s.men[0].n = 3
    s.men[3].f = s.men[3].known = true
  } else if (id === 'missing' || id === 'fall') {
    Object.assign(s.men[1], { p: 5, known: true, f: true })
    s.cmd = 1
    if (id === 'fall') {
      s.cmd = afterFall(0)
      s.who = s.at = 1
      s.turn = 2
      s.phase = 'move'
    }
  } else if (id === 'qn') {
    Object.assign(s.men[0], { n: 3, p: 3, known: true, f: true, used: 14 })
    Object.assign(s.men[1], { p: 6, known: true, f: true })
    s.ult[0] = true
    s.cmd = 3
  } else if (id === 'ult') {
    const v = initial('XP', q)
    v.at = 0
    v.cmd = 0
    v.phase = 'pre'
    v.men[0].n = 3
    v.men[0].p = 1
    v.men[1].p = 2
    v.men[5].p = 3
    return v
  } else if (id === 'block') {
    const v = initial('XP', 'TC')
    v.cmd = 0
    v.phase = 'pre'
    v.at = 0
    ;[v.men[0], v.men[1]] = [v.men[1], v.men[0]]
    Object.assign(v.men[4], { p: 3, n: 3 })
    Object.assign(v.men[5], { p: 2, n: 3, form: tcForms.guard, f: true, known: true })
    v.men[0].p = 2
    Object.assign(v.men[1], { p: 1, n: 3 })
    const a = engine.legal(v).find((a) => a.code === 'XP-V94:3' && !a.distance)!
    return engine.step(v, a)
  }
  return s
}
export const lane = (i: number) => (i < 4 ? 'P' : 'Q') + ' ' + engine.colours[i % 4]
export const where = (p: number) => ['Gốc', 'Ô 1', 'Ô 2', 'Ô 3', 'Mép 4', 'Vực', 'Trục xuất'][p]
export const side = (t: number) => (t === 0 ? 'P' : 'Q')
export function describe(s: State, a: Action) {
  const from = a.i === undefined ? '' : a.i === -1 ? 'Vương Lệnh' : lane(a.i)
  if (a.kind === 'promote') return 'Thăng Vị · ' + formById(a.form)!.name + ' · ' + from
  if (a.kind === 'cast') {
    const skill = castSkill(engine.cards, a)
    const distance = a.cells ? a.cells.map((cell) => 'Ô ' + cell).join(' → ') : castStepText(a)
    return (
      skill.name +
      (distance ? ' · ' + distance : '') +
      ' · ' +
      from +
      (a.a?.length ? ' → ' + a.a.map(lane).join(' + ') : '')
    )
  }
  if (a.kind === 'move') {
    const cmd = engine.mainCommand(s, a.i, a.n)
    const t = choiceSide(cmd)
    return (
      'Đẩy ' +
      a.n +
      ' bước · ' +
      from +
      ' → ' +
      (t === null ? lane(cmd) : 'Chọn màu phe ' + side(t))
    )
  }
  return (
    {
      open: 'Chọn',
      decree: 'Kháng Chỉ',
      reset: 'Quy Nguyên',
      banish: 'Trục xuất',
      allow: 'Cho qua',
      pass: 'Nhường',
      gift: 'Trao Lực',
      swim: 'Bơi né',
    }[a.kind] + (from ? ' · ' + from : '')
  )
}
