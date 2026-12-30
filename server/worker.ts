import { api, type Database } from './api.ts'

// Static assets are served directly by the host. The Worker only handles the API and misses.
export default {
  async fetch(request: Request, env: { DB: Database }) {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/pvp') return api(request, env.DB)
    return new Response('Not found', { status: 404 })
  },
}
