import { useState } from 'react'
import { bitStuff, FLAG_BITS } from '../lib/framing'
import { onlyBits } from './BitRow'

export function StuffingLab() {
  const [data, setData] = useState('0111111011111')
  const out = bitStuff(data)
  const added = out.filter((b) => b.stuffed).length
  return (
    <>
      <label className="field">보낼 데이터 (0과 1, 24비트까지)
        <input className="mono" inputMode="numeric" value={data} onChange={(e) => setData(onlyBits(e.target.value, 24))} />
      </label>
      <div className="controls">
        <button className="btn" onClick={() => setData(FLAG_BITS)}>플래그와 같은 데이터</button>
        <button className="btn" onClick={() => setData('1111111111')}>1만 10개</button>
        <button className="btn" onClick={() => setData('0101100110')}>끼워 넣을 일 없는 데이터</button>
      </div>
      <p className="result">선으로 나가는 비트. 끼워 넣은 0은 <b>{added}개</b>예요.</p>
      <div className="bits">
        {[...FLAG_BITS].map((b, i) => <span key={`a${i}`} className="bit flag">{b}</span>)}
        {out.map((b, i) => <span key={i} className={b.stuffed ? 'bit add' : 'bit'}>{b.bit}</span>)}
        {[...FLAG_BITS].map((b, i) => <span key={`b${i}`} className="bit flag">{b}</span>)}
      </div>
      <p className="hint">갈색은 시작과 끝을 알리는 플래그, 파랑은 데이터, 굵은 주황 테두리는 끼워 넣은 0이에요. 받는 쪽은 1이 다섯 번 이어진 다음의 0을 빼고 읽어요.</p>
    </>
  )
}
