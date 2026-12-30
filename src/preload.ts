// Each job represents one finished resource or module graph, never elapsed time.
export type Job = { label: string; run: () => Promise<unknown> }
export type Progress = { done: number; total: number; failed: number; label: string }

export async function warmResources(
  jobs: readonly Job[],
  report: (progress: Progress) => void,
  parallel = 6,
) {
  const pending = new Set(jobs)
  let failed = 0,
    cursor = 0
  const total = jobs.length
  const update = () =>
    report({
      done: total - pending.size,
      total,
      failed,
      label: pending.values().next().value?.label ?? 'Đang vào game',
    })
  update()
  async function next() {
    while (cursor < total) {
      const job = jobs[cursor++]
      try {
        await job.run()
      } catch {
        // Images, worker and optional screens can still load on demand.
        failed++
      }
      pending.delete(job)
      update()
    }
  }
  await Promise.all(Array.from({ length: Math.min(total, Math.max(1, parallel)) }, next))
  return failed
}

// Keep the decoded resources reachable across menu and arena unmounts. The
// browser can evict decoded surfaces under memory pressure on a small phone.
const images = new Map<string, Promise<HTMLImageElement>>()
export function decodeArt(url: string) {
  const cached = images.get(url)
  if (cached) return cached
  const img = new Image()
  img.decoding = 'async'
  const ready = new Promise<HTMLImageElement>((resolve, reject) => {
    img.onload = () => {
      img.onload = img.onerror = null
      if (typeof img.decode !== 'function') return resolve(img)
      img.decode().then(
        () => resolve(img),
        () => (img.naturalWidth ? resolve(img) : reject(new Error('SVG'))),
      )
    }
    img.onerror = () => {
      img.onload = img.onerror = null
      reject(new Error('SVG'))
    }
    img.src = url
  })
  images.set(url, ready)
  void ready.catch(() => images.delete(url))
  return ready
}
