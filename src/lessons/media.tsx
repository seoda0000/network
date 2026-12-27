import { along, lin } from '../draw/anim'
import { Block, Curve, Line, T } from '../draw/flat'
import type { Lesson } from './types'

function Compare() {
  const rows = [
    ['꼬임쌍선', '구리선의 전압', '약 100m', '싸고 다루기 쉬움', '교실과 사무실 랜선'],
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
  id: 'media', part: '물리 계층', title: '전송 매체',
  summary: '신호가 지나가는 길에는 구리선, 유리, 공기가 있어요. 저마다 잘하는 일이 달라요.',
  steps: [
    {
      nav: '꼬임쌍선', title: '랜선 속 전선은 왜 꼬여 있을까요?',
      body: <><p>랜선 안에는 전선 여덟 가닥이 두 가닥씩 꼬여 있어요. 이것이 <b>꼬임쌍선</b>이에요.</p><p>한 쌍에는 서로 반대인 전압을 보내고, 받는 쪽은 둘의 <b>차이</b>를 봐요. 꼬아 두면 잡음이 두 선에 거의 똑같이 끼어들어요. 똑같은 값은 빼면 사라지니 원래 신호만 남아요.</p></>,
      note: '흔히 보는 UTP 랜선은 등급이 있어요. Cat 5e는 1Gbps, Cat 6A는 10Gbps를 100m까지 보내요.',
      terms: [['꼬임쌍선', '두 가닥씩 꼬아 간섭을 줄인 구리선. 랜선에 쓴다.'], ['UTP', '금속 차폐를 하지 않은 꼬임쌍선']],
      dur: 6,
      scene: (t) => {
        const n = (u: number) => Math.exp(-(((u - 0.55) * 14) ** 2)) * 0.9, s = (u: number) => (Math.floor(u * 6) % 2 ? -0.45 : 0.45)
        return <g>
          <Curve f={(u) => Math.sin(u * 38)} x={30} y={60} w={580} amp={20} width={9} color="var(--orange)" /><Curve f={(u) => -Math.sin(u * 38)} x={30} y={60} w={580} amp={20} width={9} color="var(--blue)" />
          <T x={20} y={150} anchor="start" bold>전선 1</T><Curve f={(u) => s(u) + n(u)} x={120} y={158} w={480} upto={t} color="var(--orange)" width={3} />
          <T x={20} y={240} anchor="start" bold>전선 2</T><Curve f={(u) => -s(u) + n(u)} x={120} y={248} w={480} upto={t} color="var(--blue)" width={3} />
          {t > 0.55 && <T x={384} y={108} size={14} tone="red" bold>잡음이 두 선에 똑같이 끼어들어요</T>}
          <Line x1={20} y1={300} x2={620} y2={300} />
          <T x={20} y={350} anchor="start" bold>둘의 차이</T><Curve f={(u) => 2 * s(u)} x={120} y={350} w={480} upto={t} color="var(--green)" width={4} />
          {t > 0.7 && <T x={360} y={412} size={14} tone="green" bold>빼면 잡음이 사라져요</T>}
        </g>
      },
    },
    {
      nav: '동축 케이블', title: '금속 망으로 감싼 동축 케이블',
      body: <><p><b>동축 케이블</b>은 가운데 구리선을 절연체와 금속 망으로 감쌌어요. 두 도체의 중심축이 같아서 동축이라고 불러요.</p><p>금속 망이 바깥의 간섭을 막아 줘요. 초기 이더넷이 썼고, 지금은 케이블 TV와 인터넷에 많이 써요.</p></>,
      terms: [['동축 케이블', '가운데 도체를 절연체와 금속 망으로 감싼 케이블']],
      scene: () => <g>{([['피복', 'var(--hole)', 78, 40, 210], ['금속 망', 'var(--metal)', 62, 210, 330], ['절연체', 'var(--panel)', 45, 330, 450], ['구리 도체', 'var(--orange)', 15, 450, 580]] as const).map(([name, fill, r, a, b]) => <g key={name} stroke="var(--line)" strokeWidth={1.5}>
        <path d={`M${a} ${200 - r}H${b}A${r * 0.35} ${r} 0 0 1 ${b} ${200 + r}H${a}Z`} fill={fill} /><ellipse cx={b} cy={200} rx={r * 0.35} ry={r} fill={fill} />
        <g stroke="none"><Line x1={(a + b) / 2} y1={200 + r + 4} x2={(a + b) / 2} y2={322} /><T x={(a + b) / 2} y={342} bold>{name}</T></g></g>)}</g>,
    },
    {
      nav: '광섬유', title: '빛을 가두는 광섬유',
      body: <><p><b>광섬유</b>는 머리카락처럼 가는 유리에 빛을 보내요. 빛이 켜지면 1, 꺼지면 0이에요.</p><p>안쪽 코어와 바깥쪽 클래딩은 빛을 꺾는 정도가 달라요. 비스듬히 들어온 빛은 경계에서 <b>모두 반사</b>되어 밖으로 새지 않고 나아가요.</p><p>전기 간섭을 받지 않고 감쇠도 적어 멀리, 빠르게 보내요.</p></>,
      note: '빛이 여러 길로 나아가는 멀티모드는 가까운 거리에, 한 길로 나아가는 싱글모드는 먼 거리에 써요.',
      terms: [['광섬유', '빛으로 데이터를 보내는 가는 유리 섬유'], ['전반사', '빛이 경계에서 밖으로 나가지 않고 모두 반사되는 현상'], ['코어와 클래딩', '빛이 지나는 안쪽 유리와, 그것을 감싸 빛을 가두는 바깥쪽 유리']],
      dur: 5,
      scene: (t) => {
        const pts = Array.from({ length: 8 }, (_, i) => [20 + i * 86, i % 2 ? 160 : 270])
        const [x, y] = along(pts, lin(t, 0, 1)), passed = pts.filter((p) => p[0] < x)
        return <g><rect x={0} y={100} width={640} height={230} fill="var(--slab)" /><rect x={0} y={160} width={640} height={110} fill="var(--panel)" stroke="var(--line)" />
          <polyline points={[...passed, [x, y]].map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--orange)" strokeWidth={6} strokeLinejoin="round" /><circle cx={x} cy={y} r={10} fill="var(--orange)" stroke="var(--line)" />
          <T x={320} y={130} bold>클래딩</T><T x={320} y={300} bold>클래딩</T><T x={60} y={182} bold>코어</T><T x={320} y={372} tone="gray">경계에 부딪힐 때마다 모두 반사돼요</T></g>
      },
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
    { q: '전선을 두 가닥씩 꼬는 이유는?', options: ['튼튼하게 하려고', '두 선이 비슷한 잡음을 받게 해서 빼면 사라지게 하려고', '전압을 높이려고'], answer: 1, why: '받는 쪽은 두 선의 차이를 보기 때문에 똑같이 섞인 잡음은 지워져요.' },
    { q: '광섬유에서 빛이 밖으로 새지 않는 이유는?', options: ['전반사', '감쇠', '변조'], answer: 0, why: '코어와 클래딩의 경계에서 빛이 모두 반사돼요.' },
    { q: '5GHz 와이파이를 2.4GHz와 견주면?', options: ['더 멀리 가고 느리다', '빠르지만 벽에 약하다', '차이가 없다'], answer: 1, why: '주파수가 높으면 넓은 대역을 쓰기 쉬워 빠르지만 더 빨리 약해져요.' },
  ],
}
