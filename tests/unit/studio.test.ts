// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createApp, nextTick, type App } from 'vue'
import Studio from '../../studio/App.vue'

let app: App
beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>'
  app = createApp(Studio)
  app.mount('#app')
})
afterEach(() => {
  app.unmount()
  document.body.replaceChildren()
})

async function click(label: string) {
  const btn = Array.from(document.querySelectorAll('button')).find((x) =>
    x.textContent?.includes(label),
  )
  if (!btn) throw new Error(label)
  btn.click()
  await nextTick()
}
it('Xử lý Hộ Giá, xem diễn biến và hoàn tác', async () => {
  await click('Ấn cuối')
  expect(document.querySelector('.board')?.textContent).toContain('1 Ấn')
  await click('Đẩy 1 bước')
  expect(document.querySelector('ol')?.textContent).toContain('Hộ Giá')
  expect(document.querySelector('.board')?.textContent).toContain('0 Ấn')
  await click('Hoàn tác')
  expect(document.querySelector('.board')?.textContent).toContain('1 Ấn')
})
it('Tra mã chiêu và đổi góc nhìn', async () => {
  const field = document.querySelector('input')!
  field.value = 'XP-V:4'
  field.dispatchEvent(new Event('input'))
  await nextTick()
  expect(document.querySelectorAll('article')).toHaveLength(1)
  expect(document.querySelector('article')?.textContent).toContain('Vạn mã')
  const perspective = document.querySelector('select')!
  perspective.selectedIndex = 1
  perspective.dispatchEvent(new Event('change'))
  await nextTick()
  const unknown = Array.from(document.querySelectorAll('.lanes strong')).filter(
    (x) => x.textContent === 'Quân ẩn',
  )
  expect(unknown).toHaveLength(4)
})
it('Thế chặn và VU lấy hành động từ engine', async () => {
  await click('Kháng Chỉ')
  expect(document.querySelector('.actions')?.textContent).toContain('Kháng Chỉ')
  await click('Vương Uy')
  await click('Vạn mã')
  expect(document.querySelector('ol')?.textContent).toContain('Vạn mã')
  expect(document.querySelector('.actions')?.textContent).not.toContain('Kháng Chỉ')
})
it('Thế Tứ Sắc thiếu tướng cho khai Vương Uy ba màu hoặc lên Tán Kỳ', async () => {
  await click('Tứ Sắc thiếu tướng')
  expect(document.querySelector('.actions')?.textContent).toContain('Tán Kỳ Vương')
  await click('Tứ kỳ khai trận')
  expect(document.querySelector('ol')?.textContent).toContain('Tứ kỳ khai trận')
  expect(document.querySelector('ol')?.textContent).not.toContain('Q Xanh dương · Tiến')
  await click('Hoàn tác')
  expect(document.querySelector('.actions')?.textContent).toContain('Tán Kỳ Vương')
})
it('Thế Hồi Triều cho kéo Thợ lặn, phản công và hoàn tác', async () => {
  await click('Hồi Triều · Kéo Thợ lặn')
  await click('Đẩy 1 bước')
  await click('Kéo dây')
  await click('Cho qua')
  expect(document.querySelector('ol')?.textContent).toContain('được kéo từ Vực lên ô 2')
  await click('Nhường')
  expect(document.querySelector('.actions')?.textContent).toContain('Đòn ngược')
  await click('Hoàn tác')
  await click('Rút quân')
  await click('Cho qua')
  expect(document.querySelector('.actions')?.textContent).not.toContain('Đòn ngược')
})
it('Thế Dẫn triều phân biệt Tướng đang lộ và quân đang ẩn', async () => {
  await click('Hồi Triều · Dẫn triều')
  await click('Dẫn triều · Vương Lệnh → P Xanh nhạt')
  await click('Cho qua')
  expect(document.querySelector('ol')?.textContent).toContain('Q Xanh nhạt · Tiến từ ô 0 đến ô 2')

  await click('Hồi Triều · Dẫn triều')
  await click('Dẫn triều · Vương Lệnh → P Xanh dương')
  await click('Cho qua')
  expect(document.querySelector('ol')?.textContent).toContain('P Xanh dương · Tiến từ ô 1 đến ô 2')
  expect(document.querySelector('ol')?.textContent).not.toContain('Q Xanh dương · Tiến')
})
