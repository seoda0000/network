import { lin } from '../draw/anim'
import { Lanes, Block, Line, T } from '../draw/flat'
import { Burst, Cable, Floor, Packet, Pc } from '../draw/iso'
import { Star } from '../draw/star'
import type { Lesson } from './types'

const ABC = ['A', 'B', 'C']

export const hub: Lesson = {
  id: 'hub', part: '2장 물리 계층과 데이터 링크 계층', book: '02-3', title: '허브',
  summary: '주소를 모르는 장비 허브는 왜 충돌을 일으키고, 어떻게 피했을까요?',
  steps: [
    {
      nav: '주소 없는 계층', title: '물리 계층은 주소를 몰라요',
      body: <><p>물리 계층은 신호를 전할 뿐, 그 신호가 누구에게 가는지는 몰라요. <b>주소라는 개념이 없거든요.</b></p><p>주소는 데이터 링크 계층부터 나와요. 그래서 물리 계층 장비는 받은 신호를 살펴보거나 고르지 않고 그대로 넘겨요.</p></>,
      dur: 6,
      scene: (t) => <g>{([['물리 계층 장비가 보는 것', 40, 'orange'], ['데이터 링크 계층 장비가 보는 것', 230, 'blue']] as const).map(([n, y, tone], i) => <g key={n}><T x={320} y={y} bold size={17}>{n}</T>{i === 0 ? <T x={320} y={y + 60} mono size={24}>{'10110010011010110'.slice(0, 1 + Math.floor(t * 17))}</T> : t > 0.35 && <><Block x={70} y={y + 34} w={150} h={56} tone="orange" sub="D">받는 주소</Block><Block x={222} y={y + 34} w={150} h={56} tone="orange" sub="A">보내는 주소</Block><Block x={374} y={y + 34} w={196} h={56} tone={tone}>데이터</Block></>}<T x={320} y={y + 118} tone="gray">{i ? '누구에게 가는지 읽을 수 있어요' : '비트일 뿐, 누구 것인지 몰라요'}</T></g>)}</g>,
    },
    {
      nav: '허브', title: '받은 것을 모두에게 내보내요',
      body: <><p><b>허브</b>는 여러 호스트를 잇는 물리 계층 장비예요. 주소를 모르니 한 포트로 들어온 신호를 나머지 <b>모든 포트</b>로 내보내요.</p><p>신호를 받은 컴퓨터는 NIC에서 주소를 확인하고, 자기 것이 아니면 버려요.</p></>,
      note: '약해진 신호를 되살려 멀리 보내는 장비는 리피터예요. 허브는 포트가 여러 개인 리피터라고 볼 수 있어요. 지금은 대부분 스위치를 써요.',
      terms: [['허브', '받은 신호를 나머지 모든 포트로 내보내는 물리 계층 장비']],
      dur: 6, scene: (t) => <Star name="허브" color="var(--orange)" t={lin(t, 0, 0.9)} shot={{ src: 'A', dst: 'D', out: ['B', 'C', 'D'] }} note="D에게 보낸 것을 B와 C도 받아요" />,
    },
    {
      nav: '반이중', title: '허브는 한 번에 한쪽만 보내요',
      body: <><ul><li><b>단방향</b>: 한쪽으로만 보내요. 키보드에서 컴퓨터로 가는 신호가 그래요.</li><li><b>반이중</b>: 양쪽 다 보낼 수 있지만 한 번에 한쪽만 가능해요. 무전기가 그래요.</li><li><b>전이중</b>: 양쪽이 동시에 보내요. 전화 통화와 스위치 연결이 그래요.</li></ul><p>허브에 이은 호스트는 <b>반이중</b>으로 통신해요. 누군가 보내는 동안에는 기다려야 해요.</p></>,
      terms: [['단방향', '한쪽 방향으로만 보내는 방식'], ['반이중', '양방향이지만 한 번에 한쪽만 보내는 방식'], ['전이중', '양쪽이 동시에 보내는 방식']],
      dur: 6,
      scene: (t) => {
        const Dot = ({ u, y, back }: { u: number; y: number; back?: boolean }) => (u > 0 && u < 1 ? <rect x={(back ? 505 - u * 390 : 115 + u * 390)} y={y - 9} width={20} height={18} fill={back ? 'var(--orange)' : 'var(--blue)'} stroke="var(--line)" /> : null)
        return <g>{['단방향', '반이중', '전이중'].map((n, i) => <g key={n}><T x={320} y={42 + i * 130} bold size={17}>{n}</T><rect x={110} y={60 + i * 130} width={420} height={56} fill="var(--slab)" /><Block x={24} y={62 + i * 130} w={84} h={52} tone="blue">왼쪽</Block><Block x={532} y={62 + i * 130} w={84} h={52} tone="orange">오른쪽</Block></g>)}
          {[0, 0.15, 0.3, 0.45].map((d) => <g key={d}><Dot u={lin(t, d, d + 0.5)} y={88} /><Dot u={lin(t, d, d + 0.5)} y={334} /><Dot u={lin(t, d, d + 0.5)} y={362} back /></g>)}
          {[0, 0.1].map((d) => <g key={d}><Dot u={lin(t, d, d + 0.35)} y={218} /><Dot u={lin(t, 0.5 + d, 0.85 + d)} y={218} back /></g>)}</g>
      },
    },
    {
      nav: '충돌', title: '동시에 말하면 아무도 못 알아들어요',
      body: <><p>허브에 이은 컴퓨터들은 선 하나를 함께 쓰는 것과 같아요. 두 대가 동시에 보내면 신호가 섞여 둘 다 망가져요. 이것이 <b>충돌</b>, 곧 콜리전이에요.</p><p>누가 언제 보낼지 정하는 규칙을 <b>매체 접근 제어</b>라고 해요.</p></>,
      terms: [['매체 접근 제어', '함께 쓰는 매체를 누가 언제 쓸지 정하는 규칙'], ['충돌', '둘 이상이 동시에 보내 신호가 섞이는 일']],
      dur: 5,
      scene: (t) => {
        const s = [[-6, -3.5], [0, -3.5], [6, -3.5]], bus = s.map(([x]) => [x, 2])
        return <g transform="translate(-20,28)"><Floor /><Cable pts={[[-8.5, 2], [8.5, 2]]} color="var(--orange)" />{s.map((p, i) => <Cable key={i} pts={[p, bus[i]]} />)}{s.map((p, i) => <Pc key={i} at={p} label={ABC[i]} />)}
          {t < 0.7 && <><Packet pts={[s[0], bus[0], [0, 2]]} u={lin(t, 0, 0.7)} color="var(--blue)" label="A" size={1.4} /><Packet pts={[s[2], bus[2], [0, 2]]} u={lin(t, 0, 0.7)} color="var(--green)" label="C" size={1.4} /></>}{t >= 0.7 && <Burst at={[0, 2]} text="충돌!" />}</g>
      },
    },
    {
      nav: '콜리전 도메인', title: '충돌이 번지는 범위',
      body: <><p>충돌이 일어날 수 있는 범위를 <b>콜리전 도메인</b>이라고 해요. 허브에 이은 모든 호스트는 <b>하나의</b> 콜리전 도메인에 들어가요.</p><p>범위가 넓을수록 부딪힐 일이 많아요. 다음 단원의 스위치는 포트마다 콜리전 도메인을 나눠요.</p></>,
      terms: [['콜리전 도메인', '동시에 보내면 충돌이 날 수 있는 범위. 충돌 도메인이라고도 한다.']],
      scene: () => <g>{['허브', '스위치'].map((n, k) => { const x0 = k * 320, tone = k ? 'green' : 'red'; const pts = [[60, 90], [260, 90], [60, 310], [260, 310]]; return <g key={n} transform={`translate(${x0},0)`}>{k === 0 && <rect x={14} y={50} width={292} height={306} rx={18} fill="var(--red)" opacity={0.18} />}{pts.map(([x, y], i) => <g key={i}>{k === 1 && <line x1={x} y1={y} x2={160} y2={200} stroke="var(--green)" strokeWidth={62} strokeLinecap="round" opacity={0.2} />}<Line x1={x} y1={y} x2={160} y2={200} width={4} /></g>)}<Block x={115} y={174} w={90} h={52} tone={k ? 'blue' : 'orange'}>{n}</Block>{pts.map(([x, y], i) => <Block key={i} x={x - 26} y={y - 20} w={52} h={40}>{'ABCD'[i]}</Block>)}<T x={160} y={392} bold tone={tone}>{k ? '콜리전 도메인 4개' : '콜리전 도메인 1개'}</T></g> })}</g>,
    },
    {
      nav: 'CSMA', title: '먼저 듣고 말하는 CSMA',
      body: <><p><b>CSMA</b>는 보내기 전에 선이 비었는지 들어 봐요. 누가 말하고 있으면 기다려요.</p><p>그래도 충돌은 생겨요. 신호가 건너가는 데 시간이 걸려서, A가 이미 보냈는데 C에게는 <b>아직 안 들릴 수</b> 있거든요.</p></>,
      terms: [['CSMA', '보내기 전에 매체가 비었는지 살피는 방식. 반송파 감지 다중 접근']],
      dur: 7,
      scene: (t) => {
        const a = lin(t, 0.05, 0.85), c = lin(t, 0.4, 1.2)
        return <g><T x={320} y={40} bold size={17}>{t < 0.4 ? 'A가 듣고, 비어서 보내기 시작해요' : a + c < 1 ? 'C에게는 아직 안 들려서 C도 보내요' : '가운데에서 부딪혀요'}</T><Block x={20} y={90} w={90} h={60} tone="blue">A</Block><Block x={530} y={90} w={90} h={60} tone={t > 0.4 ? 'green' : 'gray'} sub={t < 0.4 ? '조용하네?' : undefined}>C</Block>
          <rect x={65} y={200} width={510} height={50} fill="var(--slab)" /><Line x1={65} y1={152} x2={65} y2={198} /><Line x1={575} y1={152} x2={575} y2={198} />
          <rect x={65} y={200} width={510 * a} height={50} fill="var(--blue)" opacity={0.75} />{c > 0 && <rect x={575 - 510 * c} y={200} width={510 * c} height={50} fill="var(--green)" opacity={0.75} />}
          {a + c > 1 && <rect x={575 - 510 * c} y={194} width={510 * (a + c - 1)} height={62} fill="var(--red)" />}<T x={320} y={300} tone="gray">색칠된 곳까지 신호가 퍼졌어요</T></g>
      },
    },
    {
      nav: 'CSMA/CD', title: '부딪히면 바로 멈추는 CSMA/CD',
      body: <><p><b>CSMA/CD</b>는 보내면서도 계속 들어요. 충돌을 알아채면 바로 멈추고, 모두에게 알리는 <b>잼 신호</b>를 보내요.</p><p>그다음 각자 <b>무작위 시간</b>을 기다렸다가 다시 시도해요. 또 부딪힐수록 기다리는 범위를 두 배씩 늘려요.</p></>,
      note: '허브를 쓰던 옛 이더넷의 방식이에요. 요즘처럼 스위치에 전이중으로 이으면 충돌이 생기지 않아 쓸 일이 없어요.',
      terms: [['CSMA/CD', '보내면서 충돌을 살피고, 부딪히면 멈췄다 다시 보내는 방식'], ['잼 신호', '충돌이 났다고 모두에게 알리는 신호'], ['이진 지수 백오프', '충돌할 때마다 무작위 대기 시간의 범위를 두 배로 늘리는 방법']],
      dur: 9, scene: (t) => <Lanes t={t} names={ABC} bars={[{ lane: 0, a: 0.06, b: 0.2, text: '보냄' }, { lane: 2, a: 0.1, b: 0.2, text: '보냄' }, { lane: 0, a: 0.2, b: 0.28, text: '잼', tone: 'red' }, { lane: 2, a: 0.2, b: 0.28, text: '잼', tone: 'red' }, { lane: 0, a: 0.28, b: 0.4, text: '대기', tone: 'gray' }, { lane: 2, a: 0.28, b: 0.7, text: '더 오래 대기', tone: 'gray' }, { lane: 0, a: 0.4, b: 0.68, text: '다시, 성공', tone: 'green' }, { lane: 2, a: 0.72, b: 0.99, text: '다시, 성공', tone: 'green' }]} marks={[{ at: 0.2, text: '충돌 감지' }]} />,
    },
  ],
  quiz: [
    { q: '허브가 받은 신호를 모든 포트로 내보내는 이유는?', options: ['주소를 읽지 못해서', '더 빨리 보내려고', '충돌을 막으려고'], answer: 0, why: '허브는 물리 계층 장비라 주소 개념이 없어요.' },
    { q: '허브 하나에 컴퓨터 네 대를 이으면 콜리전 도메인은 몇 개일까요?', options: ['1개', '4개'], answer: 0, why: '모두 한 범위에 들어가요. 스위치라면 포트마다 나뉘어 4개예요.' },
    { q: 'CSMA/CD에서 충돌한 뒤 무작위로 기다리는 이유는?', options: ['쉬려고', '같은 시간을 기다리면 또 부딪히니까', '잼 신호가 길어서'], answer: 1, why: '둘이 똑같이 기다리면 똑같이 다시 부딪혀요.' },
  ],
}
