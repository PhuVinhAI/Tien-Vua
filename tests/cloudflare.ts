// Opt in only. Vite must already be running with npm run dev:cf.
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { cloudflareDatabase } from '../server/cloudflare.ts'
import type { Command, Reply } from '../src/features/pvp/protocol.ts'

const endpoint = 'http://127.0.0.1:5174/api/pvp'
const token = () => randomBytes(32).toString('hex')
const host = token(),
  guest = token(),
  viewer = token()
async function send(ticket: string, command: Command, code = '', rev = 0): Promise<Reply> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'same-origin' },
    body: JSON.stringify({ ...command, code, token: ticket, rev, round: 1, since: 0 }),
    signal: AbortSignal.timeout(15000),
  })
  assert.equal(response.status, 200)
  assert.match(response.headers.get('cache-control') ?? '', /no-store/)
  return response.json()
}

// Verify the room via an independent D1 connection, without printing tickets or codes.
const { adapter, dispose } = await cloudflareDatabase()
async function exists(code: string) {
  return !!(await adapter.prepare('SELECT 1 FROM tv_rooms WHERE code=?').bind(code).first())
}
try {
  const room = (await send(host, { op: 'create', name: 'Thử D1' })).room
  assert(room, 'Không tạo được phòng')
  try {
    assert(await exists(room.code), 'Phòng chưa tới D1 thật')
    assert(room.code.startsWith('X') && room.playCode?.startsWith('K'))
    const join = { op: 'join', name: 'Khách' } as const
    assert((await send(guest, join, room.code)).gone)
    const watch = await send(viewer, { op: 'watch' }, room.code)
    assert(watch.room?.seat === -1 && !watch.room.playCode)
    const player = (await send(guest, join, room.playCode)).room
    assert(player?.seat === 1 && !player.playCode)
    const read = await send(host, { op: 'read' }, room.code)
    assert(read.room?.seats.length === 2 && !read.room.playCode)
    assert.equal(read.social?.count, 1)
  } finally {
    try {
      await send(viewer, { op: 'unwatch' }, room.code)
    } finally {
      const current = (await send(host, { op: 'read' }, room.code)).room
      if (current) assert((await send(host, { op: 'leave' }, room.code, current.rev)).gone)
      assert(!(await exists(room.code)), 'Phòng thử chưa được đóng')
    }
  }
  console.log('D1 thật · Đã kiểm tra hai ghế, mã X/K, khán giả và đóng phòng thử.')
} finally {
  await dispose()
}
