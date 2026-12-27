import { useState } from 'react'
import { SquareWave } from '../draw/flat'
import { encode, SCHEMES, transitions } from '../lib/encoding'
import { BitRow, flip } from './BitRow'

const PRESETS = [['섞인 비트', '01001101'], ['0만 계속', '00000000'], ['1만 계속', '11111111']]

export function EncodingLab() {
  const [bits, setBits] = useState('01001101')
  const X = 150, W = 470
  return (
    <>
      <BitRow bits={bits} name="보낼 비트" onFlip={(i) => setBits(flip(bits, i))} />
      <div className="controls">
        {PRESETS.map(([name, b]) => <button key={b} className="btn" onClick={() => setBits(b)}>{name}</button>)}
      </div>
      <div className="scroll">
        <svg viewBox="0 0 640 400" style={{ minWidth: 520 }} role="img" aria-label="다섯 가지 부호화 방식의 파형">
          {[...bits].map((b, i) => (
            <g key={i}>
              <path d={`M${X + (i * W) / 8} 26V395`} stroke="var(--slab)" strokeDasharray="4 4" />
              <text className="mono" x={X + ((i + 0.5) * W) / 8} y={16} textAnchor="middle" fontSize={16}>{b}</text>
            </g>
          ))}
          {SCHEMES.map((s, i) => {
            const y = 62 + i * 74
            const levels = encode(bits, s.id)
            return (
              <g key={s.id}>
                <text x={4} y={y - 4} fontSize={15} fontWeight={700}>{s.name}</text>
                <text x={4} y={y + 16} fontSize={14}>변화 {transitions(levels)}번</text>
                <path d={`M${X} ${y}h${W}`} stroke="var(--slab)" />
                <SquareWave levels={levels} x={X} y={y} w={W} amp={22} color={i < 3 ? 'var(--blue)' : 'var(--orange)'} />
              </g>
            )
          })}
        </svg>
      </div>
      <dl className="terms">{SCHEMES.map((s) => <div key={s.id}><dt>{s.name}</dt><dd>{s.rule}</dd></div>)}</dl>
    </>
  )
}
