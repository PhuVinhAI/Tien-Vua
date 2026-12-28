export const difficulties = ['easy', 'normal', 'hard'] as const
export type Difficulty = (typeof difficulties)[number]
export const defaultDifficulty: Difficulty = 'normal'

export const levelNames: Record<Difficulty, string> = {
  easy: 'Dễ',
  normal: 'Vừa',
  hard: 'Khó',
}
export const levelHints: Record<Difficulty, string> = {
  easy: 'Máy tính từng nước, đôi khi bỏ lỡ cơ hội nối chiêu.',
  normal: 'Máy tính trước vài nước và biết đáp trả combo ngắn.',
  hard: 'Máy đọc nhiều thế trận và tìm cách phá chuỗi chiêu của bạn.',
}
export function isDifficulty(value: unknown): value is Difficulty {
  return difficulties.some((item) => item === value)
}
