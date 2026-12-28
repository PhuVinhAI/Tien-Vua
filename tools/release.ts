import path from 'node:path'
import { spawnSync } from 'node:child_process'
const root = path.resolve(import.meta.dirname, '..')
function run(exe: string, args: string[]) {
  const p = spawnSync(exe, args, { cwd: root, stdio: 'inherit' })
  if (p.error) throw p.error
  if (p.status !== 0) process.exit(p.status || 1)
}
if (!process.env.npm_execpath) throw Error('Chạy bằng npm run release')
run(process.execPath, [process.env.npm_execpath, 'run', 'verify'])
if (process.platform === 'win32' && spawnSync('py', ['-3', '--version']).status === 0)
  run('py', ['-3', '-X', 'utf8', 'tools/package.py'])
else run(process.platform === 'win32' ? 'python' : 'python3', ['-X', 'utf8', 'tools/package.py'])
