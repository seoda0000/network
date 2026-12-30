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
  part: '1장 컴퓨터 네트워크 시작하기' | '2장 물리 계층과 데이터 링크 계층' | '3장 네트워크 계층' | '4장 전송 계층' | '5장 응용 계층' | '심화'
  /** 교재 <혼자 공부하는 네트워크>에서 대응하는 절. 심화에는 없다. */
  book?: string
  title: string
  summary: string
  steps: Step[]
  quiz: Question[]
}
