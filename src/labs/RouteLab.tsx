import { useState } from 'react'
import { matchRoutes, parseIp, type Route } from '../lib/ip'

export const ROUTES: Route[] = [
  { net: '192.168.0.0', prefix: 24, via: '직접 연결된 LAN' },
  { net: '10.0.0.0', prefix: 8, via: '라우터 B' },
  { net: '10.1.0.0', prefix: 16, via: '라우터 C' },
  { net: '0.0.0.0', prefix: 0, via: '라우터 A (인터넷 쪽)' },
]

export function RouteLab() {
  const [text, setText] = useState('10.1.2.3')
  const [hasDefault, setHasDefault] = useState(true)
  const ip = parseIp(text)
  const routes = hasDefault ? ROUTES : ROUTES.filter((r) => r.prefix > 0)
  const { matched, best } = ip === undefined ? { matched: [], best: undefined } : matchRoutes(routes, ip)
  return (
    <>
      <label className="field">수신지 IP 주소
        <input className="mono" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} autoComplete="off" />
      </label>
      <div className="controls">
        {['10.1.2.3', '10.9.9.9', '192.168.0.5', '8.8.8.8'].map((a) => <button key={a} className="btn" onClick={() => setText(a)}>{a}</button>)}
        <button className="btn" onClick={() => setHasDefault(!hasDefault)}>{hasDefault ? '디폴트 라우트 지우기' : '디폴트 라우트 넣기'}</button>
      </div>
      <div className="scroll">
        <table style={{ minWidth: 460 }}>
          <thead><tr><th>수신지 네트워크</th><th>다음에 보낼 곳</th><th>결과</th></tr></thead>
          <tbody>
            {routes.map((r) => (
              <tr key={r.net + r.prefix} className={r === best ? 'picked' : undefined}>
                <td className="mono">{r.net}/{r.prefix}</td><td>{r.via}</td>
                <td>{r === best ? '골랐어요' : matched.includes(r) ? '맞지만 덜 자세해요' : '맞지 않아요'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="result" role="status">
        {ip === undefined ? '0에서 255 사이의 숫자 네 개를 점으로 이어 적어 주세요. 예: 10.1.2.3' : best ? <>{text.trim()}을 보낼 곳: <b>{best.via}</b></> : '맞는 경로가 없어서 패킷을 버려요.'}
      </p>
    </>
  )
}
