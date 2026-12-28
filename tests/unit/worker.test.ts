import { expect, it } from 'vitest'
import { createBotHandler, type ThinkRequest } from '../../src/features/duel/bot'
import { engine, initial } from '../../studio/scenarios'
import sets from '../../src/data/catalog.json'

it('Worker chỉ được khởi tạo khi đã nhận bộ quân', () => {
  const respond = createBotHandler()
  expect(() =>
    respond({
      id: 1,
      view: engine.visible(initial(), 1),
      profile: 'LT',
      difficulty: 'hard',
      effort: 0.3,
    }),
  ).toThrow(/bộ quân/)
})
it('Worker giữ bộ quân giữa các lượt, trả đúng mã yêu cầu và nước hợp lệ', () => {
  const respond = createBotHandler()
  const s = initial('XP', 'LT')
  const request: ThinkRequest = {
    id: 8,
    view: engine.visible(s, 1),
    profile: 'LT',
    difficulty: 'hard',
    effort: 0.32,
  }
  expect(request.view.men.slice(0, 4).every((m) => m.id === null)).toBe(true)
  const before = structuredClone(request.view)
  for (const id of [8, 11]) {
    const reply = respond(structuredClone({ ...request, id, sets: id === 8 ? sets : undefined }))
    expect(reply.id).toBe(id)
    expect(engine.legal(s).map((a) => engine.actionKey(a))).toContain(
      engine.actionKey(reply.action),
    )
  }
  expect(request.view).toEqual(before)
})
