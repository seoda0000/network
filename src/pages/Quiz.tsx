import { useEffect, useState } from 'react'
import type { Lesson } from '../lessons/types'

export function Quiz({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const [picked, setPicked] = useState<Record<number, number>>({})
  const done = Object.keys(picked).length === lesson.quiz.length
  const score = lesson.quiz.filter((q, i) => picked[i] === q.answer).length
  useEffect(() => { if (done) onDone() }, [done])

  return (
    <section className="quiz">
      <h2>배운 내용 확인하기</h2>
      {lesson.quiz.map((q, i) => (
        <fieldset key={i}>
          <legend>{i + 1}. {q.q}</legend>
          {q.options.map((o, j) => {
            const answered = i in picked
            const state = !answered ? '' : j === q.answer ? 'right' : j === picked[i] ? 'wrong' : ''
            return (
              <button key={j} className={`option ${state}`} disabled={answered} onClick={() => setPicked({ ...picked, [i]: j })}>
                <span>{o}</span>
                {state && <span className="mark">{state === 'right' ? '정답' : '내가 고른 답'}</span>}
              </button>
            )
          })}
          <p className="why" aria-live="polite">{i in picked && q.why}</p>
        </fieldset>
      ))}
      {done && (
        <p className="score" role="status">
          {lesson.quiz.length}문제 중 {score}문제를 맞혔어요.{' '}
          <button className="btn" onClick={() => setPicked({})}>다시 풀기</button>
        </p>
      )}
    </section>
  )
}
