import catalog from '../data/catalog.json' with { type: 'json' }
import { allBranches } from './promotion.ts'

// Only migrate game-authored event text. Names entered by players, IDs and moves stay intact.
// Names in v79–v83 logs are permanent migration keys, independent of future profile edits.
const before84: Record<string, string> = {
  Aurelius: 'XP-V',
  Cassian: 'XP-K',
  Valeria: 'XP-G',
  Silvius: 'XP-T',
  Lunaria: 'LT-V',
  Caelius: 'LT-C',
  Rosalia: 'LT-H',
  Severus: 'LT-P',
  Lucian: 'TC-V',
  Titus: 'TC-L',
  Diana: 'TC-C',
  Seraphina: 'TC-S',
  Octavius: 'HB1-QS',
  Helena: 'HB1-HV',
  Corvinus: 'HB1-DK',
  Iris: 'HB1-CK',
  'Aurelius Venator': 'XP-A',
  'Aurelius Tonans': 'XP-B',
  'Lunaria Gemina': 'LT-A',
  'Lunaria Inversa': 'LT-B',
  'Lucian Custos': 'TC-A',
  'Lucian Solus': 'TC-B',
}
const names = new Map(
  [...catalog.flatMap((b) => b.members), ...allBranches].map((u) => [u.id, u.name]),
)
const oldName = new RegExp(
  '\\b(?:' +
    Object.keys(before84)
      .sort((a, b) => b.length - a.length)
      .join('|') +
    ')\\b',
  'gu',
)
export function historyText(text: string) {
  return text.replace(oldName, (name) => names.get(before84[name]) ?? name)
}
