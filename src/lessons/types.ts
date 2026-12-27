import type { ComponentType, ReactNode } from 'react'

export interface Step {
  /** 아래쪽 포트에 표시되는 짧은 이름 */
  nav: string
  title: string
  body: ReactNode
  /** 덧붙이는 설명. 교과서마다 다른 점이나 흔한 오해를 적는다. */
  note?: ReactNode
  terms?: [name: string, meaning: string][]
  /** t는 0에서 1까지 흐르는 시간 */
  scene?: (t: number) => ReactNode
  /** 한 번 재생하는 데 걸리는 초. 없으면 멈춘 그림이다. */
  dur?: number
  lab?: ComponentType
}
export interface Question { q: string; options: string[]; answer: number; why: string }
export interface Lesson {
  id: string
  part: '기초' | '물리 계층' | '데이터링크 계층'
  title: string
  summary: string
  steps: Step[]
  quiz: Question[]
}
