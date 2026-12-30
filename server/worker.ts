import { api, type Database } from './api.ts'
declare const FILES: Record<string, [string, string]>
const assets = FILES
// Static build files only. Reuse the decoded bytes for the lifetime of this
// instance. Room responses are handled by /api/pvp before any asset lookup.
const decoded = new Map<string, Uint8Array<ArrayBuffer>>()
function assetBytes(file: string, payload: string) {
  const cached = decoded.get(file)
  if (cached) return cached
  const binary = atob(payload)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  decoded.set(file, bytes)
  return bytes
}
export default {
  async fetch(request: Request, env: { DB: Database }) {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/pvp') return api(request, env.DB)
    const file = pathname === '/' ? '/index.html' : pathname
    if (!Object.hasOwn(assets, file) || !['GET', 'HEAD'].includes(request.method))
      return new Response('Not found', { status: 404 })
    const [type, payload] = assets[file]
    return new Response(request.method === 'HEAD' ? null : assetBytes(file, payload), {
      headers: {
        'Content-Type': type,
        'Cache-Control': file.startsWith('/assets/')
          ? 'public, max-age=31536000, immutable'
          : 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      },
    })
  },
}
