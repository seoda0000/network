import { Block, Curve, Line, T } from '../draw/flat'
import type { Lesson } from './types'

function Compare() {
  const rows = [
    ['트위스티드 페어', '구리선의 전압', '약 100m', '싸고 다루기 쉬움', '교실과 사무실 랜선'],
    ['동축 케이블', '구리선의 전압', '수백 m', '간섭에 강함', '케이블 TV와 인터넷'],
    ['광섬유', '빛', '수십 km 이상', '아주 빠르고 멀리 감', '해저 케이블, 통신사 망'],
    ['무선', '전파', '수 m에서 수 km', '선이 없어 편함', '와이파이, 이동통신'],
  ]
  return <div className="scroll"><table style={{ minWidth: 560 }}>
    <thead><tr>{['매체', '신호', '한 번에 가는 거리', '좋은 점', '쓰는 곳'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i}>{c}</th>))}</tr>)}</tbody>
  </table></div>
}

export const media: Lesson = {
  id: 'media', part: '심화', title: '그 밖의 전송 매체',
  summary: '02-2의 두 케이블 말고도 동축 케이블과 전파가 있어요. 넷을 견줘 봐요.',
  steps: [
    {
      nav: '동축 케이블', title: '금속 망으로 감싼 동축 케이블',
      body: <><p><b>동축 케이블</b>은 가운데 구리선을 절연체와 금속 망으로 감쌌어요. 두 도체의 중심축이 같아서 동축이라고 불러요.</p><p>금속 망이 바깥의 간섭을 막아 줘요. 초기 이더넷이 썼고, 지금은 케이블 TV와 인터넷에 많이 써요.</p></>,
      terms: [['동축 케이블', '가운데 도체를 절연체와 금속 망으로 감싼 케이블']],
      scene: () => <g>{([['피복', 'var(--hole)', 78, 40, 210], ['금속 망', 'var(--metal)', 62, 210, 330], ['절연체', 'var(--panel)', 45, 330, 450], ['구리 도체', 'var(--orange)', 15, 450, 580]] as const).map(([name, fill, r, a, b]) => <g key={name} stroke="var(--line)" strokeWidth={1.5}>
        <path d={`M${a} ${200 - r}H${b}A${r * 0.35} ${r} 0 0 1 ${b} ${200 + r}H${a}Z`} fill={fill} /><ellipse cx={b} cy={200} rx={r * 0.35} ry={r} fill={fill} />
        <g stroke="none"><Line x1={(a + b) / 2} y1={200 + r + 4} x2={(a + b) / 2} y2={322} /><T x={(a + b) / 2} y={342} bold>{name}</T></g></g>)}</g>,
    },
    {
      nav: '무선', title: '공기를 지나는 전파',
      body: <><p><b>무선</b>은 선 대신 전파를 써요. 편하지만 누구나 같은 공기를 함께 쓰니 간섭이 많고, 벽을 지나면 약해져요.</p><p>주파수가 낮으면 멀리 가고 벽도 잘 넘어요. 높으면 더 많은 데이터를 싣지만 금방 약해져요. 와이파이의 2.4GHz와 5GHz가 그런 차이예요.</p></>,
      terms: [['무선 매체', '전파처럼 공기를 지나는 신호로 데이터를 보내는 길']],
      dur: 5,
      scene: (t) => <g>{([['2.4GHz', 110, 7, 0.55, 'blue'], ['5GHz', 290, 14, 0.18, 'orange']] as const).map(([name, y, k, after, tone]) => <g key={name}>
        <Block x={16} y={y - 24} w={84} h={48} tone={tone}>{name}</Block>
        <Curve f={(u) => Math.sin((u * k - t * 3) * 2 * Math.PI) * (u < 0.55 ? 1 - u * (k / 40) : after)} x={108} y={y} w={500} amp={46} width={3} color={`var(--${tone})`} n={600} /></g>)}
        <rect x={376} y={30} width={24} height={330} fill="var(--brown)" stroke="var(--line)" /><T x={388} y={384} bold>벽</T><T x={510} y={410} tone="gray">벽을 지나면 약해져요</T></g>,
    },
    { nav: '한눈에 보기', title: '언제 무엇을 쓸까요?', body: <><p>가장 좋은 매체 하나가 있는 것은 아니에요. 거리, 속도, 비용, 편리함을 견줘서 골라요.</p><p>집에서 웹사이트를 열면 전파, 구리선, 광섬유를 차례로 지나는 일도 흔해요.</p></>, lab: Compare },
  ],
  quiz: [
    { q: '동축 케이블의 금속 망이 하는 일은?', options: ['빛을 가둔다', '바깥의 간섭을 막는다', '주소를 저장한다'], answer: 1, why: '망이 가운데 도체를 감싸 전기 간섭을 막아 줘요.' },
    { q: '5GHz 와이파이를 2.4GHz와 견주면?', options: ['더 멀리 가고 느리다', '빠르지만 벽에 약하다', '차이가 없다'], answer: 1, why: '주파수가 높으면 넓은 대역을 쓰기 쉬워 빠르지만 더 빨리 약해져요.' },
  ],
}
