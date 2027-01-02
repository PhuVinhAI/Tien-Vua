// @vitest-environment happy-dom
import { afterEach, expect, it } from 'vitest'
import { createApp, h, nextTick, type App } from 'vue'
import Combo from '../../studio/combo/App.vue'
import hoil2 from '../../studio/combo/examples/xung-phong-hoi-l2.json'
import thienMenh from '../../studio/combo/examples/xung-phong-thien-menh.json'
import thanLuat from '../../studio/combo/examples/xung-phong-than-luat.json'
import khepTran from '../../studio/combo/examples/lien-tran/khep-tran.json'
import moThe from '../../studio/combo/examples/xung-phong-mo-the.json'
import chuyenCo from '../../studio/combo/examples/tu-sac/chuyen-co.json'
import noiLai from '../../studio/combo/examples/tu-sac/noi-lai.json'
import khepPho from '../../studio/combo/examples/tu-sac/khep-pho.json'
import rutDay from '../../studio/combo/examples/hoi-trieu/rut-day.json'
import biChan from '../../studio/combo/examples/hoi-trieu/bi-chan.json'
import keoDay from '../../studio/combo/examples/hoi-trieu/keo-day.json'
import dongCuaTrieu from '../../studio/combo/examples/hoi-trieu/thien-menh.json'
import lamHaiBlock from '../../studio/combo/examples/lam-hai/bi-chan.json'
import lamHaiSwim from '../../studio/combo/examples/lam-hai/boi-dap.json'
import lamHaiAscend from '../../studio/combo/examples/lam-hai/len-vo-song.json'
import lamHaiAttack from '../../studio/combo/examples/lam-hai/luot-ep-an.json'
import lamHaiOpen from '../../studio/combo/examples/lam-hai/mo-nuoc.json'
import lamHaiMandate from '../../studio/combo/examples/lam-hai/thien-menh.json'
import { nextCommand } from '../../src/core/orders.ts'
import type { State } from '../../src/core/model'
import { tsForms } from '../../src/core/tuSac'
import { engine, lamHaiScenario, signalScenario, tideScenario } from '../../studio/scenarios'
import { xpForms } from '../../src/core/xungPhong'
import { htForms } from '../../src/core/hoiTrieu'
import { lhForms } from '../../src/core/lamHai'
import Arena from '../../src/features/duel/Arena.vue'
import RoyalPieceBadges from '../../src/features/duel/RoyalPieceBadges.vue'
import PieceEffects from '../../src/features/duel/PieceEffects.vue'
import type { PieceBadge } from '../../src/features/duel/presentation'
import { E, list, type Match } from '../../src/features/duel/match'
import { loadCourt } from '../../src/features/duel/useCourt'
import { formArt } from '../../src/ui/formArt'
import { lanes, readStoryboard } from '../../studio/combo/storyboard.ts'

let app: App | undefined
async function mount(data: unknown) {
  await loadCourt()
  document.body.innerHTML = '<div id="app"></div>'
  app = createApp(Combo, { story: readStoryboard(data) })
  const view = app.mount('#app') as InstanceType<typeof Combo>
  return (label: string) => {
    const index = view.capture.findIndex((shot) => shot.label === label)
    expect(index).toBeGreaterThanOrEqual(0)
    return view.show(index, 0)
  }
}

afterEach(() => {
  app?.unmount()
  app = undefined
  document.body.replaceChildren()
})

const openCard = () => document.querySelector('dialog[open] .ability')
const effectTabs = () => document.querySelectorAll('.piece-effects [role="tab"]')
const powerAndPosition = (i: number) =>
  document.querySelector(`[data-lane="${i}"] .dv-road`)?.getAttribute('aria-label')
const badge = (kind: 'passive' | 'law') => `[data-lane="0"] .royal-piece-badge[data-kind="${kind}"]`
async function click(selector: string) {
  const control = document.querySelector(selector)
  expect(control).toBeTruthy()
  control?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  await nextTick()
}

it('Lam Hải · sáu clip nối đúng thế đầu và kết thúc đúng lượt hoặc kết quả', () => {
  const [open, attack, blocked, ascend, swim, mandate] = [
    lamHaiOpen,
    lamHaiAttack,
    lamHaiBlock,
    lamHaiAscend,
    lamHaiSwim,
    lamHaiMandate,
  ].map(readStoryboard)
  const end = (story: typeof open) => story.scenes.at(-1)!.after
  const first = (story: typeof open) => story.scenes[0].after
  expect(end(open)).toMatchObject({ turn: 2, actor: 1, order: 'P4', seals: [3, 3] })
  expect(first(attack)).toEqual(first(blocked))
  expect(first(attack)).toEqual(first(ascend))
  expect(end(attack).pieces[7]).toMatchObject({ position: 0, force: 1, revealed: true })
  expect(end(attack).seals).toEqual([3, 0])
  const denial = blocked.scenes.find((scene) => scene.title === 'Q dùng Kháng Chỉ')!
  expect(denial.before.seals).toEqual([3, 1])
  expect(denial.after.seals).toEqual([3, 0])
  expect(denial.after.fields?.[0].spent).toBe(0)
  expect(denial.after.pieces[3].position).toBe(1)
  expect(end(ascend).pieces[2]).toMatchObject({ form: 'Ốc Triều Âm', position: 2, force: 1 })
  expect(end(blocked)).toEqual(first(swim))
  expect(end(swim)).toMatchObject({ turn: 7, actor: 0, order: 'Q2', fields: [] })
  const winning = end(mandate)
  const prior = mandate.scenes.find((scene) => scene.title === 'Vệt sau Cú chính')!.after
  expect(prior.wakes?.map(({ lane, phase }) => [lanes[lane], phase])).toEqual([
    ['P2', 'pre'],
    ['P3', 'post'],
  ])
  expect(winning).toMatchObject({ winner: 0, seals: prior.seals, order: prior.order })
  expect(winning.pieces.map((piece) => piece.position)).toEqual(
    prior.pieces.map((piece) => piece.position),
  )
})

it('Lam Hải · nước thuộc đúng phe, Bơi né hiện trên quân và vệt mất khi khai Sóng Đáp', async () => {
  const show = await mount({ ...lamHaiSwim, viewFrom: 'Q' })
  const ground = (owner: number) =>
    document
      .querySelector(`.dv-bank[data-phe="${owner}"] .terrain-badge`)
      ?.getAttribute('data-terrain')
  const wake = () => document.querySelector('[data-lane="2"] .royal-piece-badge[data-kind="wake"]')
  await show('Đầu lượt 6')
  expect(ground(0)).toBe('water')
  expect(ground(1)).toBe('clouds')
  await show('Bơi để lại Vệt Triều')
  expect(document.querySelector('[data-lane="2"] .step-swim-mark')).toBeTruthy()
  expect(wake()?.textContent).toBe('Vệt Triều')
  expect(powerAndPosition(2)).toContain('3 Lực')
  await show('Khai Sóng Đáp')
  expect(wake()).toBeNull()
  await show('Giao lượt cho P')
  expect(ground(0)).toBe('clouds')
})

it('Lam Hải · cây nháp dùng SVG theo ID và tên trên sân nhận màu Thiên Đế', async () => {
  const show = await mount(lamHaiMandate)
  await show('Đến Cú chính')
  expect(document.querySelector(badge('law'))).toBeTruthy()
  expect(document.querySelectorAll('.royal-piece-badge[data-kind="wake"]')).toHaveLength(1)
  await show('Vệt sau Cú chính')
  expect(document.querySelectorAll('.royal-piece-badge[data-kind="wake"]')).toHaveLength(2)
  await show('Đọc · Cây Hải Khẩu Đế')
  const art = Array.from(document.querySelectorAll('dialog[open] .sky-map .form-art'), (node) =>
    node.getAttribute('href'),
  )
  expect(art).toEqual(['LH-F1', 'LH-F2', 'LH-V-TD'].map(formArt))
  await show('Lên Hải Khẩu Đế')
  expect(document.querySelector('[data-lane="0"] [data-form-rank="emperor"]')?.textContent).toBe(
    'Hải Khẩu Đế',
  )
  expect(document.querySelector(badge('law'))).toBeNull()
})

it('Lam Hải · cảnh nháp yêu cầu vệt gắn với quân đã dùng lượt bơi đúng phe', () => {
  const [start] = lamHaiSwim.steps
  expect(() => readStoryboard({ ...lamHaiSwim, steps: [{ ...start, wakes: ['P3'] }] })).toThrow(
    'Vệt Triều cần quân',
  )
  expect(() =>
    readStoryboard({
      ...lamHaiSwim,
      steps: [{ ...start, floods: [{ until: 6, spent: ['Q3'] }, null] }],
    }),
  ).toThrow('Cầu đã bơi phải thuộc phe đang ngập')
})

it('Lam Hải · cả sáu clip khớp với legal → step từ thế Studio', () => {
  let state = lamHaiScenario('lh-open')
  const play = (kind: string, targets: number[] = [], steps?: number) => {
    const action = engine.legal(state).find((a) => {
      if (a.kind === 'cast') return a.code === kind && a.a.join() === targets.join()
      if (a.kind === 'promote') return a.form === kind
      return a.kind === kind && (targets.length === 0 || a.i === targets[0]) && a.n === steps
    })
    if (!action) throw Error(`${state.turn} · ${state.phase} · ${state.at}: ${kind} ${targets}`)
    state = engine.step(state, action)
  }
  const cast = (code: string, targets?: number[]) => {
    play(code, targets)
    play('allow')
  }
  const pass = () => {
    play('pass')
    play('pass')
  }
  const verify = (data: unknown, title?: string) => {
    const { scenes } = readStoryboard(data)
    const expected = (title ? scenes.find((scene) => scene.title === title) : scenes.at(-1))!.after
    expect(state.men.map((m) => [m.id, m.p, m.n, m.f])).toEqual(
      expected.pieces.map((m) => [m.id, m.position, m.force, m.revealed]),
    )
    if (state.won < 0) {
      expect(state.lhWakes ?? []).toEqual(expected.wakes ?? [])
      expect(state.fields ?? []).toEqual(expected.fields ?? [])
    }
    expect(state.seals).toEqual(expected.seals)
    expect(state.cmd).toEqual(lanes.indexOf(expected.order as (typeof lanes)[number]))
    expect([state.turn, state.who, state.won]).toEqual([
      expected.turn,
      expected.side,
      expected.winner,
    ])
  }

  play('open', [2])
  cast('LH-V:0')
  pass()
  play('move', [2], 1)
  cast('LH-T1:0', [2])
  play('pass')
  cast('LH-T1:0L', [2])
  play('pass')
  cast('LH-T2:0', [2, 2])
  pass()
  verify(lamHaiOpen)

  state = lamHaiScenario('lh-breaker')
  cast('LH-V:0')
  pass()
  play('move', [1], 1)
  cast('LH-T1:0', [1])
  play('pass')
  const shared = state
  cast('LH-T1:0L', [3])
  verify(lamHaiAttack, 'Hiện Vệt Triều')
  play('pass')
  const fork = state
  cast('LH-T2:3', [3])
  pass()
  verify(lamHaiAttack)

  state = fork
  play(lhForms.shell)
  play('pass')
  cast('LH-T2-VS:0', [3])
  pass()
  verify(lamHaiAscend)

  state = shared
  play('LH-T1:0L', [3])
  play('decree')
  verify(lamHaiBlock, 'Q dùng Kháng Chỉ')
  cast('LH-T1:1', [0])
  pass()
  verify(lamHaiBlock)
  play('LT-P:1', [2])
  play('swim', [2])
  verify(lamHaiSwim, 'Bơi để lại Vệt Triều')
  cast('LH-V:2', [2])
  pass()
  play('move', [2], 1)
  pass()
  verify(lamHaiSwim)

  state = lamHaiScenario('lh-mandate')
  cast('LH-F2:0', [1])
  pass()
  play('move', [6], 1)
  cast('LH-T1-VS:0', [2])
  verify(lamHaiMandate, 'Vệt sau Cú chính')
  play('pass')
  play(lhForms.emperor)
  expect(state.winReason).toBe('closeHarbor')
  expect(state.men[0].form).toBe(lhForms.emperor)
  verify(lamHaiMandate)
})

for (const [preset, data] of [
  ['ts-relay', chuyenCo],
  ['ts-recover', noiLai],
  ['ts-mandate', khepPho],
] as const) {
  it('Kịch bản ' + preset + ' khớp thế và dấu chuyền khi đi bằng luật game', () => {
    const { scenes } = readStoryboard(data)
    let state = signalScenario(preset)
    const check = (s: State, title: string) => {
      const scene = scenes.find((scene) => scene.title === title)!
      expect(
        scene.after.pieces.map(({ id, position, force, revealed }) => [
          id,
          position,
          force,
          revealed,
        ]),
      ).toEqual(s.men.map(({ id, p, n, f }) => [id, p, n, f]))
      expect(scene.after.tsMarks).toEqual(s.tsMarks)
      expect(scene.after.seals).toEqual(s.seals)
      expect(scene.after.winner).toBe(s.won)
      expect(scene.after.turn).toBe(s.turn)
      expect(scene.after.side).toBe(s.who)
      expect(typeof scene.after.order === 'string' ? lanes.indexOf(scene.after.order) : -1).toBe(
        s.cmd,
      )
    }
    const action = (code: string, targets: number[] = [], cells?: number[]) => {
      const legal = engine
        .legal(state)
        .find((a) =>
          a.kind === 'cast'
            ? a.code === code && a.a.join() === targets.join() && a.cells?.join() === cells?.join()
            : a.kind === code || (a.kind === 'promote' && a.form === code),
        )
      if (!legal) throw Error(code + ' · ' + targets)
      state = engine.step(state, legal)
    }
    const cast = (code: string, targets: number[], cells?: number[]) => {
      action(code, targets, cells)
      action('allow')
    }
    check(state, scenes[0].title)
    if (preset === 'ts-relay') {
      cast('TS-V:0', [0])
      action('pass')
      cast('TS-D:0', [2], [1])
    } else if (preset === 'ts-recover') {
      action('TS-D:0', [2], [1])
      action('decree')
      check(state, 'Q dùng Kháng Chỉ')
      cast('TS-D:0L', [3], [3])
    } else {
      cast('TS-X-VS:1', [5])
      check(state, 'Dấu chuyền Xanh nhạt')
      action('pass')
      cast('TS-X-VS:2', [4])
      check(state, 'Nhận 1 Lực')
    }
    action('pass')
    action('pass')
    const n = preset === 'ts-mandate' ? 2 : 1
    const main = engine.legal(state).find((a) => a.kind === 'move' && a.n === n)!
    state = engine.step(state, main)
    check(state, 'Cú chính +' + n)
    if (preset === 'ts-mandate') {
      cast('TS-B:2', [1, 6])
      action('pass')
      cast('TS-B:0', [2])
      action('pass')
      action(tsForms.emperor)
    } else {
      if (preset === 'ts-relay') cast('TS-X:2', [7])
      else cast('TS-V:2', [3, 6])
      action('pass')
      action('pass')
    }
    check(state, scenes.at(-1)!.title)
  })
}

it.each([
  ['Rút dây', rutDay],
  ['Kháng Chỉ', biChan],
  ['Kéo dây', keoDay],
  ['Thiên Mệnh', dongCuaTrieu],
] as const)('Hồi Triều · %s · JSON khớp luật ở từng mốc', (route, data) => {
  const { scenes } = readStoryboard(data)
  let s = tideScenario(
    route === 'Thiên Mệnh' ? 'ht-mandate' : route === 'Kéo dây' ? 'ht-recover' : 'ht-rig',
  )
  const check = (title: string) => {
    const board = scenes.find((scene) => scene.title === title)!.after
    expect(
      board.pieces.map(({ id, position, force, revealed }) => [id, position, force, revealed]),
    ).toEqual(s.men.map(({ id, p, n, f }) => [id, p, n, f]))
    expect(board.seals).toEqual(s.seals)
    expect(board.winner).toBe(s.won)
    expect(board.turn).toBe(s.turn)
    expect(board.htLines).toEqual(s.htLines)
    expect(board.htRigged).toEqual(s.htRigged)
    expect(typeof board.order === 'string' ? lanes.indexOf(board.order) : 10 + board.order!).toBe(
      s.cmd,
    )
  }
  const act = (kind: string, ...targets: number[]) => {
    const a = engine
      .legal(s)
      .find((a) =>
        a.kind === 'cast'
          ? a.code === kind && a.a.join() === targets.join()
          : a.kind === 'move'
            ? a.kind === kind && a.n === targets[0]
            : a.kind === kind || (a.kind === 'promote' && a.form === kind),
      )
    if (!a) throw Error('Thiếu nước ' + kind)
    s = engine.step(s, a)
  }
  const cast = (code: string, ...targets: number[]) => {
    act(code, ...targets)
    act('allow')
  }
  check(scenes[0].title)
  if (route === 'Rút dây') {
    cast('HT-V:2', 1, 2)
    check('Dây rút')
    act('pass')
    cast('HT-H:2', 2)
    act('pass')
    cast('HT-L:2', 6)
    check('Nhân Vương về gốc')
    act('pass')
    cast('HT-H:1', 1)
    act('pass')
    act('pass')
    act('move', 1)
    act('pass')
    act('pass')
  } else if (route === 'Kháng Chỉ') {
    act('HT-V:2', 1, 2)
    act('decree')
    check('P tiếp tục')
    act('pass')
    act('pass')
    act('move', 1)
    cast('HT-L:1')
    act('pass')
    cast('HT-H:1', 2)
    act('pass')
    act('pass')
  } else if (route === 'Kéo dây') {
    act('pass')
    act('pass')
    act('move', 2)
    cast('HT-N:1', 2)
    check('Dây kéo')
    act('pass')
    cast('HT-L:2', 6)
  } else {
    cast('HT-B:2', 3, 1)
    check('Vua về 3 Lực')
    act('pass')
    act('pass')
    act('move', 2)
    check('Chốt lệnh kế')
    cast('HT-N-VS:1', 2)
    check('Dây kéo')
    act('pass')
    act(htForms.emperor)
  }
  check(scenes.at(-1)!.title)
})

it('Cảnh Tứ Sắc hiện dấu trên ô đáp và xóa lúc khai Tiếp Kỳ', async () => {
  const show = await mount(noiLai)
  await show('Cú chính +1')
  const flag = () => document.querySelector('[data-lane="4"] .dv-step.dv-here .relay-flag')
  expect(flag()?.getAttribute('aria-label')).toBe('Dấu P · Xanh dương')
  await show('Đọc · Tiếp Kỳ')
  expect(flag()).toBeTruthy()
  await show('Tiếp Kỳ')
  expect(flag()).toBeNull()
})

it('Lấy Đà cấp một Lực tại ô 1 sau khi Mở Cầu', async () => {
  const show = await mount(moThe)
  await show('Đọc · Kỵ binh lấy đà')
  expect(openCard()?.textContent).toContain('Tự nhận 1 Lực khi Lấy Đà có hiệu lực')
  expect(powerAndPosition(3)).toContain('Ô 1')
  expect(powerAndPosition(3)).toContain('0 Lực')
  await show('+1 Lực')
  expect(powerAndPosition(3)).toContain('Ô 1')
  expect(powerAndPosition(3)).toContain('1 Lực')
})

it('Dùng đúng sân Vân Hải và giữ thế trước Dồn Mép trong lúc mở thẻ', async () => {
  const show = await mount(hoil2)
  await show('Đọc · L2 · Đẩy lên mép')
  expect(document.querySelector('.dv-arena.van-hai .battle-crown')).toBeTruthy()
  const names = Array.from(document.querySelectorAll('.dv-unit strong'), (el) => el.textContent)
  expect(new Set(names).size).toBe(8)
  expect(openCard()?.textContent).toContain('Dồn Mép')
  expect(openCard()?.textContent).toContain('Cần 2 Lực')
  expect(powerAndPosition(0)).toContain('2 Lực')
  expect(powerAndPosition(7)).toContain('Ô 3')

  await show('L2 · Đẩy lên mép')
  expect(openCard()).toBeNull()
  expect(powerAndPosition(0)).toContain('2 Lực')
  await show('Trả Lực')
  expect(powerAndPosition(0)).toContain('1 Lực')
  expect(powerAndPosition(7)).toContain('Ô 3')
  await show('Q nhận quyền đáp')
  expect(document.querySelector('.dv-bank[data-phe="1"] [data-turn]')?.textContent).toContain(
    'Đáp chiêu',
  )
  expect(document.querySelector('.reply-choices')?.textContent).toContain('Cho qua')
  await show('Triều Vương lên mép')
  expect(powerAndPosition(7)).toContain('Mép 4')
  await show('Đọc · L2 lần hai · Vượt mép')
  expect(openCard()?.textContent).toContain('Dồn Mép')
  expect(powerAndPosition(0)).toContain('2 Lực')
  await show('Hộ Giá · Hồi Triều tiêu 1 Ấn')
  expect(openCard()).toBeNull()
  expect(document.querySelector('.dv-bank[data-phe="1"] .dv-seal')?.textContent).toContain('2 Ấn')
  await show('Bàn giao lượt 6')
  expect(document.querySelector('.turn-meta')?.textContent).toContain('Lượt 6 · Q')
})

it.each([
  [null, 'Vương Uy'],
  ['Phá Quan Vương', 'Thánh Uy'],
  ['Song Kích Vương', 'Thần Uy'],
])('Dạng %s đọc và khai %s theo quân nguồn', async (form, rank) => {
  const show = await mount({
    ...hoil2,
    pieces: { ...hoil2.pieces, P1: { ...hoil2.pieces.P1, force: 3, form } },
    steps: [
      hoil2.steps[0],
      {
        title: 'Bá Vương khai Uy',
        card: {
          name: 'Đòn chốt',
          kind: 'Vương Uy',
          rank: 'VU',
          source: 'P1',
          targets: ['Q4'],
          need: 3,
          fee: '3 Lực',
          when: 'Đích ở mép cầu.',
          text: 'Đẩy đích qua mép.',
          cooldown: 'Một lần mỗi dạng.',
        },
        effects: [{ kind: 'ult', source: 'P1', targets: ['Q4'] }],
      },
    ],
  })
  await show('Đọc · Bá Vương khai Uy')
  expect(openCard()?.querySelector('.chip')?.textContent).toBe(rank)
  await show('Bá Vương khai Uy')
  expect(document.querySelector('.incoming-spell .spell-rank')?.textContent?.trim()).toBe(rank)
})

it('Đọc Thăng Vị và Thiên Mệnh trước khi chiếu trục xuất Vua còn 3 Ấn', async () => {
  const show = await mount(thienMenh)
  await show('Đọc · Thăng Vị · Lôi Đình Đế')
  expect(openCard()).toBeNull()
  const tree = document.querySelector('dialog[open].sky-window')
  const current = tree?.querySelector('.sky-map [aria-current="true"]')?.textContent
  expect(current).toContain('Song Kích Vương')
  expect(
    tree?.querySelector('.sky-map [aria-pressed="true"] [data-form-rank="emperor"]')?.textContent,
  ).toBe('Lôi Đình Đế')
  expect(tree?.querySelector('.sky-map')?.textContent).toContain('Phá Quan Vương')
  expect(tree?.querySelector('.sky-map')?.textContent).not.toMatch(
    /Thánh Vương|Thần Vương|Thiên Đế|TV[0-3]/,
  )
  const treeArt = Array.from(tree?.querySelectorAll('.sky-map .form-art') ?? [], (el) =>
    el.getAttribute('href'),
  )
  expect(treeArt).toEqual(['XP-THANH', 'XP-THAN', 'XP-DE'].map(formArt))
  expect(document.querySelector('.dv-field .form-art')).toBeNull()
  expect(powerAndPosition(2)).toContain('Hộ Trận')
  expect(powerAndPosition(3)).toContain('Thiết Kỵ')
  expect(tree?.querySelector('.sky-condition')?.textContent).toContain('3 Lực')
  expect(tree?.querySelector('.sky-commit button')?.textContent).toContain(
    'Thăng Vị thành Lôi Đình Đế',
  )
  expect(powerAndPosition(0)).toContain('Song Kích Vương')
  expect(powerAndPosition(0)).toContain('3 Lực')

  await show('Thăng Vị · Lôi Đình Đế')
  expect(openCard()).toBeNull()
  expect(powerAndPosition(0)).toContain('Song Kích Vương')
  await show('Lôi Đình Đế lên ngôi')
  expect(powerAndPosition(0)).toContain('Lôi Đình Đế')
  expect(document.querySelector('[data-lane="0"] .dv-unit strong')?.textContent).toBe('Lôi Đình Đế')
  expect(
    document.querySelector('[data-lane="0"] .dv-unit strong')?.getAttribute('data-form-rank'),
  ).toBe('emperor')
  expect(document.querySelector('.dv-field .form-art')).toBeNull()
  expect(document.querySelector('[data-lane="0"] .dv-man text')?.textContent?.trim()).toBe('1')
  expect(document.querySelector('[data-lane="0"] .dv-mini .pips')).toBeNull()
  expect(document.querySelector('.royal-piece-badge')).toBeNull()

  await show('Đọc · Thiên Mệnh · Hợp Kích Tiễn Vua')
  expect(openCard()?.textContent).toContain('Hợp Kích Tiễn Vua')
  expect(openCard()?.getAttribute('data-royal')).toBe('mandate')
  expect(powerAndPosition(7)).toContain('Mép 4')
  await show('Thiên Mệnh · Hợp Kích Tiễn Vua')
  expect(document.querySelector('.royal-notice[data-royal="mandate"]')?.textContent).toContain(
    'Khai Thiên Mệnh',
  )
  expect(document.querySelector('.reply-choices')).toBeNull()
  await show('Xung Phong thắng · Kết trận')
  expect(openCard()).toBeNull()
  expect(powerAndPosition(7)).toContain('Trục xuất')
  expect(document.querySelector('.dv-bank[data-phe="1"] .dv-seal')?.textContent).toContain('3 Ấn')
  expect(document.querySelector('.final-banner')?.textContent).toContain('Phe P thắng')
})

it('Từ phía đối thủ, mở hai thẻ công khai bằng quân Vua hoặc từng huy hiệu', async () => {
  const show = await mount(thanLuat)
  await show('Đầu lượt 9 · Thần Luật đang áp dụng')
  expect(document.querySelector('.dv-bot [data-lane="0"]')).toBeTruthy()
  expect(document.querySelectorAll('.dv-bankhead .royal-piece-badge')).toHaveLength(0)
  expect(document.querySelectorAll('[data-lane="0"] .royal-piece-badge')).toHaveLength(2)
  expect(document.querySelector(badge('passive'))?.getAttribute('data-slot')).toBe('1')
  expect(document.querySelector(badge('law'))?.getAttribute('data-slot')).toBe('2')
  await click('[data-lane="0"] .dv-here')
  expect(document.querySelector('dialog[open] .mt')?.textContent).toContain('Song Kích Vương')
  expect(effectTabs()).toHaveLength(2)
  expect(openCard()?.textContent).toContain('Dẫn Lối')
  await click('.piece-effects [data-tab="law"]')
  expect(openCard()?.textContent).toContain('Lệch Hàng')
  await click('.modal-close')
  await click(badge('law'))
  expect(openCard()?.textContent).toContain('Lệch Hàng')
  await click('.modal-close')
  await click(badge('passive'))
  expect(openCard()?.textContent).toContain('Dẫn Lối')
  await click('.modal-close')
  await show('Đọc · Dẫn Lối tác động')
  expect(openCard()?.getAttribute('data-royal')).toBe('passive')
  expect(effectTabs()).toHaveLength(2)
  await show('Dẫn Lối tác động')
  expect(document.querySelector('.royal-notice[data-royal="passive"]')?.textContent).toContain(
    'Thánh Tính',
  )
  await show('Đọc · Thần Luật mở rộng đích')
  expect(openCard()?.getAttribute('data-royal')).toBe('law')
  await show('Thần Luật mở rộng đích')
  expect(document.querySelector('.royal-notice[data-royal="law"]')?.textContent).toContain(
    'Lệch Hàng',
  )
  await show('Bàn giao lượt 10')
  expect(document.querySelector(badge('law'))).toBeTruthy()
})

it('Khép Trận hiển thị biệt danh mới và màu bậc trên sân lẫn cây trong Studio', async () => {
  const show = await mount(khepTran)
  await show('Đọc · Thăng Vị · Tứ Kiều Đế')
  const node = document.querySelector('dialog .sky-map [aria-pressed="true"] .sky-tag b')
  expect(node?.textContent).toBe('Tứ Kiều Đế')
  expect(node?.getAttribute('data-form-rank')).toBe('emperor')
  expect(node?.closest('button')?.textContent).not.toMatch(/Thiên Đế|TV3/)
  expect(document.querySelector('[data-lane="3"] .dv-unit strong')?.textContent).toBe('Chấp Án')
  await show('Công khai Tứ Kiều Đế')
  const boardName = document.querySelector('[data-lane="0"] .dv-unit strong')
  expect(boardName?.textContent).toBe('Tứ Kiều Đế')
  expect(boardName?.getAttribute('data-form-rank')).toBe('emperor')
})

it.each([
  { count: 4, last: '4', overflow: '' },
  { count: 5, last: undefined, overflow: '+2' },
  { count: 7, last: undefined, overflow: '+4' },
])('Vua có $count huy hiệu, bấm ô dưới phải', async ({ count, last, overflow }) => {
  const badges = Array.from({ length: count }, (_, i) => ({
    id: String(i + 1),
    label: 'Huy hiệu ' + (i + 1),
    icon: 'badge.svg',
  }))
  let opened: string | undefined = 'chưa bấm'
  document.body.innerHTML = '<div id="app"></div>'
  app = createApp({
    render: () =>
      h('svg', [
        h(RoyalPieceBadges, {
          badges,
          onRead: (id?: string) => {
            opened = id
          },
        }),
      ]),
  })
  app.mount('#app')
  const marks = Array.from(document.querySelectorAll('.royal-piece-badge'))
  expect(marks.map((mark) => mark.getAttribute('data-slot'))).toEqual(['1', '2', '3', '4'])
  expect(marks.map((mark) => mark.getAttribute('transform'))).toEqual([
    'translate(-8 7)',
    'translate(64 7)',
    'translate(-8 53)',
    'translate(64 53)',
  ])
  expect(marks[3].querySelector('text')?.textContent ?? '').toBe(overflow)
  await click('.royal-piece-badge[data-slot="4"]')
  expect(opened).toBe(last)
})

it('Thánh Vương có một huy hiệu Thánh Tính', async () => {
  const show = await mount({
    ...thanLuat,
    pieces: { ...thanLuat.pieces, P1: { ...thanLuat.pieces.P1, form: 'Phá Quan Vương' } },
    steps: [thanLuat.steps[0]],
  })
  await show('Đầu lượt 9 · Thần Luật đang áp dụng')
  expect(powerAndPosition(0)).toContain('Phá Quan Vương')
  expect(document.querySelector(badge('passive'))).toBeTruthy()
  expect(document.querySelector(badge('law'))).toBeNull()
  await click('[data-lane="0"] .dv-unit')
  expect(openCard()?.textContent).toContain('Dẫn Lối')
  expect(effectTabs()).toHaveLength(1)
})

it.each([0, 1] as const)('Màn trận phe %s đọc thẻ từ dạng đã lộ trong dữ liệu game', async (me) => {
  await loadCourt()
  const teams = [list('XP'), list('HT')]
  const s = E.init(teams, teams.flat())
  Object.assign(s, { at: me, who: me, phase: 'pre', cmd: me * 4 })
  Object.assign(s.men[0], { form: xpForms.divine, f: true, known: true })
  const match: Match = { me, s, bot: me ? 'XP' : 'HT', difficulty: 'normal', history: [] }
  document.body.innerHTML = '<div id="app"></div>'
  app = createApp(Arena, { match })
  app.mount('#app')
  expect(
    document.querySelector(`[data-phe="0"].${me ? 'dv-bot' : 'dv-local'} ${badge('law')}`),
  ).toBeTruthy()
  expect(document.querySelector('.dv-field .form-art')).toBeNull()
  expect(document.querySelector('[data-lane="0"] .dv-man text')?.textContent?.trim()).toBe('1')
  const unknown = Array.from(document.querySelectorAll('.dv-bot .dv-man text')).filter(
    (number) => number.textContent?.trim() === '?',
  )
  expect(unknown).toHaveLength(me === 0 ? 4 : 3)
  const roles = Array.from(
    document.querySelectorAll('.dv-field .van-hai-role'),
    (tag) => tag.textContent,
  )
  expect(roles.slice().sort()).toEqual(
    (me === 0
      ? ['Chốt đòn', 'Giữ thế', 'Mở thế', 'Nối đòn']
      : ['Chốt đòn', 'Chốt đòn', 'Giữ thế', 'Mở thế', 'Nối đòn']
    ).sort(),
  )
  await click('[data-lane="0"] .dv-unit')
  if (me === 0) {
    const controls = document.querySelectorAll('.field-pop .piece-effect-trigger')
    expect(controls).toHaveLength(1)
    expect(controls[0].textContent).toContain('Trạng thái')
    expect(document.querySelectorAll('.field-pop .quick-rune')).toHaveLength(5)
    await click('.field-pop .piece-effect-trigger')
  }
  expect(effectTabs()).toHaveLength(2)
  await click('.piece-effects [data-tab="law"]')
  expect(openCard()?.textContent).toContain('Lệch Hàng')
  if (me === 0) {
    await click('dialog[open] .modal-close')
    await click('.field-pop .piece-name')
    const tabs = Array.from(document.querySelectorAll('dialog[open] .profile-tabs [role="tab"]'))
    expect(tabs.map((tab) => tab.textContent?.trim())).toContain('Thần Luật')
    tabs
      .find((tab) => tab.textContent?.trim() === 'Thần Luật')!
      .dispatchEvent(new MouseEvent('click'))
    await nextTick()
    expect(openCard()?.textContent).toContain('Lệch Hàng')
  }
})

it('Bảng Trạng thái đọc các mục thêm bằng dữ liệu và đổi tab bằng phím', async () => {
  const effects: PieceBadge[] = [
    { id: 'one', label: 'Có lợi', icon: 'one.svg', tone: 'benefit', description: 'Được bảo vệ.' },
    {
      id: 'two',
      label: 'Bất lợi',
      icon: 'two.svg',
      tone: 'harm',
      facts: [{ label: 'Còn lại', value: '2 lượt' }],
    },
  ]
  document.body.innerHTML = '<div id="app"></div>'
  app = createApp({
    data: () => ({ selected: effects[0] }),
    render() {
      return h(PieceEffects, {
        effects,
        selected: this.selected,
        onSelect: (id: string) => {
          this.selected = effects.find((effect) => effect.id === id)!
        },
      })
    },
  })
  app.mount('#app')
  expect(document.querySelector('[role="tabpanel"]')?.textContent).toContain('Được bảo vệ.')
  effectTabs()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
  await nextTick()
  expect(effectTabs()[1].getAttribute('aria-selected')).toBe('true')
  expect(effectTabs()[1].getAttribute('data-tone')).toBe('harm')
  expect(document.querySelector('[role="tabpanel"]')?.textContent).toContain('2 lượt')
})

it('Báo thiếu lộ trình Thăng Vị trước khi xuất', () => {
  const { promotion, ...ascension } = thienMenh.steps[1]
  expect(promotion).toBeDefined()
  expect(() => readStoryboard({ ...thienMenh, steps: [thienMenh.steps[0], ascension] })).toThrow(
    'steps[1].beats[0].promotion',
  )
})

it('Giữ một lượt liên tục, đẩy Cú chính đúng cầu và giao đúng màu lệnh', () => {
  for (const draft of [moThe, hoil2, thanLuat]) {
    const { scenes } = readStoryboard(draft)
    const turn = scenes[0].after.turn
    const idx = scenes.findIndex(
      (scene) => scene.after.phase === 'move' && scene.effects[0]?.kind === 'move',
    )
    const main = scenes[idx]
    const lane = lanes.indexOf(main.effects[0].source!)
    const destination = main.after.pieces[lane].position
    const steps = destination - main.before.pieces[lane].position
    expect(main.effects[0].source).toBe(main.after.order)
    expect(main.after.side).toBe(main.after.actor)
    expect(scenes[idx + 1].after.order).toBe(
      lanes[nextCommand(main.after.side, lane, steps, destination)],
    )
    expect(scenes.slice(0, -1).every((scene) => scene.after.turn === turn && !scene.cut)).toBe(true)
    expect(scenes.at(-2)).toMatchObject({
      after: { pass: true, phase: 'post' },
      effects: [{ kind: 'pass' }],
    })
    expect(scenes.at(-1)?.after).toMatchObject({ turn: turn + 1, side: 1, actor: 1, phase: 'pre' })
  }
})
