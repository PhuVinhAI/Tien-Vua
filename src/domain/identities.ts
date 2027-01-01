import data from '../data/identities.json' with { type: 'json' }

// Original pieces own their profile. A promoted form inherits its base's origin.
export interface Identity {
  realName?: string
  formName?: string
  country?: string
  bio?: string
  mark?: string
  emblem?: string
  needs: string[]
  revealNeed?: string
  passive?: string
}
export const identities: Record<string, Identity> = data
export const identityOf = (id: string) =>
  Object.hasOwn(identities, id) ? identities[id] : undefined
