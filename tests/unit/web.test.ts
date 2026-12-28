// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createApp, nextTick, type App } from 'vue'
import Game from '../../src/App.vue'
import { desk, loadDesk, restore, teamKey } from '../../src/domain/desk'
import { go } from '../../src/domain/navigation'
import { teamCode } from '../../src/domain/codes'
import { books } from '../../src/domain/catalog'
import { prefix } from '../../src/domain/storage'
import { updateSaved } from '../../src/features/formation/savedTeams'

let app: App
const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector))
async function click(text: string, selector = 'button') {
  const b = all(selector).find((b) => b.textContent?.trim() === text)
  if (!b) throw new Error('Thiếu nút ' + text + ' trong ' + selector)
  b.click()
  await nextTick()
}
async function at(selector: string, i = 0) {
  const el = all(selector)[i]
  if (!el) throw Error(selector)
  el.click()
  await nextTick()
}
beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>'
  localStorage.clear()
  Object.assign(desk, restore({}))
  go('home')
  app = createApp(Game)
  app.mount('#app')
})
afterEach(() => {
  app.unmount()
  document.body.replaceChildren()
})
it('Tám màn hình Vue dùng chung menu, không đưa bộ điều khiển lên window', async () => {
  const main = document.querySelector('main')
  expect(all('#nav button')).toHaveLength(8)
  for (const name of [
    'Học chơi',
    'Ghép đội',
    'Tra chiêu',
    'Đấu máy',
    'Sổ quân',
    'Bàn ghi',
    'Luật chơi',
    'Thư viện',
  ]) {
    await click(name, '#nav button')
    await vi.waitFor(() => expect(main?.textContent?.length).toBeGreaterThan(45))
    expect(document.querySelector('main')).toBe(main)
    expect(document.querySelector('#nav [aria-current]')?.textContent?.trim()).toBe(name)
    expect(all('[onclick],[oninput],[onchange],[role=alert]')).toHaveLength(0)
  }
  for (const name of ['Duel', 'chooseID', 'mixMeters', 'card', 'teamCode', 'G'])
    expect(name in window).toBe(false)
})
it('Lọc Hợp Binh, mở các tướng và giữ thẻ pack để tra cứu', async () => {
  await click('Pack', '.shelfbar .seg button')
  expect(all('#shelf .book')).toHaveLength(1)
  expect(all('#shelf .book > .cover h3')[0].textContent).toBe('Hợp Binh')
  expect(all('#shelf .members .unitline b').map((x) => x.textContent)).toEqual([
    'Quân sư',
    'Hộ vệ',
    'Du kích',
    'Chưởng kỳ',
  ])
  await click('Xem pack', '#shelf .bookbar button')
  expect(document.querySelector('dialog')?.textContent).toContain('Du kích')
  await at('dialog .modal-close')
  expect(document.body.textContent).not.toMatch(/Thế phối hợp|Kèo đối đầu/)
  await click('Tất cả', '.shelfbar .seg button')
  expect(all('#shelf .book > .cover')).toHaveLength(4)
})
it('Hộp thoại cuộn riêng bên dưới tiêu đề và giữ vị trí khi quay lại', async () => {
  await at('.book .cover')
  const panel = all('dialog[open] > .mp')[0]
  expect(panel.tabIndex).toBe(0)
  expect(panel.previousElementSibling?.classList.contains('mbar')).toBe(true)
  expect(panel.querySelector('.modal-close')).toBeNull()
  panel.scrollTop = 96
  await at('dialog .unitline')
  const child = all('dialog[open] > .mp')[1]
  expect(child.scrollTop).toBe(0)
  child.scrollTop = 180
  await at('dialog .mbar [aria-label="Trở lại"]')
  expect(all('dialog[open] > .mp')).toHaveLength(1)
  expect(panel.scrollTop).toBe(96)
  await at('.modal-close')
  expect(all('dialog[open]')).toHaveLength(0)
})
it('Bộ quân, hồ sơ, so sánh, thẻ chiêu, bộ chọn và danh sách chiêu', async () => {
  await at('.book .cover')
  await at('dialog .unitline')
  expect(all('dialog .ability').length).toBeGreaterThanOrEqual(4)
  await at('dialog .branch-tabs button', 2)
  expect(all('dialog .codex-title h2')[0].textContent).toContain('Chấn Vương')
  await at('dialog .rune-row button', 4)
  await click('Đối chiếu', 'dialog button')
  expect(all('dialog .codex-compare article')).toHaveLength(3)
  expect(
    all('dialog .codex-compare article').every((x) => x.textContent?.includes('Vương Uy')),
  ).toBe(true)
  await click('So sánh', 'dialog button')
  await at('dialog .compare .picker')
  expect(all('[role=option]')).toHaveLength(16)
  await at('[role=option]', 2)
  await at('dialog .modal-close', 2)
  await click('Sổ quân', '#nav button')
  await click('Bảng chiêu')
  expect(all('.levels tbody tr')).toHaveLength(16)
  await click('Tra chiêu', '#nav button')
  await click('Xem thêm')
  await click('Xem thêm')
  expect(all('.record')).toHaveLength(100)
  await click('Nhánh A', '.skill-scopes button')
  await click('VU', '.skill-scopes button')
  expect(all('.record')).toHaveLength(3)
  await click('Đặt lại', '.tools button')
  expect(all('.skill-scopes button[aria-pressed=true]')[0].textContent).toContain('Tất cả')
})
it('Thay ID mang theo đèn và màu, lưu được bàn, lật số và hoàn tác', async () => {
  await click('Ghép đội', '#nav button')
  expect(all('.tv-switch')).toHaveLength(30)
  await at('.tv-force .tv-switch')
  await at('.tv-court .tv-switch')
  await at('.tv-hue')
  await at('dialog .tv-option')
  await at('.tv-id')
  await at('dialog .tv-option', 2)
  expect(desk.marks[0][2]).toBe(0)
  expect(desk.mixMeters[0].force[2]).toBe(1)
  await at('.tv-team:last-child .tv-hue')
  await at('dialog .tv-option', 1)
  expect(desk.observed[1][0]).toBe(2)
  expect(desk.marks[1]).toEqual([-1, -1, -1, -1])
  await click('Bắt đầu ván')
  await click('Vàng', '.boardTop button')
  await click('Lật số', '.lane button')
  await click('Mở ID đã gán')
  await click('Bị ép lộ hoặc khai chiêu cần Lực')
  expect(desk.G?.show[0]).toBe(3)
  await click('Hoàn tác')
  expect(desk.G?.show[0]).toBe(0)
  const before = JSON.stringify(desk.G)
  await click('Ghép đội', '#nav button')
  await click('Đổi bên')
  expect(JSON.stringify(desk.G)).toBe(before)
  expect(JSON.parse(localStorage.getItem('TienVua.hub.v1./.desk')!).slots).toEqual(desk.slots)
})
it('Chủ trò nhập cả hai mã theo thứ tự Q rồi P', async () => {
  await click('Ghép đội', '#nav button')
  await click('Chủ trò')
  const [a, b] = desk.slots.map((x) => x.slice().reverse())
  await click('Nhập mã P và Q')
  const field = document.querySelector<HTMLTextAreaElement>('#teamInput')!
  field.value = teamCode(1, b) + ' ' + teamCode(0, a)
  field.dispatchEvent(new Event('input', { bubbles: true }))
  await nextTick()
  await click('Xếp đội')
  expect(desk.slots).toEqual([a, b])
  expect(all('.tv-hue')).toHaveLength(8)
})
it('Mở trình soạn pack và thay đổi giao diện', async () => {
  await at('#dataBtn')
  await click('Thêm bộ hoặc pack', 'dialog button')
  await at('dialog .picker')
  await at('[role=option]', 1)
  await click('+ Quân')
  expect(all('dialog .ability')).toHaveLength(4)
  await at('dialog .between input[type=checkbox]')
  await click('Thêm Vương Uy', 'dialog button')
  expect(all('dialog .ability')).toHaveLength(5)
  await at('dialog .between input[type=checkbox]')
  expect(all('dialog .ability')).toHaveLength(4)
  await click('Bỏ quân này', 'dialog button')
  expect(all('dialog .ability')).toHaveLength(0)
  await at('.modal-close')
  await at('#themeBtn')
  await click('Tối', 'dialog button')
  expect(document.documentElement.dataset.mode).toBe('dark')
})
it('Đấu máy giữ khung riêng từ lúc tải đến khi vào sân và trả lại thanh chính khi rời', async () => {
  await click('Đấu máy', '#nav button')
  expect(all('#app > header.duel-nav + main.duel-page')).toHaveLength(1)
  await vi.waitFor(() => expect(all('.duel-page .dd-enterbar')).toHaveLength(1))
  await click('Đấu tập', '.choose-format button')
  await click('Đi sau · Q')
  await at('.dv-enter')
  expect(all('.duel-page > .dv-arena .battle-crown')).toHaveLength(1)
  await at('button[aria-label="Tùy chọn trận"]')
  await click('Ván mới', 'dialog button')
  expect(all('.duel-page .dd-enterbar')).toHaveLength(1)
  await at('.dd-enterbar button[aria-label="Trở lại trận"]')
  expect(all('.duel-page .dv-board')).toHaveLength(1)
  await at('button[aria-label="Tùy chọn trận"]')
  await click('Rời sân', 'dialog button')
  expect(all('.duel-nav, .duel-page')).toHaveLength(0)
  expect(all('#app > header #nav')).toHaveLength(1)
})

it('Chọn Q, vào trận và chọn màu mở màn từ bàn cờ', async () => {
  await click('Đấu máy', '#nav button')
  await vi.waitFor(() => expect(all('.choose-format button')).toHaveLength(2))
  await click('Đấu tập', '.choose-format button')
  await vi.waitFor(() => expect(all('.dv-general')).toHaveLength(3))
  expect(all('.dv-level-pick [aria-pressed=true]')[0].textContent?.trim()).toBe('Vừa')
  expect(all('.dv-pick input[type=checkbox]')).toHaveLength(0)
  await click('Dễ', '.dv-level-pick button')
  await at('.dv-general', 2)
  expect(all('.dv-enter')[0].textContent).toContain('Thủ Thành · Dễ')
  await click('Đi sau · Q')
  await at('.dv-enter')
  expect(all('.dv-bridge')).toHaveLength(8)
  expect(all('.dv-bot .dv-man text').every((x) => x.textContent === '?')).toBe(true)
  await at('.dv-bot .dv-bridge')
  expect(all('.dv-bot .field-locked')).toHaveLength(1)
  expect(all('dialog')).toHaveLength(0)
  await at('.tray-commit')
  const saved = JSON.parse(localStorage.getItem('TienVua.hub.v1./.duel.v1')!)
  expect(saved.playing.kind).toBe('open')
  expect(saved.me).toBe(1)
  expect(saved.bot).toBe('TC')
  expect(saved.difficulty).toBe('easy')
  expect(saved.s).not.toHaveProperty('vu')
})

async function searchTeam(value: string) {
  const input = document.querySelector<HTMLInputElement>('.formation input')!
  input.value = value
  input.dispatchEvent(new Event('input'))
  await nextTick()
}
it('Xếp thử liên tiếp, đọc chiêu, hoàn tác và hủy mà không sửa màu hay đội', async () => {
  await click('Ghép đội', '#nav button')
  desk.marks[0] = [1, 0, 3, 2]
  desk.mixMeters[0] = { seals: 3, force: [1, 2, 4, 7] }
  const snapshot = JSON.stringify(desk)
  await at('.tv-team .tv-choose', 1)
  expect(all('.draft-piece')).toHaveLength(13)
  await searchTeam('du binh')
  expect(all('.draft-piece')).toHaveLength(1)
  await at('.draft-info')
  expect(all('dialog[open]')).toHaveLength(2)
  expect(all('.codex-title h2')[0].textContent).toBe('Quân sư')
  await at('dialog .mp button.primary')
  expect(all('.draft-slots button')[1].textContent).toContain('Quân sư')
  await at('.draft-slots button', 0)
  expect(all('.draft-piece')).toHaveLength(3)
  await at('.draft-info')
  expect(all('.branch-tabs button')).toHaveLength(3)
  await at('.modal-close')
  await at('.draft-pick', 2)
  expect(all('.draft-slots button')[0].textContent).toContain('Nhân Vương')
  await at('button[aria-label="Hoàn tác"]')
  expect(all('.draft-slots button')[0].textContent).toContain('Bá Vương')
  expect(all('.draft-slots button')[1].textContent).toContain('Quân sư')
  await at('button[aria-label="Hủy xếp đội"]')
  expect(JSON.stringify(desk)).toBe(snapshot)
  expect(all('dialog')).toHaveLength(0)
})

it('Giữ màu theo quân khi đổi chỗ, bỏ dấu quan sát cho quân mới, giữ Ấn', async () => {
  await click('Ghép đội', '#nav button')
  desk.observed[1] = [0, 1, 2, 3]
  desk.mixMeters[1] = { seals: 5, force: [1, 2, 4, 7] }
  desk.fav = ['HB1-HV']
  await at('.tv-team:last-child .tv-choose', 1)
  await at('.draft-pick[aria-label="Đổi chỗ với Họa sư"]')
  await at('.draft-slots button', 3)
  await click('Yêu thích', '.draft-filters button')
  expect(all('.draft-piece')).toHaveLength(1)
  await at('.draft-pick')
  await at('.draft-apply')
  expect(desk.slots[1]).toEqual(['LT-V', 'LT-H', 'LT-C', 'HB1-HV'])
  expect(desk.observed[1]).toEqual([0, 2, 1, -1])
  expect(desk.mixMeters[1]).toEqual({ seals: 5, force: [1, 4, 2, 0] })
  expect(desk.marks[1]).toEqual([-1, -1, -1, -1])
})

it('Pack giữ ID Vua kể cả khi Vua không ở số 1, đội lưu xếp đúng thứ tự', async () => {
  await click('Ghép đội', '#nav button')
  desk.slots[0] = ['XP-K', 'XP-T', 'XP-V', 'XP-G']
  desk.marks[0] = [0, 3, 1, 2]
  desk.pairs = [{ ids: desk.slots[1].slice(), name: 'Cặp thủ' }]
  await at('.lineup-launch')
  await click('Pack', '.draft-filters button')
  await at('.draft-deck button')
  await at('.draft-apply')
  expect(desk.slots[0]).toEqual(['HB1-QS', 'HB1-HV', 'XP-V', 'HB1-DK'])
  expect(desk.marks[0]).toEqual([-1, -1, 1, -1])
  await at('.lineup-launch')
  await click('Đã lưu', '.draft-filters button')
  await searchTeam('cap thu')
  await at('.draft-deck button')
  await at('.draft-apply')
  expect(desk.slots[0]).toEqual(desk.slots[1])
})

it('Danh mục lớn tải theo đợt, tìm xuyên các đợt. Đấu máy chỉ xếp quân có hiệu ứng', async () => {
  const n = books.value.length
  try {
    const base = books.value[0].members[1]
    books.value.push({
      id: 'NEW',
      kind: 'pack',
      style: 'moon',
      name: 'Thử nghiệm',
      members: Array.from({ length: 65 }, (_, i) => ({
        ...base,
        id: 'NEW-' + i,
        name: 'Tướng ' + i,
      })),
    })
    desk.slots[1][2] = 'NEW-64'
    desk.pairs = [{ name: 'Đội tự tạo', ids: desk.slots[1].slice() }]
    await click('Ghép đội', '#nav button')
    await at('.tv-choose', 2)
    expect(all('.draft-piece')).toHaveLength(24)
    await at('.draft-more')
    expect(all('.draft-piece')).toHaveLength(48)
    await searchTeam('tuong 64')
    expect(all('.draft-piece')).toHaveLength(1)
    await searchTeam('rong khong')
    await click('Xóa bộ lọc', '.draft-empty button')
    expect(all('.draft-piece')).toHaveLength(24)
    await at('button[aria-label="Hủy xếp đội"]')
    await click('Đấu máy', '#nav button')
    await vi.waitFor(() => expect(all('.choose-format button')).toHaveLength(2))
    await click('Đấu tập', '.choose-format button')
    await vi.waitFor(() => expect(all('.dv-general')).toHaveLength(3))
    await at('.bot-vault')
    expect((all('.vault-use button')[0] as HTMLButtonElement).disabled).toBe(true)
    await at('button[aria-label="Đóng kho đội"]')
    await at('.lineup-launch')
    expect(all('.draft-deck')).toHaveLength(8)
    expect(all('.formation')[0].textContent).not.toContain('Đội tự tạo')
    await at('.draft-slots button', 2)
    expect(all('.draft-piece')).toHaveLength(13)
    await at('button[aria-label="Hủy xếp đội"]')
  } finally {
    books.value.splice(n)
  }
})
it('Đấu máy lấy đội Ghép đội, cho sửa riêng, giữ độ khó và cầu của chủ đội', async () => {
  desk.seat = 2
  desk.marks[1] = [0, 1, 2, 3]
  const snapshot = JSON.stringify(desk)
  await click('Đấu máy', '#nav button')
  await vi.waitFor(() => expect(all('.choose-format button')).toHaveLength(2))
  await click('Đấu tập', '.choose-format button')
  await vi.waitFor(() => expect(all('.dv-general')).toHaveLength(3))
  await click('Khó', '.dv-level-pick button')
  await at('.lineup-launch')
  await click('Ghép đội', '.draft-filters button')
  await at('.draft-deck button', 1)
  await at('.draft-slots button', 2)
  await click('Hợp Binh', '.draft-filters button')
  await at('.draft-pick')
  await at('.draft-apply')
  expect(all('.dv-player-row .tv-hue').map((b) => b.textContent?.trim())).toEqual([
    'Vàng',
    'Xanh nhạt',
    'Xanh dương',
    'Hồng',
  ])
  expect(all('.duel-change')[2].textContent).toContain('Quân sư')
  expect(all('.dv-enter')[0].textContent).toContain('Khó')
  expect(JSON.stringify(desk)).toBe(snapshot)
})
it('Tìm theo Vương Uy của nhánh mở đúng chiêu nhưng đội vẫn dùng ID gốc', async () => {
  await click('Ghép đội', '#nav button')
  await at('.tv-team:last-child .tv-choose')
  await searchTeam('thien bang dia liet')
  expect(all('.draft-piece')).toHaveLength(1)
  expect(all('.draft-piece')[0].textContent).toContain('Thiên băng địa liệt')
  await at('.draft-info')
  expect(all('.codex-title h2')[0].textContent).toBe('Chấn Vương')
  expect(all('.rune-row button[aria-pressed=true]')[0].textContent).toContain('Thiên băng địa liệt')
  await at('dialog .mp button.primary')
  await at('.draft-apply')
  expect(desk.slots[1][0]).toBe('XP-V')
})
it('Đổi tướng nhiều lần rồi ghép lại vẫn tôn trọng màu riêng và không tạo màu trùng', async () => {
  await click('Ghép đội', '#nav button')
  desk.marks[0] = [0, 1, 2, 3]
  desk.mixMeters[0].force = [1, 6, 3, 7]
  await at('.tv-choose', 1)
  await at('.draft-pick[aria-label="Chọn Hộ vệ"]')
  await at('.draft-slots button', 2)
  await at('.draft-pick[aria-label="Chọn Kỵ binh"]')
  await at('.draft-apply')
  expect(desk.slots[0]).toEqual(['XP-V', 'HB1-HV', 'XP-K', 'XP-T'])
  expect(desk.marks[0]).toEqual([0, -1, 1, 3])
  expect(desk.mixMeters[0].force).toEqual([1, 0, 6, 7])
})

async function inputName(value: string) {
  const field = all('.save-team-form input')[0] as HTMLInputElement
  field.value = value
  field.dispatchEvent(new Event('input'))
  await nextTick()
}
async function loadSavedTeam() {
  await click('Đã lưu', '.draft-filters button')
  await at('.draft-deck .draft-load')
  await at('.draft-apply')
}
it('Lưu bản xếp thử ở Đấu máy, dùng cho P hoặc Q đúng thứ tự mà không áp dụng lên ván', async () => {
  const slots = desk.slots.map((a) => a.slice())
  await click('Đấu máy', '#nav button')
  await vi.waitFor(() => expect(all('.config-tools')).toHaveLength(1))
  await at('.duel-change', 2)
  await at('.draft-pick[aria-label="Chọn Hộ vệ"]')
  await at('.draft-bar .save-team')
  await inputName('  Hộ   giá   ')
  await at('.save-team-form button[type="submit"]')
  const saved = [{ name: 'Hộ giá', ids: ['XP-V', 'XP-K', 'HB1-HV', 'XP-T'] }]
  expect(desk.pairs).toEqual(saved)
  expect(JSON.parse(localStorage.getItem(prefix + teamKey)!)).toEqual(saved)
  expect(loadDesk().pairs).toEqual(saved)
  await at('button[aria-label="Hủy xếp đội"]')
  expect(all('.duel-change')[2].textContent).toContain('Giáo úy')
  expect(desk.slots).toEqual(slots)
  await click('Ghép đội', '#nav button')
  await at('.lineup-launch', 1)
  await loadSavedTeam()
  expect(desk.slots[1]).toEqual(saved[0].ids)
  expect(desk.slots[0]).toEqual(slots[0])
  expect(all('.lineup-launch strong')[1].textContent).toBe('Hộ giá')
  await at('.open-vault')
  await click('Xếp P', '.vault-use button')
  expect(desk.slots[0]).toEqual(saved[0].ids)
})
it('Lưu từ Ghép đội, nạp lại trong Đấu máy, đổi tên và xác nhận bỏ lưu độc lập với hai phe', async () => {
  desk.marks[0] = [1, 2, 3, 0]
  desk.mixMeters[0].force = [1, 2, 4, 7]
  desk.slots[0] = ['XP-K', 'XP-V', 'HB1-DK', 'LT-C']
  const ids = desk.slots[0].slice()
  await click('Ghép đội', '#nav button')
  await at('.tv-team .save-team')
  await inputName('Cặp đổi chéo')
  await at('.save-team-form button[type="submit"]')
  expect(JSON.parse(localStorage.getItem(prefix + teamKey)!)).toEqual([
    { ids, name: 'Cặp đổi chéo' },
  ])
  desk.slots[0] = desk.slots[1].slice()
  await click('Đấu máy', '#nav button')
  await vi.waitFor(() => expect(all('.config-tools')).toHaveLength(1))
  await at('.lineup-launch')
  await loadSavedTeam()
  expect(all('.duel-change')[1].textContent).toContain('Bá Vương')
  expect(all('.duel-change')[0].textContent).toContain('Kỵ binh')
  await at('.config-tools .save-team')
  await inputName('Đổi tên từ máy')
  await click('Đổi tên', '.save-actions button')
  expect(loadDesk().pairs).toEqual([{ name: 'Đổi tên từ máy', ids }])
  await click('Ghép đội', '#nav button')
  await at('.lineup-launch')
  await click('Đã lưu', '.draft-filters button')
  await at('.draft-deck .save-team')
  await click('Bỏ lưu', '.save-actions button')
  await click('Quay lại', '.save-actions button')
  expect(desk.pairs).toHaveLength(1)
  await click('Bỏ lưu', '.save-actions button')
  await click('Xác nhận bỏ lưu', '.save-actions button')
  expect(desk.pairs).toEqual([])
  expect(loadDesk().pairs).toEqual([])
  expect(desk.slots[0]).toEqual(desk.slots[1])
  expect(desk.mixMeters[0].force).toEqual([1, 2, 4, 7])
  expect(desk.marks[0]).toEqual([1, 2, 3, 0])
})
it('Cùng tên phải so sánh và chốt thay. Cùng bốn ID không nhân đôi, đổi thứ tự được lưu riêng', async () => {
  await click('Ghép đội', '#nav button')
  await at('.tv-team .save-team')
  await inputName('Thế trận')
  await click('Lưu đội', '.save-actions button')
  await at('.tv-team:last-child .save-team')
  await inputName('Thế trận')
  await click('So sánh', '.save-actions button')
  expect(loadDesk().pairs[0].ids).toEqual(desk.slots[0])
  await click('Thay đội', '.save-actions button')
  expect(loadDesk().pairs).toEqual([{ name: 'Thế trận', ids: desk.slots[1] }])
  expect(updateSaved(undefined, { name: 'Khác tên', ids: desk.slots[1] })).toContain('đã được lưu')
  expect(updateSaved(undefined, { name: 'Đổi số', ids: desk.slots[1].slice().reverse() })).toBe('')
  expect(desk.pairs).toHaveLength(2)
})
it('Đội lưu v39 vẫn đọc được, cập nhật kho ở tab khác chỉ đồng bộ tên và ID, không ghi đè bàn', async () => {
  await nextTick()
  const saved = { name: 'Đội cũ', ids: desk.slots[1].slice() }
  localStorage.setItem(
    prefix + 'desk',
    JSON.stringify({
      pairs: [saved],
      seat: 2,
      marks: [
        [0, 1, 2, 3],
        [1, 2, 3, 0],
      ],
    }),
  )
  expect(loadDesk().pairs).toEqual([saved])
  const before = localStorage.getItem(prefix + 'desk')
  const other = { name: 'Mới', ids: desk.slots[0].slice() }
  localStorage.setItem(prefix + teamKey, JSON.stringify([other, saved]))
  window.dispatchEvent(new StorageEvent('storage', { key: prefix + teamKey }))
  await nextTick()
  expect(desk.pairs).toEqual([other, saved])
  expect(desk.marks[0]).toEqual([-1, -1, -1, -1])
  expect(localStorage.getItem(prefix + 'desk')).toBe(before)
  expect(updateSaved(saved, undefined)).toBe('')
  expect(loadDesk().pairs).toEqual([other])
})
it('Không đổi kho khi bộ nhớ đầy hoặc có bản mới từ tab khác', async () => {
  await nextTick()
  const mine = { name: 'Thử ghi', ids: desk.slots[1].slice() }
  vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem: () => {
      throw new Error('quota')
    },
  })
  try {
    expect(updateSaved(undefined, mine)).toContain('Không lưu được')
  } finally {
    vi.unstubAllGlobals()
  }
  expect(desk.pairs).toEqual([])
  localStorage.setItem(prefix + teamKey, JSON.stringify([mine]))
  expect(updateSaved(undefined, { name: 'Mới', ids: desk.slots[0].slice() })).toContain(
    'đã thay đổi',
  )
  expect(loadDesk().pairs).toEqual([mine])
})

async function fillValue(selector: string, value: string) {
  const field = all(selector)[0] as HTMLInputElement
  field.value = value
  field.dispatchEvent(new Event('input'))
  await nextTick()
}
it('Tạo từ bốn ô trống, nhân bản rồi sửa bản sao và xếp cho Q', async () => {
  const before = desk.slots.map((a) => a.slice())
  await click('Ghép đội', '#nav button')
  await at('.open-vault')
  await at('.new-team')
  expect(all('.draft-vacant')).toHaveLength(4)
  expect(all('.draft-pick')).toHaveLength(3)
  expect(all('.draft-apply:disabled')).toHaveLength(1)
  await fillValue('.draft-edit-name input', 'Đội gốc')
  for (const unit of ['Nhân Vương', 'Kỵ binh', 'Quân sư', 'Cung thủ']) {
    await at('.draft-pick[aria-label="Chọn ' + unit + '"]')
  }
  expect(all('.draft-apply:disabled')).toHaveLength(0)
  await at('.draft-apply')
  const ids = ['TC-V', 'XP-K', 'HB1-QS', 'TC-C']
  expect(desk.pairs).toEqual([{ name: 'Đội gốc', ids }])
  expect(desk.slots).toEqual(before)
  await at('[aria-label="Nhân bản Đội gốc"]')
  await fillValue('.draft-edit-name input', 'Biến thể')
  await at('.draft-apply')
  expect(loadDesk().pairs).toEqual([
    { name: 'Biến thể', ids },
    { name: 'Đội gốc', ids },
  ])
  await at('[aria-label="Sửa Biến thể"]')
  await at('.draft-slots button', 1)
  await at('[aria-label="Chọn Họa sư"]')
  await at('.draft-apply')
  expect(desk.slots).toEqual(before)
  expect(loadDesk().pairs[1]).toEqual({ name: 'Đội gốc', ids })
  await fillValue('.vault-tools input', 'bien the')
  expect(all('.vault-card')).toHaveLength(1)
  await click('Xếp Q', '.vault-use button')
  expect(desk.slots[1]).toEqual(['TC-V', 'LT-H', 'HB1-QS', 'TC-C'])
  expect(desk.slots[0]).toEqual(before[0])
})
it('Tạo từ bộ trong Đấu máy, quản lý bản lưu không tự thay đội hay độ khó, xóa cần chốt', async () => {
  await click('Đấu máy', '#nav button')
  await vi.waitFor(() => expect(all('.dv-pick .open-vault')).toHaveLength(1))
  await click('Khó', '.dv-level-pick button')
  await at('.open-vault')
  await at('.new-team')
  await click('Đội hình', '.draft-tabs button')
  expect(all('.draft-deck')).toHaveLength(3)
  await at('.draft-deck .draft-load', 1)
  await at('.draft-apply')
  expect(all('.duel-change')[0].textContent).toContain('Bá Vương')
  expect(desk.pairs).toHaveLength(1)
  await at('.vault-use button')
  expect(all('.duel-change')[0].textContent).toContain('Vua Gương')
  expect(all('.dv-enter')[0].textContent).toContain('Khó')
  await at('.open-vault')
  await at('.vault-actions .red')
  await click('Hủy', '.save-actions button')
  expect(desk.pairs).toHaveLength(1)
  await at('.vault-actions .red')
  await click('Xóa đội', '.save-actions button')
  expect(desk.pairs).toHaveLength(0)
  expect(loadDesk().pairs).toHaveLength(0)
  expect(all('.duel-change')[0].textContent).toContain('Vua Gương')
})
it('Hai bản trùng bốn quân vẫn đổi tên và chọn độc lập ở cả hai màn hình', async () => {
  const ids = desk.slots[0].slice()
  updateSaved(undefined, { name: 'Thứ nhất', ids })
  updateSaved(undefined, { name: 'Thứ hai', ids }, true)
  await click('Ghép đội', '#nav button')
  await at('.open-vault')
  await at('.vault-card .vault-use button', 2)
  expect(all('.lineup-launch strong')[0].textContent).toBe('Thứ nhất')
  await at('.tv-team .save-team')
  expect((all('.save-team-form input')[0] as HTMLInputElement).value).toBe('Thứ nhất')
  await at('dialog .modal-close')
  await click('Đấu máy', '#nav button')
  await vi.waitFor(() => expect(all('.dv-pick .open-vault')).toHaveLength(1))
  await at('.open-vault')
  await at('.vault-card .vault-use button', 1)
  expect(all('.lineup-launch strong')[0].textContent).toBe('Thứ nhất')
  await at('.config-tools .save-team')
  await inputName('Đã đổi')
  await click('Đổi tên', '.save-actions button')
  expect(desk.pairs.map((p) => p.name)).toEqual(['Đã đổi', 'Thứ hai'])
})

it('Chọn đội của máy riêng, đấu gương và đấu lại sau khi xóa đội trong kho', async () => {
  const team = { name: 'Rút nhanh', ids: ['TC-C', 'XP-T', 'LT-V', 'HB1-DK'] }
  const manual = JSON.stringify(desk.slots)
  updateSaved(undefined, team)
  await click('Đấu máy', '#nav button')
  await vi.waitFor(() => expect(all('.choose-format button')).toHaveLength(2))
  await click('Đấu tập', '.choose-format button')
  await vi.waitFor(() => expect(all('.bot-vault')).toHaveLength(1))
  await click('Đi sau · Q')
  await click('Khó', '.dv-level-pick button')
  const myRoster = all('.duel-change').map((b) => b.textContent)
  const myColors = all('.tv-hue').map((b) => b.textContent)
  await at('.bot-vault')
  await click('Cho máy dùng', '.vault-use button')
  expect(all('.bot-lineup button')).toHaveLength(4)
  expect(all('.bot-lineup button')[2].textContent).toContain('Vua Gương')
  expect(all('.duel-change').map((b) => b.textContent)).toEqual(myRoster)
  expect(all('.tv-hue').map((b) => b.textContent)).toEqual(myColors)
  expect(all('.dv-general[aria-pressed=true]')).toHaveLength(0)
  await at('.dv-general', 2)
  expect(all('.bot-lineup')).toHaveLength(0)
  expect(all('.dv-enter')[0].textContent).toContain('Thủ Thành')
  await at('.bot-vault')
  await click('Cho máy dùng', '.vault-use button')
  await at('.open-vault')
  await click('Dùng đội này', '.vault-use button')
  expect(all('.dv-enter')[0].textContent).toContain('Rút nhanh · Khó')
  await at('.dv-enter')
  expect(all('.dv-bot .bank-name')[0].textContent).toBe(team.name)
  expect(all('.dv-bot .dv-man text').every((el) => el.textContent === '?')).toBe(true)
  const save = () => JSON.parse(localStorage.getItem(prefix + 'duel.v1')!)
  const match = save()
  expect(match).toMatchObject({ bot: 'custom', botName: team.name, me: 1, difficulty: 'hard' })
  expect(match.s.teams).toEqual([team.ids, team.ids])
  expect(updateSaved(team, undefined)).toBe('')
  await click('Ghép đội', '#nav button')
  match.s.won = 1
  localStorage.setItem(prefix + 'duel.v1', JSON.stringify(match))
  await click('Đấu máy', '#nav button')
  await vi.waitFor(() => expect(all('.field-result')).toHaveLength(1))
  await click('Đấu lại')
  expect(save().s.teams).toEqual([team.ids, team.ids])
  expect(save().s.won).toBe(-1)
  expect(save().botName).toBe(team.name)
  expect(save().difficulty).toBe('hard')
  expect(JSON.stringify(desk.slots)).toBe(manual)
})

it('Trên màn nhỏ, Thêm mở bốn mục phụ, giữ mục hiện tại và đóng khi đổi sang PC', async () => {
  const viewport = (
    window as unknown as {
      happyDOM: { setViewport: (size: { width: number; height: number }) => void }
    }
  ).happyDOM
  const initial = { width: window.innerWidth, height: window.innerHeight }
  const primary = ['Thư viện', 'Học chơi', 'Ghép đội', 'Đấu máy', 'Thêm']
  const extras = ['Sổ quân', 'Tra chiêu', 'Bàn ghi', 'Luật chơi']
  const names = (selector: string) => all(selector + ' button').map((el) => el.textContent?.trim())
  try {
    viewport.setViewport({ width: 320, height: 568 })
    await nextTick()
    expect(names('#nav')).toEqual(primary)
    for (const name of extras) {
      await click('Thêm', '#nav button')
      expect(names('dialog[open] .nav-extras')).toEqual(extras)
      expect(document.querySelector('#nav .nav-more')?.getAttribute('aria-expanded')).toBe('true')
      await click(name, '.nav-extras button')
      expect(all('dialog[open]')).toHaveLength(0)
      expect(all('#nav .chosen')[0].textContent?.trim()).toBe('Thêm')
      await click('Thêm', '#nav button')
      expect(all('.nav-extras [aria-current="page"]')[0].textContent?.trim()).toBe(name)
      await at('.modal-close')
    }
    viewport.setViewport({ width: 844, height: 390 })
    await nextTick()
    expect(names('#nav')).toEqual(primary)
    await at('#nav .nav-more')
    document.querySelector('dialog')!.dispatchEvent(new Event('cancel', { cancelable: true }))
    await nextTick()
    expect(all('dialog[open]')).toHaveLength(0)
    await at('#nav .nav-more')
    viewport.setViewport({ width: 1024, height: 768 })
    await nextTick()
    expect(all('dialog[open]')).toHaveLength(0)
    expect(names('#nav')).toHaveLength(8)
    expect(all('#nav [aria-current]')[0].textContent?.trim()).toBe('Luật chơi')
  } finally {
    viewport.setViewport(initial)
    await nextTick()
  }
})

it('Chọn bộ ba có Chưởng kỳ, giữ màu và vị trí Vua, hiện mã mới', async () => {
  await click('Ghép đội', '#nav button')
  desk.slots[0] = ['XP-K', 'XP-V', 'XP-T', 'XP-G']
  desk.marks[0] = [2, 1, 3, 0]
  await at('.lineup-launch')
  await click('Pack', '.draft-filters button')
  expect(all('.draft-deck')).toHaveLength(4)
  await at('.draft-load[aria-label*="Dự bị · Du kích"]')
  await at('.draft-apply')
  expect(desk.slots[0]).toEqual(['HB1-QS', 'XP-V', 'HB1-HV', 'HB1-CK'])
  expect(desk.marks[0]).toEqual([-1, 1, -1, -1])
  const code = teamCode(0, desk.slots[0])
  expect(code).toHaveLength(4)
  expect(all('.tv-code-key').some((el) => el.textContent === code)).toBe(true)
})

it('TV★ trong Tra luật và Ý tưởng chỉ xét thắng khi chiêu duy nhất có hiệu lực', async () => {
  await click('Luật chơi', '#nav button')
  const field = document.querySelector<HTMLInputElement>('input[aria-label="Tìm trong luật"]')!
  field.value = 'toi thuong'
  field.dispatchEvent(new Event('input'))
  await nextTick()
  const rule = all('#rulelist details[open]').find((row) =>
    row.querySelector('summary')?.textContent?.includes('TV★'),
  )
  expect(rule?.textContent).toContain('Chưa áp dụng')
  expect(rule?.textContent).toContain('Đạt TV★ chưa kết thúc ván')
  expect(rule?.textContent).toContain('Khai Thiên Mệnh!')
  expect(rule?.textContent).toContain('trước khi chuyển quyền')
  expect(rule?.textContent).toContain('Không mở lượt đáp')
  await click('Ý tưởng mở rộng')
  const idea = all('dialog details').find((row) =>
    row.querySelector('summary')?.textContent?.includes('TV★'),
  )
  for (const entry of [rule, idea]) {
    expect(entry?.textContent).toContain('một chiêu duy nhất')
    expect(entry?.textContent).toContain('Thiên Mệnh (TM)')
    expect(entry?.textContent).toContain('TV★ không dùng Lực')
    expect(entry?.textContent).toContain('nằm ngoài L0–L3')
    expect(entry?.textContent).toContain('Thiên Mệnh không thể bị chặn')
    expect(entry?.textContent).toContain('chỉ thắng khi Thiên Mệnh có hiệu lực')
    expect(entry?.textContent).not.toContain('0 Lực')
  }
})
