import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync } from 'node:fs'
import type { Database } from './api.ts'
// The preview and integration tests use the same SQL and CAS operations as D1.
export function localDatabase() {
  const db = new DatabaseSync(':memory:')
  for (const file of readdirSync('drizzle')
    .filter((n) => n.endsWith('.sql'))
    .sort())
    db.exec(readFileSync('drizzle/' + file, 'utf8'))
  const adapter: Database = {
    prepare(sql) {
      const stmt = db.prepare(sql)
      let args: (number | string)[] = []
      return {
        bind(...params) {
          args = params
          return this
        },
        async first<T>() {
          return (stmt.get(...args) ?? null) as T | null
        },
        async run() {
          return { meta: { changes: Number(stmt.run(...args).changes) } }
        },
      }
    },
  }
  return { adapter, db }
}
