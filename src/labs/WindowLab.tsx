import { useState } from 'react'
import { Figure } from '../Figure'
import { Block, Line, T } from '../draw/flat'
import { rwnd } from '../lib/tcp'

const CAP = 500
interface State { sent: number; read: number; log: string[] }
const start: State = { sent: 0, read: 0, log: [] }

export function WindowLab() {
  const [s, setS] = useState(start)
  const buffered = s.sent - s.read
  const win = rwnd(CAP, buffered)
  const note = (next: Omit<State, 'log'>, what: string) =>
    setS({ ...next, log: [`${what} 수신 호스트의 답: ACK ${next.sent + 1}, 윈도우 ${rwnd(CAP, next.sent - next.read)}`, ...s.log].slice(0, 5) })
  return (
    <>
      <div className="controls">
        {[100, 200].map((n) => <button key={n} className="btn primary" disabled={win < n} onClick={() => note({ ...s, sent: s.sent + n }, `${n}바이트를 보냈어요.`)}>{n}바이트 보내기</button>)}
        <button className="btn" disabled={!buffered} onClick={() => note({ ...s, read: s.read + 100 }, '앱이 100바이트를 읽었어요.')}>앱이 100바이트 읽기</button>
        <button className="btn" onClick={() => setS(start)}>처음부터</button>
      </div>
      <div className="figure">
        <Figure viewBox="50 0 540 250" label={`수신 버퍼 ${CAP}바이트 가운데 ${buffered}바이트가 차 있고 윈도우는 ${win}바이트`}>
          <T x={320} y={28} bold size={17}>수신 호스트의 버퍼 500바이트</T>
          {Array.from({ length: CAP / 100 }, (_, i) => {
            const full = i * 100 < buffered
            return <Block key={i} x={72 + i * 100} y={56} w={92} h={70} tone={full ? 'blue' : 'gray'} sub="100바이트">{full ? '데이터' : '빈칸'}</Block>
          })}
          <Line x1={430} y1={190} x2={210} y2={190} tone="green" arrow width={4} />
          <Block x={60} y={164} w={140} h={52} tone="blue">송신 호스트</Block>
          <Block x={440} y={164} w={140} h={52} tone="green">수신 호스트</Block>
          <T x={320} y={170} bold tone={win ? 'green' : 'red'}>{`윈도우 ${win}`}</T>
          <T x={320} y={236} tone="gray">{win ? `지금은 ${win}바이트까지 더 보낼 수 있어요` : '빈칸이 없으니 멈추고 기다려요'}</T>
        </Figure>
      </div>
      <ul className="log" aria-live="polite">
        {s.log.length === 0 && <li>버퍼가 꽉 찰 때까지 보내 보세요. 그다음 앱이 읽으면 윈도우가 어떻게 바뀔까요?</li>}
        {s.log.map((l, i) => <li key={s.log.length - i}>{l}</li>)}
      </ul>
    </>
  )
}
