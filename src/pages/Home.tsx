import { useState } from 'react'
import { SquareWave } from '../draw/flat'
import { lessons, parts } from '../lessons'
import { encode, textToBytes, toBits } from '../lib/encoding'
import { useVisited } from '../lib/store'

const partIntro: Record<(typeof parts)[number], string> = {
  '1장 컴퓨터 네트워크 시작하기': '네트워크를 멀리서, 그리고 가까이서 살펴봐요.',
  '2장 물리 계층과 데이터 링크 계층': '이더넷, 케이블, 허브, 스위치로 LAN 안을 이해해요.',
  '3장 네트워크 계층': 'IP 주소로 LAN 너머의 먼 네트워크까지 찾아가요.',
  '4장 전송 계층': '포트로 프로그램을 찾고, TCP로 빠짐없이 주고받아요.',
  '5장 응용 계층': '이름으로 서버를 찾고, HTTP로 웹 문서를 주고받아요.',
  심화: '본편에 없거나 더 깊이 들어가는 내용이에요. 학교 수업이나 시험에 자주 나와요. 필요할 때 골라 보세요.',
}

export function Home() {
  const [text, setText] = useState('안녕')
  const visited = useVisited()
  const letters = [...text].slice(0, 4)
  const total = lessons.flatMap((l) => l.steps.map((_, i) => `${l.id}/${i + 1}`))
  const resume = total.find((k) => !visited.includes(k)) ?? total[0]
  const started = visited.length > 0

  return (
    <main className="home">
      <section className="hero">
        <div>
          <h1>내가 쓴 글자는<br />선 위에서 이렇게 흘러가요</h1>
          <p>글자를 바꿔 보세요. 컴퓨터는 글자를 0과 1로 바꾸고, 케이블은 그 0과 1을 전압의 높낮이로 실어 날라요.</p>
          <label className="field">
            보낼 글자 (4글자까지)
            <input value={text} onChange={(e) => setText(e.target.value)}
              onBlur={() => setText(letters.join(''))} spellCheck={false} autoComplete="off" />
          </label>
          <a className="btn primary big" href={`#/${resume}`}>{started ? '이어서 배우기' : '첫 단원 시작하기'}</a>
        </div>
        <div className="scope" aria-label="글자별 전압 파형">
          {letters.length === 0 && <p>글자를 입력하면 여기에 신호가 나타나요.</p>}
          {letters.map((ch, i) => {
            const bits = textToBytes(ch).map(toBits).join('')
            const cell = 480 / bits.length
            return (
              <div className="trace" key={i}>
                <b>{ch === ' ' ? '공백' : ch}</b>
                <svg viewBox="0 0 500 74" role="img" aria-label={`${ch}의 비트 ${bits}`}>
                  <SquareWave levels={encode(bits, 'nrzl')} x={10} y={28} w={480} amp={17} color="var(--wave)" />
                  {[...bits].map((b, j) => (
                    <text key={j} className="mono" x={10 + (j + 0.5) * cell} y={66} fontSize={14} textAnchor="middle">{b}</text>
                  ))}
                </svg>
              </div>
            )
          })}
        </div>
      </section>
      {parts.map((part, i) => (
        <section className="part" key={part} data-part={i + 1}>
          <header>
            <h2>{part}</h2>
            <p>{partIntro[part]}</p>
          </header>
          <ul>
            {lessons.filter((l) => l.part === part).map((l) => (
              <li key={l.id}>
                <a href={`#/${l.id}/1`}>
                  <strong>{l.title}{l.book && <small>교재 {l.book}</small>}</strong>
                  <span>{l.summary}</span>
                  <Leds lesson={l} visited={visited} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}

export function Leds({ lesson, visited }: { lesson: (typeof lessons)[number]; visited: string[] }) {
  const keys = [...lesson.steps.map((_, i) => `${lesson.id}/${i + 1}`), `${lesson.id}/quiz`]
  const n = keys.filter((k) => visited.includes(k)).length
  return (
    <span className="leds" role="img" aria-label={`${keys.length}단계 중 ${n}단계를 봤어요`}>
      {keys.map((k) => <i key={k} className={visited.includes(k) ? 'on' : ''} />)}
    </span>
  )
}
