import type { Chapter } from './course'
import { edgeForChoice } from './edgeForChoice'
import { positionForStrike } from './positionForStrike'
import { rechargeLoop } from './rechargeLoop'
import { resetOrDemote } from './resetOrDemote'
import { switchBranch } from './switchBranch'

export const advanced: Chapter = {
  name: 'Nâng cao',
  icon: 'bolt',
  lessons: [resetOrDemote, switchBranch, edgeForChoice, positionForStrike, rechargeLoop],
}
