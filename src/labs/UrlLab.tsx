import { useState } from 'react'
import { DEFAULT_PORT, queryPairs, splitUrl } from '../lib/url'

const SAMPLES: [string, string][] = [
  ['검색 결과', 'https://www.example.com/search?q=network&page=2'],
  ['포트가 있는 주소', 'http://localhost:5173/#/lab/url'],
  ['글의 한 부분', 'https://example.com/books/network.html#chapter-5'],
]

export function UrlLab() {
  const [text, setText] = useState(SAMPLES[0][1])
  const u = splitUrl(text)
  const known = u && DEFAULT_PORT[u.scheme]
  const rows: [string, string | undefined, string][] = u ? [
    ['스킴', u.scheme, '자원에 어떤 방법으로 다가갈지'],
    ['호스트', u.host, '어느 컴퓨터인지. 이름이면 DNS로 IP 주소를 알아내요'],
    ['포트', u.port, u.port ? '그 컴퓨터의 어느 프로그램인지' : known ? `적지 않으면 ${u.scheme}의 기본 번호 ${known}번` : '적지 않았어요'],
    ['경로', u.path, '서버 안에서 자원이 있는 자리'],
    ['쿼리 문자열', u.query, u.query ? queryPairs(u.query).map(([k, v]) => `${k}의 값은 ${v || '비어 있음'}`).join(', ') : '덧붙인 조건이 없어요'],
    ['프래그먼트', u.fragment, u.fragment ? '문서 안의 한 부분. 서버로 보내지 않아요' : '없으면 문서의 맨 위부터 보여 줘요'],
  ] : []
  return (
    <>
      <label className="field">나눠 볼 URL
        <input className="mono" inputMode="url" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} autoComplete="off" />
      </label>
      <div className="controls">
        {SAMPLES.map(([name, url]) => <button key={name} className="btn" onClick={() => setText(url)}>{name}</button>)}
      </div>
      {u && (
        <div className="scroll">
          <table style={{ minWidth: 460 }}>
            <thead><tr><th>부분</th><th>값</th><th>뜻</th></tr></thead>
            <tbody>{rows.map(([n, v, about]) => <tr key={n}><td>{n}</td><td className="mono long">{v || '없음'}</td><td>{about}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <p className="result" role="status">
        {u ? <>서버에 부탁하는 것: <b className="mono">{u.path}{u.query !== undefined && `?${u.query}`}</b></> : 'https://로 시작하는 주소를 적어 주세요. 예: https://www.example.com/books'}
      </p>
    </>
  )
}
