import { defineConfig } from 'vite'
import { localDatabase } from './server/local'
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
    outDir: mode === 'studio' ? '.build/studio' : '.build/web',
    emptyOutDir: true,
    rollupOptions: { input: resolve(root, mode === 'studio' ? 'studio/index.html' : 'index.html') },
  },
  server: { host: '127.0.0.1' },
  plugins: [
    vue(),
    {
      name: 'tien-vua-pvp-preview',
      configureServer(server) {
        const { adapter, db } = localDatabase()
        server.httpServer?.once('close', () => db.close())
        server.middlewares.use('/api/pvp', async (req, res) => {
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
