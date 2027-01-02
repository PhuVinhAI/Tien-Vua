import { readFileSync } from 'node:fs'
import { it, expect, afterEach } from 'vitest'
import { api } from '../../server/api'
import { localDatabase } from '../../server/local'
import { rules, apply, create, present } from '../../server/game'
import { faces, type Command, type Reply, type RoomView } from '../../src/features/pvp/protocol'
import catalog from '../../src/data/catalog.json'
import { scenario } from '../../studio/scenarios'
import { stormDrawText } from '../../src/core/weather'
import { decodeReplays, displayBoard, encodeReplays } from '../../src/features/replay/format'
import { RULES_REVISION } from '../../src/core/skills/types'
const [xp, lt, tc] = catalog.map((x) => x.members.map((m) => m.id))
const hues = [1, 3, 2, 0]
const dbs: ReturnType<typeof localDatabase>[] = []
afterEach(() => {
  for (const { db } of dbs.splice(0)) db.close()
})
function table(ctx = localDatabase()) {
  dbs.push(ctx)
  return async function send(
    who: number,
    c: Command,
    r?: RoomView,
    custom?: Record<string, unknown>,
  ): Promise<Reply> {
    const packet = {
      code: c.op === 'join' ? (r?.playCode ?? r?.code) : r?.code,
      rev: r?.rev ?? 0,
      since: r?.battle?.events.at(-1)?.id ?? 0,
      round: r?.round,
      token: String(who).repeat(64),
      ...c,
      ...custom,
    }
    const response = await api(
      new Request('http://localhost/api/pvp', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(packet),
      }),
      ctx.adapter,
    )
    const text = await response.text()
    expect(response.status).toBe(200)
    expect(text).not.toContain(packet.token)
    return JSON.parse(text)
  }
}
it('Mã X chỉ để xem, không thể lấy ghế trống, dùng sai chế độ hoặc suy mã K từ mã X', async () => {
  const ctx = localDatabase()
  const send = table(ctx)
  const host = (await send(1, { op: 'create', name: 'Chủ' })).room!
  expect(host.code).toMatch(/^X[A-HJ-NP-Z2-9]{5}$/)
  expect(host.playCode).toMatch(/^K[A-HJ-NP-Z2-9]{5}$/)
  const fake = 'K' + host.code.slice(1)
  expect(host.playCode).not.toBe(fake)
  const watch = await send(3, { op: 'watch' }, host, { rev: 0 })
  expect(watch.room?.seat).toBe(-1)
  expect(watch.room?.playCode).toBeUndefined()
  expect(JSON.stringify(watch)).not.toContain(host.playCode)
  expect(JSON.stringify(ctx.db.prepare('SELECT data FROM tv_rooms').get())).not.toContain(
    host.playCode,
  )
  const join = { op: 'join', name: 'Khách' } as const
  for (const code of [host.code, fake]) {
    expect((await send(3, join, host, { code })).gone).toBe(true)
    expect((await send(4, join, host, { code })).room).toBeUndefined()
  }
  expect(
    (await send(3, { op: 'watch' }, host, { rev: 0, code: host.playCode })).room,
  ).toBeUndefined()
  const locked = (await send(1, { op: 'team', ids: xp }, host)).room!
  expect(locked.playCode).toBe(host.playCode)
  expect(locked.seats).toHaveLength(1)
  const answers = await Promise.all([send(2, join, host), send(4, join, host)])
  expect(answers.filter((r) => r.gone)).toHaveLength(1)
  const winner = answers.findIndex((r) => r.room?.seat === 1)
  const second = answers[winner].room!
  expect(second.code).toBe(host.code)
  expect(second.playCode).toBeUndefined()
  const recovered = await send(winner === 0 ? 2 : 4, { op: 'read' }, host, {
    code: host.playCode,
    rev: 0,
  })
  expect(recovered.room?.code).toBe(host.code)
  expect(recovered.room?.seat).toBe(1)
  expect((await send(3, { op: 'read' }, host, { code: host.playCode })).gone).toBe(true)
  expect((await send(1, { op: 'read' }, host)).room?.playCode).toBeUndefined()
  expect((await send(1, { op: 'leave' }, second)).gone).toBe(true)
  expect(ctx.db.prepare('SELECT * FROM tv_room_keys').get()).toBeUndefined()
})
it('Phòng cũ kể cả mã bắt đầu bằng K chỉ cho phép xem và nối lại ghế cũ', async () => {
  const ctx = localDatabase()
  const send = table(ctx)
  const host = (await send(1, { op: 'create', name: 'A' })).room!
  ctx.db.exec('DELETE FROM tv_room_keys')
  const old = { ...host, code: 'KABC23', playCode: undefined }
  ctx.db.prepare('UPDATE tv_rooms SET code=? WHERE code=?').run(old.code, host.code)
  const join = { op: 'join', name: 'B' } as const
  expect((await send(3, join, old)).gone).toBe(true)
  expect((await send(3, { op: 'watch' }, old, { rev: 0 })).room?.seat).toBe(-1)
  const restored = (await send(1, { op: 'read' }, old, { rev: 0 })).room!
  expect(restored.playCode).toMatch(/^K/)
  expect(restored.playCode).not.toBe(old.code)
  expect((await send(3, join, old)).gone).toBe(true)
  const second = (await send(2, join, restored)).room!
  expect(second.code).toBe(old.code)
  expect((await send(2, { op: 'read' }, old, { rev: 0 })).room?.seat).toBe(1)
})
it('Đổi mã K nhiều lần vẫn giữ ghế chủ, đội chốt và mã X, thu hồi toàn bộ mã cũ', async () => {
  const ctx = localDatabase()
  const send = table(ctx)
  const start = (await send(1, { op: 'create', name: 'Chủ' })).room!
  // Simulate importing existing v61 data, including a second migration pass.
  ctx.db.exec(
    'INSERT INTO tv_invitations SELECT player_code,room_code,owner FROM tv_room_keys; DELETE FROM tv_room_keys',
  )
  const migrate = readFileSync('drizzle/0006_import_keys.sql', 'utf8')
  ctx.db.exec(migrate)
  const host = (await send(1, { op: 'team', ids: lt }, start)).room!
  expect(host.playCode).toBe(start.playCode)
  const observer = (await send(3, { op: 'watch' }, host, { rev: 0 })).room!
  for (const op of ['kick', 'rotate'] as const) {
    expect((await send(3, { op }, observer)).gone).toBe(true)
  }
  const next = (await send(1, { op: 'rotate' }, host)).room!
  const current = (await send(1, { op: 'rotate' }, next)).room!
  ctx.db.exec(migrate)
  expect(new Set([host.playCode, next.playCode, current.playCode]).size).toBe(3)
  expect(current.code).toBe(host.code)
  expect(current.ids).toEqual(lt)
  expect((await send(1, { op: 'read' }, host)).room?.playCode).toBe(current.playCode)
  const viewer = await send(3, { op: 'watch' }, observer)
  expect(viewer.room?.seat).toBe(-1)
  expect(viewer.social?.count).toBe(1)
  expect(viewer.room?.playCode).toBeUndefined()
  const join = { op: 'join', name: 'Khách' } as const
  for (const stale of [host, next]) {
    expect((await send(2, join, stale)).gone).toBe(true)
    expect((await send(1, { op: 'rotate' }, stale)).error).toBeTruthy()
    expect((await send(1, { op: 'read' }, stale, { code: stale.playCode })).gone).toBe(true)
  }
  const full = (await send(2, join, current)).room!
  expect(full.seat).toBe(1)
  expect((await send(1, { op: 'rotate' }, full)).error).toBeTruthy()
  expect((await send(1, { op: 'leave' }, full)).gone).toBe(true)
  expect(ctx.db.prepare('SELECT * FROM tv_room_keys').get()).toBeUndefined()
})
it('Chỉ chủ phòng có thể mời ra khi gán màu. Ghế cũ mất quyền và khách mới chơi được', async () => {
  const send = table()
  const host = (await send(1, { op: 'create', name: 'A' })).room!
  const full = (await send(2, { op: 'join', name: 'B' }, host)).room!
  const viewer = (await send(3, { op: 'watch' }, full, { rev: 0 })).room!
  for (const op of ['kick', 'rotate'] as const) {
    expect((await send(2, { op }, full)).error).toBeTruthy()
    expect((await send(3, { op }, viewer)).gone).toBe(true)
  }
  const a = (await send(1, { op: 'team', ids: xp }, full)).room!
  const b = (await send(2, { op: 'team', ids: lt }, a)).room!
  const ready = (await send(1, { op: 'ready', hues }, b)).room!
  const kicked = await send(1, { op: 'kick' }, ready)
  const open = kicked.room!
  expect(kicked.present).toBe(false)
  expect(open.playCode).toMatch(/^K/)
  expect(open.playCode).not.toBe(host.playCode)
  expect(open.code).toBe(host.code)
  expect(open.seats).toEqual(['A'])
  expect(open.locked).toEqual([false])
  expect(open.ready).toEqual([false])
  for (const property of [
    'first',
    'teams',
    'ids',
    'hues',
    'lastRemoved',
    'inviteVersion',
    'battle',
  ])
    expect(open).not.toHaveProperty(property)
  const lost = await send(2, { op: 'read' }, ready)
  expect(lost.gone).toBe(true)
  expect(lost.error).toMatch(/mời bạn ra/)
  expect((await send(2, { op: 'ready', hues }, ready)).gone).toBe(true)
  expect((await send(2, { op: 'join', name: 'B' }, host)).gone).toBe(true)
  expect((await send(2, { op: 'read' }, host, { code: host.playCode })).gone).toBe(true)
  const audience = await send(3, { op: 'watch' }, viewer)
  expect(audience.room?.seat).toBe(-1)
  expect(audience.room?.seats).toEqual(['A'])
  expect(audience.social?.count).toBe(1)
  expect(JSON.stringify(audience)).not.toContain(open.playCode)
  const newSeat = (await send(4, { op: 'join', name: 'C' }, open)).room!
  expect(newSeat.seats).toEqual(['A', 'C'])
  expect((await send(1, { op: 'kick' }, ready)).error).toBeTruthy()
  expect((await send(2, { op: 'leave' }, newSeat)).gone).toBe(true)
  const hostTeam = (await send(1, { op: 'team', ids: tc }, newSeat)).room!
  const both = (await send(4, { op: 'team', ids: xp }, hostTeam)).room!
  const first = (await send(4, { op: 'ready', hues }, both)).room!
  const game = (await send(1, { op: 'ready', hues }, first)).room!
  expect(game.battle).toBeDefined()
  for (const op of ['kick', 'rotate'] as const)
    expect((await send(1, { op }, game)).error).toMatch(/bắt đầu/)
  expect((await send(4, { op: 'read' }, first)).room?.battle).toBeDefined()
})
it('Không cho mã K cũ lọt qua khi đổi mã đồng thời với nhận ghế', async () => {
  const send = table()
  const host = (await send(1, { op: 'create', name: 'A' })).room!
  const [rotate, join] = await Promise.all([
    send(1, { op: 'rotate' }, host),
    send(2, { op: 'join', name: 'B' }, host),
  ])
  expect([rotate, join].filter((r) => !r.error)).toHaveLength(1)
  const current = (await send(1, { op: 'read' }, host)).room!
  if (join.error) {
    expect(current.playCode).not.toBe(host.playCode)
    expect(current.seats).toEqual(['A'])
  } else {
    expect(current.seats).toEqual(['A', 'B'])
    expect(current.playCode).toBeUndefined()
  }
})
it('Lệnh mời ra và xác nhận sẵn sàng cuối không thể cùng thành công', async () => {
  const send = table()
  const host = (await send(1, { op: 'create', name: 'A' })).room!
  const full = (await send(2, { op: 'join', name: 'B' }, host)).room!
  const a = (await send(1, { op: 'team', ids: xp }, full)).room!
  const b = (await send(2, { op: 'team', ids: lt }, a)).room!
  const first = (await send(1, { op: 'ready', hues }, b)).room!
  const [kick, ready] = await Promise.all([
    send(1, { op: 'kick' }, first),
    send(2, { op: 'ready', hues }, first),
  ])
  expect([kick, ready].filter((r) => !r.error)).toHaveLength(1)
  const result = (await send(1, { op: 'read' }, first)).room!
  expect(!!result.battle).toBe(!!kick.error)
  expect(result.seats).toHaveLength(kick.error ? 2 : 1)
})
async function setup(secondTeam = lt) {
  const send = table()
  const first = (await send(1, { op: 'create', name: 'A' })).room!
  const second = (await send(2, { op: 'join', name: 'B' }, first)).room!
  const locked = (await send(1, { op: 'team', ids: xp }, second)).room!
  const blind = (await send(2, { op: 'read' }, second)).room!
  expect(blind.teams).toBeUndefined()
  expect(JSON.stringify(blind)).not.toContain('XP-V')
  const pair = (await send(2, { op: 'team', ids: secondTeam }, locked)).room!
  expect(pair.teams).toEqual([xp, secondTeam])
  const ready = (await send(1, { op: 'ready', hues }, pair)).room!
  const secret = (await send(2, { op: 'read' }, pair)).room!
  expect(secret.hues).toBeUndefined()
  expect(secret.ready).toEqual([true, false])
  const battle = (await send(2, { op: 'ready', hues }, ready)).room!
  return { send, battle, p: battle.first! + 1, q: 2 - battle.first! }
}
it('Hai ghế, chốt kín, chống giành ghế và gửi lặp cùng một nước', async () => {
  // Either seat may go first. Both need an opening order without any setup.
  const { send, battle, p, q } = await setup(xp)
  const view = (await send(p, { op: 'read' }, battle, { rev: 0 })).room!
  expect(view.battle?.choices).toEqual([])
  expect(view.battle?.s.men.slice(4).map((m) => m.id)).toEqual(['', '', '', ''])
  expect((await send(3, { op: 'join', name: 'C' }, battle)).gone).toBe(true)
  expect((await send(3, { op: 'read' }, battle)).room).toBeUndefined()
  const c = { op: 'play', key: 'open/0//' } as const
  expect((await send(p, c, battle)).error).toBeTruthy()
  expect((await send(q, { op: 'play', key: 'move/4//2' }, battle)).error).toBeTruthy()
  const answers = await Promise.all([send(q, c, battle), send(q, c, battle)])
  expect(answers.filter((x) => x.error)).toHaveLength(1)
  const updated = (await send(p, { op: 'read' }, view)).room!
  expect(updated.battle?.s.phase).toBe('pre')
  expect(updated.battle?.events).toHaveLength(1)
  const order = updated.battle!.choices.find((a) => a.kind === 'cast' && a.i === -1)!
  expect(order).toBeDefined()
  const acted = (await send(p, { op: 'play', key: rules.actionKey(order) }, updated)).room!
  const reply = (await send(q, { op: 'read' }, view)).room!
  expect(reply.battle?.s.ask).toBe('block')
  expect(reply.battle?.s.pending?.i).toBe(-1)
  expect(reply.battle!.choices.some((a) => a.kind === 'decree')).toBe(true)
  for (const event of reply.battle!.events)
    for (const frame of event.frames) {
      expect(frame.state.men.slice(0, 4).every((m) => m.id === '')).toBe(true)
    }
  const response = (await send(q, { op: 'play', key: 'decree///' }, reply)).room!
  expect(response.battle?.s.seals[1]).toBe(2)
  expect(response.battle?.s.at).toBe(0)
  const restored = (await send(p, { op: 'read' }, view, { since: 0, rev: 0 })).room!
  expect(restored.battle?.s.turn).toBe(1)
  expect(restored.battle!.events.length).toBeGreaterThan(acted.battle!.events.length)
  expect(restored.battle?.s.seals[1]).toBe(2)
})
it('Chốt đồng thời, không nhận màu trùng, không nhận đội sai ID, đóng phòng', async () => {
  const send = table()
  const owner = (await send(1, { op: 'create', name: 'A' })).room!
  const guest = (await send(2, { op: 'join', name: 'B' }, owner)).room!
  expect(
    (await send(1, { op: 'team', ids: [xp[1], xp[0], ...xp.slice(2)] }, guest)).error,
  ).toBeTruthy()
  await Promise.all([
    send(1, { op: 'team', ids: xp }, guest),
    send(2, { op: 'team', ids: tc }, guest),
  ])
  const both = (await send(1, { op: 'read' }, guest)).room!
  expect(both.teams).toEqual([xp, tc])
  expect((await send(2, { op: 'ready', hues: [1, 1, 3, 0] }, both)).error).toBeTruthy()
  expect((await send(1, { op: 'leave' }, both)).gone).toBe(true)
  expect((await send(2, { op: 'read' }, guest)).gone).toBe(true)
})
it('Hòa, tái đấu cùng phòng, bốc lại và chặn thao tác của ván cũ', async () => {
  const { send, battle, p, q } = await setup()
  const offer = (await send(p, { op: 'offer' }, battle)).room!
  expect((await send(p, { op: 'accept' }, offer)).error).toBeTruthy()
  const ended = (await send(q, { op: 'accept' }, offer)).room!
  expect(ended.battle?.s.won).toBe(2)
  await Promise.all([send(p, { op: 'rematch' }, ended), send(q, { op: 'rematch' }, ended)])
  const r = (await send(q, { op: 'read' }, ended)).room!
  expect(r.round).toBe(2)
  expect(r.teams).toBeUndefined()
  expect(r.locked).toEqual([false, false])
  expect((await send(p, { op: 'team', ids: lt }, ended)).error).toBeTruthy()
})
it('Kết thúc vì nhận thua, giữ kết quả khi một người rời phòng', async () => {
  const { send, battle, p, q } = await setup()
  const end = (await send(p, { op: 'resign' }, battle)).room!
  expect(end.battle?.s.won).toBe(1)
  await send(p, { op: 'leave' }, end)
  const report = (await send(q, { op: 'read' }, end)).room!
  expect(report.closed).toBe(true)
  expect(report.battle?.s.won).toBe(1)
  expect(report.battle?.replay).toEqual(end.battle?.replay)
})
it('PvP chỉ giao đủ replay sau kết quả cho hai ghế, kể cả ghế đã bỏ lỡ hơn 32 hành động', () => {
  const r = create('Chủ')
  r.seats.push({ name: 'Khách' })
  apply(r, 0, { op: 'team', ids: xp })
  apply(r, 1, { op: 'team', ids: tc })
  apply(r, 0, { op: 'ready', hues }, 1_000)
  apply(r, 1, { op: 'ready', hues }, 2_000)
  for (let i = 0; i < 90 && r.seq < 45 && r.game!.won < 0; i++) {
    const s = r.game!
    if (s.drawWindow) {
      apply(r, 0, { op: 'continue' })
      apply(r, 1, { op: 'continue' })
      continue
    }
    const choices = rules.legal(s)
    const choice =
      choices.find((a) => a.kind === 'pass' || (a.kind === 'move' && a.n === 1)) ?? choices[0]
    apply(r, s.at === r.first ? 0 : 1, { op: 'play', key: rules.actionKey(choice) })
  }
  expect(r.seq).toBeGreaterThan(32)
  expect(r.game!.won).toBe(-1)
  const view = (seat: -1 | 0 | 1, since = 0) =>
    present(r, seat, 'XABCDF', 10, since, 12_000).battle!
  for (const seat of [-1, 0, 1] as const) expect(view(seat).replay).toBeUndefined()
  apply(r, r.first!, { op: 'resign' }, 7_000)
  const replay = view(0, r.seq).replay!
  expect(view(0, r.seq).events).toEqual([])
  expect(view(1).replay).toEqual(replay)
  expect(view(-1).replay).toBeUndefined()
  const file = encodeReplays([replay])
  expect(file).not.toMatch(/XABCDF|inviteVersion|token|playCode|lastRemoved/)
  expect(replay).toMatchObject({ mode: 'pvp', elapsedMs: 5_000, endedAt: 7_000 })
  expect(replay.partial).toBeUndefined()
  expect(decodeReplays(file)).toEqual([replay])
  const first = displayBoard(replay.beats[0].board, replay)
  expect(first.phase).toBe('open')
  expect(first.men.map((m) => m.id)).toEqual(r.game!.men.map((m) => m.id))
  expect(first.men.every((m) => !m.f)).toBe(true)
  expect(replay.beats.some((b) => b.text.includes('mở màn'))).toBe(true)
  expect(replay.beats.at(-1)?.board.won).toBe(1)
})
it('Thời gian PvP lấy từ máy chủ cho cả hai ghế và khán giả, tái đấu đếm lại', () => {
  const r = create('A')
  r.seats.push({ name: 'B' })
  apply(r, 0, { op: 'team', ids: xp }, 1_000)
  apply(r, 1, { op: 'team', ids: tc }, 2_000)
  apply(r, 0, { op: 'ready', hues }, 3_000)
  expect(present(r, 0, 'ABCDEF', 1, 0, 3_500).battle).toBeUndefined()
  apply(r, 1, { op: 'ready', hues }, 4_000)
  const time = (seat: -1 | 0 | 1, now: number) =>
    present(r, seat, 'ABCDEF', 1, 0, now).battle?.elapsedMs
  for (const seat of [-1, 0, 1] as const) expect(time(seat, 9_700)).toBe(5_700)

  apply(r, 1, { op: 'offer' }, 12_000)
  apply(r, 0, { op: 'accept' }, 15_000)
  for (const seat of [-1, 0, 1] as const) expect(time(seat, 20_000)).toBe(11_000)
  apply(r, 0, { op: 'rematch' }, 25_000)
  apply(r, 1, { op: 'rematch' }, 25_100)
  expect(time(0, 25_100)).toBeUndefined()
  apply(r, 0, { op: 'team', ids: xp }, 26_000)
  apply(r, 1, { op: 'team', ids: tc }, 27_000)
  apply(r, 0, { op: 'ready', hues }, 28_000)
  apply(r, 1, { op: 'ready', hues }, 29_000)
  expect(time(1, 29_150)).toBe(150)
})
it('Chốt thời gian PvP khi Vua rơi hoặc khi nhận thua', () => {
  for (const op of ['play', 'resign'] as const) {
    const r = create('A')
    r.seats.push({ name: 'B' })
    r.first = 0
    r.game = scenario('seal', 'XP', 'LT')
    r.game.seals[1] = 0
    r.timing = { startedAt: 1_500 }
    apply(r, 0, op === 'resign' ? { op } : { op, key: 'move/4//1' }, 13_500)
    expect(r.game.won).toBeGreaterThanOrEqual(0)
    expect(present(r, -1, 'ABCDEF', 1, 0, 90_000).battle?.elapsedMs).toBe(12_000)
  }
})
it('Chạy đến hết ván bằng hành động hợp lệ và giữ kín mọi khung hình', () => {
  const r = create('A')
  r.seats.push({ name: 'B' })
  apply(r, 0, { op: 'team', ids: xp })
  apply(r, 1, { op: 'team', ids: tc })
  apply(r, 0, { op: 'ready', hues })
  apply(r, 1, { op: 'ready', hues })
  for (let i = 0; i < 200 && r.game!.won < 0; i++) {
    const { at } = r.game!,
      seat = r.first === at ? 0 : 1,
      seq = r.seq
    const menu = present(r, seat, 'ABCDEF', 1, seq).battle!
    if (menu.s.drawWindow) {
      apply(r, seat, { op: 'claim' })
      break
    }
    const a = menu.choices.find((a) => a.kind === 'pass') ?? menu.choices.at(-1)!
    apply(r, seat, { op: 'play', key: rules.actionKey(a) })
    for (const t of [0, 1] as const) {
      const v = present(r, t, 'ABCDEF', 1, seq).battle!
      if (v.s.at !== (r.first === t ? 0 : 1)) expect(v.choices).toHaveLength(0)
      for (const snapshot of [v.s, ...v.events.flatMap((e) => e.frames.map((f) => f.state))]) {
        if (snapshot.won < 0)
          expect(
            snapshot.men.every(
              (m, n) => m.known || n >> 2 === (t === r.first ? 0 : 1) || m.id === '',
            ),
          ).toBe(true)
      }
    }
  }
  expect(r.game!.won).toBeGreaterThanOrEqual(0)
})
it('TV, Quy Nguyên và hòa lặp thế dùng chung lõi luật', () => {
  const r = create('A')
  r.seats.push({ name: 'B' })
  r.first = 0
  r.game = scenario('XP-THANH')
  apply(r, 0, {
    op: 'play',
    key: rules.actionKey(
      rules.legal(r.game).find((a) => a.kind === 'promote' && a.form === 'XP-THANH')!,
    ),
  })
  expect(r.game.men[0].form).toBe('XP-THANH')
  expect(r.game.men[0].n).toBe(0)
  r.game.at = 0
  apply(r, 0, {
    op: 'play',
    key: rules.actionKey(rules.legal(r.game).find((a) => a.kind === 'reset' && a.i === 0)!),
  })
  expect(r.game.men[0].form).toBeUndefined()
  expect(r.game.seals[0]).toBe(2)
  r.game = scenario('XP-THANH')
  r.game.drawWindow = 3
  apply(r, 0, { op: 'continue' })
  expect(r.game.drawWindow).toBe(3)
  apply(r, 1, { op: 'continue' })
  expect(r.game.drawWindow).toBeUndefined()
})
it('Khán giả không chiếm ghế, không nhận đội, không ra lệnh và có thể rời độc lập', async () => {
  const send = table()
  const r = (await send(1, { op: 'create', name: 'A' })).room!
  const first = await send(3, { op: 'watch' }, r, { rev: 0 })
  expect(first.room?.seat).toBe(-1)
  expect(first.social?.count).toBe(1)
  expect(first.room?.seats).toEqual(['A'])
  expect((await send(3, { op: 'read' }, r)).gone).toBe(true)
  expect((await send(3, { op: 'leave' }, r)).gone).toBe(true)
  const full = (await send(2, { op: 'join', name: 'B' }, r)).room!
  await send(1, { op: 'team', ids: xp }, full)
  const pair = (await send(2, { op: 'team', ids: lt }, full)).room!
  const hidden = await send(4, { op: 'watch' }, r)
  expect(hidden.social?.count).toBe(2)
  expect(hidden.room?.teams).toBeUndefined()
  expect(hidden.room?.ids).toBeUndefined()
  expect(hidden.room?.hues).toBeUndefined()
  expect(JSON.stringify(hidden)).not.toMatch(/XP-V|LT-V/)
  await send(3, { op: 'unwatch' }, pair)
  expect((await send(1, { op: 'read' }, pair)).social?.count).toBe(1)
  const live = (await send(1, { op: 'ready', hues }, pair)).room!
  expect(live.ready).toEqual([true, false])
})
it('Khán giả chỉ nhận các tướng đã lộ, kể cả khi xem từng nhịp, Quy Nguyên và nhận thua', async () => {
  const { send, battle, p, q } = await setup(xp)
  const watch = async () => (await send(5, { op: 'watch' }, battle, { rev: 0, since: 0 })).room!
  const empty = await watch()
  expect(empty.battle?.s.teams.flat().filter(Boolean)).toHaveLength(0)
  expect(empty.battle?.choices).toEqual([])
  expect(empty.battle?.farewell).toBe(false)
  for (const c of [
    { op: 'resign' },
    { op: 'offer' },
    { op: 'rematch' },
    { op: 'play', key: 'open/0//' },
  ] as const)
    expect((await send(5, c, battle)).gone).toBe(true)
  await send(q, { op: 'play', key: 'open/0//' }, battle)
  const view = (await send(p, { op: 'read' }, battle, { rev: 0 })).room!
  const so = view.battle!.choices.find((a) => a.code === 'XP-K94:0')!
  const declared = (await send(p, { op: 'play', key: rules.actionKey(so) }, view)).room!
  const pending = await watch()
  expect(pending.battle!.s.men.filter((m) => m.id)).toHaveLength(1)
  expect(pending.battle!.s.teams.flat().filter(Boolean)).toEqual(['XP-K'])
  await send(q, { op: 'play', key: 'allow///' }, declared)
  const resolved = (await watch()).battle!.s.men
  expect(resolved.filter((m) => m.id)).toHaveLength(1)
  expect(resolved[so.i! ^ 4]).toMatchObject({ p: 1, id: '' })
  const reload = (await send(p, { op: 'read' }, battle, { rev: 0 })).room!
  const reset = reload.battle!.choices.find((a) => a.kind === 'reset' && a.i === so.i)!
  const after = (await send(p, { op: 'play', key: rules.actionKey(reset) }, reload)).room!
  await send(q, { op: 'resign' }, after)
  const end = await watch()
  const b = end.battle!
  expect(b.s.won).toBe(0)
  expect(b.s.men[so.i!].id).toBe('')
  expect(b.s.teams.flat().filter(Boolean)).toEqual([])
  for (const snap of [b.s, ...b.events.flatMap((item) => item.frames.map((f) => f.state))]) {
    for (const man of snap.men) expect(Boolean(man.id)).toBe(man.f)
    expect(snap.teams.flat().filter(Boolean).sort()).toEqual(
      snap.men
        .filter((m) => m.f)
        .map((m) => m.id)
        .sort(),
    )
  }
  expect(JSON.stringify(end)).not.toMatch(/XP-[VGT]|Bá Vương|Thám mã|Giáo úy/)
})
it('Vương Lệnh không gửi mã Vua, tên Vua hoặc vị trí Vua cho khán giả', async () => {
  const { send, battle, p, q } = await setup(xp)
  await send(q, { op: 'play', key: 'open/0//' }, battle)
  const state = (await send(p, { op: 'read' }, battle)).room!
  const skill = state.battle!.choices.find((a) => a.i === -1)!
  const applied = (await send(p, { op: 'play', key: rules.actionKey(skill) }, state)).room!
  const view = (await send(3, { op: 'watch' }, battle)).room!
  expect(view.battle?.s.pending?.code).toBe('public:0')
  expect(view.battle?.s.pending?.i).toBe(-1)
  await send(q, { op: 'play', key: 'decree///' }, applied)
  const again = (await send(3, { op: 'watch' }, battle)).room!
  for (const x of [view, again]) expect(JSON.stringify(x)).not.toMatch(/XP-|Bá Vương|Xé hàng/)
  expect(again.battle?.s.seals[1]).toBe(2)
})
it('Biểu cảm có nguồn do máy chủ gán và không đổi lượt, mã phiên hay quyền lựa chọn', async () => {
  const { send, battle, q } = await setup()
  expect((await send(4, { op: 'react', icon: 0 }, battle)).error).toBeTruthy()
  await send(3, { op: 'watch' }, battle)
  for (const icon of [-1, faces.length, 1.5])
    expect((await send(3, { op: 'react', icon }, battle)).error).toBeTruthy()
  const sent = await send(3, { op: 'react', icon: 6 }, battle, { seat: 0 })
  expect(sent.social?.events[0]).toMatchObject({ seat: -1, icon: 6, round: 1 })
  expect((await send(3, { op: 'react', icon: 5 }, battle)).error).toBeTruthy()
  const b = await send(2, { op: 'react', icon: 5 }, battle, { seat: 0 })
  expect(b.social?.events.find((e) => e.icon === 5)?.seat).toBe(1)
  const view = await send(1, { op: 'read' }, battle)
  expect(view.social?.events).toHaveLength(2)
  expect(view.room).toBeUndefined()
  const played = await send(q, { op: 'play', key: 'open/0//' }, battle)
  expect(played.room?.rev).toBe(battle.rev + 1)
  expect(played.room?.battle?.s.phase).toBe('pre')
})

it.each(['chọn đội', 'gán màu', 'tái đấu'])(
  'Khách tự rời lúc %s giữ chủ và khán giả, chỉ cấp K mới cho chủ',
  async (stage) => {
    const send = table()
    const host = (await send(1, { op: 'create', name: '  Hải Vân  ' })).room!
    const fan = (await send(3, { op: 'watch' }, host, { rev: 0 })).room!
    const join = { op: 'join', name: ' Thảo ' } as const
    let pair = (await send(2, join, host)).room!
    expect(pair.seats).toEqual(['Hải Vân', 'Thảo'])
    if (stage !== 'chọn đội') {
      pair = (await send(1, { op: 'team', ids: tc }, pair)).room!
      pair = (await send(2, { op: 'team', ids: xp }, pair)).room!
      pair = (await send(1, { op: 'ready', hues }, pair)).room!
    }
    if (stage === 'tái đấu') {
      pair = (await send(2, { op: 'ready', hues }, pair)).room!
      expect((await send(2, { op: 'leave' }, pair)).error).toMatch(/nhận thua/)
      pair = (await send(2, { op: 'resign' }, pair)).room!
      pair = (await send(1, { op: 'rematch' }, pair)).room!
      pair = (await send(2, { op: 'rematch' }, pair)).room!
      expect(pair.round).toBe(2)
    }
    for (const n of [1, 2, 3])
      expect((await send(n, { op: 'react', icon: n }, pair)).error).toBeUndefined()
    const before = await send(3, { op: 'watch' }, pair)
    expect(before.room).toBeUndefined()
    expect(before.social?.events.map((e) => e.seat).sort()).toEqual([-1, 0, 1])
    const left = await send(2, { op: 'leave' }, pair)
    expect(left).toEqual({ gone: true, present: false })
    const next = await send(1, { op: 'read' }, pair)
    expect(next.room?.seats).toEqual(['Hải Vân'])
    expect(next.present).toBe(false)
    const open = next.room!
    expect(open).toMatchObject({
      code: host.code,
      rev: pair.rev + 1,
      round: pair.round,
      seat: 0,
      ready: [false],
      locked: [false],
    })
    expect(open.playCode).toMatch(/^K/)
    expect(open.playCode).not.toBe(host.playCode)
    expect(open.first).toBeUndefined()
    expect(open.teams).toBeUndefined()
    expect(open.hues).toBeUndefined()
    const audience = await send(3, { op: 'watch' }, fan)
    expect(audience.room?.seats).toEqual(['Hải Vân'])
    expect(audience.social?.count).toBe(1)
    expect(audience.social?.events.map((e) => e.seat).sort()).toEqual([-1, 0])
    expect(JSON.stringify(audience)).not.toContain(open.playCode)
    expect((await send(2, { op: 'read' }, pair)).gone).toBe(true)
    expect((await send(2, { op: 'ready', hues }, pair)).gone).toBe(true)
    expect((await send(2, { op: 'react', icon: 0 }, pair)).error).toBeTruthy()
    expect((await send(4, join, host)).gone).toBe(true)
    expect((await send(4, join, open, { code: open.code })).gone).toBe(true)
    const replacement = (await send(4, { op: 'join', name: 'An' }, open)).room!
    expect(replacement.seats).toEqual(['Hải Vân', 'An'])
    expect((await send(2, { op: 'leave' }, pair)).gone).toBe(true)
    expect((await send(3, { op: 'watch' }, open)).room?.seats).toEqual(['Hải Vân', 'An'])
    expect((await send(1, { op: 'leave' }, replacement)).gone).toBe(true)
    expect((await send(3, { op: 'watch' }, replacement)).gone).toBe(true)
  },
)

it('Khách rời cùng lúc chủ bấm sẵn sàng cuối không thể làm mất phòng hay hủy trận', async () => {
  const send = table()
  const start = (await send(1, { op: 'create', name: 'A' })).room!
  let pair = (await send(2, { op: 'join', name: 'B' }, start)).room!
  pair = (await send(1, { op: 'team', ids: lt }, pair)).room!
  pair = (await send(2, { op: 'team', ids: tc }, pair)).room!
  pair = (await send(2, { op: 'ready', hues }, pair)).room!
  const [left, ready] = await Promise.all([
    send(2, { op: 'leave' }, pair),
    send(1, { op: 'ready', hues }, pair),
  ])
  expect([left, ready].filter((r) => !r.error)).toHaveLength(1)
  const result = (await send(1, { op: 'read' }, pair)).room!
  expect(result.code).toBe(start.code)
  expect(result.seats).toHaveLength(left.gone ? 1 : 2)
  expect(!!result.battle).toBe(!left.gone)
  expect(!!result.playCode).toBe(!!left.gone)
})

it('Truyền đủ biểu cảm cho người xem mới, lọc biểu cảm chưa hỗ trợ cho thẻ cũ', async () => {
  const local = localDatabase()
  const send = table(local)
  const room = (await send(1, { op: 'create', name: 'Vân' })).room!
  const supported = { faceCount: faces.length }
  await send(3, { op: 'watch' }, room, supported)
  for (let icon = 0; icon < faces.length; icon++) {
    local.db.prepare('UPDATE tv_social SET sent=0 WHERE seat=0').run()
    const reaction = await send(1, { op: 'react', icon }, room, supported)
    expect(reaction.social?.events[0]).toMatchObject({ seat: 0, icon })
    const seen = await send(3, { op: 'watch' }, room, supported)
    expect(seen.social?.events[0]?.icon).toBe(icon)
    expect(seen.room?.rev ?? room.rev).toBe(room.rev)
    const limited = await send(3, { op: 'watch' }, room)
    expect(limited.social?.events).toHaveLength(icon < 8 ? 1 : 0)
    expect(limited.social?.count).toBe(1)
  }
})

it.each(['watch', 'play'] as const)(
  'Yêu cầu %s dừng vòng PvP cũ giữa quyền đáp dù mốc phòng vẫn khớp',
  async (op) => {
    const ctx = localDatabase()
    const send = table(ctx)
    const host = (await send(1, { op: 'create', name: 'Chủ' })).room!
    const guest = (await send(2, { op: 'join', name: 'Khách' }, host)).room!
    const room = create('Chủ')
    room.seats = [
      { name: 'Chủ', ids: xp, hues },
      { name: 'Khách', ids: tc, hues },
    ]
    Object.assign(room, { first: 0, round: guest.round, seq: 7, game: scenario('block') })
    const old = { ...room.game!, rulesRevision: op === 'watch' ? undefined : RULES_REVISION - 1 }
    expect(old.ask).toBe('block')
    room.history = [{ turn: 1, t: 0, text: 'Nước cũ đang chờ đáp' }]
    ctx.db
      .prepare('UPDATE tv_rooms SET data=? WHERE code=?')
      .run(JSON.stringify({ ...room, game: old }), host.code)

    const stopped =
      op === 'watch'
        ? await send(3, { op }, guest, { since: 7 })
        : await send(2, { op, key: rules.actionKey({ kind: 'allow' }) }, guest, { since: 7 })
    expect(stopped.error ?? '').toBe(
      op === 'play' ? 'Ván đã dừng vì dùng phiên bản luật khác. Hãy bắt đầu ván mới.' : '',
    )
    expect(stopped.room).toMatchObject({
      rulesStopped: true,
      rev: guest.rev + 1,
      round: guest.round + 1,
      seats: ['Chủ', 'Khách'],
    })
    expect(stopped.room?.battle).toBeUndefined()
    for (const [who, seat] of [
      [1, 0],
      [2, 1],
      [3, -1],
    ] as const) {
      const view = (await send(who, { op: seat === -1 ? 'watch' : 'read' }, guest)).room!
      expect(view).toMatchObject({
        seat,
        round: guest.round + 1,
        rev: guest.rev + 1,
        rulesStopped: true,
      })
      expect(view.battle).toBeUndefined()
    }
    const synced = (await send(1, { op: 'read' }, guest)).room!
    const p = (await send(1, { op: 'team', ids: xp }, synced)).room!
    const q = (await send(2, { op: 'team', ids: tc }, p)).room!
    const colors = (await send(1, { op: 'ready', hues }, q)).room!
    const next = (await send(2, { op: 'ready', hues }, colors)).room!
    expect(next.battle?.s.rulesRevision).toBe(RULES_REVISION)
    expect(next.rulesStopped).toBeUndefined()
    expect(next.battle?.history).toEqual([])
  },
)

it('Bỏ đội Hợp Binh đã chốt trước khi gán màu, đồng bộ cả hai ghế và khán giả', async () => {
  const ctx = localDatabase()
  const send = table(ctx)
  const host = (await send(1, { op: 'create', name: 'Chủ' })).room!
  const guest = (await send(2, { op: 'join', name: 'Khách' }, host)).room!
  const room = create('Chủ')
  room.round = guest.round
  room.first = 0
  room.seats = [
    { name: 'Chủ', ids: ['XP-V', 'HB1-HV', 'XP-G', 'XP-T'], hues },
    { name: 'Khách', ids: tc },
  ]
  ctx.db.prepare('UPDATE tv_rooms SET data=? WHERE code=?').run(JSON.stringify(room), host.code)

  const synced = (await send(3, { op: 'watch' }, guest)).room!
  expect(synced).toMatchObject({ round: guest.round + 1, rev: guest.rev + 1, rulesStopped: true })
  for (const token of [1, 2]) {
    const view = (await send(token, { op: 'read' }, guest)).room!
    expect(view).toMatchObject({ seats: ['Chủ', 'Khách'], ready: [false, false] })
    expect(view.teams).toBeUndefined()
  }
  const p = (await send(1, { op: 'team', ids: xp }, synced)).room!
  const q = (await send(2, { op: 'team', ids: tc }, p)).room!
  const colors = (await send(1, { op: 'ready', hues }, q)).room!
  const next = (await send(2, { op: 'ready', hues }, colors)).room!
  expect(next.battle?.s.rulesRevision).toBe(RULES_REVISION)
  expect(next.rulesStopped).toBeUndefined()
})

it('Nhật ký giữ tên ghế và bí mật Vương Lệnh với khán giả', () => {
  const r = create('Aurelius')
  r.seats.push({ name: 'B' })
  r.first = 0
  r.game = scenario('ult')
  r.history.push({
    turn: 1,
    t: 0,
    text: 'Thám mã khai Tiếp Sức · Vương Lệnh của Vua Gương · Song chỉnh → Q',
  })
  const me = present(r, 0, 'ABCDEF', 1, 0)
  expect(me.seats[0]).toBe('Aurelius')
  expect(me.battle!.history[0].text).toBe(
    'Thám mã khai Tiếp Sức · Vương Lệnh của Vua Gương · Song chỉnh → Q',
  )
  expect(present(r, -1, 'ABCDEF', 1, 0).battle!.history[0].text).toBe(
    'Thám mã khai Tiếp Sức · Vương Lệnh → Q',
  )
})

it('PvP Lam Hải đồng bộ Cầu Ngập và Bơi né cho hai ghế, giấu màu Vua với khán giả', () => {
  const r = create('Pelagia')
  r.seats.push({ name: 'Nubimare' })
  r.first = 0
  r.game = scenario('lh-flood')
  const board = (seat: 0 | 1 | -1, since = 0) => present(r, seat, 'XABCDE', 1, since).battle!
  const play = (find: (a: ReturnType<typeof rules.legal>[number]) => boolean) => {
    const s = r.game!
    const action = rules.legal(s).find(find)!
    expect(action).toBeDefined()
    apply(r, s.at, { op: 'play', key: rules.actionKey(action) })
  }
  play((a) => a.code === 'LH-V:0')
  expect(board(-1).s.pending).toMatchObject({ i: -1, code: 'public:0', a: [] })
  expect(board(-1).s.men[2].id).toBe('')
  play((a) => a.kind === 'allow')
  for (const seat of [0, 1, -1] as const)
    expect(board(seat).s.fields).toEqual([
      { id: 'flood', owner: 0, scope: 'own', expires: 3, spent: 0 },
    ])

  if (r.game!.turn === 1) play((a) => a.kind === 'pass')
  if (r.game!.turn === 1) play((a) => a.kind === 'pass')
  expect(r.game!.turn).toBe(2)
  play((a) => a.code === 'LT-P:1' && a.a[0] === 2)
  const before = r.seq
  play((a) => a.kind === 'swim' && a.i === 2)
  for (const seat of [0, 1, -1] as const) {
    const view = board(seat, before)
    expect(view.s.fields?.[0].spent).toBe(1 << 2)
    expect(view.s.men[2]).toMatchObject({
      p: 2,
      f: false,
      swam: true,
      id: seat === 0 ? 'LH-V' : '',
    })
    const frames = view.events.flatMap(({ frames }) => frames)
    expect(frames.find(({ fx }) => fx === 'swim')).toMatchObject({ actor: 0, targets: [2] })
    expect(frames.find(({ fx }) => fx === 'strike')).toMatchObject({ actor: 1 })
  }
  apply(r, 1, { op: 'resign' })
  const [archive] = decodeReplays(encodeReplays([board(0).replay!]))
  const swim = archive.beats.find((beat) => beat.fx === 'swim')!
  expect(displayBoard(swim.board, archive).men[2].swam).toBe(true)
  expect(board(-1).replay).toBeUndefined()
})

it('PvP lưu nhịp bão khi sang lượt, giữ kín Trụ Bão và phát lại lý do hòa', () => {
  const r = create('Procella')
  r.seats.push({ name: 'Nubimare' })
  r.first = 0
  r.game = rules.step(scenario('pb-edge'), { kind: 'pass' })
  r.seats.forEach((seat, i) => (seat.ids = r.game!.teams[i]))
  r.timing = { startedAt: 500 }
  const play = () => {
    const s = r.game!
    const pass = rules.legal(s).find((a) => a.kind === 'pass')!
    apply(r, s.at, { op: 'play', key: rules.actionKey(pass) }, 3500)
  }
  const before = r.seq
  const restored = JSON.parse(JSON.stringify(r)) as typeof r
  Object.assign(r, restored)
  play()

  for (const seat of [0, 1, -1] as const) {
    const view = present(r, seat, 'XABCDE', 1, before, 5000).battle!
    expect(view.s).toMatchObject({ won: 2, stormDraw: true })
    expect(view.outcome).toBe(stormDrawText)
    expect(view.elapsedMs).toBe(3000)
    expect(view.history.at(-1)?.text).toContain('Gió xô qua toàn sân')
    const gust = view.events.flatMap(({ frames }) => frames).find((f) => f.fx === 'storm')!
    expect(gust.state.storm).toEqual({ owner: 0, remaining: 1, pulled: 0 })
    expect(gust.state.men[3]).toMatchObject({ id: seat === 0 ? 'PB-T1' : '', p: 4 })
    expect(gust.targets).not.toContain(3)
    if (seat === -1) expect(view.replay).toBeUndefined()
    else {
      const [replay] = decodeReplays(encodeReplays([view.replay!]))
      expect(replay.beats.at(-1)).toMatchObject({ text: stormDrawText, board: { stormDraw: true } })
    }
  }
})

it('PvP đồng bộ lượt gọi lại sau khi bão tan, kể cả nối lại và nhập replay', () => {
  let r = create('Procella')
  r.seats.push({ name: 'Nubimare' })
  r.first = 0
  r.game = rules.step(scenario('pb-recall'), { kind: 'pass' })
  r.seats.forEach((seat, i) => (seat.ids = r.game!.teams[i]))
  const board = (seat: 0 | 1 | -1) => present(r, seat, 'XABCDE', 1, 0).battle!
  const play = (pick: (a: ReturnType<typeof rules.legal>[number]) => boolean) => {
    const s = r.game!
    const a = rules.legal(s).find(pick)!
    expect(a).toBeDefined()
    apply(r, s.at, { op: 'play', key: rules.actionKey(a) })
  }
  play((a) => a.kind === 'pass')
  r = JSON.parse(JSON.stringify(r))
  for (const seat of [0, 1, -1] as const) {
    const view = board(seat)
    expect(view.s).toMatchObject({ turn: 7, stormReadyTurn: 9 })
    expect(view.s.storm).toBeUndefined()
    expect(view.choices.some((a) => a.code === 'PB-T1:3')).toBe(false)
    expect(
      view.events.flatMap((e) => e.frames).some((frame) => frame.state.stormReadyTurn === 9),
    ).toBe(true)
  }
  for (let i = 0; i < 12 && r.game!.turn < 9; i++)
    play((a) => a.kind === 'pass' || (a.kind === 'move' && a.n === 1))
  expect(board(0).s).toMatchObject({ turn: 9, who: 0 })
  expect(board(0).s.stormReadyTurn).toBeUndefined()
  play((a) => a.code === 'PB-T1:3')
  play((a) => a.kind === 'allow')
  expect(board(-1).s.storm).toEqual({ owner: 0, remaining: 2, pulled: 0 })
  apply(r, 1, { op: 'resign' })
  const [archive] = decodeReplays(encodeReplays([board(0).replay!]))
  expect(archive.beats.some((b) => b.board.stormReadyTurn === 9 && b.board.turn === 8)).toBe(true)
  expect(archive.beats.at(-1)?.board.storm?.remaining).toBe(2)
})
