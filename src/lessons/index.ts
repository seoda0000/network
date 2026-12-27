import type { Lesson } from './types'
import { network } from './network'

export const parts = ['기초', '물리 계층', '데이터링크 계층'] as const
export const lessons: Lesson[] = [
  network,
]
