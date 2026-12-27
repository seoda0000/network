import { useState } from 'react'
import { crc, isValidDivisor, mod2Divide, type DivisionStep } from '../lib/errors'
import { flip, onlyBits } from './BitRow'

function Work({ dividend, steps, remainder }: { dividend: string; steps: DivisionStep[]; remainder: string }) {
  const lines = [dividend]
  for (const s of steps) {
    const pad = ' '.repeat(s.at)
    lines.push(pad + s.divisor, pad + '─'.repeat(s.divisor.length), pad + s.after + dividend.slice(s.at + s.after.length))
  }
  return <div className="scroll"><pre aria-label="나눗셈 과정">{lines.join('\n')}{`\n\n나머지 ${remainder}`}</pre></div>
}

export function CrcLab() {
  const [data, setData] = useState('1001')
  const [divisor, setDivisor] = useState('1011')
  const [errors, setErrors] = useState<number[]>([])
  const ok = data.length > 0 && isValidDivisor(divisor)
  const made = ok ? crc(data, divisor) : undefined
  const sent = data + (made?.remainder ?? '')
  const got = errors.reduce((s, i) => (i < s.length ? flip(s, i) : s), sent)
  const check = ok ? mod2Divide(got, divisor) : undefined
  const broken = got !== sent
  const caught = check?.remainder.includes('1')
  return (
    <>
      <div className="controls">
        <label className="field">데이터 (12비트까지)
          <input className="mono" value={data} onChange={(e) => { setData(onlyBits(e.target.value, 12)); setErrors([]) }} />
        </label>
        <label className="field">나누는 수
          <input className="mono" value={divisor} onChange={(e) => { setDivisor(onlyBits(e.target.value, 6)); setErrors([]) }} />
        </label>
      </div>
      {!made || !check ? <p className="hint">데이터를 한 비트 이상 넣고, 나누는 수는 1로 시작해서 1로 끝나게 적어 주세요. 예: 1011</p> : (
        <>
          <p className="result">보내는 쪽: 0을 {divisor.length - 1}개 붙여 나눈 나머지 <b className="mono">{made.remainder}</b>을 데이터 뒤에 붙여요.</p>
          <Work dividend={data + '0'.repeat(divisor.length - 1)} {...made} />
          <p className="result">받은 비트예요. 눌러서 오류를 내 보세요.</p>
          <div className="bits">
            {[...got].map((b, i) => (
              <button key={i} className={`bit ${b !== sent[i] ? 'bad' : i >= data.length ? 'flag' : ''}`} aria-label={`${i + 1}번째 비트 ${b}, 눌러서 뒤집기`}
                onClick={() => setErrors((e) => (e.includes(i) ? e.filter((x) => x !== i) : [...e, i]))}>{b}</button>
            ))}
          </div>
          <p className="result" role="status">
            받는 쪽의 나머지는 <b className="mono">{check.remainder}</b>. {caught ? '0이 아니니 오류를 찾아냈어요. 이 프레임은 버려요.' : broken ? '나머지가 0이라 오류를 놓쳤어요. 나누는 수로 나누어떨어지는 오류는 CRC도 못 잡아요.' : '0이니 그대로 받아들여요.'}
          </p>
        </>
      )}
    </>
  )
}
