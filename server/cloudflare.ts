import { existsSync, readFileSync } from 'node:fs'
import type { Database } from './api.ts'

// Only loaded by Vite in Cloudflare mode. Production gets DB directly from the Worker.
export async function cloudflareDatabase() {
  const configPath = 'wrangler.dev.json'
  const binding = existsSync(configPath)
    ? JSON.parse(readFileSync(configPath, 'utf8')).d1_databases?.[0]
    : undefined
  if (
    binding?.binding !== 'DB' ||
    binding.database_name !== 'tien-vua-dev' ||
    !binding.database_id ||
    binding.remote !== true
  )
    throw Error('Chưa cấu hình D1 thật cho phát triển. Chạy npm run cf:setup trước.')

  const { getPlatformProxy } = await import('wrangler')
  const proxy = await getPlatformProxy<{ DB: Database }>({
    configPath,
    // Vercel CLI can create .env.local. The D1 proxy only needs Wrangler's login.
    envFiles: [],
    remoteBindings: true,
    persist: false,
  })
  try {
    // A fresh local database cannot pass this check. Never fall back to SQLite on failure.
    await proxy.env.DB.prepare('SELECT 1 FROM tv_rooms, tv_room_keys, tv_social LIMIT 0').first()
    return { adapter: proxy.env.DB, dispose: proxy.dispose }
  } catch (error) {
    await proxy.dispose()
    throw new Error('Không kết nối được D1. Kiểm tra đăng nhập và chạy npm run cf:setup.', {
      cause: error,
    })
  }
}
