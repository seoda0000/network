import { useEffect, useRef } from 'react'
import { lessons } from '../lessons'
import type { Lesson } from '../lessons/types'
import { go, markVisited, useVisited } from '../lib/store'
import { Stage } from '../Stage'
import { Quiz } from './Quiz'

export function LessonPage({ lesson, slot }: { lesson: Lesson; slot: string }) {
  const visited = useVisited()
  const isQuiz = slot === 'quiz'
  const index = isQuiz ? lesson.steps.length : Math.min(Math.max(1, parseInt(slot) || 1), lesson.steps.length) - 1
  const step = isQuiz ? undefined : lesson.steps[index]
  const next = lessons[lessons.indexOf(lesson) + 1]
  const key = (i: number) => `${lesson.id}/${i === lesson.steps.length ? 'quiz' : i + 1}`
  const goTo = (i: number) => {
    if (i < 0) return
    if (i > lesson.steps.length) go(next ? `${next.id}/1` : '')
    else go(key(i))
  }
  const ports = useRef<HTMLOListElement>(null)

  useEffect(() => {
    // 퀴즈는 다 풀었을 때 불이 켜진다
    if (!isQuiz) markVisited(key(index))
    ports.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
    window.scrollTo(0, 0)
  }, [lesson.id, index])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest('input,select,textarea,dialog')) return
      if (e.key === 'ArrowRight') goTo(index + 1)
      if (e.key === 'ArrowLeft') goTo(index - 1)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const Lab = step?.lab
  return (
    <main className="lesson">
      <header className={index ? 'lesson-head later' : 'lesson-head'}>
        <h1>{lesson.title}{lesson.book && <small>교재 {lesson.book}</small>}</h1>
        <p>{lesson.summary}</p>
      </header>
      {step ? (
        <div className={Lab ? 'work with-lab' : 'work'} key={key(index)}>
          {Lab ? <div className="lab"><Lab /></div> : <Stage scene={step.scene!} dur={step.dur} title={step.title} />}
          <article className="panel">
            <h2>{step.title}</h2>
            <div className="prose">{step.body}</div>
            {step.note && <aside className="note">{step.note}</aside>}
            {step.terms && (
              <dl className="terms">
                {step.terms.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            )}
          </article>
        </div>
      ) : (
        <Quiz key={lesson.id} lesson={lesson} onDone={() => markVisited(`${lesson.id}/quiz`)} />
      )}
      <nav className="patch" aria-label="단계">
        <ol ref={ports}>
          {[...lesson.steps.map((s) => s.nav), '퀴즈'].map((name, i) => (
            <li key={i}>
              <a href={`#/${key(i)}`} className={visited.includes(key(i)) ? 'port lit' : 'port'} aria-current={i === index ? 'step' : undefined}>
                <span className="led" aria-hidden />
                <span>{name}</span>
              </a>
            </li>
          ))}
        </ol>
        <div className="move">
          <button className="btn" disabled={index === 0} onClick={() => goTo(index - 1)}>이전</button>
          <button className="btn primary" onClick={() => goTo(index + 1)}>
            {!isQuiz ? '다음' : next ? '다음 단원' : '처음으로'}
          </button>
        </div>
      </nav>
    </main>
  )
}
