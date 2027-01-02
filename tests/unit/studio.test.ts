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

async function click(label: string, buttons = 'button') {
  const btn = Array.from(document.querySelectorAll<HTMLButtonElement>(buttons)).find((x) =>
    buttons.startsWith('nav') ? x.textContent?.trim() === label : x.textContent?.includes(label),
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
  field.value = 'XP-V94:4'
  field.dispatchEvent(new Event('input'))
  await nextTick()
  expect(
    Array.from(document.querySelectorAll('article')).some((card) =>
      card.textContent?.includes('Phá Quan'),
    ),
  ).toBe(true)
  field.value = 'XP-V94:4'
  field.dispatchEvent(new Event('input'))
  await nextTick()
  expect(document.querySelector('article')?.textContent).toContain('Phá Quan')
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
  await click('Kháng Chỉ', 'nav[aria-label="Chọn thế cờ"] button')
  expect(document.querySelector('.actions')?.textContent).toContain('Kháng Chỉ')
  await click('Vương Uy')
  await click('Phá Quan ·', '.actions button')
  expect(document.querySelector('ol')?.textContent).toContain('Phá Quan')
  expect(document.querySelector('.actions')?.textContent).not.toContain('Kháng Chỉ')
})
it('Thế Tứ Sắc thiếu tướng cho khai Vương Uy ba màu vào đúng một đích', async () => {
  await click('Tứ Sắc thiếu tướng')
  await click('Tứ Kỳ Khai Trận · P Vàng → Q Vàng', '.actions button')
  expect(document.querySelector('ol')?.textContent).toContain('Q Vàng · Tiến từ ô 2 đến ô 3')
  expect(document.querySelector('ol')?.textContent).not.toContain('Q Xanh nhạt · Tiến')
  await click('Hoàn tác')
  expect(document.querySelector('.actions')?.textContent).toContain('Tứ Kỳ Khai Trận')
})
it('Thế Hồi Triều cho kéo Thợ lặn, phản công và hoàn tác', async () => {
  await click('Hồi Triều · Kéo Thợ lặn')
  await click('Đẩy 1 bước')
  await click('Kéo Dây')
  await click('Cho qua')
  expect(document.querySelector('ol')?.textContent).toContain('được kéo từ Vực lên ô 2')
  await click('Nhường')
  expect(document.querySelector('.actions')?.textContent).toContain('Đòn Ngược')
  await click('Hoàn tác')
  await click('Rút Về Cửa · Lùi 1 bước · Vương Lệnh → Q Xanh dương')
  await click('Cho qua')
  expect(document.querySelector('.actions')?.textContent).not.toContain('Đòn Ngược')
})
it('Thế Dẫn Triều cùng hiệu ứng khi chọn Tướng lộ và Tướng ẩn', async () => {
  await click('Hồi Triều · Dẫn Triều')
  await click('Dẫn Triều · Vương Lệnh → P Xanh nhạt')
  await click('Cho qua')
  expect(document.querySelector('ol')?.textContent).toContain('P Xanh nhạt · Tiến từ ô 1 đến ô 2')
  expect(document.querySelector('ol')?.textContent).not.toContain('Q Xanh nhạt · Tiến')

  await click('Hồi Triều · Dẫn Triều')
  await click('Dẫn Triều · Vương Lệnh → P Xanh dương')
  await click('Cho qua')
  expect(document.querySelector('ol')?.textContent).toContain('P Xanh dương · Tiến từ ô 1 đến ô 2')
  expect(document.querySelector('ol')?.textContent).not.toContain('Q Xanh dương · Tiến')
})

it('Triều Dâng chỉ vẽ nước phía P, hiện phạm vi trong bảng và cho Bơi né', async () => {
  await click('Lam Hải · Triều Dâng')
  expect(document.querySelectorAll('[data-terrain="clouds"]')).toHaveLength(2)
  await click('Gọi Nước')
  expect(document.querySelectorAll('[data-field="flood"]')).toHaveLength(0)
  await click('Cho qua')
  expect(document.querySelectorAll('[data-side="P"] [data-field="flood"]')).toHaveLength(1)
  expect(document.querySelectorAll('[data-side="Q"] [data-field="flood"]')).toHaveLength(0)
  expect(document.querySelectorAll('[data-terrain="water"]')).toHaveLength(1)
  await click('Cầu Ngập')
  const panel = document.querySelector('dialog[open] .field-effects-panel')!
  expect(panel.textContent).toContain('Phe P · Đến hết lượt 2')
  expect(panel.textContent).toContain('Phe P tạo')
  document.querySelector<HTMLButtonElement>('dialog button[aria-label="Đóng"]')!.click()
  await nextTick()
  await click('Cầu Mây')
  expect(document.querySelector('dialog[open] .field-effects-panel')?.textContent).toContain(
    'Sân này chưa có hiệu ứng.',
  )
  document.querySelector<HTMLButtonElement>('dialog button[aria-label="Đóng"]')!.click()
  await nextTick()
  await click('Nhường')
  await click('Nhường')
  await click('Án phí · Q Hồng → P Xanh dương')
  await click('Bơi né · P Xanh dương')
  expect(document.querySelector('ol')?.textContent).toContain('P Xanh dương bơi né Án phí')
  expect(document.querySelector('[data-side="P"] .swim-wake')).not.toBeNull()
  const swimmer = document.querySelectorAll('[data-side="P"] .studio-lane')[2]
  expect(swimmer.querySelector('.swim-mark[title="Vừa Bơi né"]')).not.toBeNull()
  expect(document.querySelectorAll('.swim-mark')).toHaveLength(1)
  await click('Hoàn tác')
  expect(document.querySelector('[data-side="P"] .swim-wake')).toBeNull()
  expect(document.querySelector('.swim-mark')).toBeNull()
  expect(document.querySelector('.actions')?.textContent).toContain('Bơi né · P Xanh dương')
})

it('Phòng thử xem Bão Biển, đổi nhịp gió lấy Triều Dâng và hoàn tác trận hòa', async () => {
  await click('Phục Bão · Gọi Bão và Kéo Bão')
  expect(document.querySelector('.board .storm-backdrop')).toBeNull()
  await click('Gọi Bão', '.actions button')
  await click('Cho qua')
  expect(document.querySelector('.board .storm-backdrop')).toBeTruthy()
  expect(document.querySelector('.world-badge')?.textContent).toContain('P·3')
  await click('Thế giới')
  expect(
    document.querySelector('dialog [role="tab"][aria-selected="true"]')?.textContent,
  ).toContain('Thời tiết')
  expect(document.querySelector('dialog .weather-panel h3')?.textContent).toBe('Bão Biển')
  expect(document.querySelector('dialog .weather-panel')?.textContent).toContain(
    'Phe P gọi · Còn 3 nhịp',
  )
  document.querySelector<HTMLButtonElement>('dialog button[aria-label="Đóng"]')!.click()
  await nextTick()
  await click('Nhường')
  await click('Kéo Bão', '.actions button')
  await click('Cho qua')
  expect(document.querySelector('.world-badge')?.textContent).toContain('P·2')
  expect(document.querySelector('[data-side="P"] [data-field="flood"]')).toBeTruthy()
  expect(document.querySelector('[data-side="Q"] [data-field="flood"]')).toBeNull()
  await click('Nhường')
  await click('Nhường')
  expect(document.querySelector('.world-badge')?.textContent).toContain('P·1')
  expect(document.querySelector('ol')?.textContent).toContain('Gió xô qua toàn sân')

  await click('Phục Bão · Hai Vua ở mép')
  await click('Nhường')
  await click('Nhường')
  expect(document.querySelector('.moves h2')?.textContent).toBe('Hai phe hòa')
  expect(document.querySelector('.board .storm-backdrop')).toBeNull()
  expect(document.querySelector('ol')?.textContent).toContain('Hai Vua cùng bị Bão Biển')
  await click('Hoàn tác')
  expect(document.querySelector('.world-badge')?.textContent).toContain('P·1')
  expect(document.querySelector('.moves h2')?.textContent).toBe('Đến quyền Q')
})

it('Trời Quang chỉ hiện thông tin thời tiết và Studio cho dựng cờ khi hết hồi', async () => {
  await click('Phục Bão · Gọi bão lần nữa')
  await click('Nhường')
  await click('Nhường')
  const badge = document.querySelector<HTMLButtonElement>('.world-badge')!
  expect(badge.querySelector('.storm-count')).toBeNull()
  badge.click()
  await nextTick()
  const panel = document.querySelector('dialog[open] .weather-panel')!
  expect(panel.querySelector('h3')?.textContent).toBe('Trời Quang')
  expect(panel.querySelector('strong')?.textContent).toBe('Toàn sân')
  expect(panel.querySelector('p')?.textContent).toBe('Chưa có hiệu ứng thời tiết.')
  document.querySelector<HTMLButtonElement>('dialog button[aria-label="Đóng"]')!.click()
  await nextTick()
  for (const turn of [7, 8]) {
    expect(document.querySelector('.board > .row strong')?.textContent).toContain('Lượt ' + turn)
    expect(badge.querySelector('.storm-count')).toBeNull()
    expect(document.querySelector('.actions')?.textContent).not.toMatch(/Dựng Phong Kỳ|Gọi Bão/)
    await click('Nhường')
    await click('Nhường')
    await click('Đẩy 1 bước')
    await click('Nhường')
    await click('Nhường')
  }
  expect(badge.textContent?.trim()).toBe('Thế giới')
  expect(badge.querySelector('.storm-count')).toBeNull()
  await click('Dựng Phong Kỳ')
  await click('Cho qua')
  expect(badge.textContent).toContain('P·2')
})
