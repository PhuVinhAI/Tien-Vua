import type { SkillRule, SkillTable } from './types.ts'
import { promotionXP } from './promotionXP.ts'
import { promotionLT } from './promotionLT.ts'
import { promotionTC } from './promotionTC.ts'
import { deckXP } from './deckXP.ts'
import { deckLT } from './deckLT.ts'
import { deckTC } from './deckTC.ts'
import { deckTS } from './deckTS.ts'
import { promotionTS } from './promotionTS.ts'
import { packHB1 } from './packHB1.ts'
import { deckHT } from './deckHT.ts'
import { promotionHT } from './promotionHT.ts'
import { deckLH } from './deckLH.ts'
import { promotionLH } from './promotionLH.ts'
import { deckPB } from './deckPB.ts'
import { promotionPB } from './promotionPB.ts'
import { xungPhong } from './xungPhong.ts'

// Registration order never affects the order of available actions.
export function registerRules(tables: readonly SkillTable[]) {
  const rules: Record<string, SkillRule> = Object.create(null)
  for (const table of tables) {
    for (const [code, rule] of Object.entries(table)) {
      if (rules[code]) throw Error('Mã chiêu bị trùng ' + code)
      if (typeof rule.targets !== 'function' || typeof rule.resolve !== 'function')
        throw Error('Thiếu xử lý cho ' + code)
      rules[code] = rule
    }
  }
  return Object.freeze(rules)
}
const tables = [
  promotionXP,
  promotionLT,
  promotionTC,
  deckXP,
  deckLT,
  deckTC,
  packHB1,
  deckTS,
  promotionTS,
  deckHT,
  promotionHT,
  deckLH,
  promotionLH,
  deckPB,
  promotionPB,
  xungPhong,
] as const
type CodeOf<T> = T extends SkillTable ? keyof T : never
export type SkillCode = CodeOf<(typeof tables)[number]>
export const skillRules = registerRules(tables)
export function ruleFor(code: string): SkillRule {
  const rule = skillRules[code]
  if (!rule) throw Error('Chiêu chưa đăng ký ' + code)
  return rule
}
