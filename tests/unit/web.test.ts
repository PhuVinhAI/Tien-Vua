// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createApp, nextTick, type App } from 'vue'
import Game from '../../src/App.vue'
import { profileOf, realms } from '../../src/domain/origins'
import { branches } from '../../src/core/promotion'
import { roster, search, reset, rosterRows, skillRows } from '../../src/features/library/useFilters'
import { desk, loadDesk, star, teamKey } from '../../src/domain/desk'
import { list } from '../../src/features/duel/match'
import { go } from '../../src/domain/navigation'
import { books } from '../../src/domain/catalog'
import official from '../../src/data/catalog.json'
import { prefix } from '../../src/domain/storage'
import { updateSaved } from '../../src/features/formation/savedTeams'

const rosterBase = official.flatMap((c) => c.members)
const kingCount = rosterBase.filter((u) => u.king).length
const deckCount = official.filter((c) => c.kind === 'deck').length
const countSkills = (group: { skills: { type: string }[] }[]) =>
  group.reduce(
    (n, u) => n + u.skills.length + u.skills.filter((s) => 'reveal' in s && s.reveal).length,
    0,
  )
const skillTotal = countSkills([...rosterBase, ...branches])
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
async function navigate(name: string) {
  if (
    all('.game-menu').length &&
    ['Đấu máy', 'Đấu người', 'Học chơi', 'Máy đấu máy'].includes(name)
  )
    return click(name, '.game-menu button')
  await at('.open-chart')
  await click(name, '.chart .islet')
}
beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>'
  localStorage.clear()
  Object.assign(desk, loadDesk())
  reset(roster)
  reset(search)
  go('home')
  app = createApp(Game)
  app.mount('#app')
})
afterEach(() => {
  app.unmount()
  document.body.replaceChildren()
})
it('Các mục điều hướng Vue, không đưa bộ điều khiển lên window', async () => {
  const main = document.querySelector('main')
  expect(all('#nav.game-menu button')).toHaveLength(6)
  expect(all('.relic-strip')).toHaveLength(0)
  expect(all('#shelf')).toHaveLength(0)
  await navigate('Thư viện')
  expect(all('.open-chart')).toHaveLength(1)
  for (const name of [
    'Học chơi',
    'Đội hình',
    'Tra chiêu',
    'Đấu máy',
    'Sổ quân',
    'Luật chơi',
    'Thư viện',
  ]) {
    await navigate(name)
    // Allow Vite to compile the first lazy screen on a cold CI worker.
    await vi.waitFor(
      () => {
        expect(main?.querySelector('.tv-dawn:not(.entry)'), name).toBeNull()
        expect(main?.textContent?.length, name).toBeGreaterThan(45)
      },
      { timeout: 5000 },
    )
    expect(document.querySelector('main')).toBe(main)
    expect(all('.hud-title')[0].textContent?.trim()).toBe(
      name === 'Đội hình' ? 'Quản lý đội hình' : name,
    )
    expect(all('[onclick],[oninput],[onchange],[role=alert]')).toHaveLength(0)
  }
  await navigate('Đấu người')
  await vi.waitFor(() => expect(main?.querySelector('.wharf')).toBeTruthy(), { timeout: 6000 })
  expect(main?.textContent).toContain('Tạo phòng riêng')
  await click('Xem đấu', '.net-tabs button')
  expect(main?.textContent).toContain('Vào khán đài')
  expect(main?.querySelectorAll('.wharf form input')).toHaveLength(1)
  await click('Nhập mã', '.net-tabs button')
  expect(main?.querySelectorAll('.wharf form input')).toHaveLength(2)
  await navigate('Thư viện')
  for (const name of ['Duel', 'chooseID', 'mixMeters', 'card', 'teamCode', 'G'])
    expect(name in window).toBe(false)
})
it('Thí Luyện Đài dùng Kho đội chung và trở về đúng ải sau khi chọn đội', async () => {
  go('trials', false, 'don-may')
  await vi.waitFor(() => expect(all('.lineup-launch')).toHaveLength(1), { timeout: 6000 })
  expect(all('main select')).toHaveLength(0)
  expect(all('#trial-opponent-title')[0].textContent).toContain('Liên Trận')
  expect(all('.opposing-list .insignia')).toHaveLength(4)
  expect(all('.dv-levels, .choose-format, .color-layout')).toHaveLength(0)
  await at('.lineup-launch')
  await click('Thủ Thành', '.vault[open] .vault-defaults button')
  expect(all('.lineup-launch strong')[0].textContent).toBe('Thủ Thành')

  const team = { name: 'Đội luyện', ids: ['XP-V', 'XP-K', 'LT-H', 'TC-C'] }
  expect(updateSaved(undefined, team)).toBe('')
  await at('.dv-config .manage-roster')
  expect(location.hash).toBe('#doi-hinh')
  await click('Chọn và quay lại', '.team-manager .vault-use button')
  expect(location.hash).toBe('#thi-luyen-dai/don-may')
  expect(all('.lineup-launch strong')[0].textContent).toBe(team.name)

  await click('Chốt đội', '.dv-enter')
  const names = (side: number) => all('.sealed-roster')[side].querySelectorAll('.reveal-id span')
  expect(Array.from(names(0), (unit) => unit.textContent)).toEqual(
    team.ids.map(
      (id) => official.flatMap((book) => book.members).find((unit) => unit.id === id)?.name,
    ),
  )
  expect(Array.from(names(1), (unit) => unit.textContent)).toEqual([
    'Vua Gương',
    'Người vẽ cầu',
    'Họa sư',
    'Phán quan',
  ])
  expect(all('.color-layout')).toHaveLength(0)
  await click('Bốc thăm P / Q', '.deal-sides')
  expect(all('.color-layout .private-id')).toHaveLength(4)
  expect(all('.sealed-color-panel .dv-enter')[0].textContent).toMatch(/Vào trận · Phe [PQ]/)
  await click('Chọn lại đội', '.sealed-reset')
  expect(all('.lineup-launch strong')[0].textContent).toBe(team.name)
  await at('[aria-label="Về bản đồ"]')
  await vi.waitFor(() => expect(all('.trial-viewport')).toHaveLength(1))
  expect(location.hash).toBe('#thi-luyen-dai')
})
it('Thư viện chỉ hiện bộ còn chơi được khi danh mục không có pack', async () => {
  await navigate('Thư viện')
  expect(all('.shelfbar .seg button')).toHaveLength(0)
  expect(all('#shelf .book > .cover')).toHaveLength(window.innerWidth >= 1110 ? 4 : 3)
  expect(all('#shelf .book > .cover h3').map((x) => x.textContent)).not.toContain('Hợp Binh')
  expect(document.querySelector('.shelfbar small')?.textContent).toContain('7 bộ quân')
})
it('Hộp thoại cuộn riêng bên dưới tiêu đề và giữ vị trí khi quay lại', async () => {
  await navigate('Thư viện')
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
  await navigate('Thư viện')
  await at('.book .cover')
  await at('dialog .unitline')
  expect(all('dialog .ability').length).toBeGreaterThanOrEqual(4)
  await at('dialog .branch-tabs button', 2)
  expect(all('dialog .codex-title h2')[0].textContent).toBe('Song Kích Vương')
  expect(all('dialog .codex-title small')[0].textContent).toContain('Thần Vương')
  expect(all('dialog .sky-map .sky-tag b').map((el) => el.textContent)).toEqual([
    'Bá Vương',
    'Phá Quan Vương',
    'Song Kích Vương',
    'Lôi Đình Đế',
  ])
  expect(document.querySelector('dialog .sky-map')?.textContent).not.toMatch(
    /Thánh Vương|Thần Vương|Thiên Đế|TV[0-3]/,
  )
  await at('dialog .rune-row button', 4)
  await click('Đối chiếu', 'dialog button')
  const forms = all('dialog .codex-compare article')
  expect(forms).toHaveLength(4)
  for (const [i, title] of ['Vương Uy', 'Thánh Uy', 'Thần Uy'].entries())
    expect(forms[i].textContent).toContain(title)
  await click('So sánh', 'dialog button')
  await at('dialog .compare .picker')
  expect(all('[role=option]')).toHaveLength(rosterBase.length)
  await at('[role=option]', 2)
  await at('dialog .modal-close', 2)
  await navigate('Sổ quân')
  await click('Bảng chiêu')
  expect(all('.levels tbody tr')).toHaveLength(rosterBase.length)
  await navigate('Tra chiêu')
  let count = 0
  const firstRecord = all('.record')[0].textContent
  for (let i = 0; i < skillTotal; i++) {
    count += all('.record').length
    await at('.folio button', 1)
    if (all('.record')[0].textContent === firstRecord) break
  }
  expect(count).toBe(skillTotal)
  await at('.filter-toggle')
  await click('Nhánh A', '.skill-scopes button')
  await click('VU', '.skill-scopes button')
  expect(skillRows.value).toHaveLength(branches.filter((f) => f.tag === 'TV1-A').length)
  if (all('.folio button').length) await at('.folio button', 1)
  expect(skillRows.value.some(({ u }) => u.name === 'Điều Phong Vương')).toBe(true)
  await click('Đặt lại', '.tools button')
  expect(all('.skill-scopes button[aria-pressed=true]')[0].textContent).toContain('Tất cả')
})
it('Sổ quân mở từng cây tại hồ sơ và chỉ gắn VL cho Vương Lệnh gốc', async () => {
  await navigate('Sổ quân')
  const cards = new Set<string>()
  let kings = 0
  for (let i = 0; i < rosterBase.length; i += 4) {
    expect(all('.collect-open .insignia')).toHaveLength(Math.min(4, rosterBase.length - i))
    for (const unit of all('.collect-open')) cards.add(unit.getAttribute('aria-label')!)
    kings += all('.collect-card.king-card').length
    await at('.folio button', 1)
  }
  expect(cards.size).toBe(rosterBase.length)
  expect(kings).toBe(kingCount)
  await at('.collect-open')
  expect(all('.sky-node')).toHaveLength(4)
  await at('.modal-close')
  await click('Chiêu gốc')
  expect(all('.roster-forms')).toHaveLength(0)
  expect(all('.char .chip.decree')).toHaveLength(kingCount)
  expect(all('.char .chip.decree').every((el) => el.textContent === 'VL')).toBe(true)
  await at('.char .textbtn')
  expect(all('.sky-node')).toHaveLength(4)
  expect(all('.rune-row button')[0].textContent).toContain('VL')
  await at('[data-form="XP-THANH"]')
  expect(all('.rune-row button')[0].textContent).toContain('L0')
  expect(all('.rune-row button.decree')).toHaveLength(0)
  await at('.modal-close')
  await navigate('Tra chiêu')
  await click('VL', '.skill-scopes button')
  expect(skillRows.value).toHaveLength(kingCount)
  expect(all('.record .chip.decree')).toHaveLength(all('.record').length)
  await at('.folio button', 1)
  expect(all('.record').some((r) => r.textContent?.includes('Tâm Bão Vương'))).toBe(true)
  expect(all('.record .chip.decree')).toHaveLength(all('.record').length)
  await click('L0', '.skill-scopes button')
  expect(all('.record .chip.decree')).toHaveLength(0)
  expect(all('.record').length).toBeGreaterThan(0)
  expect(all('.folio')).toHaveLength(1)
  await click('Đặt lại', '.tools button')
})
it('Tạo đội từ Sổ quân mở bản nháp, chỉ lưu sau khi xác nhận', async () => {
  await navigate('Sổ quân')
  await click('Tạo đội', '.char:nth-child(2) button')
  expect(location.hash).toBe('#doi-hinh')
  expect(all('.draft-slots button')[1].textContent).toContain('Kỵ binh')
  expect(all('.muster .draft-socket')).toHaveLength(4)
  expect(all('.draft-vacant')).toHaveLength(3)
  await at('[aria-label="Hủy xếp đội"]')
  expect(desk.pairs).toEqual([])
  expect(all('.team-manager')).toHaveLength(1)
})
it('Mở trình soạn pack từ sảnh và bản đồ, không còn mục đổi sáng tối', async () => {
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
  expect(all('#themeBtn,[data-appearance]')).toHaveLength(0)
  await navigate('Sổ quân')
  await at('.open-chart')
  expect(all('.chart footer button')).toHaveLength(2)
  await click('Dữ liệu', '.chart footer button')
  expect(all('.chart')).toHaveLength(0)
  expect(all('dialog[open]')).toHaveLength(1)
})
it('Đấu máy giữ khung riêng từ lúc tải đến khi vào sân và trả lại thanh chính khi rời', async () => {
  await navigate('Đấu máy')
  expect(all('#app > header.duel-nav + main.duel-page')).toHaveLength(1)
  expect(all('#app > header .toptools .screen-toggle')).toHaveLength(1)
  await vi.waitFor(() => expect(all('#main.duel-page > .heading')).toHaveLength(1))
  expect(all('.game-hud h1')[0].textContent?.trim()).toBe('Đấu máy')
  await click('Đấu tập', '.choose-format button')
  await click('Đi sau · Q')
  await at('.dv-enter')
  expect(all('.duel-page > .dv-arena .battle-crown')).toHaveLength(1)
  await at('button[aria-label="Tùy chọn trận"]')
  await click('Ván mới', 'dialog button')
  expect(all('#main.duel-page > .heading')).toHaveLength(1)
  await at('#main.duel-page > .heading button[aria-label="Trở lại trận"]')
  expect(all('.duel-page .dv-board')).toHaveLength(1)
  await at('button[aria-label="Tùy chọn trận"]')
  await click('Rời sân', 'dialog button')
  expect(all('.duel-nav, .duel-page')).toHaveLength(0)
  expect(all('#main #nav.game-menu')).toHaveLength(1)
})

it('Chọn Q, vào trận và chọn màu mở màn từ bàn cờ', async () => {
  await navigate('Đấu máy')
  await vi.waitFor(() => expect(all('.choose-format button')).toHaveLength(2))
  await click('Đấu tập', '.choose-format button')
  await vi.waitFor(() => expect(all('.dv-general')).toHaveLength(deckCount))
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
  const input = document.querySelector<HTMLInputElement>('.formation .finder input')!
  input.value = value
  input.dispatchEvent(new Event('input'))
  await nextTick()
}
it('Tìm tướng bằng tên chiêu, đọc hồ sơ, đổi chỗ và hoàn tác trong bản nháp', async () => {
  await navigate('Đội hình')
  await at('.team-presets button')
  await at('.draft-slots button', 1)
  await searchTeam('ke vach')
  expect(all('.draft-piece')).toHaveLength(1)
  await at('.draft-info')
  expect(all('.codex-title h2')[0].textContent).toBe('Người vẽ cầu')
  await at('dialog .mp button.primary')
  expect(all('.draft-slots button')[1].textContent).toContain('Người vẽ cầu')
  await at('button[aria-label="Hoàn tác"]')
  expect(all('.draft-slots button')[1].textContent).toContain('Kỵ binh')
  await searchTeam('')
  await at('.draft-pick[aria-label="Đổi chỗ với Giáo úy"]')
  expect(all('.draft-slots button')[2].textContent).toContain('Kỵ binh')
  await at('button[aria-label="Hủy xếp đội"]')
  expect(desk.pairs).toEqual([])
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
    const ids = list('LT')
    ids[2] = 'NEW-64'
    desk.pairs = [{ name: 'Đội tự tạo', ids }]
    await navigate('Đội hình')
    await at('.team-presets button')
    await at('.draft-slots button', 2)
    expect(all('.draft-piece')).toHaveLength(24)
    await at('.draft-more')
    expect(all('.draft-piece')).toHaveLength(48)
    await searchTeam('tuong 64')
    expect(all('.draft-piece')).toHaveLength(1)
    await searchTeam('rong khong')
    await click('Xóa bộ lọc', '.draft-empty button')
    expect(all('.draft-piece')).toHaveLength(24)
    await at('button[aria-label="Hủy xếp đội"]')
    await navigate('Đấu máy')
    await vi.waitFor(() => expect(all('.choose-format button')).toHaveLength(2))
    await click('Đấu tập', '.choose-format button')
    await vi.waitFor(() => expect(all('.dv-general')).toHaveLength(deckCount))
    await at('.bot-vault')
    expect((all('.vault-use button')[0] as HTMLButtonElement).disabled).toBe(true)
    await at('button[aria-label="Đóng kho đội"]')
    await at('.lineup-launch')
    expect(all('.vault-defaults button')).toHaveLength(deckCount)
    expect(all('.draft-piece,.vault-actions,.new-team')).toHaveLength(0)
    expect((all('.vault-use button')[0] as HTMLButtonElement).disabled).toBe(true)
    await at('button[aria-label="Đóng kho đội"]')
  } finally {
    books.value.splice(n)
  }
})
it('Đấu máy chỉ chọn đội, giữ nguyên độ khó, phe và màu khi quản lý rồi quay lại', async () => {
  await navigate('Đấu máy')
  await vi.waitFor(() => expect(all('.choose-format button')).toHaveLength(2))
  await click('Đấu tập', '.choose-format button')
  await click('Đi sau · Q')
  await click('Khó', '.dv-level-pick button')
  const before = all('.tv-hue').map((el) => el.textContent)
  const setup = all('.dv-config')[0]
  await at('.lineup-launch')
  expect(all('.vault-actions,.new-team,.draft-apply,.save-team')).toHaveLength(0)
  await at('.vault-defaults button', 1)
  expect(all('.duel-change')[0].textContent).toContain('Vua Gương')
  await at('.config-tools .manage-roster')
  expect(location.hash).toBe('#doi-hinh')
  await at('.back-to-setup')
  expect(all('.duel-change')[0].textContent).toContain('Vua Gương')
  await at('.lineup-launch')
  await at('.vault .manage-roster')
  await at('.team-presets button', 2)
  await fillValue('.draft-edit-name input', 'Đội thử')
  await at('.draft-apply')
  await at('.team-manager .vault-use button')
  expect(location.hash).toBe('#dau-may')
  expect(all('.dv-config')[0]).toBe(setup)
  expect(all('.lineup-launch strong')[0].textContent).toBe('Đội thử')
  expect(all('.dv-level-pick [aria-pressed=true]')[0].textContent?.trim()).toBe('Khó')
  expect(all('.tv-hue').map((el) => el.textContent)).toEqual(before)
  expect(
    all('.dv-config [aria-pressed=true]').some((el) => el.textContent?.includes('Đi sau')),
  ).toBe(true)
  await at('.bot-vault')
  await at('.vault .manage-roster')
  await at('.team-manager .vault-use button')
  expect(all('.bot-vault strong')[0].textContent).toBe('Đội thử')
  expect(all('.lineup-launch strong')[0].textContent).toBe('Đội thử')
})
it('Tìm theo Thần Uy mở đúng chiêu và đội dùng ID gốc', async () => {
  await navigate('Đội hình')
  await at('.team-presets button', 1)
  await searchTeam('pha hai cau')
  expect(all('.draft-piece')).toHaveLength(1)
  expect(all('.draft-piece')[0].textContent).toContain('Phá Hai Cầu')
  await at('.draft-info')
  expect(all('.codex-title h2')[0].textContent).toBe('Song Kích Vương')
  expect(all('.rune-row button[aria-pressed=true]')[0].textContent).toContain('Phá Hai Cầu')
  await at('dialog .mp button.primary')
  await at('.draft-apply')
  expect(desk.pairs[0].ids[0]).toBe('XP-V')
})
it('Đổi tên trùng bị chặn. Xóa cần xác nhận và chỉ ảnh hưởng bản đã chọn', async () => {
  await navigate('Đội hình')
  for (const name of ['Bộ A', 'Bộ B']) {
    await at('.team-presets button')
    await fillValue('.draft-edit-name input', name)
    await at('.draft-apply')
  }
  await at('[aria-label="Sửa Bộ B"]')
  await fillValue('.draft-edit-name input', 'bộ a')
  await at('.draft-apply')
  expect(document.body.textContent).toContain('Tên này đã dùng')
  await at('.modal-close')
  await fillValue('.draft-edit-name input', 'Đổi tên')
  await at('.draft-apply')
  expect(loadDesk().pairs.map((t) => t.name)).toEqual(['Đổi tên', 'Bộ A'])
  await at('.vault-actions .red')
  await at('.save-actions button')
  expect(desk.pairs).toHaveLength(2)
  await at('.vault-actions .red')
  await at('.save-actions button.red')
  expect(loadDesk().pairs.map((t) => t.name)).toEqual(['Bộ A'])
})
it('Đọc kho từ desk và chỉ đồng bộ tên, ID giữa các tab', async () => {
  await nextTick()
  const saved = { name: 'Đội cũ', ids: list('LT') }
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
  const other = { name: 'Mới', ids: list('XP') }
  localStorage.setItem(prefix + teamKey, JSON.stringify([other, saved]))
  window.dispatchEvent(new StorageEvent('storage', { key: prefix + teamKey }))
  await nextTick()
  expect(desk.pairs).toEqual([other, saved])
  expect(desk).not.toHaveProperty('marks')
  expect(localStorage.getItem(prefix + 'desk')).toBe(before)
  expect(updateSaved(saved, undefined)).toBe('')
  expect(loadDesk().pairs).toEqual([other])
})
it('Yêu thích chỉ cập nhật fav và tôn trọng kho đội đã dọn trống', async () => {
  const saved = { name: 'Đội mẫu', ids: list('LT') }
  const data = { pairs: [saved], marks: [[1, 0, 3, 2]], past: ['snapshot'] }
  localStorage.setItem(prefix + 'desk', JSON.stringify(data))
  localStorage.setItem(prefix + teamKey, '[]')
  expect(loadDesk()).toEqual({ fav: [], pairs: [] })
  star('LT-V')
  await nextTick()
  expect(loadDesk()).toEqual({ fav: ['LT-V'], pairs: [] })
  expect(JSON.parse(localStorage.getItem(prefix + 'desk')!)).toEqual({ ...data, fav: ['LT-V'] })
  star('LT-V')
  expect(loadDesk().fav).toEqual([])
})
it('Không đổi kho khi bộ nhớ đầy hoặc có bản mới từ tab khác', async () => {
  await nextTick()
  const mine = { name: 'Thử ghi', ids: list('LT') }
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
  expect(updateSaved(undefined, { name: 'Mới', ids: list('XP') })).toContain('đã thay đổi')
  expect(loadDesk().pairs).toEqual([mine])
})

async function fillValue(selector: string, value: string) {
  const field = all(selector)[0] as HTMLInputElement
  field.value = value
  field.dispatchEvent(new Event('input'))
  await nextTick()
}
it('Tạo từ bốn ô trống, nhân bản rồi sửa bản sao và dùng khi Đấu máy', async () => {
  const before = localStorage.getItem(prefix + 'desk')
  await navigate('Đội hình')
  expect(all('.game-hud h1')[0].textContent?.trim()).toBe('Quản lý đội hình')
  await at('.new-team')
  expect(all('.draft-vacant')).toHaveLength(4)
  expect(all('.draft-pick')).toHaveLength(kingCount)
  expect(all('.draft-apply:disabled')).toHaveLength(1)
  await fillValue('.draft-edit-name input', 'Đội gốc')
  for (const unit of ['Nhân Vương', 'Kỵ binh', 'Người vẽ cầu', 'Cung thủ']) {
    await at('.draft-pick[aria-label="Chọn ' + unit + '"]')
  }
  expect(all('.draft-apply:disabled')).toHaveLength(0)
  await at('.draft-apply')
  const ids = ['TC-V', 'XP-K', 'LT-C', 'TC-C']
  expect(desk.pairs).toEqual([{ name: 'Đội gốc', ids }])
  expect(localStorage.getItem(prefix + 'desk')).toBe(before)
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
  expect(localStorage.getItem(prefix + 'desk')).toBe(before)
  expect(loadDesk().pairs[1]).toEqual({ name: 'Đội gốc', ids })
  await fillValue('.vault-tools input', 'bien the')
  expect(all('.vault-card')).toHaveLength(1)
  await at('.team-manager .vault-use button')
  await vi.waitFor(() => expect(all('.lineup-launch strong')[0]?.textContent).toBe('Biến thể'))
  expect(all('.duel-change')[1].textContent).toContain('Họa sư')
  expect(localStorage.getItem(prefix + 'desk')).toBe(before)
})
it('Chọn đội của máy riêng, đấu gương và đấu lại sau khi xóa đội trong kho', async () => {
  const team = { name: 'Đổi bến', ids: ['TC-C', 'XP-T', 'LT-V', 'LH-T1'] }
  const before = localStorage.getItem(prefix + 'desk')
  updateSaved(undefined, team)
  await navigate('Đấu máy')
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
  await at('.lineup-launch')
  await click('Dùng đội này', '.vault-use button')
  expect(all('.dv-enter')[0].textContent).toContain('Đổi bến · Khó')
  await at('.dv-enter')
  expect(all('.dv-bot .bank-name')[0].textContent).toBe(team.name)
  expect(all('.dv-bot .dv-man text').every((el) => el.textContent === '?')).toBe(true)
  const save = () => JSON.parse(localStorage.getItem(prefix + 'duel.v1')!)
  const match = save()
  expect(match).toMatchObject({ bot: 'custom', botName: team.name, me: 1, difficulty: 'hard' })
  expect(match.s.teams).toEqual([team.ids, team.ids])
  expect(updateSaved(team, undefined)).toBe('')
  go('teams')
  await nextTick()
  match.s.won = 1
  localStorage.setItem(prefix + 'duel.v1', JSON.stringify(match))
  await navigate('Đấu máy')
  await vi.waitFor(() => expect(all('.field-result')).toHaveLength(1))
  await click('Đấu lại')
  expect(save().s.teams).toEqual([team.ids, team.ids])
  expect(save().s.won).toBe(-1)
  expect(save().botName).toBe(team.name)
  expect(save().difficulty).toBe('hard')
  expect(localStorage.getItem(prefix + 'desk')).toBe(before)
})

it('Đấu tập dùng chung nút Vân Hải trong đội hình và bảng đổi màu', async () => {
  await navigate('Đấu máy')
  await vi.waitFor(() => expect(all('.choose-format button')).toHaveLength(2))
  await click('Đấu tập', '.choose-format button')
  const assigned = () => all('.war-band .tv-hue').map((button) => button.textContent!.trim())
  const [first, second, third, fourth] = assigned()
  expect(all('.war-band .tv-hue.bridge-color .bridge-color-stone')).toHaveLength(4)
  await at('.war-band .tv-hue')
  const options = '.bridge-color-options .bridge-color'
  expect(all(options).map((button) => button.textContent!.trim())).toEqual([
    'Vàng',
    'Xanh dương',
    'Xanh nhạt',
    'Hồng',
  ])
  expect(all(options + ' .bridge-color-stone')).toHaveLength(4)
  expect(all(options + '[aria-pressed=true]').map((button) => button.textContent!.trim())).toEqual([
    first,
  ])
  await click(second, options)
  expect(all('.bridge-color-options')).toHaveLength(0)
  expect(assigned()).toEqual([second, first, third, fourth])
})

it('Bản đồ mở đủ mười một điểm đến trên điện thoại, chỉ vị trí, hỗ trợ phím và đóng bằng Esc', async () => {
  const viewport = (
    window as unknown as {
      happyDOM: { setViewport: (size: { width: number; height: number }) => void }
    }
  ).happyDOM
  const initial = { width: window.innerWidth, height: window.innerHeight }
  try {
    viewport.setViewport({ width: 320, height: 568 })
    await navigate('Thư viện')
    await at('.open-chart')
    expect(all('.chart[open] .islet')).toHaveLength(11)
    expect(all('.chart footer button > svg.chart-action-icon')).toHaveLength(2)
    expect(all('.chart footer .chart-action-label').map((label) => label.textContent)).toEqual([
      'Sảnh chính',
      'Dữ liệu',
    ])
    expect(all('.chart [aria-current]')[0].textContent?.trim()).toBe('Thư viện')
    expect(all('.open-chart')[0].getAttribute('aria-expanded')).toBe('true')
    expect(new Set(all('.terrain .islet').map((b) => b.style.left)).size).toBe(11)
    expect(new Set(all('.terrain .islet').map((b) => b.style.top)).size).toBe(11)
    expect(all('.terrain [data-place="replays"]')[0].textContent).toContain('Tàng Ảnh Các')
    expect(all('.terrain [data-place="trials"]')[0].textContent).toContain('Thí Luyện Đài')
    const initialWidth = parseFloat(all('.terrain')[0].style.width)
    await at('[aria-label="Phóng to bản đồ"]')
    expect(parseFloat(all('.terrain')[0].style.width)).toBe(initialWidth)
    expect(all('.terrain')[0].style.transform).toContain('scale(1.25)')
    await at('[aria-label="Vị trí hiện tại"]')
    expect(parseFloat(all('.terrain')[0].style.width)).toBe(initialWidth)
    await click('Sổ quân', '.islet')
    expect(all('dialog[open]')).toHaveLength(0)
    const finder = all('.finder input')[0]
    finder.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', bubbles: true }))
    await nextTick()
    expect(all('dialog[open]')).toHaveLength(0)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'm' }))
    await nextTick()
    await nextTick()
    const here = all('.islet[aria-current]')[0]
    expect(here.textContent?.trim()).toBe('Sổ quân')
    here.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }))
    expect(document.activeElement?.textContent?.trim()).toBe('Đội hình')
    viewport.setViewport({ width: 844, height: 390 })
    expect(all('.chart[open] .islet')).toHaveLength(11)
    all('.chart')[0].dispatchEvent(new Event('cancel', { cancelable: true }))
    await nextTick()
    expect(all('dialog[open]')).toHaveLength(0)
    await navigate('Đấu người')
    await vi.waitFor(() => expect(all('.wharf')).toHaveLength(1), { timeout: 6000 })
    await navigate('Máy đấu máy')
    expect(location.hash).toBe('#may-dau-may')
  } finally {
    viewport.setViewport(initial)
  }
})
it('Tạo đội từ pack nhập thêm, chọn một dự bị rồi bổ sung Vua', async () => {
  const original = books.value.length
  const officers = official.flatMap((book) => book.members.filter((unit) => !unit.king))
  const members = officers.slice(0, 4).map((unit, i) => ({
    ...unit,
    id: 'TEST-T' + i,
    name: 'Tướng mẫu ' + (i + 1),
  }))
  try {
    books.value.push({ id: 'TEST', kind: 'pack', name: 'Pack mẫu', style: 'moon', members })
    await navigate('Thư viện')
    await click('Pack', '.shelfbar .seg button')
    await click('Xem pack', '#shelf .bookbar button')
    await at('dialog .picker')
    await at('[role=option]', 1)
    await click('Tạo đội', 'dialog button')
    expect(all('.draft-vacant')).toHaveLength(1)
    await at('.draft-pick[aria-label="Chọn Bá Vương"]')
    await at('.draft-apply')
    expect(desk.pairs[0].ids).toEqual(['XP-V', 'TEST-T0', 'TEST-T1', 'TEST-T3'])
  } finally {
    books.value.splice(original)
  }
})
it('Thiên Mệnh trong Tra luật ghi đúng thời điểm kết thúc ván', async () => {
  await navigate('Luật chơi')
  const field = document.querySelector<HTMLInputElement>('input[aria-label="Tìm trong luật"]')!
  field.value = 'thien menh'
  field.dispatchEvent(new Event('input'))
  await nextTick()
  const chapter = all('.law-index button').find((tab) =>
    tab.textContent?.includes('Thiên Đế và Thiên Mệnh'),
  )
  expect(chapter).toBeDefined()
  chapter!.click()
  await nextTick()
  const rule = all('#rulelist article').find((row) =>
    row.querySelector('h2')?.textContent?.includes('Thiên Đế và Thiên Mệnh'),
  )
  expect(rule?.textContent).toContain('chiêu duy nhất của Thiên Đế')
  expect(rule?.textContent).toContain('Lôi Đình Đế giữ quyền để khai Hợp Kích Tiễn Vua')
  expect(rule?.textContent).toContain('Khép Trận của Tứ Kiều Đế tự khai')
  expect(rule?.textContent).toContain('trước khi chuyển quyền')
  expect(rule?.textContent).toContain('giải quyết tức thì')
  expect(rule?.textContent).toContain('thắng ngay khi hiệu ứng có hiệu lực')
})

it('Luật chơi bỏ ba mục về mùa, meta và Banlist khỏi mục lục, lật trang và tìm kiếm', async () => {
  await navigate('Luật chơi')
  await vi.waitFor(() => expect(all('.law-index button span').length).toBeGreaterThan(0))
  for (const title of ['Định hướng phát triển theo mùa', 'Cân bằng và theo dõi meta', 'Banlist']) {
    expect(all('.law-index button span').some((el) => el.textContent?.includes(title))).toBe(false)
  }
  await at('.folio button[aria-label="Trang trước"]')
  expect(all('#rulelist h2')[0].textContent).toContain('Loại chiêu và cách đọc thẻ')
  await at('.folio button[aria-label="Trang trước"]')
  expect(all('#rulelist h2')[0].textContent).toContain('Kéo Tướng từ Vực')
  const field = all('input[aria-label="Tìm trong luật"]')[0] as HTMLInputElement
  field.value = 'banlist'
  field.dispatchEvent(new Event('input'))
  await nextTick()
  expect(all('#rulelist article')).toHaveLength(0)
  expect(document.querySelector('main .empty')?.textContent).toContain(
    'Không tìm thấy mục phù hợp.',
  )
  expect(document.querySelector('.law-bar')?.parentElement?.textContent).not.toContain(
    'Ý tưởng mở rộng',
  )
  await navigate('Thư viện')
  expect(document.querySelector('main')?.textContent).not.toContain('Ý tưởng mở rộng')
  await click('Thêm bộ hoặc pack', '.footerline button')
  const settings = document.querySelector('dialog[open]')
  expect(settings?.textContent).toContain('Quản lý dữ liệu')
  expect(settings?.textContent).not.toContain('Sổ ý tưởng mở rộng')
})

it('Mở bìa bộ quân vẫn giữ riêng từng hình trên bến Vân Hải', async () => {
  expect(all('.valley-moon + .throne')).toHaveLength(1)
  expect(all('.menu-duels button').map((el) => el.textContent?.trim())).toEqual([
    'Đấu người',
    'Đấu máy',
    'Học chơi',
  ])
  expect(all('.watch-match')[0].textContent?.trim()).toBe('Máy đấu máy')
  await navigate('Thư viện')
  await at('.book .cover')
  const images = all('.book-art').map((el) => el.getAttribute('src'))
  expect(images).toHaveLength(window.innerWidth >= 1110 ? 5 : 4)
  expect(new Set(images).size).toBe(images.length - 1)
  expect(images.at(-1)).toEqual(images[0])
})

it('Tra chiêu dựng và tháo phần chi tiết cùng thao tác mở thẻ', async () => {
  await navigate('Tra chiêu')
  const row = all('.record')[0] as HTMLDetailsElement
  expect(row.querySelector('.ability')).toBeNull()
  for (const open of [true, false]) {
    row.open = open
    row.dispatchEvent(new Event('toggle'))
    await nextTick()
    expect(!!row.querySelector('.ability')).toBe(open)
  }
})

it('Sảnh chính dùng phím mũi tên, vào Sổ quân, lọc yêu thích rồi về sảnh', async () => {
  const items = all('#nav.game-menu button')
  items[0].focus()
  items[0].dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }),
  )
  expect(document.activeElement).toBe(items.at(-1))
  await navigate('Sổ quân')
  expect(location.hash).toBe('#so-quan')
  await at('.filter-toggle')
  expect(all('.filter-toggle')[0].getAttribute('aria-expanded')).toBe('true')
  await at('.collect-card [aria-label="Yêu thích"]')
  await at('.tools .filter')
  expect(all('.collect-card')).toHaveLength(1)
  await at('.filter-toggle')
  expect(all('.filter-toggle span')[0].textContent?.trim()).toBe('1')
  await at('.hud-return')
  expect(location.hash).toBe('')
  expect(all('.game-menu')).toHaveLength(1)
})
it('Vào Máy đấu máy từ sảnh và hiển thị phù hiệu của hai đội', async () => {
  await at('.watch-match')
  await vi.waitFor(() => expect(all('.watch-roster .insignia')).toHaveLength(8), { timeout: 6000 })
  expect(all('.hud-title')[0].textContent?.trim()).toBe('Máy đấu máy')
  expect(location.hash).toBe('#may-dau-may')
  const initial = all('.machine h2').map((el) => el.textContent)
  await at('.machine-switch button:nth-child(2)')
  expect(all('.watch-pair')[0].getAttribute('data-editing')).toBe('Q')
  expect(all('.machine-switch b').map((el) => el.textContent)).toEqual(initial)
  await at('.watch-guide')
  expect(all('dialog[open] .mp')[0].textContent).toContain('P đi trước')
  await at('dialog[open] .modal-close')
  await click('Đổi phe', '.watch-foot button')
  expect(all('.machine h2').map((el) => el.textContent)).toEqual(initial.slice().reverse())
  expect(all('.machine-switch b').map((el) => el.textContent)).toEqual(initial.slice().reverse())
  await at('.machine .watch-level button')
  expect(all('.machine .watch-level button')[0].getAttribute('aria-pressed')).toBe('true')
})
it('Đấu máy chỉ mở hướng dẫn từ trong trận', async () => {
  await navigate('Đấu máy')
  await vi.waitFor(() => expect(all('.lock-roster')).toHaveLength(1))
  expect(document.body.textContent).not.toContain('Cách đánh với máy')
  await click('Đấu tập', '.choose-format button')
  expect(document.body.textContent).not.toContain('Cách đánh với máy')
  await at('.dv-enter')
  await at('button[aria-label="Tùy chọn trận"]')
  await click('Cách chơi', 'dialog button')
  expect(all('dialog .field-guide')[0].textContent).toContain('Đọc sân và chọn đích')
})

it('Quân sư có thể bật từ PvP, không chọn hộ và cho phép đi khác gợi ý trong Đấu máy', async () => {
  await navigate('Đấu người')
  await vi.waitFor(() => expect(all('.wharf .tutor-switch')).toHaveLength(1))
  expect(all('.quay-rules .relic')).toHaveLength(1)
  await at('.quay-rules')
  expect(all('dialog[open] .mt')[0].textContent).toContain('Luật phòng')
  await at('dialog[open] .modal-close')
  expect(all('.tutor-switch')[0].getAttribute('aria-checked')).toBe('false')
  await at('.tutor-switch')
  expect(localStorage.getItem(prefix + 'duel-advisor')).toBe('true')
  await navigate('Đấu máy')
  await vi.waitFor(() => expect(all('.choose-format button')).toHaveLength(2))
  expect(all('.tutor-switch')[0].getAttribute('aria-checked')).toBe('true')
  await click('Đấu tập', '.choose-format button')
  await click('Đi sau · Q')
  await at('.dv-enter')
  await vi.waitFor(() => expect(all('.advisor-line')).toHaveLength(1))
  const before = localStorage.getItem(prefix + 'duel.v1')
  expect(all('.dv-bot .lesson-lane')).toHaveLength(1)
  expect(all('.tray-commit')).toHaveLength(0)
  await at('.advisor-line')
  expect(all('.strategy-note')[0].textContent).toContain('mở màn')
  await click('Về sân', 'dialog button')
  expect(localStorage.getItem(prefix + 'duel.v1')).toBe(before)
  await at('button[aria-label="Tùy chọn trận"]')
  await at('dialog .tutor-switch')
  expect(all('.advisor-line,.lesson-lane')).toHaveLength(0)
  await at('dialog .tutor-switch')
  await at('dialog [aria-label="Đóng"]')
  await vi.waitFor(() => expect(all('.advisor-line')).toHaveLength(1))
  const others = all('.dv-bot .dv-bridge:not(.lesson-lane) .dv-road')
  expect(others).toHaveLength(3)
  const i = all('.dv-bot .dv-road').indexOf(others[0])
  others[0].click()
  await nextTick()
  expect(all('.tray-commit')).toHaveLength(1)
  expect(all('.advisor-line,.lesson-lane')).toHaveLength(0)
  await at('.tray-commit')
  expect(JSON.parse(localStorage.getItem(prefix + 'duel.v1')!).playing).toMatchObject({
    kind: 'open',
    i: 3 - i,
  })
  await at('button[aria-label="Tùy chọn trận"]')
  await at('dialog .tutor-switch')
  expect(localStorage.getItem(prefix + 'duel-advisor')).toBe('false')
})

it('Tìm không dấu chỉ lập lại chỉ mục khi dữ liệu thay đổi', async () => {
  const { searchable } = await import('../../src/domain/catalog')
  const { ref } = await import('vue')
  const pool = ref(['Chấm son', 'Họa sư', 'Tách trận'])
  const q = ref('')
  const describe = vi.fn((name: string) => name)
  const results = searchable(
    () => pool.value,
    describe,
    () => q.value,
  )
  expect(results.value).toHaveLength(3)
  expect(describe).not.toHaveBeenCalled()
  q.value = 'ch'
  expect(results.value).toEqual(['Chấm son', 'Tách trận'])
  for (const value of ['cha', 'cham', 'chấm', 'SON cham']) {
    q.value = value
    expect(results.value).toEqual(['Chấm son'])
  }
  expect(describe).toHaveBeenCalledTimes(3)
  pool.value = ['Chấm son mới', 'Đổi đích']
  expect(results.value).toEqual(['Chấm son mới'])
  q.value = 'doi'
  expect(results.value).toEqual(['Đổi đích'])
  expect(describe).toHaveBeenCalledTimes(5)
})

it('Bản đồ và hồ sơ quân dùng lại các lớp SVG khi đổi trang, mở lại và vuốt thẻ', async () => {
  const defs = document.getElementById('tv-piece-base')
  expect(defs).toBeTruthy()
  await at('.open-chart')
  const links = all('.chart .islet use')
  expect(links).toHaveLength(11)
  for (const use of links) expect(document.querySelector(use.getAttribute('href')!)).toBeTruthy()
  await click('Sổ quân', '.chart .islet')
  const first = all('.collect-open')[0].getAttribute('aria-label')
  expect(all('.collect-open .insignia defs')).toHaveLength(0)
  expect(all('.collect-open .insignia use[href="#tv-piece-base"]')).toHaveLength(4)
  const rail = all('.collect-grid')[0]
  function swipe(type: string, x: number) {
    const touch = { clientX: x, clientY: 60 }
    rail.dispatchEvent(
      Object.assign(new Event(type), {
        touches: type === 'touchstart' ? [touch] : [],
        changedTouches: [touch],
      }),
    )
  }
  swipe('touchstart', 210)
  swipe('touchend', 85)
  await nextTick()
  expect(all('.collect-open')[0].getAttribute('aria-label')).not.toBe(first)
  for (let i = 0; i < 2; i++) {
    await at('.collect-open')
    expect(all('.sky-world use')).toHaveLength(2)
    expect(all('#tv-profile-stars circle')).toHaveLength(74)
    expect(all('#tv-profile-orbit path')).toHaveLength(24)
    await at('.modal-close')
  }
  expect(document.getElementById('tv-piece-base')).toBe(defs)
})

it('Phân loại theo xuất thân, không tính trùng nhánh và lọc đủ mọi chiêu', () => {
  const groups = {
    Fulminia: ['Bá Vương', 'Kỵ binh', 'Giáo úy', 'Thám mã'],
    Vitrea: ['Vua Gương', 'Người vẽ cầu', 'Họa sư', 'Phán quan'],
    Vexillia: ['Kỳ Vương', 'Thợ dệt', 'Xạ kỳ', 'Kỳ vệ'],
    Vigilia: ['Nhân Vương', 'Lính gác', 'Cung thủ', 'Sứ thần'],
    Aestuaria: ['Triều Vương', 'Mỏ neo', 'Thợ lặn', 'Hoa tiêu'],
  }
  expect(branches.filter((f) => f.set === 'XP').map((f) => f.name)).toEqual([
    'Thiết Kỵ',
    'Dẫn Kỳ',
    'Hộ Trận',
    'Phá Quan Vương',
    'Song Kích Vương',
    'Lôi Đình Đế',
  ])
  expect(branches.filter((f) => f.set === 'LT').map((f) => f.name)).toEqual([
    'Minh Kính Vương',
    'Định Trận Vương',
    'Tứ Kiều Đế',
    'Kiến Kiều',
    'Bút Son',
    'Chấp Án',
  ])
  for (const branch of branches) expect(profileOf(branch.id)).toBe(profileOf(branch.base))
  for (const land of realms.flatMap((w) => [w.name, ...w.regions.map((r) => r.name)])) {
    roster.origin = search.origin = land
    const matches = rosterBase.filter((u) => profileOf(u.id)?.path.includes(land))
    expect(rosterRows.value.map((u) => u.id)).toEqual(matches.map((u) => u.id))
    expect(skillRows.value).toHaveLength(
      countSkills([...matches, ...branches.filter((f) => matches.some((u) => u.id === f.base))]),
    )
    expect(rosterRows.value.every((u) => profileOf(u.id)?.bio)).toBe(true)
  }
  const keys = new Set<string>()
  for (const [land, names] of Object.entries(groups)) {
    roster.origin = search.origin = land
    expect(rosterRows.value.map((u) => u.name)).toEqual(expect.arrayContaining(names))
    expect(skillRows.value.filter(({ u }) => branches.some((f) => f.id === u.id))).toHaveLength(
      land === 'Aestuaria' ? 10 : 26,
    )
  }
  for (const region of realms.flatMap((w) => w.regions))
    for (const country of region.countries) {
      search.origin = country.name
      for (const { u, r, b } of skillRows.value) {
        expect(profileOf(u.id)?.country.name).toBe(country.name)
        keys.add(u.id + '/' + b + '/' + r.type)
      }
    }
  expect(keys.size).toBe(skillTotal)
  search.origin = 'Vexillia'
  search.set = 'TS'
  expect(
    new Set(skillRows.value.filter(({ u }) => u.id.startsWith('TS-')).map(({ u }) => u.name)),
  ).toEqual(
    new Set([
      'Kỳ Vương',
      'Thợ dệt',
      'Xạ kỳ',
      'Kỳ vệ',
      'Tụ Kỳ Vương',
      'Tán Kỳ Vương',
      'Tứ Sắc Đế',
      'Cẩm Kỳ',
      'Liên Vũ',
      'Hộ Sắc',
    ]),
  )
  search.origin = 'Vitrea'
  expect(skillRows.value).toHaveLength(0)
  roster.origin = ''
  roster.q = 'solus'
  expect(rosterRows.value.map((x) => x.name)).toEqual(['Nhân Vương'])
})
it('Xuất thân kết hợp bộ lọc và chỉ có tiểu sử trong hồ sơ', async () => {
  await navigate('Sổ quân')
  await at('.filter-toggle')
  await at('.origin-filter')
  expect(all('.realm-parents b').map((e) => e.textContent)).toEqual([
    'Aetheria',
    'Valdoria',
    'Nubimare',
  ])
  await at('[data-land="Vitrea"]')
  expect(roster.origin).toBe('Vitrea')
  expect(all('.filter-toggle span')[0].textContent?.trim()).toBe('1')
  const bio = profileOf('LT-V')!.bio
  expect(document.body.textContent).not.toContain(bio)
  expect(document.body.textContent).not.toContain('Lunaria')
  await at('[aria-label="Hồ sơ Vua Gương"]')
  await at('.branch-tabs button', 1)
  expect(all('.codex-title h2')[0].textContent).toBe('Minh Kính Vương')
  expect(all('.codex-title small')[0].textContent).toContain('Thánh Vương')
  expect(all('.sky-map [data-form="LT-V-SV"] [data-form-rank="holy"]')[0].textContent).toBe(
    'Minh Kính Vương',
  )
  expect(all('.unit-origin')).toHaveLength(0)
  expect(all('.profile-tabs [aria-selected=true]')[0].textContent?.trim()).toBe('Kỹ năng')
  await at('.rune-row button', 2)
  await click('Mô tả', '.profile-tabs button')
  expect(all('.rune-row')).toHaveLength(0)
  const plate = all('.unit-origin')[0]
  expect(all('.origin-real strong')[0].textContent).toBe('Lunaria')
  expect(all('.origin-form')[0].textContent).toContain('Lunaria Sacra')
  for (const text of [bio, 'Aetheria', 'Valdoria', 'Vitrea'])
    expect(plate.textContent).toContain(text)
  await click('Kỹ năng', '.profile-tabs button')
  expect(document.body.textContent).not.toContain('Lunaria')
  expect(all('.rune-row button')[2].getAttribute('aria-pressed')).toBe('true')
  expect(all('.codex-title h2')[0].textContent).toBe('Minh Kính Vương')
  expect(all('.unit-origin')).toHaveLength(0)
  await click('Mô tả', '.profile-tabs button')
  await at('.branch-tabs button', 0)
  expect(all('.profile-tabs [aria-selected=true]')[0].textContent?.trim()).toBe('Kỹ năng')
  await at('.modal-close')
  await click('Bảng chiêu', '.seg button')
  await at('table.levels tbody td button')
  expect(all('.unit-origin')).toHaveLength(0)
  expect(document.body.textContent).not.toContain(bio)
  await at('.modal-close')
  await click('Đặt lại', '#filter-tray button')
  expect(rosterRows.value).toHaveLength(rosterBase.length)
  await navigate('Tra chiêu')
  await at('.filter-toggle')
  await at('.origin-filter')
  await at('[data-land="Vigilia"]')
  await click('Thăng Vị', '.skill-scopes button')
  expect(skillRows.value).toHaveLength(26)
  expect(
    skillRows.value.every(({ u }) => branches.some((f) => f.id === u.id && f.set === 'TC')),
  ).toBe(true)
})
it('Tìm bộ, quân và chiêu theo quốc gia Vexillia', async () => {
  await navigate('Thư viện')
  await at('.origin-filter')
  await at('[data-land="Fulminia"]')
  expect(all('.book .cover h3').map((e) => e.textContent)).toEqual(['Xung Phong'])
  await navigate('Đội hình')
  await at('.team-presets button')
  await at('.draft-slots button', 1)
  await at('.draft-tools .origin-filter')
  await at('[data-land="Vexillia"]')
  await click('Tứ Sắc', '.draft-filters button')
  expect(all('.draft-piece')).toHaveLength(3)
  await searchTeam('serica')
  expect(all('.draft-piece')).toHaveLength(1)
  await at('.draft-info')
  expect(all('.profile-tabs button')).toHaveLength(3)
  expect(all('.unit-origin')).toHaveLength(0)
  expect(all('.rune-row button')).toHaveLength(4)
  await click('Mô tả', '.profile-tabs button')
  expect(all('.unit-origin')[0].textContent).toContain('Vexillia')
  expect(all('.unit-origin')[0].textContent).toContain('dải màu')
  const tab = all('.profile-tabs [aria-selected=true]')[0]
  tab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
  await nextTick()
  expect(document.activeElement).toBe(all('.profile-tabs [aria-selected=true]')[0])
  expect(all('.rune-row button')).toHaveLength(4)
  await click('Mô tả', '.profile-tabs button')
  await at('dialog.sky-window .modal-close')
  await at('.draft-info')
  expect(all('.unit-origin')).toHaveLength(0)
  expect(all('.profile-tabs [aria-selected=true]')[0].textContent?.trim()).toBe('Kỹ năng')
})

it('Bộ lọc cũ có huy hiệu từng bộ, giữ xuất thân và thao tác được bằng phím', async () => {
  await navigate('Sổ quân')
  await at('.filter-toggle')
  await at('.origin-filter')
  await at('[data-land="Vitrea"]')
  await at('.picker[data-kind="set"]')
  expect(all('.pickMenu .dv-crest')).toHaveLength(official.length)
  expect(all('.pickMenu [aria-selected=true] .pname')[0].textContent).toBe('Mọi bộ và pack')
  const el = all('.picker[data-kind="set"]')[0]
  const key = async (key: string) => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
    await nextTick()
  }
  await key('End')
  expect(all('.pickItem.pactive .pname')[0].textContent).toBe(official.at(-1)!.name)
  await key('Escape')
  expect(all('.pickMenu')).toHaveLength(0)
  expect(roster.set).toBe('')
  await key('ArrowDown')
  await key('End')
  const options = all('.pickItem .pname').map((e) => e.textContent)
  for (let i = options.length - 1; i > options.indexOf('Liên Trận'); i--) await key('ArrowLeft')
  expect(all('.pickItem.pactive .pname')[0].textContent).toBe('Liên Trận')
  await key('Enter')
  expect(roster.origin).toBe('Vitrea')
  expect(rosterRows.value.map((u) => u.name)).toEqual([
    'Vua Gương',
    'Người vẽ cầu',
    'Họa sư',
    'Phán quan',
  ])
  await at('.picker[data-kind="role"]')
  await at('.pickItem', 2)
  expect(roster.kind).toBe('0')
  await at('.filter-reset')
  expect(rosterRows.value).toHaveLength(rosterBase.length)
})
it('Đổi loại, phí và bậc chiêu rồi xóa nội dung tìm kiếm mà không mất bộ lọc', async () => {
  await navigate('Tra chiêu')
  await at('.filter-toggle')
  await at('.picker[data-kind=skill]')
  expect(all('.pickItem')).toHaveLength(15)
  await click('Chủ động', '.pickItem')
  await at('.picker[data-kind=fee]')
  await click('2 Lực', '.pickItem')
  await click('L2', '.scope-levels button')
  const input = all('.index-actions .finder input')[0] as HTMLInputElement
  input.value = 'khongcochuoinay'
  input.dispatchEvent(new Event('input'))
  await nextTick()
  expect(skillRows.value).toHaveLength(0)
  await at('.index-actions .finder-clear')
  expect(document.activeElement).toBe(input)
  expect(search.q).toBe('')
  expect(skillRows.value.length).toBeGreaterThan(0)
  expect(skillRows.value.every(({ r, b }) => r.type === 'X' && r.cost === 2 && b === 2)).toBe(true)
  await at('.filter-reset')
  expect(skillRows.value).toHaveLength(skillTotal)
})

it('Xuất thân dùng chung địa danh, xem từng nơi và đóng về đúng tab', async () => {
  const xp = profileOf('XP-V')!,
    serica = profileOf('TS-D')!
  expect(serica.places[0].place).toBe(xp.places[0].place)
  expect(serica.places[1].place).toBe(xp.places[1].place)
  expect(serica.places[2].place).toBe(profileOf('TS-A')!.country)
  for (const world of realms)
    for (const region of world.regions) {
      for (const country of region.countries) expect(country.bio.length).toBeGreaterThan(20)
    }
  await navigate('Sổ quân')
  await at('[aria-label="Hồ sơ Bá Vương"]')
  await click('Mô tả', '.profile-tabs button')
  expect(all('.origin-link')).toHaveLength(3)
  const map = all('dialog .sky-map')[0]
  expect(all('.sky-toggle')[0].getAttribute('aria-controls')).toBe(map.id)
  await at('.sky-toggle')
  expect(map.style.display).toBe('none')
  expect(all('.sky-toggle')[0].getAttribute('aria-expanded')).toBe('false')
  for (const [i, { place }] of xp.places.entries()) {
    expect(document.body.textContent).not.toContain(place.bio)
    await at('.origin-link', i)
    expect(all('.place-description h3')[0].textContent).toBe(place.name)
    expect(all('.place-description p')[0].textContent).toBe(place.bio)
    await at('dialog[open] .modal-close', 1)
    expect(all('.place-description')).toHaveLength(0)
    expect(all('.profile-tabs [aria-selected=true]')[0].textContent?.trim()).toBe('Mô tả')
    expect(map.style.display).toBe('none')
  }
  await at('.sky-toggle')
  expect(map.style.display).not.toBe('none')
  expect(all('.origin-bio')[0].textContent).toBe(xp.bio)
})
it('Ẩn cây khi đối chiếu vẫn giữ bậc, hiển thị điều kiện, phí và đầy đủ hiệu ứng', async () => {
  await navigate('Sổ quân')
  await at('[aria-label="Hồ sơ Bá Vương"]')
  await at('.branch-tabs button', 1)
  await at('.condition-toggle')
  expect(all('.condition-body')[0].style.display).toBe('none')
  await at('.condition-toggle')
  expect(all('.condition-body')[0].style.display).not.toBe('none')
  await at('.rune-row button', 4)
  await click('Đối chiếu', '.profile-tabs button')
  await at('.sky-toggle')
  const rows = all('.codex-compare article')
  expect(rows).toHaveLength(4)
  expect(rows[0].textContent).toContain('địch đối diện ở ô 3–4')
  expect(rows[0].querySelector('.form-cost strong')?.textContent).toBe('3 Lực')
  expect(rows[0].querySelector('dl div:last-child dd')?.textContent).toBe(
    books.value[0].members[0].skills[4].text,
  )
  expect(rows[1].classList.contains('form-selected')).toBe(true)
  await at('.form-link', 2)
  expect(all('.codex-title h2')[0].textContent).toBe('Song Kích Vương')
  expect(all('.rune-row button')[4].getAttribute('aria-pressed')).toBe('true')
  await at('.sky-toggle')
  expect(all('.sky-map [data-form="XP-THAN"]')[0].getAttribute('aria-pressed')).toBe('true')
})

it('Hồ sơ Bá Vương đọc Thánh Tính và Thần Luật của dạng đang xem', async () => {
  await navigate('Sổ quân')
  await at('[aria-label="Hồ sơ Bá Vương"]')
  const tabs = () => all('.profile-tabs button').map((tab) => tab.textContent?.trim())
  const card = () => all('.sky-scroll [data-royal]')[0]
  expect(tabs()).toEqual(['Kỹ năng', 'Đối chiếu', 'Mô tả'])

  await at('.sky-map [data-form="XP-THANH"]')
  expect(tabs()).toEqual(['Kỹ năng', 'Thánh Tính', 'Đối chiếu', 'Mô tả'])
  await click('Thánh Tính', '.profile-tabs button')
  expect(card().dataset.royal).toBe('passive')
  expect(card().textContent).toContain('Dẫn Lối')
  expect(card().textContent).toContain('Phá Quan Vương')

  await at('.sky-map [data-form="XP-THAN"]')
  expect(tabs()).toEqual(['Kỹ năng', 'Thánh Tính', 'Thần Luật', 'Đối chiếu', 'Mô tả'])
  await click('Thánh Tính', '.profile-tabs button')
  expect(card().textContent).toContain('Dẫn Lối')
  expect(card().textContent).toContain('Song Kích Vương')
  all('.profile-tabs [aria-selected="true"]')[0].dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
  )
  await nextTick()
  expect(document.activeElement?.textContent?.trim()).toBe('Thần Luật')
  expect(card().dataset.royal).toBe('law')
  expect(card().textContent).toContain('Lệch Hàng')
  expect(card().textContent).toContain('Áp dụng suốt khi Song Kích Vương còn trên cầu.')
  expect(all('.codex-live, .sky-commit')).toHaveLength(0)
  expect(all('.sky-panel .form-art')).toHaveLength(0)
  const artFromTree = all('[data-form="XP-THAN"] .form-art')[0]?.getAttribute('href')
  expect(artFromTree).toBeTruthy()
  await click('Mô tả', '.profile-tabs button')
  expect(all('.sky-scroll .form-art')[0]?.getAttribute('src')).toBe(artFromTree)
  expect(all('.origin-form')[0]?.textContent).toContain('Aurelius Divinus')

  await at('.sky-map [data-form="XP-DE"]')
  expect(tabs()).toEqual(['Kỹ năng', 'Đối chiếu', 'Mô tả'])
  expect(all('.profile-tabs [aria-selected="true"]')[0].textContent?.trim()).toBe('Kỹ năng')
  expect(card().dataset.royal).toBe('mandate')
})

it('Thanh lật nổi giữ cả hai mũi tên và ẩn ở cuối, hiện lại khi kéo lên', async () => {
  await navigate('Sổ quân')
  const stage = all('main')[0]
  const rail = all('.page-turns.stage-turns')[0]
  Object.defineProperties(stage, {
    clientHeight: { value: 460, configurable: true },
    scrollHeight: { value: 1100, configurable: true },
  })
  stage.append(document.createElement('div'))
  await vi.waitFor(() => expect(rail.style.display).not.toBe('none'))
  expect(rail.querySelectorAll('button')).toHaveLength(2)
  expect(rail.querySelectorAll('span i')).toHaveLength(3)
  const scroll = async (y: number) => {
    stage.scrollTop = y
    stage.dispatchEvent(new Event('scroll'))
    await nextTick()
  }
  await scroll(640)
  expect(rail.style.display).toBe('none')
  expect(stage.classList.contains('has-turns')).toBe(true)
  await scroll(320)
  expect(rail.style.display).not.toBe('none')
  expect(rail.querySelectorAll('span i')[1].classList.contains('lit')).toBe(true)
  await vi.waitFor(() => expect(rail.classList.contains('is-moving')).toBe(false))
})

it('Chọn kín dùng thanh lật Vân Hải khi màn hình chỉ tràn vài pixel', async () => {
  await navigate('Đấu máy')
  await vi.waitFor(() => expect(all('.lock-roster')).toHaveLength(1))
  const stage = all('main[data-page=duel]')[0]
  const rail = all('.page-turns.stage-turns')[0]
  let contentHeight = 460
  Object.defineProperties(stage, {
    clientHeight: { value: 460, configurable: true },
    scrollHeight: { get: () => contentHeight, configurable: true },
  })
  contentHeight += 8
  await at('.lock-roster')
  await vi.waitFor(() => expect(rail.style.display).not.toBe('none'))
  expect(stage.classList.contains('has-turns')).toBe(true)
  expect(rail.querySelectorAll('span i')).toHaveLength(2)
})

it('Bài Chốt đội dùng thanh lật Vân Hải ở màn chuẩn bị và ẩn thanh khi vào sân', async () => {
  await navigate('Học chơi')
  await vi.waitFor(() => expect(all('.study-banner')).toHaveLength(1))
  const stage = all('main[data-page=learn]')[0]
  const rail = all('.page-turns.stage-turns')[0]
  Object.defineProperties(stage, {
    clientHeight: { value: 500, configurable: true },
    scrollHeight: { value: 630, configurable: true },
  })
  await at('.study-banner .onink')
  await vi.waitFor(() => expect(rail.style.display).not.toBe('none'))
  expect(stage.nextElementSibling).toBe(rail)
  expect(stage.classList.contains('has-turns')).toBe(true)
  expect(all('.lesson-opening [aria-current=step]')[0].textContent?.trim()).toBe('Chốt đội')
  expect(all('.opening-units li')).toHaveLength(4)
  expect(all('.reveal-id,.private-option')).toHaveLength(0)

  stage.scrollTop = 100
  await at('.study-lock')
  expect(stage.scrollTop).toBe(0)
  expect(all('.reveal-id')).toHaveLength(8)
  expect(all('.private-option')).toHaveLength(0)
  await at('.deal-sides')
  expect(all('.opening-result .van-hai-seat')[0].textContent?.trim()).toBe('Q')
  expect(all('.private-option')).toHaveLength(16)
  expect(all('.study-deploy:disabled')).toHaveLength(1)
  await at('[aria-label="Nhân Vương · Xanh nhạt"]')
  await at('.study-deploy')
  expect(all('.study-arena')).toHaveLength(1)
  await vi.waitFor(() => expect(rail.style.display).toBe('none'))

  await at('[aria-label="Học lại từ đầu"]')
  expect(all('.lesson-opening [aria-current=step]')[0].textContent?.trim()).toBe('Chốt đội')
  await vi.waitFor(() => expect(rail.style.display).not.toBe('none'))
})
