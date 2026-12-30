import { useState } from 'react'
import { cumulativeAcks, seqOf } from '../lib/tcp'

const COUNT = 6
const all = Array.from({ length: COUNT }, (_, i) => i)
const range = (i: number) => `${seqOf(i)}~${seqOf(i + 1) - 1}`

export function AckLab() {
  const [lost, setLost] = useState<number[]>([1])
  const toggle = (i: number) => setLost(lost.includes(i) ? lost.filter((k) => k !== i) : [...lost, i])
  const arrived = all.filter((i) => !lost.includes(i))
  const replies = cumulativeAcks(arrived)
  const fast = replies.find((r) => r.dup === 3)
  const hole = lost.length ? Math.min(...lost) : -1
  const after = hole >= 0 ? cumulativeAcks([...arrived, hole]).at(-1)!.ack : 0
  return (
    <>
      <p>세그먼트를 누르면 가는 길에 사라져요. 다시 누르면 무사히 도착해요.</p>
      <div className="controls">
        {all.map((i) => (
          <button key={i} className="btn" aria-pressed={lost.includes(i)} onClick={() => toggle(i)}>
            {range(i)}번 {lost.includes(i) ? '사라짐' : '도착'}
          </button>
        ))}
      </div>
      <div className="scroll">
        <table style={{ minWidth: 460 }}>
          <thead><tr><th>보낸 바이트</th><th>수신 호스트의 답</th><th>뜻</th></tr></thead>
          <tbody>
            {all.map((i) => {
              const r = replies.find((k) => k.seg === i)
              return (
                <tr key={i} className={r && r === fast ? 'picked' : undefined}>
                  <td className="mono">{range(i)}</td>
                  <td className="mono">{r ? `ACK ${r.ack}` : '답 없음'}</td>
                  <td>{!r ? '오지 않아서 답할 일도 없어요' : r.dup ? `중복 ACK ${r.dup}번째: 아직 ${r.ack}번이 필요해요` : `${r.ack}번부터 주세요`}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="result" role="status">
        {hole < 0 ? '모두 순서대로 도착해서 중복 ACK가 없어요.'
          : fast ? <>중복 ACK가 세 번 모여서 <b>{seqOf(hole)}번 세그먼트를 바로 다시 보내요</b>. 도착하면 ACK {after}이 와요.</>
          : <>중복 ACK가 세 번 모이지 않아서 <b>타임아웃을 기다렸다가</b> {seqOf(hole)}번 세그먼트를 다시 보내요.</>}
      </p>
    </>
  )
}
