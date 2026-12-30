import { defineConfig } from 'vite'
import { localDatabase } from './server/local'
import { cloudflareDatabase } from './server/cloudflare'
import { api } from './server/api'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('.', import.meta.url))
export default defineConfig(({ mode }) => ({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    outDir: mode === 'studio' ? '.build/studio' : 'dist',
    emptyOutDir: true,
    rollupOptions: { input: resolve(root, mode === 'studio' ? 'studio/index.html' : 'index.html') },
  },
  server: {
    host: '127.0.0.1',
    watch: { ignored: ['**/.build/**', '**/release/**', '**/apps/**'] },
    fs: {
      deny: [
        '**/.build/**',
        '**/release/**',
        '**/apps/**',
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/.wrangler/**',
        '.dev.vars*',
        'wrangler.*.json',
        '*.sqlite*',
      ],
    },
  },
  plugins: [
    vue(),
    {
      name: 'tien-vua-pvp-preview',
      async configureServer(server) {
        const remote = mode === 'cloudflare'
        const database = remote ? await cloudflareDatabase() : localDatabase()
        const { adapter } = database
        server.httpServer?.once('close', () => {
          if ('db' in database) database.db.close()
          else void database.dispose()
        })
        server.config.logger.info(
          remote ? 'PvP · Cloudflare D1 thật (tien-vua-dev)' : 'PvP · SQLite tạm trên máy',
        )
        server.middlewares.use('/api/pvp', async (req, res) => {
          if (req.url?.split('?')[0] !== '/') {
            res.writeHead(404).end()
            return
          }
          const buffers: Buffer[] = []
          let size = 0
          for await (const part of req) {
            size += part.length
            if (size > 2048) {
              res.writeHead(413).end()
              return
            }
            buffers.push(part)
          }
          const r = await api(
            new Request('http://localhost/api/pvp', {
              method: req.method,
              headers: req.headers as Record<string, string>,
              body: req.method === 'POST' ? Buffer.concat(buffers).toString() : undefined,
            }),
            adapter,
          )
          res.writeHead(r.status, Object.fromEntries(r.headers.entries())).end(await r.text())
        })
      },
    },
  ],
}))
