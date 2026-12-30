import { useEffect, useRef, useState } from 'react'
import { lessons } from '../lessons'
import { answer, countOf, newDeck, parseProgress, shuffle, sync, weakNames, type Answer, type Progress } from '../lib/cards'

interface Meaning { text: string; title: string; href: string }
/** 이름이 같은 용어는 카드 한 장에 모은다. 예: 케이블의 STP와 스패닝 트리 STP */
const terms = new Map<string, Meaning[]>()
for (const l of lessons) l.steps.forEach((s, i) => s.terms?.forEach(([name, text]) =>
  terms.set(name, [...(terms.get(name) ?? []), { text, title: l.title, href: `#/${l.id}/${i + 1}` }])))
const names = [...terms.keys()]

const KEY = 'cards'
type Kind = 'all' | 'weak'
const build = (p: Progress, kind: Kind): Progress =>
  ({ ...p, [kind]: newDeck(kind === 'all' ? shuffle(names) : weakNames(p, names)) })

function load(): Progress {
  let text: string | null = null
  try { text = localStorage.getItem(KEY) } catch { /* 저장소를 못 쓰면 새로 시작한다 */ }
  const p = parseProgress(text)
  return { ...p, all: p.all && sync(p.all, names, shuffle(names)), weak: p.weak && sync(p.weak, names) }
}

export function Cards({ kind }: { kind: Kind }) {
  const [saved, setSaved] = useState(load)
  const progress = saved[kind] ? saved : build(saved, kind)
  const deck = progress[kind]!
  const name: string | undefined = deck.cards[deck.at]
  const [flipped, setFlipped] = useState(false)
  const card = useRef<HTMLDivElement>(null)
  const weakTotal = weakNames(progress, names).length

  const save = (p: Progress) => {
    setSaved(p)
    try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* 저장하지 못해도 이번에는 이어서 볼 수 있다 */ }
  }
  // 처음 섞은 순서도 저장해야 단원을 보고 돌아왔을 때 같은 카드가 나온다
  useEffect(() => { if (progress !== saved) save(progress) })
  useEffect(() => setFlipped(false), [kind])

  const goTo = (at: number) => {
    if (at < 0 || at > deck.cards.length) return
    setFlipped(false)
    save({ ...progress, [kind]: { ...deck, at } })
  }
  const restart = (k: Kind) => { setFlipped(false); save(build(progress, k)) }
  const reply = (a: Answer) => {
    if (!name) return
    save(answer(progress, kind, name, a))
    setFlipped(true)
  }
  const flip = () => {
    const focused = card.current?.contains(document.activeElement)
    setFlipped(!flipped)
    // 가려진 면에 초점이 남지 않게 보이는 면의 버튼으로 옮긴다
    if (focused) requestAnimationFrame(() => card.current?.querySelector<HTMLElement>('.face:not([inert]) button')?.focus())
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || el.closest('input,select,textarea,dialog')) return
      if (e.key === 'ArrowRight') goTo(deck.at + 1)
      if (e.key === 'ArrowLeft') goTo(deck.at - 1)
      if (e.key === '1') reply('no')
      if (e.key === '2') reply('yes')
      if (e.key === ' ' && name && !el.closest('button,a')) { e.preventDefault(); flip() }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const given = name ? deck.answers[name] : undefined
  const tally = (a: Answer) => deck.cards.filter((n) => deck.answers[n] === a).length

  return (
    <main className="cards">
      <h1>용어 카드</h1>
      <nav aria-label="카드 묶음">
        <a href="#/cards" aria-current={kind === 'all' ? 'page' : undefined}>전체 {names.length}</a>
        <a href="#/cards/weak" aria-current={kind === 'weak' ? 'page' : undefined} onClick={() => restart('weak')}>모르는 용어 {weakTotal}</a>
      </nav>
      {kind === 'weak' && <p className="hint">‘모르겠어요’가 ‘알아요’보다 많은 용어예요. ‘모르겠어요’를 많이 받은 것부터 나와요.</p>}

      {deck.cards.length === 0 ? (
        <section className="card-end">
          <h2>모르는 용어가 없어요</h2>
          <p>전체 카드에서 ‘모르겠어요’를 누르면 여기에 모여요.</p>
          <a className="btn primary" href="#/cards">전체 카드 보기</a>
        </section>
      ) : name ? (
        <>
          <p className="card-count"><b>{deck.at + 1}</b> / {deck.cards.length}</p>
          <div ref={card} key={`${kind}/${name}`} className={flipped ? 'card flipped' : 'card'}
            onClick={(e) => { if (!(e.target as HTMLElement).closest('a')) flip() }}>
            <div className="card-inner">
              <div className="face" inert={flipped}>
                {countOf(progress, name).no > 0 && <span className="missed">모르겠어요 {countOf(progress, name).no}번</span>}
                <strong>{name}</strong>
                <button>뜻 보기</button>
              </div>
              <div className="face back" inert={!flipped}>
                <b>{name}</b>
                <ul>
                  {terms.get(name)!.map((m) => (
                    <li key={m.href + m.text}><p>{m.text}</p><a href={m.href}>{m.title} 단원에서 보기</a></li>
                  ))}
                </ul>
                <button>용어 보기</button>
              </div>
            </div>
          </div>
          <div className="answers">
            <button className="btn no" aria-pressed={given === 'no'} onClick={() => reply('no')}>모르겠어요</button>
            <button className="btn yes" aria-pressed={given === 'yes'} onClick={() => reply('yes')}>알아요</button>
          </div>
          <div className="card-move">
            <button className="btn" disabled={deck.at === 0} onClick={() => goTo(deck.at - 1)}>이전</button>
            <button className="btn primary" onClick={() => goTo(deck.at + 1)}>{deck.at + 1 === deck.cards.length ? '마치기' : '다음'}</button>
          </div>
          <p className="hint keys">Space 뒤집기, 1 모르겠어요, 2 알아요, ← → 이전과 다음</p>
        </>
      ) : (
        <section className="card-end">
          <h2>{deck.cards.length}장을 다 봤어요</h2>
          <p>알아요 {tally('yes')}개, 모르겠어요 {tally('no')}개</p>
          <div>
            {weakTotal > 0 && <a className="btn primary" href="#/cards/weak" onClick={() => restart('weak')}>모르는 용어 {weakTotal}개 보기</a>}
            {kind === 'all' ? <button className="btn" onClick={() => restart('all')}>섞어서 다시 보기</button>
              : <a className="btn" href="#/cards">전체 카드 보기</a>}
          </div>
        </section>
      )}

      {kind === 'weak' && deck.cards.length > 0 && (
        <ol className="weak-list" aria-label="모르는 용어 목록">
          {deck.cards.map((n, i) => (
            <li key={n}>
              <button aria-current={i === deck.at ? 'true' : undefined} onClick={() => goTo(i)}>
                <span>{n}</span><span>모르겠어요 {countOf(progress, n).no}번</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </main>
  )
}
