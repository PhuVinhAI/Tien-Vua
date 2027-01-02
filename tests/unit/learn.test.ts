// @vitest-environment happy-dom
import { it, expect } from 'vitest'
import { course, chapters } from '../../src/features/learn'
import LearnView from '../../src/views/LearnView.vue'
import { prepare, lessonHints, promote, use } from '../../src/features/learn/course'
import { E } from '../../src/features/duel/match'
import { CHOOSE_P, CHOOSE_Q } from '../../src/core/orders.ts'
import { activeFields, terrainOf } from '../../src/core/fieldEffects'
import { stormOf, weatherOf } from '../../src/core/weather'
const exercises = course.filter((l) => l.kind !== 'guide')
for (const lesson of exercises)
  it('Học chơi · ' + lesson.id, () => {
    const { match, rounds } = prepare(lesson)
    expect(rounds.length).toBeGreaterThan(0)
    expect(lessonHints(lesson)).toEqual(rounds.map((r) => r.hint).join(' '))
    for (const [i, r] of rounds.entries()) {
      if (!i || !lesson.steps[i].example)
        expect(r.before).toEqual(i === 0 ? match.s : rounds[i - 1].after)
      expect(r.before.at).toBe(match.me)
      expect(E.legal(r.before)).toContainEqual(r.action)
      expect(r.frames.length).toBeGreaterThan(0)
      expect(r.hint).toBeTruthy()
    }
  })

it('Cú chính và lệnh kế minh họa ô đáp, rơi, cầu trống và cầu có quân trở lại', () => {
  const { rounds } = prepare(exercises.find((l) => l.id === 'nuoc-dau')!)
  expect(
    rounds.map(({ action: a, after }) =>
      a.kind === 'move' ? [a.i, a.n, after.men[a.i].p, after.cmd] : a.kind,
    ),
  ).toEqual([
    [0, 1, 1, 1],
    [0, 2, 2, 6],
    [4, 1, 3, 3],
    [4, 2, 4, 4],
    [1, 1, 4, 1],
    [1, 2, 5, CHOOSE_Q],
    [1, 1, 5, CHOOSE_Q],
    [5, 1, 5, CHOOSE_P],
    [5, 2, 5, CHOOSE_P],
    [6, 2, 3, 5],
    [4, 2, 0, CHOOSE_P],
    [0, 1, 1, 1],
    [0, 2, 2, 6],
    [7, 1, 1, 0],
    [2, 2, 2, 4],
    [1, 1, 1, 2],
    [4, 2, 6, CHOOSE_P],
  ])
  expect(rounds[0].before).toEqual(rounds[1].before)
  expect(rounds[4].before).toEqual(rounds[5].before)
  expect(E.legal(rounds[6].before)).toEqual([{ kind: 'move', i: 1, n: 1 }])
  expect(rounds[9].before.men[1].p).toBe(0)
  expect(E.pushTargets(rounds[9].before)).toEqual([4, 5, 6, 7])
  expect(rounds[10].after.seals[1]).toBe(0)
  expect(E.currentOrder(rounds[11].after)).toBe(CHOOSE_Q)
  expect(E.currentOrder(rounds[12].after)).toBe(CHOOSE_P)
  expect(E.pushTargets(rounds[13].before)).toEqual([4, 5, 6, 7])
  expect(E.pushTargets(rounds[14].before)).toEqual([0, 1, 2])
  expect(E.pushTargets(rounds[15].before)).toEqual([1])
  expect(rounds[16].after.won).toBe(0)
})

it('Bài 4 đủ Sân, Lộ, Sân nối Lộ, bị chặn và hết cơ hội Lộ', () => {
  const lesson = chapters[0].lessons[3]
  expect(lesson).toMatchObject({ id: 'mau-lenh', name: 'Chiêu Sân và Lộ' })
  if (lesson.kind === 'guide') throw Error('Bài 4 cần thế thực hành')
  const { rounds } = prepare(lesson)
  const [active, react, counter, expose, reveal, san, lo, blockedSan, blockedLo, expired] = rounds
  expect(active.before.men[2]).toMatchObject({ f: false, n: 0 })
  expect(active.after.men[2].f).toBe(true)
  expect(active.after.men[0]).toMatchObject({ p: 2, n: 1 })
  expect(react.before).toMatchObject({ who: 1, at: 0, main: 4 })
  expect(react.after.men[1]).toMatchObject({ id: 'XP-K', f: true, n: 1 })
  expect(react.after.men[4].p).toBe(2)
  expect(counter.before.ask).toBe('block')
  expect(counter.after.men[1]).toMatchObject({ id: 'TC-L', f: true, n: 1 })
  expect(counter.after.men[0].p).toBe(4)
  expect(counter.after.seals[0]).toBe(3)

  expect(expose.before.men[3]).toMatchObject({ f: false, l: false, n: 0 })
  expect(reveal.before.men[3]).toMatchObject({ f: true, l: true, n: 0 })
  expect(reveal.after.men[3]).toMatchObject({ f: true, l: false, n: 1 })
  expect(reveal.after.men[5].f).toBe(true)

  expect(E.legal(san.before).some(use('LT-C:0L'))).toBe(false)
  expect(lo.before.men[1]).toMatchObject({ f: true, l: true, n: 1 })
  expect(E.legal(lo.before).some(use('LT-C:0'))).toBe(false)
  expect(lo.after.men[1]).toMatchObject({ f: true, l: false, n: 1 })
  expect(lo.after.men[6].p).toBe(2)

  expect(blockedSan.after.men[0].p).toBe(0)
  expect(blockedSan.after.seals[1]).toBe(2)
  expect(blockedLo.before.men[1]).toMatchObject({ f: true, l: true, n: 0 })
  expect(blockedLo.after.men[1]).toMatchObject({ f: true, l: false, n: 0 })
  expect(blockedLo.after.men[6].p).toBe(0)
  expect(blockedLo.after.seals[1]).toBe(1)
  expect(E.legal(expired.before).some(use('LT-C:0L'))).toBe(true)
  expect(expired.after.men[1]).toMatchObject({ f: true, l: false })
  expect(expired.after.phase).toBe('move')
})

it('Bài 5 cho thấy phí L1–L3 và hồi đúng chiêu theo đèn hoặc sang lượt', () => {
  const lesson = chapters[0].lessons[4]
  expect(lesson).toMatchObject({ id: 'mat-dich', name: 'Lực và hồi chiêu' })
  if (lesson.kind === 'guide') throw Error('Bài 5 cần thế thực hành')
  const { rounds } = prepare(lesson)
  const [
    dark,
    firstL1,
    refillL1,
    againL1,
    free,
    lightL2,
    firstL2,
    againL2,
    stillUsed,
    lightL3,
    firstL3,
    banish,
    refillL3,
    againL3,
    blocked,
    giftInChasm,
    nextTurn,
  ] = rounds
  expect(dark.before.men[2].n).toBe(0)
  expect(E.legal(dark.before).some(use('XP-G:1'))).toBe(false)
  expect(firstL1.before.men[2].n).toBe(1)
  expect(firstL1.after.men[2]).toMatchObject({ n: 0, used: 1 << 1 })
  expect(refillL1.after.men[2]).toMatchObject({ n: 1, used: 0 })
  expect(againL1.action).toEqual(firstL1.action)
  expect(againL1.after.turn).toBe(firstL1.before.turn)
  expect(free.after.men[0]).toMatchObject({ n: 1, used: 1 << 1 })

  expect(lightL2.before.men[1].n).toBe(1)
  expect(E.legal(lightL2.before).some(use('HB1-CK:2'))).toBe(false)
  expect(firstL2.before.men[1].n).toBe(2)
  const forceFrames = (round: typeof firstL2) =>
    round.frames
      .filter((f) => f.targets[0] === 1 && (f.fx === 'spend' || f.fx === 'charge'))
      .map((f) => [f.fx, f.state.men[1].n, f.detail])
  expect(forceFrames(firstL2)).toEqual([
    ['spend', 1, undefined],
    ['charge', 2, 'steal'],
    ['charge', 2, 'recharge'],
  ])
  expect(againL2.before.men[1]).toMatchObject({ n: 2, used: 0 })
  expect(againL2.after.turn).toBe(firstL2.before.turn)
  expect(stillUsed.before.men[1].n).toBe(3)
  expect(forceFrames(stillUsed)).toEqual([
    ['spend', 2, undefined],
    ['charge', 3, 'steal'],
  ])
  expect(stillUsed.after.men[1]).toMatchObject({ n: 3, used: 1 << 2 })
  expect(stillUsed.after.men[6]).toEqual(stillUsed.before.men[6])
  expect(E.legal(stillUsed.after).some(use('HB1-CK:2', 6))).toBe(false)

  expect(lightL3.before.men[1].n).toBe(2)
  expect(E.legal(lightL3.before).some(use('LT-C:3'))).toBe(false)
  expect(firstL3.before.men[1].n).toBe(3)
  expect(firstL3.after.men[1]).toMatchObject({ n: 2, used: 1 << 3 })
  expect(banish.before.men[3]).toMatchObject({ p: 5, n: 1 })
  expect(banish.after.men[3]).toMatchObject({ p: 6, n: 0 })
  expect(banish.after).toMatchObject({ ask: 'gift', at: 0, reward: 0 })
  expect(banish.after.seals).toEqual(banish.before.seals)
  expect(refillL3.after.men[1]).toMatchObject({ n: 3, used: 0 })
  expect(againL3.after.men[6].p).toBe(2)
  expect(againL3.after.turn).toBe(firstL3.before.turn)
  expect(blocked.after.men[1]).toMatchObject({ n: 2, used: 1 << 3 })
  expect(blocked.after.men[5].p).toBe(blocked.before.men[5].p)
  expect(E.legal(giftInChasm.before)).toEqual([{ kind: 'gift', i: 2 }])
  expect(giftInChasm.before.men[2]).toMatchObject({ p: 5, n: 2 })
  expect(giftInChasm.after.men[2]).toMatchObject({ p: 5, n: 3 })
  expect(nextTurn.before.phase).toBe('post')
  expect(nextTurn.before.men[0]).toMatchObject({ n: 1, used: 1 << 1 })
  expect(nextTurn.after.turn).toBe(nextTurn.before.turn + 1)
  expect(nextTurn.after.men[0]).toMatchObject({ n: 1, used: 0 })
})

it('Bài 6 giữ kín Vương Lệnh, dùng đúng lượt và cấp lại Vương Uy khi Quy Nguyên Vua', () => {
  const lesson = chapters[0].lessons[5]
  expect(lesson).toMatchObject({ id: 'ho-gia', name: 'Vương Lệnh và Vương Uy' })
  if (lesson.kind === 'guide') throw Error('Bài 6 cần thế thực hành')
  const { rounds } = prepare(lesson)
  const [
    freeOrder,
    orderOnKing,
    decree,
    counter,
    afterMain,
    resetOrder,
    orderAgain,
    needForce,
    needPairs,
    firstPower,
    powerUsed,
    addTwo,
    addThird,
    secondPower,
  ] = rounds
  expect(freeOrder.after.cmd).toBe(freeOrder.before.cmd)
  expect(freeOrder.after.men[7].p).toBe(2)
  expect(freeOrder.after.men[0]).toMatchObject({ f: false, n: 0 })
  expect(E.visible(freeOrder.after, 1).men[0].id).toBeNull()
  expect(freeOrder.after.seals).toEqual([0, 3])
  expect(orderOnKing.after.men[0]).toMatchObject({ p: 0, f: false, known: false })

  expect(decree.before).toMatchObject({ ask: 'block', pending: { i: -1, a: [0] } })
  expect(E.visible(decree.before, 0).men[5].id).toBeNull()
  expect(decree.after.seals[0]).toBe(2)
  expect(decree.after.orders[1]).toBe(true)
  expect(counter.after.seals[0]).toBe(3)
  expect(counter.after.men[0].p).toBe(3)
  expect(counter.after.men[1]).toMatchObject({ f: true, n: 1 })
  expect(E.visible(counter.after, 0).men[5].id).toBeNull()

  expect(afterMain.before).toMatchObject({ phase: 'post', orders: [true, false] })
  expect(E.legal(afterMain.before).some(use('XP-V:0'))).toBe(false)
  expect(E.legal(resetOrder.before).some(use('XP-V:0'))).toBe(false)
  expect(resetOrder.after.orders[0]).toBe(false)
  expect(orderAgain.after.turn).toBe(afterMain.before.turn)
  expect(orderAgain.after.orders[0]).toBe(true)
  expect(orderAgain.after.men[0].f).toBe(false)

  expect(needForce.before.men[0].n).toBe(2)
  expect(E.legal(needForce.before).some(use('XP-V:4'))).toBe(false)
  expect(needPairs.before.men[0].n).toBe(3)
  expect(E.legal(needPairs.before).some(use('XP-V:4'))).toBe(false)
  expect(firstPower.after).toMatchObject({
    ask: '',
    pending: null,
    seals: [3, 3],
    ult: [true, false],
  })
  expect(firstPower.after.men[0]).toMatchObject({ f: true, n: 0 })
  expect([firstPower.after.men[4].p, firstPower.after.men[5].p]).toEqual([4, 4])

  expect(powerUsed.before.men[0].n).toBe(3)
  expect(E.legal(powerUsed.before).some(use('XP-V:4'))).toBe(false)
  expect(E.legal({ ...powerUsed.before, ult: [false, false] }).some(use('XP-V:4', 5, 7))).toBe(true)
  expect(powerUsed.after.ult).toEqual([false, false])
  expect(powerUsed.after.men[0]).toMatchObject({ p: 0, n: 0, f: false, known: true })
  expect(addTwo.after.men[0].n).toBe(2)
  expect(addThird.after.men[0].n).toBe(3)
  expect(secondPower.after.ult).toEqual([true, false])
  expect(secondPower.after.men[0]).toMatchObject({ n: 0, f: true })
  expect([secondPower.after.men[5].p, secondPower.after.men[7].p]).toEqual([4, 4])
})

it('Bài 7 phân biệt lên nhánh, Hộ Giá thoái vị, Quy Nguyên và rơi khi hết Ấn', () => {
  const lesson = chapters[0].lessons[6]
  expect(lesson).toMatchObject({ id: 'ket-tran', name: 'Thăng Vị và Thoái Vị' })
  if (lesson.kind === 'guide') throw Error('Bài 7 cần thế thực hành')
  const { rounds } = prepare(lesson)
  const [
    needForce,
    hunt,
    newSkill,
    needShape,
    quake,
    branchPower,
    demote,
    switchBranch,
    spent,
    bySkill,
    reset,
    lost,
  ] = rounds

  expect(E.promotionOff(needForce.before, 0, 'XP-A')).toBe('Cần ít nhất 2 Lực.')
  expect(hunt.before.men[0]).toMatchObject({ p: 1, n: 3, f: false })
  expect(hunt.after.men[0]).toMatchObject({ p: 1, n: 0, f: true, form: 'XP-A' })
  expect(hunt.after.seals).toEqual(hunt.before.seals)
  expect(hunt.after.teams).toEqual(hunt.before.teams)
  expect(E.step(hunt.before, hunt.action)).toMatchObject({ at: 1, ask: '', pending: null })
  expect(newSkill.after.men[0]).toMatchObject({ p: 3, n: 1, form: 'XP-A' })
  expect(newSkill.after.men[5]).toMatchObject({ p: 3, f: true })
  expect(needShape.before.men[0].n).toBe(3)
  expect(E.legal(needShape.before).some((a) => a.kind === 'promote')).toBe(false)
  expect(quake.after.men[0]).toMatchObject({ p: 1, n: 0, f: true, form: 'XP-B' })
  expect(branchPower.before.ult[0]).toBe(true)
  expect(branchPower.after.ult[0]).toBe(false)

  expect(demote.after.men[0]).toMatchObject({ id: 'XP-V', p: 0, n: 3, f: true })
  expect(demote.after.men[0].form).toBeUndefined()
  expect(demote.after).toMatchObject({ won: -1, seals: [0, 3], ult: [false, false] })
  expect(E.legal(demote.after).some(use('XP-V:4', 5, 6))).toBe(true)
  expect(switchBranch.after.turn).toBe(demote.before.turn)
  expect(switchBranch.after.men[0]).toMatchObject({ p: 0, n: 0, f: true, form: 'XP-B' })
  expect(switchBranch.after.seals[0]).toBe(0)

  expect(spent.before.men[0]).toMatchObject({ p: 4, n: 3, used: 1, form: 'XP-B' })
  expect(spent.after.men[0]).toMatchObject({ p: 0, n: 3, used: 1, f: true })
  expect(spent.after.men[0].form).toBeUndefined()
  expect(spent.after.ult[0]).toBe(true)
  expect(bySkill.after.men[4]).toMatchObject({ p: 0, n: 2, f: true })
  expect(bySkill.after.men[4].form).toBeUndefined()
  expect(bySkill.after.seals[1]).toBe(0)
  expect(bySkill.after.cmd).toBe(bySkill.before.cmd)

  expect(reset.after.men[0]).toMatchObject({ p: 0, n: 0, used: 0, f: false })
  expect(reset.after.men[0].form).toBeUndefined()
  expect(reset.after.ult[0]).toBe(false)
  expect(E.legal(E.step(reset.after, { kind: 'pass' })).some(use('XP-V:0'))).toBe(true)
  expect(lost.after).toMatchObject({ won: 0, seals: [3, 0] })
  expect(lost.after.men[4].p).toBe(6)
  expect(lost.frames.some((f) => f.fx === 'demote')).toBe(false)
})

it('Nâng cao · cùng thế chọn Quy Nguyên để cấp lại quyền hoặc Thoái Vị để giữ Lực', () => {
  const lesson = chapters[1].lessons[0]
  expect(lesson).toMatchObject({ id: 'quy-nguyen-hay-thoai-vi', name: 'Quy Nguyên hay Thoái Vị?' })
  if (lesson.kind === 'guide') throw Error('Bài so Quy Nguyên cần thực hành trên sân')
  const { rounds } = prepare(lesson)
  const [reset, decree, wait, fall, power, spentWait, spentFall, spentReset] = rounds

  expect(reset.before).toEqual(wait.before)
  expect(E.legal(wait.before)).toContainEqual(reset.action)
  expect(reset.after.men[0]).toMatchObject({ p: 0, n: 0, f: false })
  expect(reset.after).toMatchObject({ cmd: 0, seals: [0, 3], won: -1 })
  expect(decree.after.men[0].f).toBe(false)
  expect(decree.after.men[4].p).toBe(2)
  expect(wait.after).toMatchObject({ cmd: 0, phase: 'move', seals: [1, 3] })
  expect(E.legal(wait.after)).toEqual([fall.action])
  expect(fall.after.men[0]).toMatchObject({ p: 0, n: 3, f: true })
  expect(fall.after.men[0].form).toBeUndefined()
  expect(fall.after).toMatchObject({ seals: [0, 3], ult: [false, false], won: -1 })
  expect(power.after.ult[0]).toBe(true)
  expect([power.after.men[5].p, power.after.men[6].p]).toEqual([5, 5])

  expect(spentReset.before).toEqual(spentWait.before)
  expect(spentReset.before.ult[0]).toBe(true)
  expect(spentFall.after.men[0]).toMatchObject({ p: 0, n: 3, f: true })
  expect(spentFall.after.ult[0]).toBe(true)
  expect(E.legal(spentFall.after).some(use('XP-V:4'))).toBe(false)
  expect(E.legal({ ...spentFall.after, ult: [false, false] }).some(use('XP-V:4'))).toBe(true)
  expect(spentReset.after.men[0]).toMatchObject({ p: 0, n: 0, f: false })
  expect(spentReset.after).toMatchObject({ cmd: 0, seals: [0, 2], ult: [false, false] })
})

it('Nâng cao · đổi nhánh hai chiều ngay khi đến quyền và đủ thế', () => {
  const lesson = chapters[1].lessons[1]
  expect(lesson).toMatchObject({ id: 'doi-nhanh', name: 'Thoái Vị rồi đổi nhánh' })
  if (lesson.kind === 'guide') throw Error('Bài đổi nhánh cần thực hành trên sân')
  const { rounds } = prepare(lesson)
  const [fall, quake, split, opponentFall, ownTurn, main, leader, hunt, trail] = rounds

  expect(fall.before.men[0]).toMatchObject({ form: 'XP-A', p: 4, n: 3 })
  expect(fall.after.men[0]).toMatchObject({ p: 0, n: 3, f: true })
  expect(fall.after.men[0].form).toBeUndefined()
  expect(fall.after).toMatchObject({ seals: [0, 2], ult: [true, false], won: -1 })
  expect(E.legal(quake.before).some(promote('XP-A'))).toBe(false)
  const newQuake = E.step(quake.before, quake.action)
  expect(newQuake).toMatchObject({ at: 1, ask: '', seals: [0, 2], ult: [false, false] })
  expect(newQuake.men[0]).toMatchObject({ form: 'XP-B', p: 0, n: 0, f: true })
  expect(split.after.men[0].n).toBe(2)
  expect([split.after.men[5].p, split.after.men[6].p]).toEqual([3, 5])

  expect(opponentFall.before.men[0]).toMatchObject({ form: 'XP-B', p: 4, n: 2 })
  expect(opponentFall.after).toMatchObject({ at: 0, who: 1, phase: 'post', seals: [0, 3] })
  expect(opponentFall.after.men[0]).toMatchObject({ p: 0, n: 2, f: true })
  expect(opponentFall.after.men[0].form).toBeUndefined()
  expect(E.legal(opponentFall.after).some((a) => a.kind === 'promote')).toBe(false)
  expect(ownTurn.after).toMatchObject({ who: 0, cmd: CHOOSE_Q, phase: 'pre' })
  expect(E.promotionOff(ownTurn.after, 0, 'XP-B')).toBe('Cần ít nhất 3 Lực.')
  expect(E.promotionOff(ownTurn.after, 0, 'XP-A')).toMatch(/cú chính 2 bước/)
  expect(main.after.phase).toBe('move')
  expect(leader.after).toMatchObject({ main: 5, steps: 2 })
  expect(E.promotionOff(leader.after, 0, 'XP-A')).toBe('')
  expect(hunt.after.men[0]).toMatchObject({ form: 'XP-A', p: 0, n: 0, f: true })
  expect(hunt.after.seals).toEqual(leader.after.seals)
  expect(trail.after.men[0]).toMatchObject({ form: 'XP-A', p: 3, n: 1 })
  expect(trail.after.men[5]).toMatchObject({ p: 3, f: true })
})

it('Nâng cao · +1 vào mép buộc Q đẩy rơi, mở các màu Q cho lượt P', () => {
  const lesson = chapters[1].lessons[2]
  expect(lesson).toMatchObject({ id: 'day-mep-chon-mau', name: 'Đẩy mép để chọn màu' })
  if (lesson.kind === 'guide') throw Error('Bài chọn màu cần thực hành trên sân')
  const [edge, ready, fall, ownTurn, closePre, choose, bySkill, qMain] = prepare(lesson).rounds
  const pass = { kind: 'pass' } as const
  expect(edge.before.men[1].p).toBe(3)
  expect(edge.after.men[1].p).toBe(4)
  expect(edge.after.cmd).toBe(1)
  const qMove = E.step(ready.after, fall.action)
  expect(qMove).toMatchObject({ at: 1, who: 1, phase: 'move' })
  expect(E.legal(qMove)).toEqual([{ kind: 'move', i: 1, n: 1 }])
  expect(fall.after.men[1]).toMatchObject({ p: 5, n: 1 })
  expect(fall.after).toMatchObject({ at: 0, who: 1, cmd: CHOOSE_Q })
  expect(closePre.after).toMatchObject({ at: 0, who: 0, phase: 'move' })
  expect(E.pushTargets(choose.before)).toEqual([4, 5, 6])
  const otherColor = choose.playMove!({ kind: 'move', i: 6, n: 2 })
  expect(otherColor.after.men[6].p).toBe(5)
  expect(otherColor.after.cmd).toBe(CHOOSE_P)

  const earlyFall = E.step(edge.before, { kind: 'move', i: 1, n: 2 })
  expect(earlyFall).toMatchObject({ who: 0, cmd: CHOOSE_Q })
  const nextTurn = E.step(E.step(earlyFall, pass), pass)
  expect(nextTurn.who).toBe(1)
  const recovered = E.step(ownTurn.after, { kind: 'reset', i: 1 })
  expect(recovered.men[1].p).toBe(0)
  expect(recovered.cmd).toBe(CHOOSE_Q)
  expect(E.pushTargets(recovered)).toEqual([4, 5, 6])

  expect(bySkill.after.men[1].p).toBe(5)
  expect(bySkill.after.cmd).toBe(1)
  expect(E.currentOrder(bySkill.after)).toBe(CHOOSE_Q)
  expect(qMain.after).toMatchObject({ who: 1, phase: 'post', cmd: 5 })
  const fixed = E.step(E.step(E.step(qMain.after, pass), pass), pass)
  expect(fixed).toMatchObject({ who: 0, phase: 'move' })
  expect(E.pushTargets(fixed)).toEqual([5])
})

it('Nâng cao · bố đúng ô đáp trước cú chính để mở Thiên kính sau cú chính', () => {
  const lesson = chapters[1].lessons[3]
  expect(lesson).toMatchObject({ id: 'bo-quan-quanh-cu-chinh', name: 'Bố quân quanh cú chính' })
  if (lesson.kind === 'guide') throw Error('Bài bố quân cần thực hành trên sân')
  const [prepTwo, closeTwo, plusOne, hitTwo, miss, prepThree, closeThree, plusTwo, hitThree] =
    prepare(lesson).rounds
  expect(prepTwo.before).toEqual(prepThree.before)
  expect(prepTwo.before.men[0]).toMatchObject({ p: 0, n: 2 })
  expect(prepTwo.after.men[0]).toMatchObject({ p: 2, n: 3 })
  expect(prepTwo.after.men[1].n).toBe(1)
  expect(prepThree.after.men[0]).toMatchObject({ p: 3, n: 3 })
  expect(prepThree.after.men[1].n).toBe(2)
  for (const prep of [prepTwo, prepThree]) {
    expect(prep.after).toMatchObject({ phase: 'pre', cmd: 5 })
    expect(E.legal(prep.after).some(use('LT-V:4'))).toBe(false)
  }
  for (const closing of [closeTwo, closeThree])
    expect(E.legal(closing.after)).toEqual([
      { kind: 'move', i: 5, n: 1 },
      { kind: 'move', i: 5, n: 2 },
    ])

  expect(plusOne.after).toMatchObject({ phase: 'post', cmd: 3, main: 5, steps: 1 })
  expect(plusOne.after.men[5].p).toBe(2)
  expect(E.legal(plusOne.after).filter(use('LT-V:4'))).toEqual([hitTwo.action])
  expect(hitTwo.action).toMatchObject({ a: [5, 6] })
  expect([hitTwo.after.men[5].p, hitTwo.after.men[6].p]).toEqual([5, 5])
  expect(hitTwo.after.men[0]).toMatchObject({ p: 0, n: 0, f: true })
  expect(hitTwo.after.cmd).toBe(3)

  expect(miss.before).toEqual(plusOne.before)
  expect(miss.after.men[0]).toMatchObject({ p: 2, n: 3 })
  expect(miss.after.men[5].p).toBe(3)
  expect(E.legal(miss.after).some(use('LT-V:4'))).toBe(false)
  const wrongAtThree = E.step(plusTwo.before, { kind: 'move', i: 5, n: 1 })
  expect(E.legal(wrongAtThree).some(use('LT-V:4'))).toBe(false)
  expect(plusTwo.after).toMatchObject({ phase: 'post', cmd: 4, main: 5, steps: 2 })
  expect(plusTwo.after.men[5].p).toBe(3)
  expect(E.legal(plusTwo.after).filter(use('LT-V:4'))).toEqual([hitThree.action])
  expect(hitThree.action).toMatchObject({ a: [4, 5] })
  expect(hitThree.after).toMatchObject({ cmd: 4, seals: [3, 0], ult: [true, false] })
  expect([0, 2, 4, 5].map((i) => hitThree.after.men[i].p)).toEqual([0, 0, 0, 5])

  const blocked = E.step(E.step(prepTwo.before, prepTwo.action), { kind: 'decree' })
  expect(blocked.men[0]).toMatchObject({ p: 0, n: 2 })
  expect(blocked.men[1].n).toBe(1)
})

it('Nâng cao · Cầu nối và Chuyền khiên hồi lặp đúng mốc Lực', () => {
  const lesson = chapters[1].lessons[4]
  expect(lesson).toMatchObject({ id: 'hoi-chieu-vo-tan', name: 'Hồi chiêu vô tận?' })
  if (lesson.kind === 'guide') throw Error('Bài hồi chiêu cần thực hành trên sân')
  const [start, l2, l1, repeat, next, divert, attack, excess, returnL2, noL1] =
    prepare(lesson).rounds
  expect(start.before.men[2]).toMatchObject({ p: 1, n: 0 })
  expect(start.after.men[1]).toMatchObject({ p: 2, n: 1, used: 4 })
  expect(start.after.men[2]).toMatchObject({ p: 2, n: 1 })
  expect(l2.after.men[1]).toMatchObject({ n: 2, used: 0 })
  expect(l2.after.men[2]).toMatchObject({ n: 0, used: 2 })
  expect(l2.frames).toContainEqual(expect.objectContaining({ detail: 'recharge', targets: [1] }))
  expect(l1.after.men[2]).toMatchObject({ n: 1, used: 0 })
  expect(l1.frames).toContainEqual(expect.objectContaining({ detail: 'recharge', targets: [2] }))
  expect(repeat.after).toEqual(l2.after)
  expect(next.after).toEqual(l1.after)
  expect(next.after).toMatchObject({ turn: start.before.turn, who: 0, at: 0, phase: 'pre' })

  expect(divert.after.men[3].n).toBe(2)
  expect(E.legal(divert.after).some(use('LT-C:2'))).toBe(false)
  expect(attack.after.men[3].n).toBe(0)
  expect(attack.after.men[7].p).toBe(5)

  expect(excess.after.men[2].n).toBe(2)
  expect(returnL2.after.men[2]).toMatchObject({ n: 1, used: 2 })
  expect(returnL2.after.men[1]).toMatchObject({ n: 2, used: 0 })
  expect(noL1.after.men[2]).toMatchObject({ n: 2, used: 2 })
  expect(noL1.frames.some((f) => f.detail === 'recharge' && f.targets.includes(2))).toBe(false)
  expect(E.legal(noL1.after).some(use('HB1-HV:1'))).toBe(false)

  const stopped = E.step(E.step(start.before, start.action), { kind: 'decree' })
  expect(stopped.men[1]).toMatchObject({ n: 1, used: 4 })
  expect(stopped.men[2]).toMatchObject({ p: 1, n: 0 })
})

it('Cơ bản · Tướng rơi, chiêu Vực và Tiễn tướng có cửa dùng và phí riêng', () => {
  const lesson = chapters[0].lessons[7]
  expect(lesson).toMatchObject({ id: 'vuc', name: 'Tướng rơi, Vực và Trục xuất' })
  if (lesson.kind === 'guide') throw Error('Bài Tướng rơi cần thực hành trên sân')
  const [
    fall,
    letter,
    resetFromChasm,
    missed,
    verdict,
    gift,
    blocked,
    blockedGift,
    send,
    manualGift,
    restore,
  ] = prepare(lesson).rounds

  expect(fall.after).toMatchObject({ at: 0, phase: 'post', ask: '', reward: -1 })
  expect(fall.after.men[3]).toMatchObject({ p: 5, n: 3, f: true, r: 3 })
  expect(E.legal(fall.after)).toContainEqual(letter.action)
  expect(letter.after.men[3]).toMatchObject({ p: 5, n: 3, r: -1 })
  expect(E.legal(letter.after).some(use('TC-S:3'))).toBe(false)
  expect(resetFromChasm.after.men[3]).toMatchObject({ p: 0, n: 0, f: false })
  expect(resetFromChasm.after.seals[0]).toBe(2)
  expect(missed.before).toEqual(fall.after)
  expect(missed.after.men[3]).toMatchObject({ p: 5, n: 3, r: -1 })
  const afterQPasses = E.step(missed.after, { kind: 'pass' })
  expect(afterQPasses.at).toBe(0)
  expect(E.legal(afterQPasses).some(use('TC-S:3'))).toBe(false)

  const beforeLowForce = structuredClone(fall.before)
  beforeLowForce.men[3].n = 2
  Object.assign(beforeLowForce.men[2], { p: 5, f: true, known: true })
  const lowForce = E.step(beforeLowForce, fall.action)
  const bonus = E.step(E.step(lowForce, { kind: 'banish', i: 2 }), { kind: 'gift', i: 3 })
  const afterBonus = E.step(bonus, { kind: 'pass' })
  expect(afterBonus.men[3]).toMatchObject({ p: 5, n: 3, r: 2 })
  expect(E.legal(afterBonus).some(use('TC-S:3'))).toBe(false)

  expect(verdict.before.men[3]).toMatchObject({ p: 5, n: 3, r: -1 })
  const pending = E.step(verdict.before, verdict.action)
  expect(pending).toMatchObject({ ask: 'block', reward: 0 })
  expect(pending.men[3]).toMatchObject({ p: 6, n: 0 })
  expect([verdict.after.men[5].p, verdict.after.men[6].p]).toEqual([4, 4])
  expect(gift.before.ask).toBe('gift')
  expect(E.legal(gift.before).some((a) => a.i === 3)).toBe(false)
  expect(gift.after.men[0].n).toBe(3)

  expect(blocked.before).toEqual(verdict.before)
  expect(blocked.after).toMatchObject({ ask: 'gift', seals: [3, 2] })
  expect(blocked.after.men[3]).toMatchObject({ p: 6, n: 0 })
  expect([blocked.after.men[5].p, blocked.after.men[6].p]).toEqual([2, 2])
  expect(blockedGift.after.men[0].n).toBe(3)

  expect(send.before.men[2]).toMatchObject({ p: 5, n: 1 })
  expect(send.after).toMatchObject({ ask: 'gift', pending: null })
  expect(send.after.men[2]).toMatchObject({ p: 6, n: 0 })
  expect(manualGift.after.men[1].n).toBe(1)
  expect(restore.after.men[2]).toMatchObject({ p: 0, n: 0, f: false, known: true })
  expect(restore.after.men[1].n).toBe(1)
  expect(restore.after.seals[0]).toBe(2)
})

it('Bài 9 so phạm vi, quyền Bơi né, Trụ Bão và lúc hai hiệu ứng hết hạn', () => {
  const lesson = chapters[0].lessons[8]
  expect(lesson.id).toBe('san-va-thoi-tiet')
  expect(chapters.map((chapter) => chapter.lessons.length)).toEqual([9, 5])
  if (lesson.kind === 'guide') throw Error('Bài 9 cần thế thực hành')
  const [tide, swim, call, pull, gust, main, expire] = prepare(lesson).rounds

  expect(activeFields(tide.after)).toEqual([
    { id: 'flood', owner: 0, scope: 'own', expires: 5, spent: 0 },
  ])
  expect([terrainOf(tide.after, 0), terrainOf(tide.after, 1), weatherOf(tide.after)]).toEqual([
    'water',
    'clouds',
    'clear',
  ])
  expect(swim.before.pending?.code).toBe('LT-V:1')
  expect(swim.after.men[1]).toMatchObject({ p: 2, n: 1, f: false, swam: true })
  expect(activeFields(swim.after)[0].spent).toBe(1 << 1)
  expect(E.step(swim.before, { kind: 'allow' }).men[1]).toMatchObject({ p: 3, f: true })

  expect(stormOf(call.after)).toMatchObject({ owner: 0, remaining: 3 })
  expect(activeFields(call.after)).toHaveLength(0)
  expect(stormOf(pull.after)?.remaining).toBe(2)
  expect([terrainOf(pull.after, 0), terrainOf(pull.after, 1)]).toEqual(['water', 'clouds'])
  expect(new Set(gust.frames.find((f) => f.fx === 'storm')?.targets)).toEqual(
    new Set([3, 4, 5, 6, 7]),
  )
  expect(gust.after.men.map(({ p }) => p)).toEqual([0, 1, 2, 2, 1, 2, 2, 2])
  expect(stormOf(gust.after)?.remaining).toBe(1)
  expect(terrainOf(main.after, 0)).toBe('water')
  expect(expire.frames.some((f) => f.fx === 'storm')).toBe(true)
  expect([terrainOf(expire.after, 0), terrainOf(expire.after, 1), weatherOf(expire.after)]).toEqual(
    ['clouds', 'clouds', 'clear'],
  )
})

import { afterEach, beforeEach, vi } from 'vitest'
import { createApp, nextTick, type App } from 'vue'
import { useProgress } from '../../src/features/learn/progress'
import { prefix } from '../../src/domain/storage'
import LessonRoom from '../../src/features/learn/LessonRoom.vue'
let app: App | undefined
beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = '<div id="app"></div>'
  vi.useFakeTimers()
})
afterEach(() => {
  app?.unmount()
  app = undefined
  vi.clearAllTimers()
  vi.useRealTimers()
  document.body.replaceChildren()
})
const q = (s: string) => document.querySelector<HTMLElement>(s)
async function click(s: string) {
  const el = q(s)
  if (!el) throw Error(s + ' · ' + q('.study-console')?.textContent)
  el.click()
  await nextTick()
}
function mount(id: string, initialMode: 'practice' | 'watch') {
  const lesson = exercises.find((x) => x.id === id)!
  const progress = useProgress()
  app = createApp(LessonRoom, {
    lesson,
    number: chapters.find((c) => c.lessons.includes(lesson))!.lessons.indexOf(lesson) + 1,
    hasNext: true,
    progress,
    initialMode,
  })
  app.mount('#app')
  return { lesson, progress }
}
const lane = (i: number) => '[data-lane="' + i + '"] .dv-road'
async function prepareOpening() {
  expect(q('.dv-arena')).toBeNull()
  await click('.study-lock')
  expect(document.querySelectorAll('.reveal-id')).toHaveLength(8)
  await click('.deal-sides')
  await click('[aria-label="Nhân Vương · Xanh nhạt"]')
  await click('.study-deploy')
}
it('Học mẫu cho phép lùi, dừng và phát hết bài, không cấp điểm tự tập', async () => {
  const { progress } = mount('ho-gia', 'watch')
  await click('.study-beat')
  expect(q('.study-note')?.textContent).toContain('Vương Lệnh')
  await click('.study-prev')
  expect(q('.study-note')?.textContent).toContain('Bá Vương còn ẩn')
  await click('.study-go')
  await click('.study-go')
  await vi.advanceTimersByTimeAsync(25000)
  expect(progress.log.value.records['ho-gia'].seen).toBe(false)
  await click('.study-go')
  await vi.runAllTimersAsync()
  expect(progress.log.value.records['ho-gia']).toMatchObject({ practiced: 0, seen: true })
  expect(q('.study-line')?.textContent).toContain('Đã xem hết')
})
it('Xem mẫu Chốt đội đi qua phần chuẩn bị rồi phát hết trên sân', async () => {
  const { progress } = mount('chot-doi', 'watch')
  await click('.opening-play')
  expect(q('.opening-steps [aria-current=step]')?.textContent?.trim()).toBe('Chốt đội')
  await vi.advanceTimersByTimeAsync(2200)
  expect(q('.opening-steps [aria-current=step]')?.textContent?.trim()).toBe('Bốc phe')
  await click('.opening-play')
  await vi.advanceTimersByTimeAsync(6000)
  expect(q('.opening-steps [aria-current=step]')?.textContent?.trim()).toBe('Bốc phe')
  await click('.opening-play')
  await vi.runAllTimersAsync()
  expect(q('.lesson-opening')).toBeNull()
  expect(q('.study-line')?.textContent).toContain('Đã xem hết')
  expect(progress.log.value.records['chot-doi']).toMatchObject({ practiced: 0, seen: true })
})
it('Sai cầu không đi nước, chọn đúng rồi mở lại đúng bước', async () => {
  mount('chot-doi', 'practice')
  await prepareOpening()
  await click(lane(3))
  await click('.tray-commit')
  expect(q('.mistake')).not.toBeNull()
  await click(lane(0))
  await click('.tray-commit')
  await vi.runAllTimersAsync()
  app!.unmount()
  const { progress } = mount('chot-doi', 'practice')
  expect(q('.study-line')?.textContent).toContain('2/2')
  expect(progress.log.value.records['chot-doi'].practiced).toBe(1)
})
it('Bài 3 so hai ô đáp và phân biệt lượt kế với phe nhận lệnh', async () => {
  localStorage.setItem(
    prefix + 'learn.v1',
    JSON.stringify({ records: { 'nuoc-dau': { seen: true, practiced: 3, watchStep: 2 } } }),
  )
  const { progress } = mount('nuoc-dau', 'practice')
  expect(q('.study-line')?.textContent).toContain('1/17')
  for (const [position, color, command] of [
    ['Ô 1', 'Xanh nhạt', 'Đẩy P · Xanh nhạt'],
    ['Ô 2', 'Xanh dương', 'Đẩy Q · Xanh dương'],
  ]) {
    await click('.dv-step.study-glow.has-step')
    expect(q('.field-confirm .tray-outcome')?.textContent).toContain(
      position + ' · ' + color + ' · Lệnh kế ' + command.slice('Đẩy '.length),
    )
    await click('.tray-commit.study-glow')
    await vi.runAllTimersAsync()
    expect(q('.study-note small')?.textContent).toBe('Lượt kế Q · ' + command)
    await click('.study-go')
  }
  expect(progress.log.value.records['nuoc-dau']).toMatchObject({ practiced: 2, lessonVersion: 2 })
})

it('Nâng cao · tự tập chấp nhận màu Q khác nước xem mẫu', async () => {
  localStorage.setItem(
    prefix + 'learn.v1',
    JSON.stringify({ records: { 'day-mep-chon-mau': { practiced: 5 } } }),
  )
  const { progress } = mount('day-mep-chon-mau', 'practice')
  expect(q('.study-line')?.textContent).toContain('6/8')
  expect(
    Array.from(document.querySelectorAll<HTMLElement>('[data-lane].lesson-lane')).map(
      (el) => el.dataset.lane,
    ),
  ).toEqual(['4', '5', '6'])
  await click(lane(6) + ' .dv-step.has-step')
  await click('.tray-commit')
  await vi.runAllTimersAsync()
  expect(q(lane(6))?.getAttribute('aria-label')).toContain('Mép 4')
  expect(q('.study-note small')?.textContent).toBe('Lượt kế Q · Đẩy P · Xanh dương')
  expect(q('.mistake')).toBeNull()
  expect(progress.log.value.records['day-mep-chon-mau'].practiced).toBe(6)
  await click('.study-go')
  expect(q(lane(6))?.getAttribute('aria-label')).toContain('Ô 3')
  expect(q('.tray-pass.study-glow')?.textContent).toContain('Cho qua')
})

it('Bài 9 cho bấm Bơi né và xem huy hiệu, bảng báo bão và hồ sơ Trụ Bão', async () => {
  localStorage.setItem(
    prefix + 'learn.v1',
    JSON.stringify({ records: { 'san-va-thoi-tiet': { practiced: 1 } } }),
  )
  const { progress } = mount('san-va-thoi-tiet', 'practice')
  expect(q('.weather-notice')).toBeNull()
  await click('.dv-local .terrain-badge')
  expect(q('dialog[open] .field-effects-panel')?.textContent).toContain('Triều Dâng')
  expect(q('dialog[open] .field-effects-panel')?.textContent).toContain('Đến hết lượt 4')
  await click('dialog[open] .modal-close')
  await click('.dv-bot .terrain-badge')
  expect(q('dialog[open] .field-effects-panel')?.textContent).toContain('Sân này chưa có hiệu ứng.')
  await click('dialog[open] .modal-close')
  await click('.tray-pass')
  expect(q('.mistake')).not.toBeNull()
  await click('.tray-swim.study-glow[aria-label="Bơi né · P · Xanh nhạt"]')
  expect(q('.swim-wake')).not.toBeNull()
  await vi.runAllTimersAsync()
  expect(progress.log.value.records['san-va-thoi-tiet'].practiced).toBe(2)
  expect(q(lane(1))?.getAttribute('aria-label')).toContain('Ô 2')
  expect(q(lane(1))?.getAttribute('aria-label')).toContain('Vừa Bơi né')

  await click('.study-go')
  expect(q('.storm-backdrop')).toBeNull()
  await click(lane(0))
  await click('.quick-rune.study-glow')
  await click('.skill-preview-use.study-glow')
  await click('.tray-commit.study-glow')
  await vi.advanceTimersByTimeAsync(3000)
  expect(q('.storm-backdrop')).not.toBeNull()
  expect(q('.weather-notice[data-weather="storm"]')?.textContent).toContain('Thời tiết thay đổi')
  await vi.runAllTimersAsync()
  await click('.world-badge[data-weather="storm"]')
  expect(q('dialog[open] .weather-panel')?.textContent).toContain('Phe P gọi · Còn 3 nhịp')
  await click('dialog[open] .modal-close')
  await click('[data-lane="1"] .dv-unit')
  await click('dialog[open] .passive-toggle')
  expect(q('dialog[open] .passive-panel')?.textContent).toContain('Quân này giữ nguyên ô')
})

for (const l of exercises)
  it(
    'Thực hành trên sân · ' + l.id,
    async () => {
      const keys = ['duel.v1', 'desk', 'teams.v1']
      keys.forEach((k) => localStorage.setItem(prefix + k, 'unchanged'))
      const { progress } = mount(l.id, 'practice')
      const { rounds } = prepare(l)
      if (l.id === 'chot-doi') await prepareOpening()
      for (const [index, r] of rounds.entries()) {
        const a = r.action
        if (index) await click('.study-go')
        if (a.kind === 'pass' || a.kind === 'allow') await click('.tray-pass.study-glow')
        else if (a.kind === 'swim') await click('.tray-swim.study-glow')
        else {
          if (a.kind === 'move')
            await click(
              r.playMove
                ? lane(a.i) + ' .dv-step.has-step'
                : '.edge-drop.study-glow,.dv-step.study-glow.has-step',
            )
          else if (a.kind === 'decree') await click('.tray-stop.study-glow')
          else {
            await click(lane(r.source!))
            if (a.kind === 'cast') {
              await click('.quick-rune.study-glow')
              await click('.skill-preview-use.study-glow')
              if (!q('.field-confirm')) for (const i of a.a) await click(lane(i))
              if (a.distance && !q('.tray-commit.study-glow')) await click('.distance.study-glow')
            } else if (a.kind === 'reset' || a.kind === 'banish')
              await click('.piece-rites .study-glow')
            else if (a.kind === 'promote') {
              await click('.piece-tv.study-glow')
              await click('.sky-map .study-glow')
            }
          }
          await click(
            a.kind === 'promote'
              ? '.sky-commit .study-glow'
              : r.playMove
                ? '.tray-commit'
                : '.tray-commit.study-glow',
          )
        }
        await vi.runAllTimersAsync()
        expect(progress.log.value.records[l.id].practiced).toBe(index + 1)
      }
      expect(q('.study-line')?.textContent).toContain('Đã thực hành')
      for (const k of keys) expect(localStorage.getItem(prefix + k)).toBe('unchanged')
    },
    15000,
  )

import RulesView from '../../src/views/RulesView.vue'
import { linkedLesson, go } from '../../src/domain/navigation'
it.each([
  ['Sân và Lộ ở L0', 'mau-lenh', 'Chiêu Sân và Lộ', 4, 10],
  ['Hồi chiêu theo mốc Lực', 'mat-dich', 'Lực và hồi chiêu', 5, 17],
  ['Vương Uy (VU)', 'ho-gia', 'Vương Lệnh và Vương Uy', 6, 14],
  ['Thăng Vị (TV)', 'ket-tran', 'Thăng Vị và Thoái Vị', 7, 12],
  ['Thăng Vị (TV)', 'doi-nhanh', 'Thoái Vị rồi đổi nhánh', 2, 9],
  ['Rơi, Vực và trục xuất', 'vuc', 'Tướng rơi, Vực và Trục xuất', 8, 11],
] as const)(
  'Tra luật %s mở đúng bài và bắt đầu lại tiến độ của nội dung cũ',
  async (topic, id, name, number, size) => {
    localStorage.setItem(
      prefix + 'learn.v1',
      JSON.stringify({
        records: {
          [id]: { seen: true, practiced: 2, watchStep: 1 },
          'nuoc-dau': { seen: true, practiced: 2, watchStep: 0, lessonVersion: 2 },
        },
      }),
    )
    app = createApp(RulesView)
    app.mount('#app')
    const tab = Array.from(document.querySelectorAll<HTMLButtonElement>('.law-index button')).find(
      (button) => button.querySelector('span')?.textContent === topic,
    )!
    tab.click()
    await nextTick()
    await click('[data-lesson="' + id + '"]')
    expect(linkedLesson()).toBe(id)
    app.unmount()
    app = createApp(LearnView)
    app.mount('#app')
    expect(q('.study-title')?.textContent).toContain('Bài ' + number)
    expect(q('.study-title strong')?.textContent).toBe(name)
    expect(q('.study-line')?.textContent).toContain('1/' + size)
    const { records } = useProgress().log.value
    expect(records[id]).toMatchObject({ seen: false, practiced: 0, lessonVersion: 2 })
    expect(records['nuoc-dau']).toMatchObject({ seen: true, practiced: 2 })
    go('home')
  },
)

it('Bài Nhận diện sân chỉ từng vị trí trên thế cờ cố định và lưu mục đang xem', async () => {
  localStorage.setItem(prefix + 'duel.v1', 'unchanged')
  localStorage.setItem(
    prefix + 'learn.v1',
    JSON.stringify({
      last: 'mo-man',
      records: { 'mo-man': { seen: true, practiced: 3, watchStep: 2 } },
    }),
  )
  go('learn')
  app = createApp(LearnView)
  app.mount('#app')
  expect(q('.study-banner h2')?.textContent).toBe('Nhận diện sân Vân Hải')
  expect(q('.study-banner .onink')).toBeNull()
  await click('.study-banner .accent')
  expect(linkedLesson()).toBe('mo-man')
  expect(document.querySelectorAll('.dv-roads[inert]')).toHaveLength(2)
  expect(q('.dv-chasm[inert]')).not.toBeNull()
  expect(q('.tray-pass,.has-step,.field-pop,.court-readout')).toBeNull()
  const spots = [
    ['Hai phe P và Q', '.dv-teamlabel.study-glow', 2],
    ['Cầu và các ô', '[data-lane="6"] .dv-step.study-glow:not(.dv-here)', 2],
    ['Vực', '.dv-chasm.study-glow', 1],
    ['Trục xuất', '[data-lane="3"].in-exile .dv-out.study-glow', 1],
    ['Vua và Tướng', '.dv-local .dv-here.study-glow', 2],
    ['Quân ẩn và quân lộ', '.dv-bot .dv-here.study-glow', 2],
    ['Đèn Lực', '[data-lane="6"].lesson-power .pips .on', 2],
    ['Hàng Ấn của phe', '.dv-local .dv-seal.study-glow[aria-label="2 Ấn"]', 1],
    ['Huy hiệu loại sân', '.terrain-badge.study-glow[data-terrain="clouds"]', 2],
    ['Thế giới', '.world-badge.study-glow[data-weather="clear"]', 1],
  ] as const
  const position = () =>
    [...document.querySelectorAll('.dv-here,.dv-out')].map((piece) => [
      piece.closest('[data-lane]')?.getAttribute('data-lane'),
      piece.textContent,
    ])
  const startingPosition = position()
  for (const [i, [title, selector, count]] of spots.entries()) {
    if (i) await click('.board-guide .study-go')
    expect(q('.board-guide-copy strong')?.textContent).toBe(title)
    expect(document.querySelectorAll(selector)).toHaveLength(count)
    expect(position()).toEqual(startingPosition)
    if (title === 'Trục xuất') {
      expect(q(selector)?.textContent?.trim()).toBe('Trục xuất')
      expect(q('.at-rift .dv-out')?.textContent?.trim()).toBe('Vực')
      expect(q('.at-rift .study-glow')).toBeNull()
    }
    if (i === 2) {
      app.unmount()
      app = createApp(LearnView)
      app.mount('#app')
      expect(q('.board-guide-copy strong')?.textContent).toBe('Vực')
    }
    if (title === 'Huy hiệu loại sân') {
      for (const side of [0, 1]) {
        const badge = '[data-phe="' + side + '"] .terrain-badge'
        expect(q(badge)?.closest('[inert]')).toBeNull()
        await click(badge)
        expect(q('dialog[open] .mbar')?.textContent).toContain('Phe ' + ['P', 'Q'][side])
        expect(q('dialog[open] .field-effects-panel')?.textContent).toContain(
          'Sân này chưa có hiệu ứng.',
        )
        await click('dialog[open] .modal-close')
      }
    }
    if (title === 'Thế giới') {
      expect(q('.weather-notice[data-weather="clear"]')).not.toBeNull()
      await click('.world-badge.study-glow')
      expect(q('dialog[open] .weather-panel')?.textContent).toContain('Toàn sân')
      await click('dialog[open] .modal-close')
    }
  }
  await click('.board-guide [aria-label="Mục trước"]')
  expect(q('.board-guide-copy strong')?.textContent).toBe('Huy hiệu loại sân')
  expect(useProgress().log.value.records['mo-man'].guideStep).toBe(spots.length - 2)
  await click('.board-guide .study-go')
  await click('.board-guide .study-go')
  expect(linkedLesson()).toBe('nuoc-dau')
  expect(useProgress().log.value.records['mo-man'].guideStep).toBe(spots.length)
  expect(localStorage.getItem(prefix + 'duel.v1')).toBe('unchanged')
  go('home')
})

it('Bản đã xem hết bài 2 mở mục Trục xuất mới và lưu tiến độ theo bản mới', async () => {
  localStorage.setItem(
    prefix + 'learn.v1',
    JSON.stringify({ last: 'mo-man', records: { 'mo-man': { guideStep: 7 } } }),
  )
  go('learn', false, 'mo-man')
  app = createApp(LearnView)
  app.mount('#app')
  expect(q('.board-guide-copy strong')?.textContent).toBe('Trục xuất')
  await click('.board-guide .study-go')
  expect(q('.board-guide-copy strong')?.textContent).toBe('Vua và Tướng')
  expect(useProgress().log.value.records['mo-man']).toMatchObject({ guideStep: 4, guideVersion: 3 })
  go('home')
})

it.each([
  [2, 'Vực'],
  [7, 'Hàng Ấn của phe'],
  [8, 'Huy hiệu loại sân'],
])('Bài 2 tiếp tục đúng mục từ bản 2 ở mốc %s', (guideStep, title) => {
  localStorage.setItem(
    prefix + 'learn.v1',
    JSON.stringify({ records: { 'mo-man': { guideStep, guideVersion: 2 } } }),
  )
  go('learn', false, 'mo-man')
  app = createApp(LearnView)
  app.mount('#app')
  expect(q('.board-guide-copy strong')?.textContent).toBe(title)
  expect(useProgress().log.value.records['mo-man']).toMatchObject({ guideStep, guideVersion: 3 })
  go('home')
})

it('Tra luật mở đúng bài trên sân, liên kết có thể dùng lại và quay về lộ trình', async () => {
  app = createApp(RulesView)
  app.mount('#app')
  const chapters = Array.from(document.querySelectorAll<HTMLButtonElement>('.law-index button'))
  const demos: string[] = []
  let guard: HTMLButtonElement | undefined
  for (const tab of chapters) {
    tab.click()
    await nextTick()
    expect(document.querySelectorAll('#rulelist article')).toHaveLength(1)
    expect(q('#rulelist h2')?.textContent).toContain(tab.querySelector('span')!.textContent)
    for (const link of document.querySelectorAll<HTMLElement>('[data-lesson]')) {
      demos.push(link.dataset.lesson!)
      if (link.dataset.lesson === 'ket-tran') guard = tab
    }
  }
  expect(demos.length).toBeGreaterThanOrEqual(20)
  expect(demos.filter((id) => id === 'san-va-thoi-tiet')).toHaveLength(2)
  for (const id of demos) expect(course.some((l) => l.id === id)).toBe(true)
  guard!.click()
  await nextTick()
  await click('[data-lesson="ket-tran"]')
  expect(linkedLesson()).toBe('ket-tran')
  app.unmount()
  app = createApp(LearnView)
  app.mount('#app')
  await nextTick()
  expect(q('.study-title')?.textContent).toContain('Thăng Vị và Thoái Vị')
  expect(q('.study-note')?.textContent).toContain('Vẽ lại')
  await click('[aria-label="Về lộ trình"]')
  expect(linkedLesson()).toBe('')
  const field = q('.study-index input') as HTMLInputElement
  field.value = 'Quy Nguyen hay Thoai Vi'
  field.dispatchEvent(new Event('input'))
  await nextTick()
  expect(q('.study-list')?.textContent).toContain('Quy Nguyên hay Thoái Vị?')
  expect(q('.study-list .study-n')?.textContent?.trim()).toBe('1')
  go('home')
})

it('Học chơi · chọn và căn giữa hai chương, giữ đúng ô khi đổi bài', async () => {
  app = createApp(LearnView)
  app.mount('#app')
  await nextTick()
  const rail = q('.study-chapters')!
  const buttons = Array.from(rail.querySelectorAll('button'))
  expect(buttons.map((button) => button.querySelector('strong')?.textContent)).toEqual([
    'Cơ bản',
    'Nâng cao',
  ])
  // Model the phone viewport with equal inset space at the two ends.
  const width = 338,
    tile = 264,
    pitch = tile + 6
  Object.defineProperties(rail, {
    clientWidth: { value: width },
    scrollWidth: { value: width + (buttons.length - 1) * pitch },
  })
  vi.spyOn(rail, 'getBoundingClientRect').mockImplementation(() => new DOMRect(11, 0, width, 60))
  buttons.forEach((button, i) => {
    Object.defineProperty(button, 'offsetWidth', { value: tile })
    vi.spyOn(button, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(11 + (width - tile) / 2 + i * pitch - rail.scrollLeft, 0, tile, 60),
    )
  })
  for (const i of [1, 0]) {
    buttons[i].click()
    await nextTick()
    expect(rail.scrollLeft).toBe(i * pitch)
    expect(q('.study-chapters button[aria-pressed=true]')).toBe(buttons[i])
    const lessons = chapters[i].lessons
    expect(document.querySelectorAll('.quest-line article')).toHaveLength(lessons.length)
    await click('.quest-line article:last-child .study-open')
    expect(q('.study-banner h2')?.textContent).toBe(lessons.at(-1)!.name)
    expect(q('.study-marked .study-label strong')?.textContent).toBe(lessons.at(-1)!.name)
    expect(q('.study-marked .study-train')?.textContent).toContain('Tự tập')
  }
})

it('Học chơi · số bài bắt đầu lại ở Nâng cao và đường dẫn chương cũ về lộ trình', async () => {
  localStorage.setItem(
    prefix + 'learn.v1',
    JSON.stringify({
      last: 'hoi-trieu',
      records: {
        'ket-tran': { seen: false, practiced: 2, watchStep: 11, lessonVersion: 2 },
        'quy-nguyen-hay-thoai-vi': { seen: false, practiced: 0, watchStep: 7 },
        'doi-nhanh': { seen: false, practiced: 0, watchStep: 8, lessonVersion: 2 },
        'day-mep-chon-mau': { seen: false, practiced: 0, watchStep: 7 },
        'bo-quan-quanh-cu-chinh': { seen: false, practiced: 0, watchStep: 8 },
        'hoi-chieu-vo-tan': { seen: false, practiced: 0, watchStep: 9 },
        vuc: { seen: false, practiced: 1, watchStep: 10, lessonVersion: 2 },
        roi: { seen: true, practiced: 2, watchStep: 0 },
        'hoi-trieu': { seen: true, practiced: 1, watchStep: 0 },
      },
    }),
  )
  go('learn', false, 'hoi-trieu')
  app = createApp(LearnView)
  app.mount('#app')
  await nextTick()
  expect(linkedLesson()).toBe('')
  expect(q('.study-heading')?.textContent).toContain('Hành trình luyện cờ')
  go('learn', false, 'roi')
  await nextTick()
  expect(linkedLesson()).toBe('')
  const search = q('.study-index input') as HTMLInputElement
  search.value = 'Kéo Thợ lặn'
  search.dispatchEvent(new Event('input'))
  await nextTick()
  expect(q('.study-list .empty')).not.toBeNull()
  expect(useProgress().log.value.records['vuc'].practiced).toBe(1)
  expect(useProgress().log.value.records['roi']).toBeUndefined()
  await click('.study-list .empty button')

  async function finishAndContinue(label = 'Bài tiếp') {
    for (let i = 0; i < 64 && q('.study-beat'); i++) await click('.study-beat')
    expect(q('.study-line strong')?.textContent).toBe('Đã xem hết')
    const button = '.study-controls button:last-child'
    expect(q(button)?.textContent?.trim()).toBe(label)
    await click(button)
  }

  go('learn', false, 'ket-tran')
  await nextTick()
  await finishAndContinue()
  expect(linkedLesson()).toBe('vuc')
  expect(q('.study-title span')?.textContent).toContain('Bài 8 ·')
  await finishAndContinue()
  expect(linkedLesson()).toBe('san-va-thoi-tiet')
  expect(q('.study-title span')?.textContent).toContain('Bài 9 ·')
  await finishAndContinue()
  expect(linkedLesson()).toBe('quy-nguyen-hay-thoai-vi')
  expect(q('.study-title span')?.textContent).toContain('Bài 1 ·')
  await finishAndContinue()
  expect(linkedLesson()).toBe('doi-nhanh')
  expect(q('.study-title span')?.textContent).toContain('Bài 2 ·')
  await finishAndContinue()
  expect(linkedLesson()).toBe('day-mep-chon-mau')
  expect(q('.study-title span')?.textContent).toContain('Bài 3 ·')
  await finishAndContinue()
  expect(linkedLesson()).toBe('bo-quan-quanh-cu-chinh')
  expect(q('.study-title span')?.textContent).toContain('Bài 4 ·')
  await finishAndContinue()
  expect(linkedLesson()).toBe('hoi-chieu-vo-tan')
  expect(q('.study-title span')?.textContent).toContain('Bài 5 ·')
  await finishAndContinue('Lộ trình')
  expect(linkedLesson()).toBe('')
  expect(q('.study-chapters button[aria-pressed=true] strong')?.textContent).toBe('Nâng cao')
  expect(document.querySelectorAll('.quest-line article')).toHaveLength(5)
  go('home')
})
