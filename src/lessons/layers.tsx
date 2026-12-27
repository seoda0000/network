import { lin, seg } from '../draw/anim'
import { Block, Cross, Line, T, type Tone } from '../draw/flat'
import { Box } from '../draw/iso'
import type { Lesson } from './types'

const LAYERS: [string, string][] = [
  ['응용 계층', '앱이 주고받는 내용'], ['전송 계층', '프로그램끼리 연결'], ['네트워크 계층', '먼 곳까지 길 찾기'],
  ['데이터 링크 계층', '옆 장치까지 전달'], ['물리 계층', '비트를 신호로'],
]


export const layers: Lesson = {
  id: 'layers', part: '1장 컴퓨터 네트워크 시작하기', book: '01-3', title: '네트워크 미시적으로 보기',
  summary: '메시지 하나가 오갈 때 안에서 어떤 약속과 포장이 필요한지 가까이서 들여다봐요.',
  steps: [
    {
      nav: '프로토콜', title: '말이 통하려면 약속이 필요해요',
      body: <><p>서로 다른 나라 사람이 이야기하려면 같은 언어를 써야 하죠. 네트워크 장치들도 주고받는 방법을 미리 정해 둬요. 이 약속이 <b>프로토콜</b>이에요.</p><p>프로토콜마다 목적이 달라요. IP는 먼 곳까지 보내는 약속이고, HTTP는 웹 문서를 주고받는 약속이에요.</p></>,
      terms: [['프로토콜', '장치들이 데이터를 주고받기 위해 정한 약속']],
      dur: 7,
      scene: (t) => <g>{[['같은 약속', 'HTTP', 'HTTP', '통했어요'], ['다른 약속', 'HTTP', 'FTP', '못 알아들어요']].map(([n, a, b, r], i) => { const ok = i === 0, y = 90 + i * 190, u = lin(t, 0.1, 0.6); return <g key={n}><T x={320} y={y - 40} bold size={17}>{n}</T><Block x={40} y={y} w={120} h={70} tone="blue" sub={a}>보내는 쪽</Block><Block x={480} y={y} w={120} h={70} tone={ok ? 'blue' : 'orange'} sub={b}>받는 쪽</Block><Line x1={164} y1={y + 35} x2={476} y2={y + 35} dashed />{t < 0.6 && <Block x={164 + u * 240} y={y + 16} w={72} h={38} tone="blue">{a}</Block>}{t >= 0.6 && <><T x={320} y={y + 14} bold tone={ok ? 'green' : 'red'}>{r}</T>{!ok && <Cross x={440} y={y + 35} />}</>}</g> })}</g>,
    },
    {
      nav: '계층', title: '복잡한 일은 층으로 나눠요',
      body: <><p>사진 한 장을 보내려면 할 일이 많아요. 내용을 만들고, 길을 찾고, 전기 신호로 바꿔야 하죠.</p><p>그래서 일을 <b>계층</b>으로 나눴어요. 각 층은 자기 일만 하고 나머지는 아래층에 맡겨요. 덕분에 랜선을 와이파이로 바꿔도 앱은 그대로 쓸 수 있어요.</p></>,
            terms: [['계층', '네트워크가 하는 일을 역할별로 나눈 층']],
      scene: () => <g transform="translate(-105,98)">
        {[...LAYERS].reverse().map(([name], i) => <Box key={name} x={-3.4} y={-3.4} z={i * 1.95} w={6.8} d={6.8} h={1.35} label={name} size={17} fill={i === 0 ? 'var(--orange)' : i === 1 ? 'var(--blue)' : 'var(--slab)'} />)}
        {LAYERS.map(([name, what], i) => <T key={name} x={485} y={12 + i * 46.8} anchor="start" size={17} bold={i > 2}>{what}</T>)}
      </g>,
    },
    {
      nav: 'OSI와 TCP/IP', title: '두 가지 지도, OSI와 TCP/IP',
      body: <><p>층을 나누는 방법을 정리한 것이 <b>네트워크 참조 모델</b>이에요. <b>OSI 모델</b>은 일곱 층, <b>TCP/IP 모델</b>은 네 층이에요.</p><p>OSI는 이론을 설명할 때, TCP/IP는 실제 구현을 말할 때 자주 써요. 우리가 배울 물리 계층과 데이터 링크 계층은 TCP/IP의 <b>네트워크 액세스 계층</b>에 해당해요.</p></>,
      note: '모델은 이해를 돕는 지도일 뿐이에요. 실제로 일하는 것은 각 층의 프로토콜과 장비예요. 그래서 TCP/IP를 다섯 층으로 그리는 책도 있어요.',
      terms: [['OSI 모델', '통신 과정을 일곱 계층으로 나눈 참조 모델'], ['TCP/IP 모델', '통신 과정을 네 계층으로 나눈 참조 모델'], ['네트워크 액세스 계층', 'TCP/IP 모델의 맨 아래층. OSI의 물리, 데이터 링크 계층에 해당한다.']],
      scene: () => <g><T x={180} y={28} bold size={17}>OSI 7계층</T><T x={460} y={28} bold size={17}>TCP/IP 4계층</T>{['응용', '표현', '세션', '전송', '네트워크', '데이터 링크', '물리'].map((n, i) => <Block key={n} x={70} y={48 + i * 54} w={220} h={48} tone={i > 4 ? 'orange' : 'gray'}>{`${7 - i}. ${n} 계층`}</Block>)}{([['응용 계층', 0, 3], ['전송 계층', 3, 1], ['인터넷 계층', 4, 1], ['네트워크 액세스 계층', 5, 2]] as const).map(([n, a, k]) => <g key={n}><Line x1={294} y1={72 + (a + (k - 1) / 2) * 54} x2={346} y2={72 + (a + (k - 1) / 2) * 54} /><Block x={350} y={48 + a * 54} w={220} h={k * 54 - 6} tone={a === 5 ? 'orange' : 'gray'}>{n}</Block></g>)}</g>,
    },
    {
      nav: '캡슐화', title: '아래층으로 갈수록 포장이 늘어요',
      body: <><p>각 층은 위에서 받은 데이터 앞에 자기 메모를 붙여요. 이 메모가 <b>헤더</b>예요. 데이터 링크 계층은 뒤에도 오류 검사용 <b>트레일러</b>를 붙여요.</p><p>이렇게 차곡차곡 포장하는 것을 <b>캡슐화</b>라고 해요. 받는 쪽은 거꾸로 하나씩 벗겨요.</p></>,
      terms: [['캡슐화', '위층의 데이터에 헤더를 붙여 감싸는 일'], ['헤더', '데이터 앞에 붙는 제어 정보. 주소 같은 것이 들어간다.'], ['프레임', '데이터 링크 계층이 다루는 데이터 묶음'], ['패킷', '네트워크 계층이 다루는 데이터 묶음']],
      dur: 9,
      scene: (t) => {
        const row = Math.min(4, Math.floor(t * 5.2))
        const parts: [string, number, Tone][][] = [
          [['데이터', 170, 'blue']],
          [['TCP', 62, 'orange'], ['데이터', 170, 'blue']],
          [['IP', 62, 'green'], ['TCP', 62, 'orange'], ['데이터', 170, 'blue']],
          [['이더넷', 66, 'brown'], ['IP', 62, 'green'], ['TCP', 62, 'orange'], ['데이터', 170, 'blue'], ['FCS', 50, 'brown']],
        ]
        const unit = ['메시지', '세그먼트', '패킷', '프레임', '비트']
        const from = [390, 328, 266, 200]
        return <g>{LAYERS.map(([name], i) => {
          const y = 30 + i * 80
          let x = from[i]
          return <g key={name} opacity={i <= row ? 1 : 0.25}>
            <T x={14} y={y + 14} anchor="start" bold>{name}</T><T x={14} y={y + 35} anchor="start" size={14} tone="gray">{unit[i]}</T>
            {i <= row && (i < 4 ? parts[i].map(([s, w, tone]) => { const el = <Block key={s} x={x} y={y} w={w} h={46} tone={tone}>{s}</Block>; x += w; return el })
              : <T x={405} y={y + 24} mono size={20}>0110100101110010011010110</T>)}
            {i < 4 && <Line x1={475} y1={y + 52} x2={475} y2={y + 74} arrow />}
          </g>
        })}</g>
      },
    },
    {
      nav: '역캡슐화', title: '받는 쪽은 하나씩 벗겨요',
      body: <><p>받는 쪽은 맨 아래층부터 위로 올라가며 자기 층의 헤더를 읽고 떼어 내요. 이것이 <b>역캡슐화</b>예요.</p><p>보내는 쪽에서 붙인 순서의 정반대예요. 맨 위에 닿으면 처음에 보낸 데이터만 남아요.</p></>,
      terms: [['역캡슐화', '받은 데이터에서 층마다 헤더를 떼어 내는 일']],
      dur: 8,
      scene: (t) => { const n = Math.min(3, Math.floor(t * 4.6)); const all: [string, number, Tone][] = [['이더넷', 80, 'brown'], ['IP', 70, 'green'], ['TCP', 70, 'orange'], ['데이터', 190, 'blue'], ['FCS', 60, 'brown']]; const names = ['데이터 링크 계층', '네트워크 계층', '전송 계층', '응용 계층']; let x = 85
        return <g>{names.map((s, i) => <Block key={s} x={210} y={260 - i * 62} w={220} h={46} tone={i === n ? 'orange' : 'gray'}>{s}</Block>)}{all.map(([s, w, tone], i) => { const at = x; x += w; const gone = i < n || (i === 4 && n > 0); return !gone && <Block key={s} x={at} y={350} w={w - 3} h={52} tone={tone}>{s}</Block> })}</g> },
    },
    {
      nav: 'PDU', title: '층마다 묶음의 이름이 달라요',
      body: <><p>각 층이 다루는 데이터 묶음을 <b>PDU</b>라고 해요. 같은 데이터라도 어느 층에서 보느냐에 따라 이름이 달라져요.</p><p>이 이름을 알면 누가 &ldquo;프레임이 깨졌다&rdquo;고 할 때 2층 이야기라는 걸 바로 알 수 있어요.</p></>,
      terms: [['PDU', '각 계층이 다루는 데이터의 단위'], ['세그먼트와 데이터그램', '전송 계층의 PDU. TCP는 세그먼트, UDP는 데이터그램']],
      scene: () => <g>{([['응용, 표현, 세션', '데이터', 'gray'], ['전송 계층', '세그먼트, 데이터그램', 'gray'], ['네트워크 계층', '패킷', 'gray'], ['데이터 링크 계층', '프레임', 'blue'], ['물리 계층', '비트', 'orange']] as const).map(([a, b, c], i) => <g key={a}><Block x={60} y={30 + i * 78} w={230} h={58} tone={c}>{a}</Block><Line x1={296} y1={59 + i * 78} x2={344} y2={59 + i * 78} arrow /><Block x={350} y={30 + i * 78} w={230} h={58} tone={c} size={17}>{b}</Block></g>)}</g>,
    },
    {
      nav: '성능 지표', title: '좋은 네트워크를 재는 세 가지',
      body: <><p>네트워크를 오가는 정보의 양을 <b>트래픽</b>이라고 해요. 트래픽이 몰리면 성능이 떨어지는데, 이런 값으로 재요.</p><ul><li><b>처리율</b>: 단위 시간에 실제로 보낸 양</li><li><b>대역폭</b>: 단위 시간에 보낼 수 있는 최대 양</li><li><b>패킷 손실</b>: 가다가 사라진 패킷의 비율</li></ul></>,
      terms: [['트래픽', '네트워크를 오가는 정보의 양'], ['처리율', '단위 시간에 실제로 전송한 양'], ['패킷 손실', '보낸 패킷 가운데 도착하지 못한 비율']],
      dur: 8,
      scene: (t) => { const load = Math.round(t * 150), done = Math.min(100, load), lost = load - done, w = 2.5; return <g>{([['보내려는 양', load, 'orange'], ['처리율', done, 'green'], ['잃어버린 양', lost, 'red']] as const).map(([n, v, c], i) => <g key={n}><T x={20} y={116 + i * 90} anchor="start" bold>{n}</T><rect x={150} y={94 + i * 90} width={v * w} height={44} style={{ fill: `var(--${c})` }} /><T x={160 + v * w} y={116 + i * 90} anchor="start">{`${v}Mbps`}</T></g>)}<Line x1={150 + 100 * w} y1={62} x2={150 + 100 * w} y2={350} dashed tone="blue" /><T x={150 + 100 * w} y={42} bold tone="blue">대역폭 100Mbps</T><T x={320} y={390} bold tone={lost ? 'red' : 'green'}>{lost ? `패킷 손실 ${Math.round((lost / load) * 100)}%` : '아직 여유가 있어요'}</T></g> },
    },
    {
      nav: '2장 미리 보기', title: '우리가 배울 두 층',
      body: <><p>교재 2장은 맨 아래 두 층을 다뤄요.</p><ul><li><b>물리 계층</b>: 비트를 전기, 빛, 전파로 바꿔 보내요.</li><li><b>데이터 링크 계층</b>: 비트를 프레임으로 묶어 바로 옆 장치까지 틀림없이 전해요.</li></ul><p>택배로 치면 물리 계층은 도로이고, 데이터 링크 계층은 다음 물류 센터까지 상자를 나르는 트럭이에요.</p></>,
      dur: 5,
      scene: (t) => <g>
        <Block x={60} y={50} w={220} h={64} tone="blue" size={18}>데이터 링크 계층</Block><Block x={360} y={50} w={220} h={64} tone="blue" size={18}>데이터 링크 계층</Block>
        <Block x={60} y={210} w={220} h={64} tone="orange" size={18}>물리 계층</Block><Block x={360} y={210} w={220} h={64} tone="orange" size={18}>물리 계층</Block>
        <Line x1={170} y1={116} x2={170} y2={206} arrow /><Line x1={470} y1={208} x2={470} y2={118} arrow />
        <Line x1={284} y1={82} x2={356} y2={82} dashed tone="blue" /><T x={320} y={62} tone="blue" bold size={14}>프레임</T>
        <path d="M170 276V350H470V276" fill="none" stroke="var(--line)" strokeWidth={5} />
        {t < 0.98 && <circle cx={170 + 300 * seg(t, 0.2, 0.8)} cy={t < 0.2 ? 276 + 74 * lin(t, 0, 0.2) : 350 - 74 * lin(t, 0.8, 1)} r={11} fill="var(--orange)" stroke="var(--line)" />}
        <T x={320} y={384} tone="orange" bold>전기, 빛, 전파</T>
      </g>,
    },
  ],
  quiz: [
    { q: '일을 계층으로 나누면 좋은 점은 무엇일까요?', options: ['데이터 크기가 줄어든다', '한 층을 바꿔도 다른 층은 그대로 쓸 수 있다', '선이 필요 없어진다'], answer: 1, why: '랜선을 와이파이로 바꿔도 브라우저를 새로 만들 필요가 없는 이유예요.' },
    { q: '받는 쪽에서 층마다 헤더를 떼어 내는 일은?', options: ['캡슐화', '역캡슐화', '부호화'], answer: 1, why: '붙이는 것이 캡슐화, 떼는 것이 역캡슐화예요.' },
    { q: '데이터 링크 계층의 PDU는?', options: ['비트', '프레임', '패킷'], answer: 1, why: '비트는 물리 계층, 프레임은 데이터 링크 계층, 패킷은 네트워크 계층의 PDU예요.' },
  ],
}
