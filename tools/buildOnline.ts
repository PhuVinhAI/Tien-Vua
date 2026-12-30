import { build } from 'esbuild'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { extname } from 'node:path'
const files: Record<string, [string, string]> = {}
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
  '.png': 'image/png',
}
const folder = '.build/web'
for (const name of readdirSync(folder, { recursive: true, encoding: 'utf8' })) {
  const mime = types[extname(name)]
  if (!mime) continue
  files['/' + name.replaceAll('\\', '/')] = [
    mime,
    readFileSync(folder + '/' + name).toString('base64'),
  ]
}
if (!files['/index.html']) throw Error('Thiếu giao diện')
rmSync('dist', { force: true, recursive: true })
mkdirSync('dist/.openai', { recursive: true })
if (existsSync('.openai/hosting.json'))
  copyFileSync('.openai/hosting.json', 'dist/.openai/hosting.json')
await build({
  entryPoints: ['server/worker.ts'],
  bundle: true,
  platform: 'browser',
  target: 'es2022',
  format: 'esm',
  minify: true,
  define: { FILES: JSON.stringify(files) },
  outfile: 'dist/server/index.js',
})
console.log('Worker PvP · ' + Object.keys(files).length + ' tài nguyên')
