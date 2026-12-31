import { basics } from './basics'
import { advanced } from './advanced'
import type { Chapter, CourseLesson } from './course'

export const chapters: Chapter<CourseLesson>[] = [basics, advanced]
export const course = chapters.flatMap((c) => c.lessons)
