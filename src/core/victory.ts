import { closeFormationText } from './lienTran.ts'
import type { State } from './model.ts'
import { sealThreeGatesText } from './thuThanh.ts'
import { closePaletteText } from './tuSac.ts'
import { closeTideText } from './hoiTrieu.ts'

export const victoryTexts = {
  closeFormation: closeFormationText,
  sealThreeGates: sealThreeGatesText,
  closePalette: closePaletteText,
  closeTide: closeTideText,
} satisfies Record<NonNullable<State['winReason']>, string>

export const victoryNames = {
  closeFormation: 'Khép Trận',
  sealThreeGates: 'Khóa Tam Môn',
  closePalette: 'Khép Phổ',
  closeTide: 'Đóng Cửa Triều',
} satisfies Record<NonNullable<State['winReason']>, string>

export const victoryText = (reason: State['winReason']) =>
  reason ? victoryTexts[reason] : undefined
