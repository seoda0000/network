import { useEffect, useRef, useState } from 'react'
import { lessons, parts } from './lessons'
import { useRoute, useVisited } from './lib/store'
import { Cards } from './pages/Cards'
import { Glossary } from './pages/Glossary'
import { Home, Leds } from './pages/Home'
import { LabPage } from './pages/LabPage'
import { LessonPage } from './pages/LessonPage'

const SITE = '네트워크 들여다보기'

export function App() {
  const [page, slot = '1'] = useRoute()
  const lesson = lessons.find((l) => l.id === page)
  const visited = useVisited()
  const toc = useRef<HTMLDialogElement>(null)
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)

  useEffect(() => {
    toc.current?.close()
    const name = lesson?.title ?? { lab: '실험실', terms: '용어집', cards: '용어 카드' }[page]
    document.title = name ? `${name} | ${SITE}` : SITE
  }, [page, slot])

  const flip = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch { /* 저장하지 못해도 화면은 바뀐다 */ }
    setTheme(next)
  }

  return (
    <>
      <header className="top">
        <a className="brand" href="#/">{SITE}</a>
        <button className="btn" onClick={() => toc.current?.showModal()}>목차</button>
        <nav aria-label="주요 메뉴">
          <a href="#/lab" aria-current={page === 'lab' ? 'page' : undefined}>실험실</a>
          <a href="#/terms" aria-current={page === 'terms' ? 'page' : undefined}>용어집</a>
          <a href="#/cards" aria-current={page === 'cards' ? 'page' : undefined}>용어 카드</a>
        </nav>
        <button className="btn theme" onClick={flip}>{theme === 'dark' ? '밝은 화면' : '어두운 화면'}</button>
      </header>
      <dialog ref={toc} className="toc" aria-label="목차" onClick={(e) => e.target === toc.current && toc.current?.close()}>
        <div>
          <button className="btn" onClick={() => toc.current?.close()}>닫기</button>
          {parts.map((part) => (
            <section key={part}>
              <h2>{part}</h2>
              {lessons.filter((l) => l.part === part).map((l) => (
                <a key={l.id} href={`#/${l.id}/1`} aria-current={l === lesson ? 'page' : undefined} onClick={() => toc.current?.close()}>
                  {l.title}{l.book && <small>교재 {l.book}</small>}<Leds lesson={l} visited={visited} />
                </a>
              ))}
            </section>
          ))}
        </div>
      </dialog>
      {lesson ? <LessonPage lesson={lesson} slot={slot} />
        : page === 'lab' ? <LabPage id={slot} />
        : page === 'terms' ? <Glossary />
        : page === 'cards' ? <Cards kind={slot === 'weak' ? 'weak' : 'all'} />
        : <Home />}
    </>
  )
}
