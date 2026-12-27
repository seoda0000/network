import { useState } from 'react'
import { lessons } from '../lessons'

const all = lessons
  .flatMap((l) => l.steps.flatMap((s, i) => (s.terms ?? []).map(([name, meaning]) => ({ name, meaning, title: l.title, href: `#/${l.id}/${i + 1}` }))))
  .sort((a, b) => a.name.localeCompare(b.name, 'ko'))

export function Glossary() {
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const hits = all.filter((t) => (t.name + t.meaning).toLowerCase().includes(needle))
  return (
    <main className="glossary">
      <h1>용어집</h1>
      <label className="field">용어 찾기<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="예: 프레임" /></label>
      {hits.length === 0 && <p>‘{q}’에 맞는 용어가 없어요. 더 짧은 말로 찾아보세요.</p>}
      <dl>
        {hits.map((t) => (
          <div key={t.name + t.href}>
            <dt>{t.name}</dt>
            <dd>{t.meaning} <a href={t.href}>{t.title}에서 보기</a></dd>
          </div>
        ))}
      </dl>
    </main>
  )
}
