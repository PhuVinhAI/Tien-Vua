// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest'
import { homepage } from '../../package.json'
import { invitationBase, pvpRequest } from '../../src/features/pvp/transport'

const bridge = vi.hoisted(() => ({ platform: 'android', post: vi.fn() }))
vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => bridge.platform },
  CapacitorHttp: { post: bridge.post },
}))

const payload = { op: 'read', rev: 1 }
const request = { method: 'POST', body: JSON.stringify(payload) }
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})
it('Android dùng API công khai và liên kết mời mở được từ trình duyệt', async () => {
  vi.stubEnv('MODE', 'game')
  bridge.platform = 'android'
  bridge.post.mockResolvedValue({ status: 200, data: { present: true } })
  expect(invitationBase()).toBe(homepage)
  const result = await pvpRequest(request)
  expect(bridge.post).toHaveBeenCalledWith(
    expect.objectContaining({
      url: new URL('/api/pvp', homepage).href,
      data: payload,
      disableRedirects: true,
    }),
  )
  expect(await result.json()).toEqual({ present: true })
})
it('Android bỏ lệnh đã hủy trước khi gọi mạng', async () => {
  vi.stubEnv('MODE', 'game')
  bridge.platform = 'android'
  const task = new AbortController()
  task.abort()
  await expect(pvpRequest({ ...request, signal: task.signal })).rejects.toThrow()
  expect(bridge.post).not.toHaveBeenCalled()
})
it.each(['game', 'production'])('Windows và web gửi lệnh cùng nguồn · %s', async (mode) => {
  vi.stubEnv('MODE', mode)
  bridge.platform = 'web'
  const send = vi.fn().mockResolvedValue(new Response('{}'))
  vi.stubGlobal('fetch', send)
  expect(invitationBase()).toBe(mode === 'game' ? homepage : location.origin + location.pathname)
  await pvpRequest(request)
  expect(send).toHaveBeenCalledWith('/api/pvp', request)
  expect(bridge.post).not.toHaveBeenCalled()
})
