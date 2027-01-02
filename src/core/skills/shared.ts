import type { EffectContext, SkillRule, TargetContext } from './types.ts'
import { lawSource, supportSame } from '../xungPhong.ts'
export const pairs = (a: number[], f: (left: number, right: number) => void) => {
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) f(a[i], a[j])
}
export const uniq = (a: number[]) => [...new Set(a)]
export const other = (index: number) => index ^ 4
export const distinctRows: SkillRule['targets'] = ({ friendly, same, add }) => {
  pairs(friendly, (x, y) => {
    if (!same(x, y)) add([x, y])
  })
}

export const strikeAndCharge: SkillRule['resolve'] = ({ caster, x, push, force }) => {
  push(x, 1)
  force(caster, 1)
}

export const pushTwo: SkillRule['resolve'] = ({ x, push }) => {
  push(x, 2)
}

export const giveOneForce: SkillRule['resolve'] = ({ x, force }) => {
  force(x, 1)
}
export const supportAllies = ({ state, caster, allies }: TargetContext) =>
  allies.filter((i) => supportSame(state, caster, i))
export function showSupportLaw(
  { state, caster, pos, log }: EffectContext,
  from: number,
  to: number,
) {
  const king = lawSource(state, caster)
  if (king !== undefined && pos(from) !== pos(to))
    log?.('Lệch Hàng', 'spell', [from, to], king, 'law')
}
export const supportOneForce: SkillRule['resolve'] = (c) => {
  if (!supportSame(c.state, c.caster, c.x)) return
  showSupportLaw(c, c.caster, c.x)
  giveOneForce(c)
}

export const pushAllTwo: SkillRule['resolve'] = ({ multi }) => {
  multi(2)
}

export const revealTarget: SkillRule['resolve'] = ({ x, expose }) => {
  expose(x)
}

export const blockOnly: SkillRule['resolve'] = () => {
  // The engine cancels the pending cast. No additional motion.
}
