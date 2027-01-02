import { socialChannel } from './social.ts'
import { apply, create, nick, Notice, present, stopOutdatedRound, type Room } from './game.ts'
import { RULES_REVISION, stoppedRulesText } from '../src/core/skills/types.ts'
import {
  alphabet,
  codePattern,
  playerCodePattern,
  type Command,
  type Reply,
} from '../src/features/pvp/protocol.ts'

interface Statement {
  bind(...values: (number | string)[]): Statement
  first<T>(): Promise<T | null>
  run(): Promise<{ meta: { changes: number } }>
}
export interface Database {
  prepare(sql: string): Statement
}
interface Row {
  owner: string
  guest: string
  rev: number
  data: string | null
  seen0: number
  seen1: number
}
export type Packet = Command & {
  faceCount?: number
  code: string
  token: string
  rev: number
  since: number
  round: number
}
const ttl = 86400000
const problem = (message: string, gone = false): Reply => ({ error: message, gone, present: false })
function reply(data: Reply, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}
async function tokenHash(token: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}
function makeCode(prefix: 'X' | 'K') {
  return (
    prefix +
    Array.from(
      crypto.getRandomValues(new Uint8Array(5)),
      (n) => alphabet[n % alphabet.length],
    ).join('')
  )
}
// Keep the private invitation outside the room, including all gameplay snapshots.
// Existing rooms lazily receive one when their authenticated host returns.
async function playerInvite(db: Database, id: string, owner: string, rev: number) {
  const find = () =>
    db
      .prepare(
        `SELECT k.player_code AS code FROM tv_room_keys k JOIN tv_rooms r
        ON r.code=k.room_code AND r.owner=k.owner
        WHERE r.code=? AND r.owner=? AND r.rev=? AND r.guest=''
        AND k.version=coalesce(json_extract(r.data,'$.inviteVersion'),0)`,
      )
      .bind(id, owner, rev)
      .first<{ code: string }>()
  const current = await find()
  if (current) return current.code
  for (let i = 0; i < 8; i++) {
    const key = makeCode('K')
    if (key.slice(1) === id.slice(1)) continue
    // Old public codes may also start with K. Never repurpose one as an invitation.
    const added = await db
      .prepare(
        `INSERT OR IGNORE INTO tv_room_keys (player_code,room_code,owner,version)
         SELECT ?,code,owner,coalesce(json_extract(data,'$.inviteVersion'),0)
         FROM tv_rooms WHERE code=? AND owner=? AND rev=? AND guest=''
         AND NOT EXISTS (SELECT 1 FROM tv_rooms WHERE code=?)`,
      )
      .bind(key, id, owner, rev, key)
      .run()
    if (added.meta.changes) return key
    const concurrent = await find()
    if (concurrent) return concurrent.code
    if (
      !(await db
        .prepare("SELECT 1 FROM tv_rooms WHERE code=? AND owner=? AND rev=? AND guest=''")
        .bind(id, owner, rev)
        .first())
    )
      return
  }
}
async function handle(db: Database, c: Packet): Promise<Reply> {
  if (
    !c ||
    typeof c.token !== 'string' ||
    !/^[a-f0-9]{64}$/.test(c.token) ||
    typeof c.op !== 'string'
  )
    return problem('Phiên phòng không hợp lệ.', true)
  const token = await tokenHash(c.token)
  const response = await dispatch(db, c, token)
  const r = response.room
  if (r?.seat === 0 && r.seats.length === 1)
    r.playCode = await playerInvite(db, r.code, token, r.rev)
  return response
}
async function dispatch(db: Database, c: Packet, token: string): Promise<Reply> {
  const now = Date.now()
  const query = (sql: string, ...args: (number | string)[]) => db.prepare(sql).bind(...args)
  if (c.op === 'create') {
    const room = create(c.name)
    await query(
      'DELETE FROM tv_social WHERE rowid IN (SELECT rowid FROM tv_social WHERE seen < ? LIMIT 100)',
      now - 60000,
    ).run()
    await query(
      'DELETE FROM tv_rooms WHERE code IN (SELECT code FROM tv_rooms WHERE expires < ? LIMIT 50)',
      now,
    ).run()
    for (let j = 0; j < 5; j++) {
      const code = makeCode('X')
      const row = await query(
        'INSERT OR IGNORE INTO tv_rooms (code,owner,guest,rev,data,seen0,seen1,expires) VALUES (?,?,?,?,?,?,?,?)',
        code,
        token,
        '',
        1,
        JSON.stringify(room),
        now,
        0,
        now + ttl,
      ).run()
      if (row.meta.changes) return { room: present(room, 0, code, 1, 0), present: false }
    }
    return problem('Chưa tạo được phòng, hãy thử lại.')
  }
  let { code } = c
  if (typeof code !== 'string' || !codePattern.test(code))
    return problem('Mã phòng gồm 6 ký tự.', true)
  // Joining requires an actual invitation. A read may also carry K after a lost
  // join response, but must still authenticate the original seat below.
  let invitation: { room: string; owner: string; version: number } | null = null
  if (c.op === 'join' || (c.op === 'read' && playerCodePattern.test(code))) {
    if (!playerCodePattern.test(code))
      return problem('Mã này chỉ để xem. Hãy xin chủ phòng mã kỳ thủ bắt đầu bằng K.', true)
    invitation = await query(
      'SELECT room_code AS room,owner,version FROM tv_room_keys WHERE player_code=?',
      code,
    ).first<{ room: string; owner: string; version: number }>()
    if (invitation) {
      code = invitation.room
    } else if (c.op === 'join')
      return problem('Mã kỳ thủ không đúng hoặc đã hết hạn. Hãy xin chủ phòng mã K mới.', true)
  }
  const cursor = Number.isSafeInteger(c.since) && c.since >= 0 ? c.since : 0
  for (let i = 0; i < 4; i++) {
    const rev =
      (c.op === 'read' || c.op === 'watch' || c.op === 'unwatch') && Number.isSafeInteger(c.rev)
        ? c.rev
        : -1
    const row = await query(
      `SELECT owner,guest,rev,seen0,seen1,CASE WHEN rev=? AND
        ((COALESCE(json_type(data,'$.game'),'null')='null' AND
          json_type(data,'$.seats[0].ids') IS NULL AND json_type(data,'$.seats[1].ids') IS NULL)
          OR json_extract(data,'$.game.rulesRevision')=?)
        THEN NULL ELSE data END AS data FROM tv_rooms WHERE code=? AND expires>?`,
      invitation ? -1 : rev,
      RULES_REVISION,
      code,
      now,
    ).first<Row>()
    if (!row && c.op === 'watch' && playerCodePattern.test(code))
      return problem('Khán đài cần mã xem bắt đầu bằng X. Mã K dành cho kỳ thủ.', true)
    if (!row || (invitation && row.owner !== invitation.owner))
      return problem('Phòng không tồn tại, đã đóng hoặc hết hạn.', true)
    // Validate the key again on EVERY CAS retry. Losing a race against a
    // rotation must never turn an old link into a fresh seat.
    const state: Room | undefined = row.data ? JSON.parse(row.data) : undefined
    if (invitation && invitation.version !== (state?.inviteVersion ?? 0))
      return problem('Mã K này đã bị thu hồi. Hãy xin chủ phòng mã mới.', true)
    const seat = row.owner === token ? 0 : 1
    const entering = seat === 1 && row.guest !== token
    const channel = socialChannel(db, code, row.owner, token, now, c.faceCount)
    if (state && (!entering || c.op === 'watch') && stopOutdatedRound(state)) {
      const result = await query(
        'UPDATE tv_rooms SET data=?,rev=rev+1 WHERE code=? AND rev=? AND owner=?',
        JSON.stringify(state),
        code,
        row.rev,
        row.owner,
      ).run()
      if (!result.meta.changes) continue
      if (c.op === 'watch' && entering) await channel.watch()
      if (c.op === 'unwatch') return { present: false, gone: true }
      return {
        present:
          now -
            (c.op === 'watch'
              ? Math.min(row.seen0, row.seen1)
              : seat === 0
                ? row.seen1
                : row.seen0) <
          35000,
        room: present(state, c.op === 'watch' ? -1 : seat, code, row.rev + 1, 0),
        ...(c.op === 'read' || c.op === 'watch' ? {} : { error: stoppedRulesText }),
        social: await channel.snapshot(),
      }
    }
    if (c.op === 'watch' || c.op === 'unwatch') {
      if (c.op === 'unwatch') {
        if (entering) await channel.leave()
        return { present: false, gone: true }
      }
      if (entering) await channel.watch()
      return {
        present: now - row.seen0 < 35000 && now - row.seen1 < 35000,
        room: state && row.rev !== rev ? present(state, -1, code, row.rev, cursor) : undefined,
        social: await channel.snapshot(),
      }
    }
    if (c.op === 'react') {
      const game = state!
      if (game.round !== c.round || game.closed) return problem('Ván này đã khép lại.')
      return channel.react(entering ? -1 : seat, c.icon, c.round)
    }
    if (entering && c.op !== 'join' && state?.lastRemoved === token)
      return problem('Chủ phòng đã mời bạn ra. Cần mã K mới để vào đấu lại.', true)
    if (entering && (c.op !== 'join' || row.guest))
      return problem(
        c.op === 'join' ? 'Phòng đã đủ hai người.' : 'Không còn quyền vào ghế này.',
        true,
      )
    const seen = seat === 0 ? 'seen0' : 'seen1'
    const active = now - (seat === 0 ? row.seen1 : row.seen0) < 35000
    if (c.op === 'read' || (c.op === 'join' && !entering)) {
      if (now - row[seen] > 12000)
        await query(
          'UPDATE tv_rooms SET ' +
            seen +
            '=? WHERE code=? AND ' +
            (seat ? 'guest' : 'owner') +
            '=?',
          now,
          code,
          token,
        ).run()
      return {
        present: active,
        social: await channel.snapshot(),
        room: state && row.rev !== rev ? present(state, seat, code, row.rev, cursor) : undefined,
      }
    }
    const r = state!
    // A guest can vacate only their own pre-game seat. Revoke K in the same
    // write as releasing the seat, even if the host is between polls.
    const guestLeaving = c.op === 'leave' && seat === 1 && !r.game
    if (c.op === 'kick' || c.op === 'rotate' || guestLeaving) {
      if (!guestLeaving && seat !== 0) return problem('Chỉ chủ phòng được quản lý ghế và mã K.')
      if (r.game || r.closed) return problem('Ván đã bắt đầu. Không thể thay đổi ghế hoặc mã K.')
      const freeSeat = c.op !== 'rotate'
      if (r.round !== c.round || row.rev !== c.rev || freeSeat !== !!row.guest)
        return {
          error: 'Phòng vừa thay đổi. Hãy kiểm tra lại trước khi xác nhận.',
          present: active,
          room: present(r, seat, code, row.rev, cursor),
        }
      if (freeSeat) {
        if (guestLeaving) delete r.lastRemoved
        else r.lastRemoved = row.guest
        // Unlock the host's draft. The next pairing draws sides and colors anew.
        r.seats = [{ name: r.seats[0].name }]
        delete r.first
      }
      r.inviteVersion = (r.inviteVersion ?? 0) + 1
      const updated = await query(
        `UPDATE tv_rooms SET guest='',seen1=0,data=?,rev=rev+1,seen0=CASE WHEN ?=0 THEN ? ELSE seen0 END,expires=?
        WHERE code=? AND owner=? AND rev=? AND guest=?`,
        JSON.stringify(r),
        seat,
        now,
        now + ttl,
        code,
        row.owner,
        row.rev,
        row.guest,
      ).run()
      if (!updated.meta.changes) continue
      if (freeSeat)
        await query(
          'DELETE FROM tv_social WHERE code=? AND owner=? AND member=? AND seat=1',
          code,
          row.owner,
          row.guest,
        ).run()
      if (guestLeaving) return { gone: true, present: false }
      return { present: false, room: present(r, 0, code, row.rev + 1, cursor) }
    }
    if (c.op === 'leave') {
      if (r.game && r.game.won < 0) return problem('Hãy nhận thua nếu muốn kết thúc trận.')
      if (r.round !== c.round || row.rev !== c.rev)
        return {
          present: active,
          room: present(r, seat, code, row.rev, cursor),
          error: 'Phòng vừa thay đổi. Kiểm tra trước khi rời.',
        }
      // Either side can leave a finished match without removing the other player's result.
      if (r.game) {
        r.seats[seat].again = false
        r.closed = true
      } else {
        if (
          (await query('DELETE FROM tv_rooms WHERE code=? AND rev=?', code, row.rev).run()).meta
            .changes
        )
          return { gone: true, present: false }
        continue
      }
    } else if (c.op === 'join') {
      if (r.game || r.closed || r.seats.length !== 1)
        return problem('Ghế này không còn trống.', true)
      stopOutdatedRound(r)
      r.seats.push({ name: nick(c.name) })
    } else {
      try {
        if (r.closed || c.round !== r.round) throw new Notice('Vòng đấu đã thay đổi.')
        if (
          ['play', 'offer', 'decline', 'accept', 'claim', 'continue', 'resign'].includes(c.op) &&
          (r.seq !== cursor || (['accept', 'decline', 'offer'].includes(c.op) && row.rev !== c.rev))
        )
          throw new Notice('Bàn đã thay đổi. Hãy xem nước mới nhất.')
        apply(r, seat, c, now)
      } catch (e) {
        if (e instanceof Notice)
          return {
            present: active,
            error: e.message,
            room: present(r, seat, code, row.rev, cursor),
          }
        throw e
      }
    }
    // Compare-and-swap. A competing write reloads the row before validation.
    const result = await query(
      'UPDATE tv_rooms SET guest=?,data=?,rev=rev+1,' +
        seen +
        '=?,expires=? WHERE code=? AND rev=? AND owner=?',
      entering ? token : row.guest,
      JSON.stringify(r),
      now,
      now + ttl,
      code,
      row.rev,
      row.owner,
    ).run()
    if (result.meta.changes)
      return c.op === 'leave'
        ? { present: false, gone: true }
        : { present: active, room: present(r, seat, code, row.rev + 1, cursor) }
  }
  return problem('Phòng đang cập nhật. Hãy thử lại.')
}

export async function api(request: Request, db: Database) {
  if (
    request.method !== 'POST' ||
    request.headers.get('content-type')?.split(';')[0] !== 'application/json'
  )
    return reply(problem('Yêu cầu không hợp lệ.'), 405)
  const site = request.headers.get('sec-fetch-site')
  if (site && site !== 'same-origin' && site !== 'none')
    return reply(problem('Truy cập khác nguồn.'), 403)
  if (Number(request.headers.get('content-length')) > 2048)
    return reply(problem('Yêu cầu quá dài.'), 413)
  try {
    const data = await request.text()
    if (data.length > 2048) return reply(problem('Yêu cầu quá dài.'), 413)
    return reply(await handle(db, JSON.parse(data)))
  } catch (e) {
    if (e instanceof Notice) return reply(problem(e.message))
    if (e instanceof SyntaxError) return reply(problem('Sai định dạng.'), 400)
    return reply(problem('Dịch vụ phòng đang bận. Hãy kết nối lại.'), 503)
  }
}
