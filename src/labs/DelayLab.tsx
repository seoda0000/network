import { useState } from 'react'
import { formatTime, propagationDelay, transmissionDelay } from '../lib/capacity'

const SIZES = [['짧은 프레임 64바이트', 64], ['긴 프레임 1,500바이트', 1500], ['사진 3MB', 3e6]] as const
const RATES = [['10Mbps', 1e7], ['100Mbps', 1e8], ['1Gbps', 1e9], ['10Gbps', 1e10]] as const
const DISTS = [['교실 안 100m', 100], ['서울에서 부산 400km', 4e5], ['태평양 건너 10,000km', 1e7]] as const

function Pick({ name, items, value, set }: { name: string; items: readonly (readonly [string, number])[]; value: number; set: (n: number) => void }) {
  return (
    <label className="field">{name}
      <select value={value} onChange={(e) => set(+e.target.value)}>
        {items.map(([k, v]) => <option key={v} value={v}>{k}</option>)}
      </select>
    </label>
  )
}

export function DelayLab() {
  const [size, setSize] = useState(1500)
  const [rate, setRate] = useState(1e8)
  const [dist, setDist] = useState(4e5)
  const tx = transmissionDelay(size, rate), pr = propagationDelay(dist), sum = tx + pr
  return (
    <>
      <div className="controls">
        <Pick name="보낼 크기" items={SIZES} value={size} set={setSize} />
        <Pick name="링크 속도" items={RATES} value={rate} set={setRate} />
        <Pick name="거리" items={DISTS} value={dist} set={setDist} />
      </div>
      <p className="result">마지막 비트가 도착하기까지 <b>{formatTime(sum)}</b></p>
      <svg viewBox="0 0 640 130" role="img" aria-label="전송 지연과 전파 지연의 비율">
        <rect x={0} y={0} width={(640 * tx) / sum} height={48} fill="var(--orange)" />
        <rect x={(640 * tx) / sum} y={0} width={(640 * pr) / sum} height={48} fill="var(--blue)" />
        <rect x={0} y={68} width={16} height={16} fill="var(--orange)" />
        <text x={26} y={82} fontSize={17}>전송 지연 {formatTime(tx)} (선에 다 올리는 시간)</text>
        <rect x={0} y={102} width={16} height={16} fill="var(--blue)" />
        <text x={26} y={116} fontSize={17}>전파 지연 {formatTime(pr)} (선을 건너가는 시간)</text>
      </svg>
      <p className="hint">
        {tx > pr ? '지금은 선에 올리는 시간이 더 길어요. 링크 속도를 높이면 눈에 띄게 빨라져요.' : '지금은 건너가는 시간이 더 길어요. 링크 속도를 높여도 거리 때문에 크게 줄지 않아요.'}
      </p>
      <p className="hint">케이블 속 신호 속도는 초속 약 20만 km로 계산했어요.</p>
    </>
  )
}
