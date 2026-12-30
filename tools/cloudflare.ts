import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import config from '../wrangler.json' with { type: 'json' }

// Keep account-specific identifiers out of the repository and the browser bundle.
const production = process.argv[2] === '--production'
const name = production ? config.d1_databases[0].database_name : 'tien-vua-dev'
function wrangler(args: string[], capture = false) {
  const cli = resolve('node_modules/wrangler/bin/wrangler.js')
  const result = spawnSync(process.execPath, [cli, ...args], {
    stdio: ['inherit', capture ? 'pipe' : 'inherit', 'inherit'],
    encoding: 'utf8',
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    console.error('Kiểm tra tài khoản bằng npx wrangler whoami. Đăng nhập bằng npm run cf:login.')
    process.exit(result.status ?? 1)
  }
  return result.stdout
}
function findDatabase() {
  const databases: { name: string; uuid: string }[] = JSON.parse(
    wrangler(['d1', 'list', '--json'], true),
  )
  return databases.find((db) => db.name === name)
}

let db = findDatabase()
if (production && !db && process.env.GITHUB_ACTIONS === 'true')
  throw Error('Thiếu D1 ' + name + '. Kiểm tra tài khoản và quyền D1 của GitHub Actions.')
if (!db) {
  console.log('Đang tạo D1 · ' + name)
  wrangler(['d1', 'create', name, '--no-update-config'])
  db = findDatabase()
}
if (!db?.uuid) throw Error('Chưa lấy được ID của ' + name + '. Chạy lại npm run cf:setup.')

const target = {
  ...(production ? config : { name, compatibility_date: config.compatibility_date }),
  d1_databases: [
    { ...config.d1_databases[0], database_name: name, database_id: db.uuid, remote: !production },
  ],
}
writeFileSync(
  production ? 'wrangler.production.json' : 'wrangler.dev.json',
  JSON.stringify(target, null, 2) + '\n',
)
console.log('Đã liên kết DB với Cloudflare D1 · ' + name)
