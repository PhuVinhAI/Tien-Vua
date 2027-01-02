// @vitest-environment happy-dom
import { expect, test, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import victorySeal from '../../src/assets/trial-victory.svg'
import bossVictorySeal from '../../src/assets/trial-victory-boss.svg'
import catalog from '../../src/data/catalog.json'
import { createArena } from '../../src/core/engine'
import type { Side } from '../../src/core/model'
import {
  trialEncounters,
  trialOf,
  trialOpen,
  trialRegions,
  type TrialId,
} from '../../src/core/trials/encounters'
import { trialPlans } from '../../src/core/trials/plans'
import { thinkTrial } from '../../src/core/trials/search'
import { course } from '../../src/features/learn'
import { createBotHandler } from '../../src/features/duel/bot'
import TrialAtlas from '../../src/features/trials/TrialAtlas.vue'
import { recordVictory, victories } from '../../src/features/trials/progress'
import { prefix } from '../../src/domain/storage'

const E = createArena(catalog)
const xungPhong = [...trialOf('xe-hang')!.team]

function setup(id: TrialId, side: Side = 0) {
  const teams = [[...trialOf(id)!.team], xungPhong]
  if (side) teams.reverse()
  return E.init(teams, teams.flat())
}

test('the three regions contain twelve route encounters and six unlocked branches', () => {
  const seen: TrialId[] = []
  for (const { id } of trialRegions) {
    const region = trialEncounters.filter((encounter) => encounter.region === id)
    expect(region.filter((encounter) => encounter.kind === 'side')).toHaveLength(2)
    expect(region.filter((encounter) => encounter.kind === 'boss')).toHaveLength(1)
    expect(region).toHaveLength(6)
  }
  for (const encounter of trialEncounters) {
    expect(seen).not.toContain(encounter.id)
    expect(trialOpen(encounter, seen)).toBe(true)
    expect(trialOpen(encounter, [])).toBe(encounter.after === null)
    expect(new Set(encounter.team).size).toBe(4)
    expect(encounter.team.filter((id) => E.cards[id]?.king)).toEqual([encounter.team[0]])
    expect(encounter.team.every((id) => E.cards[id])).toBe(true)
    expect(course.some((lesson) => lesson.id === encounter.lesson)).toBe(true)
    seen.push(encounter.id)
  }
  expect(Object.keys(trialPlans).sort()).toEqual(seen.sort())
})

test('the first pilot passes its skill window but still takes the compulsory main push', () => {
  const s = setup('don-may')
  s.phase = 'pre'
  s.at = s.who = 0
  s.cmd = 4
  s.men[1].p = s.men[2].p = 2
  s.men[4].p = s.men[5].p = 2
  expect(E.legal(s).some((a) => a.kind === 'cast' && a.code === 'LT-V:0')).toBe(true)
  expect(thinkTrial(E, E.visible(s, 0), 'don-may').action).toEqual({ kind: 'pass' })
  s.phase = 'move'
  expect(thinkTrial(E, E.visible(s, 0), 'don-may').action.kind).toBe('move')
})

test('Điều Quân đưa Kỵ binh lên hàng và Chủ Bến Mây nối Tên Qua Cửa sau khi lùi', () => {
  const opening = setup('xe-hang')
  opening.phase = 'pre'
  opening.at = opening.who = 0
  opening.cmd = 0
  opening.men[5].p = 1
  expect(thinkTrial(E, E.visible(opening, 0), 'xe-hang').action).toMatchObject({
    kind: 'cast',
    code: 'XP-V94:0',
    a: [1],
  })

  let s = setup('giu-ben')
  s.phase = 'pre'
  s.at = s.who = 0
  s.cmd = 0
  s.men[1].p = s.men[0].p = 3
  s.men[2].p = 2
  s.men[5].p = 4
  s.men[5].known = true
  const retreat = E.legal(s).find((a) => a.kind === 'cast' && a.code === 'TC-V:0' && a.a[0] === 1)!
  expect(retreat).toBeDefined()
  s = E.step(s, retreat)
  s = E.step(s, { kind: 'allow' })
  s = E.step(s, { kind: 'pass' })
  expect(thinkTrial(E, E.visible(s, 0), 'giu-ben').action).toMatchObject({
    kind: 'cast',
    code: 'TC-C:0',
    a: [1],
  })
})

test('trial worker decisions match local search and depend only on the visible board', () => {
  const id = 'chu-van-mon'
  const s = setup(id)
  s.phase = 'pre'
  s.at = s.who = 0
  s.cmd = 4
  s.men[1].n = 2
  s.men[1].p = s.men[3].p = 2
  s.men[3].n = 1
  s.men[4].p = 3
  const view = E.visible(s, 0)
  const hiddenSwap = { ...s, men: s.men.map((m) => ({ ...m })) }
  ;[hiddenSwap.men[4].id, hiddenSwap.men[5].id] = [hiddenSwap.men[5].id, hiddenSwap.men[4].id]
  expect(E.visible(hiddenSwap, 0)).toEqual(view)
  const local = thinkTrial(E, view, id)
  const remote = createBotHandler()({
    id: 3,
    sets: catalog,
    view: E.visible(hiddenSwap, 0),
    profile: 'custom',
    trial: id,
    effort: 1,
    difficulty: 'hard',
  })
  expect(remote.action).toEqual(local.action)
  expect(remote.nodes).toEqual(local.nodes)
})

test('all eighteen pilots play legal opening and midgame decisions across both seats', () => {
  for (const [index, { id }] of trialEncounters.entries()) {
    const side: Side = index % 2 ? 1 : 0
    let s = setup(id, side)
    for (let beat = 0; beat < 23 && s.won < 0; beat++) {
      if (s.drawWindow) s = E.decideDraw(s, false)
      const choices = E.legal(s)
      const action = s.at === side ? thinkTrial(E, E.visible(s, side), id).action : choices[0]
      const legal = choices.find((candidate) => E.actionKey(candidate) === E.actionKey(action))
      expect(legal, id).toBeDefined()
      s = E.step(s, legal!)
    }
  }
})

test('the Vân Môn pilot moves on after using Cầu nối and Chuyền khiên to recover Lực', () => {
  const teams = [[...trialOf('giu-ben')!.team], [...trialOf('chu-van-mon')!.team]]
  const lanes = [
    teams[0][1],
    teams[0][2],
    teams[0][3],
    teams[0][0],
    teams[1][3],
    teams[1][2],
    teams[1][1],
    teams[1][0],
  ]
  let s = E.init(teams, lanes)
  let played: string[] = []
  for (let beat = 0; beat < 120 && s.turn < 4 && s.won < 0; beat++) {
    const action = thinkTrial(
      E,
      E.visible(s, s.at),
      s.at ? 'chu-van-mon' : 'giu-ben',
      played,
    ).action
    const turn = s.turn
    s = E.step(s, action)
    played = s.turn === turn ? [...played, E.actionKey(action)] : []
  }
  expect(s.turn).toBeGreaterThanOrEqual(4)
})

test('bản đồ đổi sang ấn SVG cho ải đã thắng và dùng ấn riêng cho chủ đài', async () => {
  const previous = victories.value
  victories.value = []
  const root = document.body.appendChild(document.createElement('div'))
  const app = createApp(TrialAtlas, { selected: trialOf('don-may')!, resume: false })
  app.mount(root)
  try {
    const stage = document.querySelector('[data-trial="don-may"]')!
    const boss = document.querySelector('[data-trial="giu-ben"]')!
    expect(stage.querySelector('.trial-victory')).toBeNull()
    recordVictory('don-may')
    recordVictory('giu-ben')
    await nextTick()
    expect(stage.getAttribute('aria-label')).toContain('Đã thắng')
    expect(stage.querySelector('[data-seal="stage"]')?.getAttribute('src')).toBe(victorySeal)
    expect(boss.querySelector('[data-seal="boss"]')?.getAttribute('src')).toBe(bossVictorySeal)
    expect(stage.querySelector('.trial-ring')).toBeNull()
    expect(boss.querySelector('.trial-ring')).toBeNull()
    expect(document.querySelector('[data-trial="doc-lenh"]')?.getAttribute('data-status')).toBe(
      'open',
    )
  } finally {
    app.unmount()
    root.remove()
    victories.value = previous
    localStorage.removeItem(prefix + 'trial.victory.v1.don-may')
    localStorage.removeItem(prefix + 'trial.victory.v1.giu-ben')
  }
})

test('chạm ải sau khi kéo mở bảng dưới và click của cùng lần chạm không đóng bảng', async () => {
  const matchMedia = vi
    .spyOn(window, 'matchMedia')
    .mockImplementation(() => Object.assign(new EventTarget(), { matches: true }) as MediaQueryList)
  const selected = ref<TrialId>('don-may')
  const select = vi.fn((id: TrialId) => (selected.value = id))
  const enter = vi.fn()
  const root = document.body.appendChild(document.createElement('div'))
  const app = createApp({
    render: () =>
      h(TrialAtlas, {
        selected: trialOf(selected.value)!,
        resume: false,
        onSelect: select,
        onEnter: enter,
      }),
  })
  app.mount(root)
  try {
    const marker = document.querySelector<HTMLElement>('[data-trial="don-may"] .trial-marker')!
    const map = document.querySelector<HTMLElement>('.trial-viewport')!
    const sheet = () => document.querySelector<HTMLDialogElement>('dialog.bottom-sheet[open]')
    const pointer = (target: Element, type: string, id: number, x: number) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          pointerId: id,
          pointerType: 'touch',
          isPrimary: true,
          button: 0,
          clientX: x,
          clientY: 519,
        }),
      )
    pointer(marker, 'pointerdown', 1, 119)
    pointer(map, 'pointermove', 1, 175)
    pointer(map, 'pointerup', 1, 175)
    await nextTick()
    expect(sheet()).toBeNull()

    // Some touch engines finish pointer capture on the map instead of its button.
    pointer(marker, 'pointerdown', 2, 119)
    pointer(map, 'pointerup', 2, 119)
    await nextTick()
    expect(sheet()).toBeTruthy()
    expect(select).toHaveBeenCalledExactlyOnceWith('don-may')

    vi.spyOn(sheet()!, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 600, 390, 244))
    const outsideClick = () =>
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        detail: 1,
        clientX: 119,
        clientY: 519,
      })
    sheet()!.dispatchEvent(outsideClick())
    await nextTick()
    expect(sheet()).toBeTruthy()
    sheet()!.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        pointerId: 3,
        pointerType: 'touch',
        clientX: 119,
        clientY: 519,
      }),
    )
    sheet()!.dispatchEvent(outsideClick())
    await nextTick()
    expect(sheet()).toBeNull()

    pointer(marker, 'pointerdown', 4, 119)
    pointer(marker, 'pointerup', 4, 119)
    await nextTick()
    sheet()!.querySelector<HTMLButtonElement>('.trial-enter')!.click()
    expect(enter).toHaveBeenCalledOnce()
  } finally {
    app.unmount()
    root.remove()
    matchMedia.mockRestore()
  }
})
