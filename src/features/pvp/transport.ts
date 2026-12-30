import { homepage } from '../../../package.json'

// Both packaged clients share public invitation links with browser players.
export function invitationBase() {
  return import.meta.env.MODE === 'game' ? homepage : location.origin + location.pathname
}

// The WebView keeps assets local. Its native HTTP client sends only game commands.
export async function pvpRequest(request: RequestInit & { body: string }) {
  if (import.meta.env.MODE === 'game') {
    const { Capacitor, CapacitorHttp } = await import('@capacitor/core')
    if (Capacitor.getPlatform() === 'android') {
      request.signal?.throwIfAborted()
      const reply = await CapacitorHttp.post({
        url: new URL('/api/pvp', homepage).href,
        headers: { 'Content-Type': 'application/json' },
        data: JSON.parse(request.body),
        responseType: 'json',
        connectTimeout: 4500,
        readTimeout: 6000,
        disableRedirects: true,
      })
      request.signal?.throwIfAborted()
      return new Response(JSON.stringify(reply.data), {
        status: reply.status,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      })
    }
  }
  return fetch('/api/pvp', request)
}
