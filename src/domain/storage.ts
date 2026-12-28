import { say } from './navigation'
export const prefix = 'TienVua.hub.v1.' + location.pathname + '.'
export function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(prefix + key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}
export function store(key: string, value: unknown, quiet = false) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(value))
    return true
  } catch {
    if (!quiet) say('Trình duyệt không lưu được. Hãy tải JSON để giữ bộ mới.')
    return false
  }
}
