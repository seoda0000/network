import { labs } from '../labs'

export function LabPage({ id }: { id?: string }) {
  const lab = labs.find((l) => l.id === id) ?? labs[0]
  const Lab = lab.component
  return (
    <main className="labs">
      <h1>실험실</h1>
      <nav aria-label="실험 고르기">
        {labs.map((l) => <a key={l.id} href={`#/lab/${l.id}`} aria-current={l === lab ? 'page' : undefined}>{l.name}</a>)}
      </nav>
      <p>{lab.about}</p>
      <div className="lab" key={lab.id}><Lab /></div>
    </main>
  )
}
