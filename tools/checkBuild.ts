import { readdirSync, readFileSync } from 'node:fs'

// Only the public client may be served by a static host or packaged in an app.
const paths = new Set(
  readdirSync('dist', { recursive: true, encoding: 'utf8' }).map((p) => p.replaceAll('\\', '/')),
)
for (const path of paths) {
  if (
    ![
      'assets',
      'index.html',
      'THIRD-PARTY.txt',
      'tien-vua.webmanifest',
      'crown-180.png',
      'crown-192.png',
      'crown-512.png',
    ].includes(path) &&
    !/^assets\/[-a-zA-Z0-9_.]+\.(js|css|svg|ttf|png|webp|woff2)$/.test(path)
  )
    throw Error('Cần kiểm tra tệp ngoài danh sách công khai trong dist/ · ' + path)
}
const html = readFileSync('dist/index.html', 'utf8')
const refs = [...html.matchAll(/(?:href|src)="\.\/(assets\/[^"]+)"/g)]
if (!refs.length || refs.some(([, path]) => !paths.has(path))) throw Error('Thiếu tài nguyên web.')
if (![...paths].some((path) => path.startsWith('assets/bot.worker-') && path.endsWith('.js')))
  throw Error('Thiếu Web Worker của máy.')
