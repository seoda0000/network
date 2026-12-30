import { useEffect, useRef, useState } from 'react'
import { Figure } from '../Figure'
import { Star } from '../draw/star'
import { HOSTS, switchFrame, type Host, type MacTable } from '../lib/switching'

interface Shot { src: Host; out: Host[]; dst: Host | '*' }

export function SwitchLab() {
  const [src, setSrc] = useState<Host>('A')
  const [dst, setDst] = useState<Host | '*'>('D')
  const [table, setTable] = useState<MacTable>({})
  const [log, setLog] = useState<string[]>([])
  const [shot, setShot] = useState<Shot>()
  const [t, setT] = useState(1)
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const send = () => {
    const r = switchFrame(table, src, dst)
    const to = dst === '*' ? '모두' : dst
    setLog([`${src}가 ${to}에게: ${r.learned ? `${src}의 위치를 배우고, ` : ''}${dst === '*' ? '브로드캐스트라서 나머지 포트로 모두 보냈어요.' : r.flooded ? `${dst}를 몰라서 나머지 포트로 모두 보냈어요.` : `${dst}가 있는 포트로만 보냈어요.`}`, ...log].slice(0, 5))
    setShot({ src, dst, out: r.out })
    setT(0)
    const start = performance.now()
    const slow = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 2200
    const tick = (now: number) => {
      const u = Math.min(1, Math.max(0, (now - start) / slow))
      setT(u)
      if (u >= 0.5) setTable(r.table)
      if (u < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }
  const busy = t < 1
  return (
    <>
      <div className="controls">
        <label className="field">보내는 컴퓨터
          <select value={src} onChange={(e) => { const s = e.target.value as Host; setSrc(s); if (s === dst) setDst('*') }}>
            {HOSTS.map((h) => <option key={h}>{h}</option>)}
          </select>
        </label>
        <label className="field">받는 컴퓨터
          <select value={dst} onChange={(e) => setDst(e.target.value as Host | '*')}>
            {HOSTS.filter((h) => h !== src).map((h) => <option key={h}>{h}</option>)}
            <option value="*">모두에게 (브로드캐스트)</option>
          </select>
        </label>
        <button className="btn" disabled={busy} onClick={() => { setTable({}); setLog([]); setShot(undefined) }}>주소 테이블 지우기</button>
      </div>
      <div className="figure">
        <Figure viewBox="44 0 590 440" label="스위치와 컴퓨터 네 대" controls={<button className="btn primary" disabled={busy} onClick={send}>프레임 보내기</button>}>
          <Star table={table} t={t} shot={shot} />
        </Figure>
      </div>
      <ul className="log" aria-live="polite">
        {log.length === 0 && <li>먼저 A에서 D로 보내고, 그다음 D에서 A로 답장해 보세요. 두 번째에는 무엇이 달라질까요?</li>}
        {log.map((l, i) => <li key={log.length - i}>{l}</li>)}
      </ul>
    </>
  )
}
