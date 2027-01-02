// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createApp, defineComponent, ref } from 'vue'
import { scenario } from '../../studio/scenarios'
import { E, type Match } from '../../src/features/duel/match'
import { restoreMatch, useMatch } from '../../src/features/duel/useMatch'
import { store } from '../../src/domain/storage'
import { addReplays } from '../../src/features/replay/vault'
import {
  captureBeat,
  decodeReplays,
  displayBoard,
  encodeReplays,
  outdatedReplay,
  outdatedReplayText,
  type ReplayArchive,
} from '../../src/features/replay/format'
import { raiseField, terrainOf } from '../../src/core/fieldEffects'
import { localReplay, recoverReplay } from '../../src/features/replay/fromMatch'
import { RULES_REVISION } from '../../src/core/skills/types'

vi.mock('../../src/features/replay/vault', () => ({ addReplays: vi.fn(async () => []) }))
let unmount: () => void = () => {}
function mount(match: Match) {
  let controller!: ReturnType<typeof useMatch>
  const app = createApp(
    defineComponent({
      setup() {
        controller = useMatch(match, ref<HTMLElement>())
        return () => null
      },
    }),
  )
  app.mount(document.createElement('div'))
  unmount = () => app.unmount()
  return controller
}
function finishing(): Match {
  const s = scenario('seal', 'XP', 'LT')
  s.seals[1] = 0
  s.ult = [true, false]
  return { bot: 'LT', difficulty: 'normal', me: 0, s, history: [] }
}
beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
})
afterEach(() => {
  unmount()
  unmount = () => {}
  vi.useRealTimers()
})

it('Đấu máy lưu ván kết liễu trước hoạt ảnh, dùng cùng ID khi tải lại và giữ Vương Uy hai phe', () => {
  const match = finishing()
  const game = mount(match)
  expect(addReplays).not.toHaveBeenCalled()
  expect(localReplay(match)).toBeUndefined()
  const action = game.choices.value[0]
  expect(E.step(match.s, action).won).toBe(0)
  game.play(action)
  expect(match.s.won).toBe(-1)
  expect(match.playing).toEqual(action)
  const replay = vi.mocked(addReplays).mock.calls[0][0][0] as ReplayArchive
  expect(replay.mode).toBe('bot')
  expect(replay.partial).toBe(true)
  expect(replay.lineup).toEqual(match.s.men.map((m) => m.id))
  expect(displayBoard(replay.beats.at(-1)!.board, replay).ult).toEqual([true, false])
  expect(replay.beats.at(-1)?.board.won).toBe(0)
  expect(decodeReplays(encodeReplays([replay]))[0]).toEqual(replay)
  unmount()
  mount(restoreMatch()!)
  expect(vi.mocked(addReplays).mock.calls[1][0][0].id).toBe(replay.id)
})

it('Khu xem lại không nhận ván chưa kết thúc, tệp sai và dữ liệu ngoài định dạng', () => {
  const match = finishing()
  match.replayId = '1'.repeat(32)
  store('duel.v1', match)
  expect(localReplay(restoreMatch()!)).toBeUndefined()
  match.s = { ...match.s, won: 2 }
  const replay = localReplay(match)!
  const valid = JSON.parse(encodeReplays([replay]))
  valid.replays[0].token = 'not part of a replay'
  valid.replays[0].beats[0].board.starts = { private: 1 }
  const copy = decodeReplays(JSON.stringify(valid))[0]
  expect(copy).toEqual(replay)
  for (const cmd of [8, 9]) {
    valid.replays[0].beats[0].board.cmd = cmd
    expect(() => decodeReplays(JSON.stringify(valid))).toThrow()
  }
  valid.replays[0].beats[0].board.cmd = replay.beats[0].board.cmd
  valid.replays[0].beats.at(-1).board.won = -1
  expect(() => decodeReplays(JSON.stringify(valid))).toThrow()
  expect(() => decodeReplays('<html>')).toThrow()
})

it.each([undefined, RULES_REVISION - 1])(
  'Replay mốc %s chỉ nhập mục lục và không mở sân',
  (revision) => {
    const match = finishing()
    match.replayId = '3'.repeat(32)
    match.s.won = 0
    const replay = localReplay(match)!
    const old = { ...replay, rulesRevision: revision }
    const board = { ...replay.beats[0].board, lanes: [['mã luật đã xóa']] }
    const text = JSON.stringify({
      format: 'tien-vua/replay-1',
      replays: [{ ...old, beats: [{ board }] }],
    })
    expect(() => decodeReplays(text)).toThrow(outdatedReplayText)
    const [entry] = decodeReplays(text, true)
    expect(outdatedReplay(entry)).toBe(true)
    expect(entry).toMatchObject({ id: replay.id, won: 0, turn: 1, seals: [3, 0] })
    expect(entry).not.toHaveProperty('beats')
    expect(() => displayBoard(replay.beats[0].board, old as ReplayArchive)).toThrow(
      outdatedReplayText,
    )
    expect(() => encodeReplays([old as ReplayArchive])).toThrow(outdatedReplayText)
  },
)

it('Tàng Ảnh Các giữ loại sân theo từng nhịp và kiểm phạm vi của hiệu ứng', () => {
  const match = finishing()
  const start = captureBeat(match.s, 'Cầu Mây')
  raiseField(match.s, 'flood', 1, 'opponent', 2)
  const flooded = captureBeat(match.s, 'P bơi né', 'swim', 0, [0])
  match.s.won = 1
  match.replayId = '2'.repeat(32)
  const replay = localReplay(match)!
  replay.beats = [start, flooded, ...replay.beats]
  const [decoded] = decodeReplays(encodeReplays([replay]))
  const beat = displayBoard(decoded.beats[1].board, decoded)
  expect(decoded.beats[0].board.fields).toBeUndefined()
  expect(decoded.beats[1].fx).toBe('swim')
  expect(terrainOf(beat, 0)).toBe('water')
  expect(terrainOf(beat, 1)).toBe('clouds')
  const malformed = JSON.parse(encodeReplays([replay]))
  malformed.replays[0].beats[1].board.fields[0].scope = 'unverified'
  expect(() => decodeReplays(JSON.stringify(malformed))).toThrow()
})

it('Mở thẳng kho sau khi đóng giữa hoạt ảnh kết quả vẫn khôi phục đúng replay', async () => {
  const match = finishing()
  const game = mount(match)
  game.play(game.choices.value[0])
  const saved = restoreMatch()!
  expect(saved.s.won).toBe(-1)
  vi.clearAllMocks()
  await recoverReplay(saved)
  expect(addReplays).toHaveBeenCalledOnce()
  expect((vi.mocked(addReplays).mock.calls[0][0][0] as ReplayArchive).beats.at(-1)?.board.won).toBe(
    0,
  )
  expect(restoreMatch()).toEqual(saved)
})
