import { branches, formById } from '../src/core/promotion.ts'
import { afterFall, nextCommand, choiceSide } from '../src/core/orders.ts'
import { castSkill, castStepText, opposite } from '../src/core/model.ts'
import { raiseField } from '../src/core/fieldEffects.ts'
import sets from '../src/data/catalog.json'
import { createArena, type Action, type State } from '../src/core/engine.ts'
import type { Profile } from '../src/core/ai.ts'
import type { Side } from '../src/core/model.ts'
export const engine = createArena(sets)
export const decks = sets.filter((c) => c.kind === 'deck')
export const presets = [
  { id: 'open', name: 'Mở màn' },
  ...branches.map(({ id, name }) => ({ id, name: 'TV · ' + name })),
  { id: 'seal', name: 'Ấn cuối' },
  { id: 'missing', name: 'Quân nhận lệnh ở Vực' },
  { id: 'ts-missing', name: 'Tứ Sắc thiếu tướng' },
  { id: 'ht-rescue', name: 'Hồi Triều · Kéo Thợ lặn' },
  { id: 'ht-retreat', name: 'Hồi Triều · Rút về gốc' },
  { id: 'ht-order', name: 'Hồi Triều · Dẫn triều' },
  { id: 'lh-flood', name: 'Lam Hải · Triều Dâng' },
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
export function floodScenario(owner: Side = 0): State {
  const s = owner === 0 ? initial('LH', 'LT') : initial('LT', 'LH')
  const friendly = owner * 4,
    opposing = opposite(owner) * 4
  const [king, buoy, swimmer] = s.men.slice(friendly, friendly + 3)
  s.men.splice(friendly, 3, buoy, swimmer, king)
  Object.assign(s, { phase: 'post', at: owner, who: owner, cmd: friendly + 3 })
  s.men[friendly + 1].p = s.men[friendly + 2].p = 2
  Object.assign(s.men[opposing], { p: 2, n: 2 })
  s.men[opposing + 1].p = 2
  return s
}
export function scenario(id: Preset, p: Profile = 'XP', q: Profile = 'LT'): State {
  if (id === 'lh-flood') return floodScenario()
  const f = formById(id)
  if (id === 'ht-rescue') {
    const s = initial('HT', 'TC')
    ;[s.men[4], s.men[6]] = [s.men[6], s.men[4]]
    s.phase = 'move'
    s.at = s.who = 1
    s.cmd = 2
    Object.assign(s.men[1], { p: 2, n: 1 })
    Object.assign(s.men[2], { p: 4, n: 2 })
    s.men[6].p = 3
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
  if (f) {
    const setups: Record<string, number[]> = {
      'XP-A': [1, 1, 0, 0, 3, 1, 2, 0],
      'XP-B': [0, 1, 2, 3, 1, 1, 2, 3],
      'LT-A': [1, 2, 3, 1, 1, 2, 3, 2],
      'LT-B': [1, 2, 3, 0, 3, 2, 1, 1],
      'TC-A': [1, 2, 4, 0, 2, 3, 0, 0],
      'TC-B': [2, 5, 6, 0, 1, 2, 1, 0],
      'TS-A': [1, 0, 3, 0, 1, 1, 2, 3],
      'TS-B': [1, 1, 1, 1, 0, 1, 2, 3],
      'HT-A': [1, 3, 5, 1, 1, 0, 3, 0],
      'HT-B': [1, 3, 4, 1, 0, 2, 3, 0],
      'LH-F1': [1, 2, 2, 0, 2, 2, 2, 1],
      'LH-F2': [2, 2, 1, 0, 2, 3, 1, 0],
    }
    if (!setups[id]) throw Error('Thiếu thế Thăng Vị trong studio/scenarios.ts cho ' + id)
    setups[id].forEach((pos, i) => {
      s.men[i].p = pos
      if (pos >= 5) s.men[i].f = s.men[i].known = true
    })
    s.men[0].n = f.min
    if (id === 'XP-A') {
      s.phase = 'post'
      s.steps = 2
      s.main = 4
      s.men[4].d = 'pushed'
      s.cmd = 6
    }
    if (id === 'TC-B') s.seals[0] = 1
    if (id === 'HT-A') Object.assign(s.men[2], { fallen: true, r: 2, n: 2 })
    if (id === 'LH-F1') raiseField(s, 'flood', 0, 'own', 2)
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
    for (const i of [0, 1, 4, 5]) v.men[i].p = 3
    return v
  } else if (id === 'block') {
    const v = initial('XP', 'TC')
    v.cmd = 0
    v.phase = 'pre'
    v.at = 0
    v.men[4].p = 4
    v.men[0].n = 3
    const a = engine.legal(v).find((a) => a.code === 'XP-V:3' && a.a?.[0] === 4)!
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
    const distance = castStepText(a)
    return (
      skill.name +
      (distance ? ' · ' + distance : '') +
      ' · ' +
      from +
      (a.a?.length ? ' → ' + a.a.map(lane).join(' + ') : '')
    )
  }
  if (a.kind === 'move') {
    const cmd = nextCommand(s.who, a.i, a.n, s.men[a.i].p + a.n)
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
      pick: 'Chịu đẩy',
      swim: 'Bơi né',
    }[a.kind] + (from ? ' · ' + from : '')
  )
}
