// @vitest-environment happy-dom
import { afterEach, beforeEach, it, expect, vi } from 'vitest'
import { createApp, nextTick, ref, shallowRef, type App } from 'vue'
import Game from '../../src/App.vue'
import { go } from '../../src/domain/navigation'
import { api, type Packet } from '../../server/api'
import { localDatabase } from '../../server/local'
import SocialPanel from '../../src/features/pvp/Social.vue'
import type { Online } from '../../src/features/pvp/useRoom'
import type { Reply, RoomView, Social } from '../../src/features/pvp/protocol'

let app: App
let local: ReturnType<typeof localDatabase>
const packets: Packet[] = []
const replies: Reply[] = []
const get = (q: string) => document.querySelector<HTMLElement>(q)!
const button = (q: string) => get(q) as HTMLButtonElement
async function input(q: string, value: string) {
  const box = get(q) as HTMLInputElement
  box.value = value
  box.dispatchEvent(new Event('input', { bubbles: true }))
  await nextTick()
}
async function tap(selector: string) {
  button(selector).click()
  await nextTick()
}
async function post(body: string) {
  return api(
    new Request('http://localhost/api/pvp', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    }),
    local.adapter,
  )
}
async function waitForRoom() {
  await vi.waitFor(() => expect(get('.wharf.paired')).toBeTruthy(), { timeout: 5000 })
}
async function open(hash = '#pvp') {
  history.replaceState(null, '', hash)
  go('pvp')
  await nextTick()
  await vi.waitFor(() => expect(get('.wharf form')).toBeTruthy(), { timeout: 6000 })
}
beforeEach(() => {
  packets.length = 0
  replies.length = 0
  sessionStorage.clear()
  localStorage.clear()
  local = localDatabase()
  vi.stubGlobal('fetch', async (path: string, options: RequestInit) => {
    expect(path).toBe('/api/pvp')
    const body = String(options.body)
    packets.push(JSON.parse(body))
    const response = await post(body)
    replies.push(await response.clone().json())
    return response
  })
  document.body.innerHTML = '<div id="app"></div>'
  go('home')
  app = createApp(Game)
  app.mount('#app')
})
afterEach(() => {
  app.unmount()
  vi.unstubAllGlobals()
  local.db.close()
  document.body.replaceChildren()
  go('home')
})
const nameBox = '[name=nickname]'
const submit = '.wharf form button[type=submit]'
const emote = '.cheer-grid button'
async function openEmotes() {
  expect(get('.wharf .emote-picker')).toBeNull()
  expect(get('.quay-nav .screen-toggle')).toBeTruthy()
  expect(document.querySelectorAll('.wharf .social-toggle')).toHaveLength(1)
  await tap('.social-toggle')
  expect(document.querySelectorAll(emote)).toHaveLength(8)
}

it('Chủ nhập tên tại chỗ, gửi biểu cảm khi chưa có khách và vẫn có quyền đóng phòng', async () => {
  await open()
  expect(get('.player-field').textContent).toContain('Chủ phòng')
  for (const name of ['', '   ', '\u200b']) {
    await input(nameBox, name)
    expect(button(submit).disabled).toBe(true)
  }
  await input(nameBox, '  Vân Hải  ')
  await tap(submit)
  await waitForRoom()
  expect(packets[0]).toMatchObject({ op: 'create', name: 'Vân Hải' })
  expect(get(nameBox)).toBeNull()
  expect(get('.seat-label').textContent).toContain('Vân Hải')
  await openEmotes()
  await tap(emote)
  expect(get('.cheer-panel')).toBeNull()
  await vi.waitFor(() => expect(get('.salute')?.textContent).toContain('Chào nhé'))
  expect(packets.find((p) => p.op === 'react')).toMatchObject({ op: 'react', icon: 0 })
  await tap('.quay-nav .social-toggle + button')
  expect(get('dialog .mt').textContent).toContain('Đóng phòng')
  await tap('dialog .danger')
  await vi.waitFor(() => expect(get('.wharf.paired')).toBeNull())
  expect(local.db.prepare('SELECT 1 FROM tv_rooms').get()).toBeUndefined()
})

it('Link K yêu cầu tên khách, rời phòng trả ghế và mở lại cùng link không tạo nhầm phòng', async () => {
  const host: RoomView = (
    await (
      await post(JSON.stringify({ op: 'create', name: 'Thanh', token: 'a'.repeat(64) }))
    ).json()
  ).room
  const hash = '#pvp/' + host.playCode
  await open(hash)
  expect(get('.player-field').textContent).toContain('Khách')
  expect(button(submit).disabled).toBe(true)
  await input(nameBox, '   Lam ')
  await tap(submit)
  await waitForRoom()
  expect(packets[0]).toMatchObject({ op: 'join', name: 'Lam', code: host.playCode })
  expect(replies[0].room?.seats).toEqual(['Thanh', 'Lam'])
  expect(get('.pass.private')).toBeNull()
  await tap('.quay-nav .social-toggle + button')
  expect(get('dialog .mt').textContent).toContain('Rời phòng')
  expect(get('dialog .danger').textContent).toContain('Rời phòng')
  await tap('dialog .danger')
  await vi.waitFor(() => expect(get('.wharf.paired')).toBeNull())
  expect(get('.resume-room')).toBeNull()
  expect((get('.join-input') as HTMLInputElement).value).toBe('')
  await open(hash)
  expect((get('.join-input') as HTMLInputElement).value).toBe(host.playCode)
  expect(button(submit).disabled).toBe(true)
  await input(nameBox, 'Lam')
  await tap(submit)
  await vi.waitFor(() => expect(get('[role=alert]')?.textContent).toContain('thu hồi'))
  expect(get('.wharf.paired')).toBeNull()
  expect(get('.resume-room')).toBeNull()
})
it('Xem đấu chỉ cần mã X, biểu cảm mang tên Khán giả', async () => {
  const host: RoomView = (
    await (
      await post(JSON.stringify({ op: 'create', name: 'Thanh', token: 'b'.repeat(64) }))
    ).json()
  ).room
  localStorage.setItem('tv.social.mute', '1')
  await open()
  await tap('.net-tabs button:last-child')
  expect(get(nameBox)).toBeNull()
  await input('.join-input', host.code)
  await tap(submit)
  await waitForRoom()
  expect(get('.pass.private')).toBeNull()
  await tap('.lobby-unmute')
  expect(localStorage.getItem('tv.social.mute')).toBe('0')
  expect(get('.lobby-unmute')).toBeNull()
  await openEmotes()
  await tap(emote)
  await vi.waitFor(() => expect(get('.salute')?.textContent).toContain('Khán giả'))
  expect(replies.at(-1)?.social?.events[0].seat).toBe(-1)
})

it('Khi gán màu, bảng đối thủ hiện đúng phe và thứ tự ID công khai', async () => {
  await open()
  await input(nameBox, 'Lạc Vân')
  await tap(submit)
  await waitForRoom()
  const host = replies[0].room!
  const token = 'c'.repeat(64)
  const guest = await post(
    JSON.stringify({ op: 'join', name: 'Bến Ngọc', code: host.playCode, token }),
  )
  expect(((await guest.json()) as Reply).room?.seat).toBe(1)

  await tap('.seal-action')
  await vi.waitFor(() => expect(get('.seal-wait')).toBeTruthy())
  expect(get('.opposing')).toBeNull()
  const locked = await post(
    JSON.stringify({
      op: 'team',
      token,
      code: host.code,
      round: host.round,
      ids: ['TS-V', 'TS-H', 'TS-D', 'TS-X'],
    }),
  )
  const pair = ((await locked.json()) as Reply).room!
  const opponent = pair.first === 1 ? 'P' : 'Q'
  window.dispatchEvent(new Event('online'))

  await vi.waitFor(() => expect(get('#opposing-title')?.textContent).toContain('Đội đối thủ'))
  expect(get('.opposing-seat').getAttribute('aria-label')).toBe('Phe ' + opponent)
  expect(
    Array.from(document.querySelectorAll('.opposing-list strong'), (el) => el.textContent),
  ).toEqual(['Kỳ Vương', 'Kỳ vệ', 'Thợ dệt', 'Xạ kỳ'])
  expect(document.querySelectorAll('.opposing-list .insignia')).toHaveLength(4)
  expect(get('.opposing .bridge-color')).toBeNull()
  expect(document.querySelectorAll('.color-layout .private-option')).toHaveLength(16)
})

it('Sảnh chỉ có một bảng biểu cảm trên thanh điều hướng, đủ nhóm và giữ thời gian chờ', async () => {
  await open()
  await input(nameBox, 'Hải')
  await tap(submit)
  await waitForRoom()
  await openEmotes()
  const all = new Set<string>()
  const drawings = new Set<string>()
  for (let n = 1; n <= 4; n++) {
    await tap('.cheer-panel .emote-groups button:nth-child(' + n + ')')
    expect(document.querySelectorAll(emote)).toHaveLength(8)
    for (const btn of document.querySelectorAll(emote)) {
      all.add(btn.getAttribute('aria-label')!)
      drawings.add(btn.querySelector('svg > g:last-child')!.innerHTML)
    }
  }
  expect(all.size).toBe(32)
  expect(drawings.size).toBe(32)
  expect(get('.cheer-panel [aria-pressed="true"]').textContent).toBe('Giao lưu')
  await tap('.cheer-panel .emote-groups button:nth-child(3)')
  expect(get('.cheer-panel [aria-pressed="true"]').textContent).toBe('Đấu trí')
  await tap('.cheer-grid [aria-label="Gửi Kháng Chỉ"]')
  expect(get(emote)).toBeNull()
  await vi.waitFor(() => expect(get('.salute')?.textContent).toContain('Kháng Chỉ'))
  expect(packets.find((p) => p.op === 'react')).toMatchObject({ icon: 23, faceCount: 32 })
  await openEmotes()
  expect(get('.cheer-panel [aria-pressed="true"]').textContent).toBe('Đấu trí')
  await tap('.cheer-panel .emote-groups button:nth-child(2)')
  expect(button('.cheer-grid button').disabled).toBe(true)
  expect(get('.cheer-recent').textContent).toContain('Kháng Chỉ')
})

it('Sang Đội hình từ PvP và quay lại cùng phòng, không chốt đội hoặc rời ghế', async () => {
  await open()
  await input(nameBox, 'Vân Hải')
  await tap(submit)
  await waitForRoom()
  const hash = location.hash,
    lobby = get('.wharf')
  await tap('.team-tools button:last-child')
  expect(get('.vault .vault-actions,.vault .new-team,.draft-apply')).toBeNull()
  await tap('.vault .manage-roster')
  expect(location.hash).toBe('#doi-hinh')
  await tap('.team-presets button:nth-child(3)')
  await input('.draft-edit-name input', 'Bảo thành')
  await tap('.draft-apply')
  await tap('.team-manager .vault-use button')
  expect(location.hash).toBe(hash)
  expect(get('.wharf')).toBe(lobby)
  expect(get('.draft-line button').textContent).toContain('Nhân Vương')
  await tap('.team-tools .manage-roster')
  await tap('.back-to-setup')
  expect(get('.wharf')).toBe(lobby)
  expect(get('.draft-line button').textContent).toContain('Nhân Vương')
  expect(
    packets
      .filter((p) => ['create', 'join', 'leave', 'team', 'ready'].includes(p.op))
      .map((p) => p.op),
  ).toEqual(['create'])
})

it.each([
  [0, 0, 'Chào nhé', 'Cao tay!'],
  [0, 1, 'Chào nhé', 'Cao tay!'],
  [1, 0, 'Cao tay!', 'Chào nhé'],
  [1, 1, 'Cao tay!', 'Chào nhé'],
  [-1, 0, 'Chào nhé', 'Cao tay!'],
  [-1, 1, 'Cao tay!', 'Chào nhé'],
] as const)(
  'Biểu cảm đúng phe khi ghế %i xem trận có ghế %i đi trước',
  async (seat, first, near, far) => {
    const board = document.createElement('div')
    board.className = 'dv-arena'
    board.innerHTML =
      '<div class="controls"></div><div class="dv-field"><div class="dv-local"><div class="dv-bankhead"></div></div><div class="dv-bot"><div class="dv-bankhead"></div></div></div>'
    document.body.append(board)
    const room = shallowRef({ round: 4, first, seat, seats: ['Thanh', 'Hải'] })
    const social = shallowRef<Social>({ now: 0, count: 1, events: [] })
    const muted = ref(false)
    const online = {
      room,
      social,
      muted,
      cooled: ref(true),
      offline: ref(false),
    } as unknown as Online
    const panel = createApp(SocialPanel, { online, field: true })
    panel.mount(board.querySelector('.controls')!)
    vi.useFakeTimers()
    try {
      social.value = {
        now: 6000,
        count: 1,
        events: [
          { seat: 0, at: 5900, round: 4, icon: 0 },
          { seat: 1, at: 5910, round: 4, icon: 1 },
          { seat: -1, at: 5950, round: 4, icon: 2 },
          { seat: 1, at: 5960, round: 3, icon: 3 },
        ],
      }
      await nextTick()
      expect(get('.dv-local .dv-bankhead .salute').textContent).toContain(near)
      expect(get('.dv-bot .dv-bankhead .salute').textContent).toContain(far)
      expect(get('.dv-field > .salute')?.textContent).toContain('Khán giả')
      expect(document.querySelectorAll('.salute')).toHaveLength(3)
      if (seat !== -1) expect(get('.dv-local .salute').textContent).toContain('Bạn')
      else expect(get('.dv-local .salute').textContent).toContain('P · ' + room.value.seats[first])
      vi.advanceTimersByTime(1700)
      social.value = {
        ...social.value,
        now: 7700,
        events: [...social.value.events, { seat: first, at: 7700, round: 4, icon: 4 }],
      }
      await nextTick()
      vi.advanceTimersByTime(1400)
      await nextTick()
      expect(document.querySelectorAll('.salute')).toHaveLength(1)
      expect(get('.salute').textContent).toContain('Căng quá')
      muted.value = true
      await nextTick()
      muted.value = false
      social.value = { ...social.value, now: 9100 }
      await nextTick()
      expect(get('.salute')).toBeNull()
    } finally {
      panel.unmount()
      vi.useRealTimers()
      board.remove()
    }
  },
)
