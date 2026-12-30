import { useState } from 'react'
import { Block, Line, T, type Tone } from '../draw/flat'
import { age, MAX_AGE, request, type CacheResult, type CacheState } from '../lib/cache'

const SAY: Record<CacheResult, { text: string; short: string; tone: Tone }> = {
  miss: { text: '사본이 없어서 서버에서 받았어요. 200 OK와 함께 그림 전체가 왔어요.', short: '200 OK, 그림 전체', tone: 'orange' },
  fresh: { text: '유효 기간이 남아서 서버에 묻지 않고 사본을 썼어요.', short: '요청하지 않음', tone: 'gray' },
  same: { text: '기간이 지나서 ETag로 물어봤더니 304 Not Modified. 사본을 계속 써요.', short: '304, 본문 없음', tone: 'green' },
  changed: { text: '기간이 지나서 ETag로 물어봤더니 바뀌었대요. 200 OK와 함께 새 그림이 왔어요.', short: '200 OK, 새 그림', tone: 'orange' },
}
interface State { cache: CacheState; last?: CacheResult; log: string[] }
const start: State = { cache: { now: 0, version: 1 }, log: [] }

export function CacheLab() {
  const [{ cache, last, log }, setS] = useState(start)
  const add = (next: CacheState, text: string, result?: CacheResult) => setS({ cache: next, last: result, log: [`${next.now}초: ${text}`, ...log].slice(0, 5) })
  const ask = () => { const r = request(cache); add(r.state, SAY[r.result].text, r.result) }
  const left = cache.copy ? Math.max(0, MAX_AGE - age(cache)) : 0
  const say = last && SAY[last]
  return (
    <>
      <div className="controls">
        <button className="btn primary" onClick={ask}>그림 열기</button>
        <button className="btn" onClick={() => add({ ...cache, now: cache.now + 30 }, '30초가 지났어요.')}>30초 보내기</button>
        <button className="btn" onClick={() => add({ ...cache, version: cache.version + 1 }, '서버가 그림을 새로 바꿨어요.')}>서버의 그림 바꾸기</button>
        <button className="btn" onClick={() => setS(start)}>처음부터</button>
      </div>
      <div className="scroll">
        <svg viewBox="0 0 640 230" style={{ minWidth: 520 }} role="img" aria-label={`브라우저의 사본 ${cache.copy ? `v${cache.copy.version}, 남은 시간 ${left}초` : '없음'}. 서버의 그림 v${cache.version}`}>
          <T x={110} y={24} bold size={17}>브라우저 캐시</T><T x={530} y={24} bold size={17}>서버</T>
          <Block x={20} y={46} w={180} h={84} size={18} tone={!cache.copy ? 'gray' : left ? 'green' : 'brown'} sub={cache.copy ? `ETag "v${cache.copy.version}"` : '아직 받은 적 없음'}>{cache.copy ? `그림 v${cache.copy.version}` : '비어 있음'}</Block>
          <Block x={440} y={46} w={180} h={84} size={18} tone="blue" sub={`ETag "v${cache.version}"`}>{`그림 v${cache.version}`}</Block>
          {say && last !== 'fresh' && <><Line x1={206} y1={76} x2={434} y2={76} tone="blue" arrow width={3} /><Line x1={434} y1={104} x2={206} y2={104} tone={say.tone} arrow width={3} /><T x={320} y={56} size={14}>{last === 'miss' ? '그림 주세요' : '바뀌었나요?'}</T></>}
          {say && <T x={320} y={last === 'fresh' ? 88 : 126} bold size={14}>{say.short}</T>}
          <rect x={20} y={156} width={180} height={14} fill="var(--slab)" /><rect x={20} y={156} width={(180 * left) / MAX_AGE} height={14} fill="var(--green)" />
          <T x={110} y={192} size={14}>{cache.copy ? (left ? `유효 기간 ${left}초 남음` : '유효 기간이 지남') : `유효 기간은 ${MAX_AGE}초`}</T>
          <T x={530} y={164} size={14} tone="gray">{`시계 ${cache.now}초`}</T>
        </svg>
      </div>
      <ul className="log" aria-live="polite">
        {log.length === 0 && <li>그림을 두 번 이어서 열어 보세요. 두 번째에도 서버에 물어볼까요?</li>}
        {log.map((l, i) => <li key={`${log.length}-${i}`}>{l}</li>)}
      </ul>
    </>
  )
}
