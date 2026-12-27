import { useState } from 'react'
import { kindOf, parseIp, subnet, toBits32, toIp } from '../lib/ip'

function Row({ name, value, prefix }: { name: string; value: number; prefix: number }) {
  const bits = toBits32(value)
  return (
    <tr>
      <th>{name}</th>
      <td className="mono">{toIp(value)}</td>
      <td className="mono ipbits">
        {[...bits].map((b, i) => <span key={i} className={`${i < prefix ? 'net' : 'host'}${i % 8 === 7 && i < 31 ? ' gap' : ''}`}>{b}</span>)}
      </td>
    </tr>
  )
}

export function SubnetLab() {
  const [text, setText] = useState('192.168.0.77')
  const [prefix, setPrefix] = useState(24)
  const ip = parseIp(text)
  const s = ip === undefined ? undefined : subnet(ip, prefix)
  return (
    <>
      <div className="controls">
        <label className="field">IP 주소
          <input className="mono" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} autoComplete="off" />
        </label>
        <label className="field">접두사 길이 /{prefix}
          <input type="range" min={8} max={30} value={prefix} onChange={(e) => setPrefix(+e.target.value)} />
        </label>
      </div>
      {ip === undefined || !s ? <p className="hint">0에서 255 사이의 숫자 네 개를 점으로 이어 적어 주세요. 예: 192.168.0.77</p> : (
        <>
          <div className="scroll">
            <table style={{ minWidth: 640 }}>
              <tbody>
                <Row name="IP 주소" value={ip} prefix={prefix} />
                <Row name="서브넷 마스크" value={s.mask} prefix={prefix} />
                <Row name="네트워크 주소" value={s.network} prefix={prefix} />
                <Row name="브로드캐스트 주소" value={s.broadcast} prefix={prefix} />
              </tbody>
            </table>
          </div>
          <p className="result">호스트에 줄 수 있는 주소는 <b>{s.hosts.toLocaleString('ko-KR')}개</b>예요.</p>
          <p className="hint">{toIp(s.first)}부터 {toIp(s.last)}까지예요. {{ private: '사설 IP 주소라서 인터넷에서 직접 쓸 수 없어요.', loopback: '나 자신을 가리키는 루프백 주소예요.', other: '사설 IP 주소 범위 밖에 있어요.' }[kindOf(ip)]}</p>
          <p className="hint">주황은 네트워크 부분, 파랑은 호스트 부분이에요. 네트워크 주소는 호스트 부분이 모두 0, 브로드캐스트 주소는 모두 1이에요.</p>
        </>
      )}
    </>
  )
}
