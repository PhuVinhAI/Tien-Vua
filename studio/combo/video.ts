import { BufferTarget, canEncodeVideo, CanvasSource, Mp4OutputFormat, Output } from 'mediabunny'

export async function createEncoder(width: number, height: number, fps: number) {
  const bitrate = 4_500_000
  if (!(await canEncodeVideo('avc', { width, height, bitrate })))
    throw new Error('Trình duyệt chưa hỗ trợ mã hóa H.264. Hãy dùng Chrome hoặc Edge có H.264.')

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { alpha: false })
  if (!context) throw new Error('Không tạo được canvas xuất video.')

  const target = new BufferTarget()
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target })
  const source = new CanvasSource(canvas, { codec: 'avc', bitrate })
  output.addVideoTrack(source, { frameRate: fps })
  await output.start()
  let index = 0

  return {
    async capture(jpeg: string, frames: number) {
      const bytes = Uint8Array.from(atob(jpeg), (value) => value.charCodeAt(0))
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }))
      try {
        context.drawImage(bitmap, 0, 0, width, height)
      } finally {
        bitmap.close()
      }
      for (let n = 0; n < frames; n++) {
        await source.add(index / fps, 1 / fps)
        index++
      }
    },
    async finish() {
      source.close()
      await output.finalize()
      if (!target.buffer) throw new Error('Bộ mã hóa chưa trả về video.')
      const url = URL.createObjectURL(new Blob([target.buffer], { type: 'video/mp4' }))
      const download = document.createElement('a')
      download.href = url
      download.download = 'combo.mp4'
      download.click()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
    },
  }
}
