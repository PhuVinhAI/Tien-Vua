import { version } from '../../../package.json'
import { invitationBase, pvpRequest } from './transport'
import { computed, onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { replaceRoomHash, say } from '../../domain/navigation'
import {
  codePattern,
  cooldown,
  faces,
  type Social,
  type RoomView,
  type Command,
  type Reply,
} from './protocol'

interface Ticket {
  audience?: boolean
  code: string
  token: string
  name: string
}
const storage = 'tv.private.pvp59'
function load(store: Storage): Ticket | undefined {
  try {
    const ticket = JSON.parse(store.getItem(storage) || 'null')
    if (ticket && codePattern.test(ticket.code) && /^[a-f0-9]{64}$/.test(ticket.token))
      return ticket
  } catch {}
}
function secret() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) =>
    x.toString(16).padStart(2, '0'),
  ).join('')
}
export const watchingLink = () => location.hash.startsWith('#pvp/xem/')
export const inviteCode = () =>
  location.hash.split('/')[watchingLink() ? 2 : 1]?.trim().toUpperCase() || ''
const roomUrl = (path: string) => invitationBase() + '?v=' + version.split('.')[0] + '#pvp/' + path
export const playerLink = (code: string) => roomUrl(code)
export const guestLink = (code: string) => roomUrl('xem/' + code)
export function useRoom() {
  const room = shallowRef<RoomView>()
  const social = shallowRef<Social>({ count: 0, events: [], now: 0 })
  const faceGroup = ref(0)
  const cooled = ref(true)
  const muted = ref(false)
  const muteKey = 'tv.social.mute'
  try {
    muted.value = localStorage.getItem(muteKey) === '1'
  } catch {}
  function toggleMute() {
    muted.value = !muted.value
    try {
      localStorage.setItem(muteKey, muted.value ? '1' : '0')
    } catch {}
  }
  let readyTimer: number | undefined
  const watching = computed(() => room.value?.seat === -1)
  const watchKey = 'tv.audience.v60'
  function receiveSocial(v?: Social) {
    const last = social.value
    if (!v || v.now < last.now) return
    if (
      v.count === last.count &&
      v.events.length === last.events.length &&
      v.events.every((event, i) => {
        const prev = last.events[i]
        return (
          event.at === prev.at &&
          event.icon === prev.icon &&
          event.seat === prev.seat &&
          event.round === prev.round
        )
      })
    ) {
      // Advance the server watermark without invalidating the shallowRef on
      // every heartbeat. A real change still emits its exact server time.
      last.now = v.now
      return
    }
    social.value = v
  }
  // Reactions travel independently of action acknowledgements, even during playback.
  async function react(icon: number) {
    const active = ticket,
      round = room.value?.round
    if (!active || !round || !cooled.value || room.value?.closed) return
    cooled.value = false
    clearTimeout(readyTimer)
    readyTimer = window.setTimeout(() => (cooled.value = true), cooldown + 250)
    try {
      const reply: Reply = await (
        await pvpRequest({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
          body: JSON.stringify({
            op: 'react',
            faceCount: faces.length,
            token: active.token,
            code: active.code,
            icon,
            round,
          }),
          signal: AbortSignal.timeout(8500),
        })
      ).json()
      if (!alive || active !== ticket || room.value?.round !== round) return
      if (reply.error) say(reply.error)
      else if (muted.value) say('Đã gửi biểu cảm.')
      receiveSocial(reply.social)
    } catch {
      if (alive) say('Chưa gửi được biểu cảm.')
    }
  }
  const issue = ref(''),
    offline = ref(false),
    busy = ref(false),
    peer = ref(false)
  const saved = shallowRef<Ticket>()
  let ticket: Ticket | undefined,
    latest = 0,
    alive = true,
    epoch = 0,
    failures = 0
  let timer: number | undefined, controller: AbortController | undefined
  function persist(t: Ticket) {
    saved.value = t
    try {
      localStorage.setItem(storage, JSON.stringify(t))
      if (t.code) sessionStorage.setItem(storage, JSON.stringify(t))
    } catch {
      say('Trình duyệt không cho lưu ghế. Hãy giữ thẻ này mở.')
    }
  }
  function forget() {
    try {
      if (load(localStorage)?.token === ticket?.token) localStorage.removeItem(storage)
      sessionStorage.removeItem(storage)
    } catch {}
    saved.value = undefined
  }
  function reset() {
    epoch++
    window.clearTimeout(timer)
    controller?.abort()
    social.value = { count: 0, events: [], now: 0 }
    clearTimeout(readyTimer)
    cooled.value = true
    ticket = undefined
    latest = 0
    room.value = undefined
    peer.value = false
    busy.value = false
    offline.value = false
    issue.value = ''
    failures = 0
    replaceRoomHash('#pvp')
  }
  function lobby() {
    if (ticket?.audience) {
      const { code, token } = ticket
      void pvpRequest({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ op: 'unwatch', code, token, rev: room.value?.rev }),
      }).catch(() => {})
      reset()
      return
    }
    try {
      sessionStorage.removeItem(storage)
    } catch {}
    reset()
  }
  function schedule() {
    clearTimeout(timer)
    if (!alive || !ticket?.code || room.value?.closed) return
    const delay = offline.value
      ? Math.min(9000, 1000 * 2 ** failures)
      : document.hidden
        ? 6500
        : room.value?.battle
          ? 1150
          : 1650
    timer = window.setTimeout(refresh, delay)
  }
  async function send(command: Command) {
    if (!alive || !ticket || busy.value) return
    const mutation = command.op !== 'read' && command.op !== 'watch'
    const connecting = !room.value && !mutation
    if (mutation || connecting) busy.value = true
    const marker = ++epoch
    controller?.abort()
    const aborter = new AbortController()
    controller = aborter
    clearTimeout(timer)
    const timeout = window.setTimeout(() => aborter.abort(), 10500)
    try {
      const response = await pvpRequest({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          ...command,
          faceCount: faces.length,
          code: ticket.code,
          token: ticket.token,
          rev: room.value?.rev ?? 0,
          round: room.value?.round ?? 0,
          since: latest,
        }),
        signal: aborter.signal,
      })
      if (!response.ok) throw Error()
      const reply: Reply = await response.json()
      if (!alive || epoch !== marker) return
      failures = 0
      offline.value = false
      peer.value = reply.present
      if (reply.error && !room.value && (command.op === 'join' || command.op === 'create')) {
        // A rejected entry never earns a seat. Keep the form and any other saved seat intact.
        ticket = undefined
        issue.value = reply.error
        return
      }
      if (reply.gone) {
        if (command.op !== 'join' && !ticket.audience) forget()
        reset()
        issue.value = reply.error ?? ''
        return
      }
      if (reply.room) {
        const r = reply.room
        if (!room.value || room.value.round !== r.round) latest = 0
        latest = r.battle?.events.at(-1)?.id ?? latest
        if (!room.value) {
          ticket.code = r.code
          if (!ticket.audience) {
            ticket.name = r.seats[r.seat]
            persist(ticket)
          }
          replaceRoomHash((ticket.audience ? '#pvp/xem/' : '#pvp/') + r.code)
        }
        if (room.value?.seats[1] && !r.seats[1]) {
          social.value = {
            ...social.value,
            events: social.value.events.filter((e) => e.seat !== 1),
          }
        }
        room.value = r
      }
      receiveSocial(reply.social)
      if (reply.error && room.value?.battle) say(reply.error)
      if (mutation || reply.room || offline.value || !room.value) issue.value = reply.error ?? ''
      return reply
    } catch {
      if (!alive || epoch !== marker) return
      if (!room.value && mutation) {
        if (command.op === 'join' && ticket?.code) {
          // A response may be lost after the seat was claimed. Probe with the same credential.
          persist(ticket)
          issue.value = 'Đang xác minh ghế…'
          offline.value = true
        } else {
          reset()
          issue.value = 'Chưa tạo được phòng. Kiểm tra mạng rồi thử lại.'
        }
      } else {
        failures++
        offline.value = true
        issue.value = 'Đang kết nối lại…'
      }
    } finally {
      clearTimeout(timeout)
      if (alive && epoch === marker) {
        busy.value = false
        if (!offline.value && issue.value === 'Đang kết nối lại…') issue.value = ''
        schedule()
      }
    }
  }
  function refresh() {
    if (ticket?.code && !busy.value) void send({ op: ticket.audience ? 'watch' : 'read' })
  }
  function observe(code: string) {
    if (busy.value || !codePattern.test(code)) return
    let token = secret()
    try {
      const last = sessionStorage.getItem(watchKey)
      if (last && /^[a-f0-9]{64}$/.test(last)) token = last
      sessionStorage.setItem(watchKey, token)
    } catch {}
    ticket = { name: 'Khán giả', token, code, audience: true }
    issue.value = ''
    refresh()
  }
  function enter(name: string, code?: string) {
    if (busy.value) return
    issue.value = ''
    ticket = { name, code: code ?? '', token: secret() }
    void send({ op: code ? 'join' : 'create', name })
  }
  function resume(t = saved.value) {
    if (!t || busy.value) return
    ticket = t
    refresh()
  }
  function wake() {
    if (!document.hidden) refresh()
  }
  onMounted(() => {
    try {
      const old = load(sessionStorage)
      saved.value = old ?? load(localStorage)
      if (!watchingLink() && old && old.code === inviteCode()) resume(old)
    } catch {}
    if (watchingLink() && codePattern.test(inviteCode())) observe(inviteCode())
    window.addEventListener('online', refresh)
    document.addEventListener('visibilitychange', wake)
  })
  onBeforeUnmount(() => {
    alive = false
    clearTimeout(readyTimer)
    epoch++
    controller?.abort()
    clearTimeout(timer)
    window.removeEventListener('online', refresh)
    document.removeEventListener('visibilitychange', wake)
  })
  const battle = computed(() => room.value?.battle)
  const other = computed(() => room.value?.seats[1 - room.value.seat] ?? 'Đối thủ')
  const status = computed(() =>
    offline.value
      ? 'Kết nối lại…'
      : busy.value
        ? 'Đang gửi…'
        : watching.value
          ? ''
          : !peer.value
            ? 'Đối thủ mất kết nối'
            : '',
  )
  return {
    observe,
    watching,
    social,
    cooled,
    faceGroup,
    muted,
    toggleMute,
    react,
    room,
    issue,
    offline,
    busy,
    peer,
    saved,
    battle,
    other,
    status,
    send,
    enter,
    resume,
    lobby,
    refresh,
  }
}
export type Online = ReturnType<typeof useRoom>
