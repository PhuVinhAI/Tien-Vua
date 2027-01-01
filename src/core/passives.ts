import identities from '../data/identities.json' with { type: 'json' }

export const passives = {
  stormproof: {
    name: 'Trụ Bão',
    description: 'Quân này giữ nguyên ô trước nhịp xô đầu lượt của Bão Biển.',
  },
} as const

export type PassiveId = keyof typeof passives
const profiles: Record<string, { needs: string[]; passive?: string }> = identities

export function isPassiveId(value: unknown): value is PassiveId {
  return typeof value === 'string' && Object.hasOwn(passives, value)
}

export function passiveOf(baseId?: string | null): PassiveId | undefined {
  const passive = baseId && Object.hasOwn(profiles, baseId) ? profiles[baseId].passive : undefined
  return isPassiveId(passive) ? passive : undefined
}
