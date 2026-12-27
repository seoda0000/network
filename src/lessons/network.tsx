import { lin, seg } from '../draw/anim'
import { Block, Line, T, type Tone } from '../draw/flat'
import { Box, Cable, Device, Floor, Packet, Pc } from '../draw/iso'
import { Star } from '../draw/star'
import type { Lesson } from './types'

const LAYERS: [string, string][] = [
  ['응용 계층', '앱이 주고받는 내용'], ['전송 계층', '프로그램끼리 연결'], ['네트워크 계층', '먼 곳까지 길 찾기'],
  ['데이터링크 계층', '옆 장치까지 전달'], ['물리 계층', '비트를 신호로'],
]

export const network: Lesson = {
  id: 'network', part: '기초', title: '네트워크란 무엇인가?',
  summary: '컴퓨터를 잇는 방법에서 시작해, 일을 층으로 나누는 이유까지 알아봐요.',
  steps: [
    {
      nav: '두 컴퓨터', title: '컴퓨터 두 대를 이으면 네트워크예요',
      body: <><p>친구에게 사진을 보내려면 내 컴퓨터와 친구 컴퓨터 사이에 데이터가 지나갈 길이 있어야 해요.</p><p>이렇게 장치들이 데이터를 주고받도록 이어 놓은 것을 <b>네트워크</b>라고 해요. 두 대만 이어도 네트워크예요.</p></>,
      terms: [['네트워크', '데이터를 주고받도록 서로 이어 놓은 장치들의 모임'], ['링크', '두 장치를 직접 잇는 길. 케이블일 수도 있고 전파일 수도 있다.']],
      dur: 5,
      scene: (t) => {
        const a = [-5, 5], b = [5, -5]
        return <g transform="translate(0,20)"><Floor /><Cable pts={[a, b]} /><Pc at={a} label="내 컴퓨터" /><Pc at={b} label="친구" color={t > 0.85 ? 'var(--green)' : undefined} screen={t > 0.85 ? '도착' : undefined} /><Packet pts={[a, b]} u={lin(t, 0.1, 0.85)} label="사진" size={1.6} /></g>
      },
    },
    {
      nav: '모두 직접 잇기', title: '모두를 직접 이으면 선이 너무 많아져요',
      body: <><p>컴퓨터가 늘어날 때마다 서로 직접 이으면 어떻게 될까요? 5대면 선이 10개, 100대면 4,950개가 필요해요.</p><p>컴퓨터가 n대일 때 필요한 선은 <b>n × (n − 1) ÷ 2</b>개예요. 금방 감당할 수 없게 되죠.</p></>,
      terms: [['메시 연결', '모든 장치를 서로 직접 잇는 방식. 한 선이 끊겨도 버티지만 선이 많이 든다.']],
      dur: 7,
      scene: (t) => {
        const n = Math.min(8, 2 + Math.floor(t * 7))
        const pt = (i: number) => [320 + 155 * Math.sin((i * 2 * Math.PI) / n), 195 - 155 * Math.cos((i * 2 * Math.PI) / n)]
        const pairs = Array.from({ length: n }, (_, i) => Array.from({ length: n - i - 1 }, (_, j) => [i, i + j + 1])).flat()
        return <g>
          {pairs.map(([i, j]) => <line key={`${i}-${j}`} x1={pt(i)[0]} y1={pt(i)[1]} x2={pt(j)[0]} y2={pt(j)[1]} stroke="var(--blue)" strokeWidth={2.5} />)}
          {Array.from({ length: n }, (_, i) => <Block key={i} x={pt(i)[0] - 26} y={pt(i)[1] - 18} w={52} h={36}>PC</Block>)}
          <T x={320} y={408} size={20} bold>{`컴퓨터 ${n}대, 선 ${pairs.length}개`}</T>
        </g>
      },
    },
    {
      nav: '스위치', title: '가운데에 스위치를 두면 간단해져요',
      body: <><p>모든 컴퓨터를 가운데 장비 하나에 꽂으면, 컴퓨터마다 선이 하나씩만 있으면 돼요.</p><p>이 역할을 하는 대표 장비가 <b>스위치</b>예요. 스위치는 받은 데이터를 보고 알맞은 컴퓨터 쪽으로 넘겨줘요. 어떻게 알맞은 곳을 아는지는 마지막 단원에서 배워요.</p></>,
      terms: [['스위치', '여러 장치를 꽂아 두고, 데이터를 받는 장치 쪽으로만 넘겨주는 장비'], ['스타 연결', '가운데 장비 하나에 모두를 잇는 방식']],
      dur: 5,
      scene: (t) => <Star t={t} shot={{ src: 'A', dst: 'D', out: ['D'] }} />,
    },
    {
      nav: 'LAN과 WAN', title: '가까운 네트워크와 먼 네트워크',
      body: <><p>집이나 교실처럼 좁은 곳의 네트워크를 <b>LAN</b>, 도시와 나라를 넘나드는 네트워크를 <b>WAN</b>이라고 해요.</p><p>서로 다른 네트워크를 잇는 장비가 <b>라우터</b>예요. 이런 네트워크들이 전 세계로 이어진 것이 인터넷이에요.</p></>,
      note: '이 강좌는 LAN 안에서 일어나는 일을 다뤄요. 라우터가 길을 찾는 방법은 다음 계층의 이야기예요.',
      terms: [['LAN', '집, 교실, 사무실처럼 가까운 범위의 네트워크'], ['WAN', '멀리 떨어진 네트워크를 잇는 넓은 네트워크'], ['라우터', '서로 다른 네트워크 사이에서 데이터를 넘겨주는 장비']],
      dur: 6,
      scene: (t) => {
        const a = [-7, 4.5], r1 = [-1.8, 4.5], r2 = [4.5, -1.8], b = [4.5, -7]
        return <g transform="translate(0,30)"><Floor />
          <Cable pts={[a, r1]} /><Cable pts={[r1, r2]} color="var(--orange)" /><Cable pts={[r2, b]} />
          <Pc at={b} label="회사" color={t > 0.92 ? 'var(--green)' : undefined} /><Pc at={a} label="우리 집" />
          <Device at={r2} label="라우터" ports={2} /><Device at={r1} label="라우터" ports={2} />
          <Packet pts={[a, r1, r2, b]} u={lin(t, 0.05, 0.92)} size={1.2} />
          <T x={75} y={290} bold>집 LAN</T><T x={320} y={290} bold tone="orange">WAN</T><T x={580} y={290} bold>회사 LAN</T></g>
      },
    },
    {
      nav: '계층', title: '복잡한 일은 층으로 나눠요',
      body: <><p>사진 한 장을 보내려면 할 일이 많아요. 내용을 만들고, 길을 찾고, 전기 신호로 바꿔야 하죠.</p><p>그래서 일을 <b>계층</b>으로 나눴어요. 각 층은 자기 일만 하고 나머지는 아래층에 맡겨요. 덕분에 랜선을 와이파이로 바꿔도 앱은 그대로 쓸 수 있어요.</p></>,
      note: '교과서에는 7층짜리 OSI 모델도 나와요. 7층에서는 응용 계층이 응용, 표현, 세션으로 나뉘고, 물리와 데이터링크 계층은 똑같이 1층과 2층이에요.',
      terms: [['계층', '네트워크가 하는 일을 역할별로 나눈 층'], ['프로토콜', '같은 층끼리 데이터를 주고받기 위해 정한 약속']],
      scene: () => <g transform="translate(-105,98)">
        {[...LAYERS].reverse().map(([name], i) => <Box key={name} x={-3.4} y={-3.4} z={i * 1.95} w={6.8} d={6.8} h={1.35} label={name} size={17} fill={i === 0 ? 'var(--orange)' : i === 1 ? 'var(--blue)' : 'var(--slab)'} />)}
        {LAYERS.map(([name, what], i) => <T key={name} x={485} y={12 + i * 46.8} anchor="start" size={17} bold={i > 2}>{what}</T>)}
      </g>,
    },
    {
      nav: '캡슐화', title: '아래층으로 갈수록 포장이 늘어요',
      body: <><p>각 층은 위에서 받은 데이터 앞에 자기 메모를 붙여요. 이 메모가 <b>헤더</b>예요. 데이터링크 계층은 뒤에도 오류 검사용 <b>트레일러</b>를 붙여요.</p><p>이렇게 차곡차곡 포장하는 것을 <b>캡슐화</b>라고 해요. 받는 쪽은 거꾸로 하나씩 벗겨요.</p></>,
      terms: [['캡슐화', '위층의 데이터에 헤더를 붙여 감싸는 일'], ['헤더', '데이터 앞에 붙는 제어 정보. 주소 같은 것이 들어간다.'], ['프레임', '데이터링크 계층이 다루는 데이터 묶음'], ['패킷', '네트워크 계층이 다루는 데이터 묶음']],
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
      nav: '강좌 지도', title: '우리가 배울 두 층',
      body: <><p>이 강좌는 맨 아래 두 층을 다뤄요.</p><ul><li><b>물리 계층</b>: 비트를 전기, 빛, 전파로 바꿔 보내요.</li><li><b>데이터링크 계층</b>: 비트를 프레임으로 묶어 바로 옆 장치까지 틀림없이 전해요.</li></ul><p>택배로 치면 물리 계층은 도로이고, 데이터링크 계층은 다음 물류 센터까지 상자를 나르는 트럭이에요.</p></>,
      dur: 5,
      scene: (t) => <g>
        <Block x={60} y={50} w={220} h={64} tone="blue" size={18}>데이터링크 계층</Block><Block x={360} y={50} w={220} h={64} tone="blue" size={18}>데이터링크 계층</Block>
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
    { q: '컴퓨터 6대를 모두 서로 직접 이으려면 선이 몇 개 필요할까요?', options: ['6개', '12개', '15개', '36개'], answer: 2, why: '6 × 5 ÷ 2 = 15개예요. 스위치를 쓰면 6개로 충분해요.' },
    { q: '일을 계층으로 나누면 좋은 점은 무엇일까요?', options: ['데이터 크기가 줄어든다', '한 층을 바꿔도 다른 층은 그대로 쓸 수 있다', '선이 필요 없어진다'], answer: 1, why: '랜선을 와이파이로 바꿔도 브라우저를 새로 만들 필요가 없는 이유예요.' },
    { q: '데이터링크 계층이 다루는 데이터 묶음의 이름은?', options: ['비트', '프레임', '패킷'], answer: 1, why: '비트는 물리 계층, 프레임은 데이터링크 계층, 패킷은 네트워크 계층의 단위예요.' },
  ],
}
