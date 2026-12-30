import { expect, it } from 'vitest'
import worker from '../../server/worker'
import { localDatabase } from '../../server/local'

it('Worker chỉ phục vụ đúng đường dẫn PvP, không lưu đệm phản hồi và từ chối khác nguồn', async () => {
  const { adapter: DB, db } = localDatabase()
  const request = (path: string, init?: RequestInit) =>
    worker.fetch(new Request('https://example.test' + path, init), { DB })
  try {
    for (const path of ['/', '/studio/', '/api/pvp/other', '/wrangler.dev.json']) {
      expect((await request(path)).status).toBe(404)
    }
    expect((await request('/api/pvp')).status).toBe(405)
    const post = (site: string) =>
      request('/api/pvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Sec-Fetch-Site': site },
        body: JSON.stringify({ op: 'create', name: 'Chủ', token: '1'.repeat(64) }),
      })
    expect((await post('cross-site')).status).toBe(403)
    const result = await post('same-origin')
    expect(result.headers.get('cache-control')).toBe('private, no-store')
    expect((await result.json()).room.seat).toBe(0)
  } finally {
    db.close()
  }
})
