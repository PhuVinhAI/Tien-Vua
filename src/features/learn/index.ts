import { rulings } from './rulings'
import { basics } from './basics'
import { advanced } from './advanced'
export const chapters = [...basics, ...advanced, rulings]
export const course = chapters.flatMap((c) => c.lessons)
