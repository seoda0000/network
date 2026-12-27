import { useState } from 'react'
import { carrier } from '../draw/carrier'
import { Curve } from '../draw/flat'
import { BitRow, flip } from './BitRow'

const ROWS = [['ask', 'ASK, 크기를 바꿈'], ['fsk', 'FSK, 빠르기를 바꿈'], ['psk', 'PSK, 출발점을 바꿈']] as const

export function ModulationLab() {
  const [bits, setBits] = useState('10110010')
  return (
    <>
      <BitRow bits={bits} name="보낼 비트" onFlip={(i) => setBits(flip(bits, i))} />
      <div className="scroll">
        <svg viewBox="0 0 640 370" style={{ minWidth: 520 }} role="img" aria-label="세 가지 변조 파형">
          {[...bits].map((b, i) => (
            <g key={i}>
              <path d={`M${10 + (i * 620) / 8} 24V365`} stroke="var(--slab)" strokeDasharray="4 4" />
              <text className="mono" x={10 + ((i + 0.5) * 620) / 8} y={16} textAnchor="middle" fontSize={16}>{b}</text>
            </g>
          ))}
          {ROWS.map(([m, name], i) => (
            <g key={m}>
              <text x={14} y={48 + i * 114} fontSize={15} fontWeight={700}>{name}</text>
              <Curve f={carrier(bits, m)} x={10} y={96 + i * 114} w={620} amp={30} n={800} color={['var(--blue)', 'var(--green)', 'var(--orange)'][i]} />
            </g>
          ))}
        </svg>
      </div>
      <p className="hint">여기서는 1일 때 ASK는 크게, FSK는 두 배 빠르게, PSK는 뒤집어서 보내요.</p>
    </>
  )
}
