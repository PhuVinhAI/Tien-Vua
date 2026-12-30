import { cooldown, faces, type Social, type Reply } from '../src/features/pvp/protocol.ts'
import type { Database } from './api.ts'

// Social traffic has its own lifetime and never changes game revision, clocks or turn.
export function socialChannel(
  db: Database,
  code: string,
  owner: string,
  token: string,
  now: number,
  faceCount?: number,
) {
  // Clients already in a v63 room only have artwork for IDs 0–7.
  const supported =
    typeof faceCount === 'number' && Number.isInteger(faceCount) && faceCount > 0
      ? Math.min(faceCount, faces.length)
      : 8
  const sql = (text: string, ...args: (string | number)[]) =>
    db.prepare(text).bind(code, owner, ...args)
  async function snapshot(): Promise<Social> {
    const row = await db
      .prepare(
        `SELECT
  coalesce(sum(CASE WHEN seat=-1 AND seen>? THEN 1 ELSE 0 END),0) AS audience,
  json_group_array(json_object('seat',seat,'icon',icon,'at',sent,'round',round))
  FILTER (WHERE sent>? AND icon>=0 AND icon<?) AS events
  FROM tv_social WHERE code=? AND owner=? AND seen>?
    AND (seat<>1 OR member=(SELECT guest FROM tv_rooms WHERE code=tv_social.code AND owner=tv_social.owner))`,
      )
      .bind(now - 35000, now - 60000, supported, code, owner, now - 60000)
      .first<{ audience: number; events: string }>()
    const events: Social['events'] = JSON.parse(row?.events || '[]')
    return { count: row?.audience ?? 0, events: events.sort((a, b) => a.at - b.at).slice(-8), now }
  }
  async function watch() {
    const last = await sql(
      'SELECT seen FROM tv_social WHERE code=? AND owner=? AND member=? AND seat=-1',
      token,
    ).first<{ seen: number }>()
    if (!last || now - last.seen >= 12000)
      await sql(
        `INSERT INTO tv_social(code,owner,member,seat,seen) VALUES(?,?,?,-1,?)
    ON CONFLICT(code,owner,member) DO UPDATE SET seen=excluded.seen WHERE seat=-1`,
        token,
        now,
      ).run()
  }
  async function leave() {
    await sql(
      'UPDATE tv_social SET seen=0 WHERE code=? AND owner=? AND member=? AND seat=-1',
      token,
    ).run()
  }
  async function react(seat: number, icon: number, round: number): Promise<Reply> {
    if (!Number.isInteger(icon) || icon < 0 || icon >= faces.length)
      return { error: 'Biểu cảm không hợp lệ.', present: true }
    if (
      seat === -1 &&
      !(await sql(
        'SELECT 1 AS ok FROM tv_social WHERE code=? AND owner=? AND member=? AND seat=-1 AND seen>?',
        token,
        now - 35000,
      ).first())
    )
      return { error: 'Hãy vào khán đài trước.', present: true }
    const result = await sql(
      `INSERT INTO tv_social(code,owner,member,seat,seen,sent,icon,round) VALUES (?,?,?,?,?,?,?,?)
   ON CONFLICT(code,owner,member) DO UPDATE SET seat=excluded.seat,seen=excluded.seen,sent=excluded.sent,icon=excluded.icon,round=excluded.round
   WHERE tv_social.sent<=?`,
      token,
      seat,
      now,
      now,
      icon,
      round,
      now - cooldown,
    ).run()
    if (!result.meta.changes) return { error: 'Chờ một chút trước khi gửi tiếp.', present: true }
    return { present: true, social: await snapshot() }
  }
  return { snapshot, watch, leave, react }
}
