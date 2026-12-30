import type { SavedTeam } from '../../domain/types'
import { isDifficulty, type Difficulty } from '../../core/difficulty'
import { isProfile, type BotProfile } from '../../core/strategies'
import { botTitle, list, recognised, shuffle, start, type Match, type Pilot } from './match'

export const spectatorKey = 'duel.spectator.v1'
export type Seat = { bot: BotProfile; difficulty: Difficulty; team?: SavedTeam }
export type Pairing = [Seat, Seat]

export function pilotAt(m: Match, side: number): Pilot | undefined {
  return side === m.me ? m.nearBot : m
}
export function validPilot(p: Pilot | undefined, ids: string[]) {
  if (!p || !isDifficulty(p.difficulty) || !recognised(ids)) return false
  if (p.bot === 'custom') return typeof p.botName === 'string' && !!p.botName.trim()
  return isProfile(p.bot) && list(p.bot).every((id) => ids.includes(id))
}
export function lineup(seat: Seat) {
  if (isProfile(seat.bot)) return list(seat.bot)
  if (seat.bot === 'custom' && seat.team && recognised(seat.team.ids)) return seat.team.ids.slice()
  throw Error('Đội máy cần một Vua và ba tướng chơi được.')
}
export function pairingOf(m: Match | null): Pairing {
  if (!m?.nearBot)
    return [
      { bot: 'XP', difficulty: 'normal' },
      { bot: 'TC', difficulty: 'normal' },
    ]
  function copy(side: number): Seat {
    const p = pilotAt(m!, side)!
    return {
      bot: p.bot,
      difficulty: p.difficulty,
      ...(p.bot === 'custom' ? { team: { name: botTitle(p), ids: m!.s.teams[side].slice() } } : {}),
    }
  }
  return [copy(0), copy(1)]
}
export function exhibition([p, q]: Pairing): Match {
  const m = start({
    me: 0,
    ids: lineup(p),
    hues: shuffle([0, 1, 2, 3]),
    bot: q.bot,
    opponent: q.team,
    difficulty: q.difficulty,
    origin: 'spectator',
  })
  m.nearBot = {
    bot: p.bot,
    difficulty: p.difficulty,
    ...(p.bot === 'custom' ? { botName: p.team!.name } : {}),
  }
  if (!validPilot(m.nearBot, m.s.teams[0]) || !validPilot(m, m.s.teams[1]))
    throw Error('Thiết lập máy không hợp lệ.')
  return m
}
