import { along, lin } from '../draw/anim'
import { Block, Line, T } from '../draw/flat'
import { Cable, Device, Floor, Packet, Pc } from '../draw/iso'
import { Star } from '../draw/star'
import type { Lesson } from './types'

const NODES = [[110, 210], [250, 90], [250, 330], [400, 90], [400, 330], [535, 210]]
const EDGES = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5], [1, 4], [2, 3]]
/** 여러 장비가 얽힌 망. circuit이면 한 길을 통째로 쓰고, 아니면 패킷마다 길이 다르다. */
function Mesh({ t, circuit }: { t: number; circuit?: boolean }) {
  const top = [0, 1, 3, 5].map((i) => NODES[i]), low = [0, 2, 4, 5].map((i) => NODES[i]), mid = [0, 1, 4, 5].map((i) => NODES[i])
  const routes = circuit ? [top, top, top] : [mid, top, low]
  const starts = [0.2, 0.3, 0.4], ends = circuit ? [0.6, 0.7, 0.8] : [0.9, 0.65, 0.78]
  const ready = circuit && t > 0.15
  const got = [1, 2, 3].filter((_, i) => t >= ends[i]).sort((a, b) => ends[a - 1] - ends[b - 1])
  return <g>
    {EDGES.map(([a, b]) => <Line key={`${a}${b}`} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} width={3} />)}
    {ready && <polyline points={top.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--orange)" strokeWidth={9} opacity={0.6} />}
    {NODES.map(([x, y], i) => <Block key={i} x={x - 40} y={y - 24} w={80} h={48} tone={i === 0 || i === 5 ? 'blue' : 'gray'}>{i === 0 ? '보냄' : i === 5 ? '받음' : '장비'}</Block>)}
    {routes.map((r, i) => { const [x, y] = along(r, lin(t, starts[i], ends[i])); return t > starts[i] && t < ends[i] && <Block key={i} x={x - 17} y={y - 17} w={34} h={34} tone="orange">{i + 1}</Block> })}
    <T x={320} y={30} bold>{circuit ? (ready ? '이 길은 끝날 때까지 둘만 써요' : '먼저 길을 정해요') : '패킷마다 다른 길로 갈 수 있어요'}</T>
    <T x={320} y={404} tone="gray">{`도착한 순서: ${got.join(', ') || '아직 없음'}`}</T>
  </g>
}

export const network: Lesson = {
  id: 'network', part: '1장 컴퓨터 네트워크 시작하기', book: '01-2', title: '네트워크 거시적으로 보기',
  summary: '네트워크가 무엇으로 이루어지고, 메시지가 어떤 방식으로 오가는지 멀리서 바라봐요.',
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
      nav: '기본 구조', title: '네트워크를 이루는 네 가지',
      body: <><p>모두를 직접 잇는 대신 가운데에 장비를 두면 선이 확 줄어요. 이렇게 만든 네트워크는 네 가지로 이루어져요.</p><ul><li><b>호스트</b>: 데이터를 처음 보내거나 마지막에 받는 장치</li><li><b>네트워크 장비</b>: 중간에서 데이터를 넘겨주는 장치</li><li><b>통신 매체</b>: 장치들을 잇는 케이블이나 전파</li><li><b>메시지</b>: 주고받는 데이터</li></ul></>,
      note: '호스트 가운데 요청하는 쪽을 클라이언트, 응답하는 쪽을 서버라고 해요. 정해진 기계가 아니라 맡은 역할의 이름이에요.',
      terms: [['호스트', '네트워크 끝에서 데이터를 보내거나 받는 장치. 컴퓨터, 스마트폰, 서버 등'], ['네트워크 장비', '호스트 사이에서 데이터를 넘겨주는 장치. 허브, 스위치, 라우터 등'], ['통신 매체', '장치들을 잇는 유선이나 무선의 길'], ['메시지', '네트워크로 주고받는 데이터'], ['클라이언트와 서버', '서비스를 요청하는 호스트와 응답하는 호스트']],
      dur: 6,
      scene: (t) => <g><Star t={lin(t, 0, 0.9)} name="장비" shot={{ src: 'A', dst: 'D', out: ['D'] }} />{([['호스트', 'blue'], ['네트워크 장비', 'gray'], ['통신 매체', 'gray'], ['메시지', 'orange']] as const).map(([n, c], i) => <Block key={n} x={508} y={60 + i * 58} w={122} h={42} tone={c}>{n}</Block>)}</g>,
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
      nav: '회선 교환', title: '길을 통째로 빌리는 회선 교환',
      body: <><p>메시지를 보내는 방법은 크게 두 가지예요. <b>회선 교환</b>은 보내기 전에 두 호스트 사이의 길을 먼저 정하고, 끝날 때까지 둘만 써요. 옛 전화망이 이 방식이에요.</p><p>속도가 일정하지만, 아무 말도 하지 않는 동안에도 남이 그 길을 쓸 수 없어요.</p></>,
      terms: [['회선 교환', '보내기 전에 전용 길을 확보하고 주고받는 방식']],
      dur: 8, scene: (t) => <Mesh t={t} circuit />,
    },
    {
      nav: '패킷 교환', title: '잘게 나눠 보내는 패킷 교환',
      body: <><p><b>패킷 교환</b>은 메시지를 작은 <b>패킷</b>으로 나눠 보내요. 길을 미리 차지하지 않으니 여러 사람이 함께 쓸 수 있어요. 지금의 인터넷이 이 방식이에요.</p><p>패킷마다 다른 길로 갈 수 있어서 순서가 뒤바뀌어 도착하기도 해요. 받는 쪽이 번호를 보고 다시 맞춰요.</p></>,
      note: '패킷에는 보낼 데이터인 페이로드 말고도 주소 같은 정보가 헤더로 붙어요.',
      terms: [['패킷 교환', '메시지를 패킷으로 나눠 보내는 방식'], ['페이로드', '패킷 안에 든 실제 데이터']],
      dur: 8, scene: (t) => <Mesh t={t} />,
    },
    {
      nav: '전송 방식', title: '한 명에게, 또는 모두에게',
      body: <><p>한 장치에게 보내면 <b>유니캐스트</b>, 같은 네트워크의 모두에게 보내면 <b>브로드캐스트</b>예요.</p><p>누구에게 보내는지는 메시지에 붙은 <b>주소</b>로 정해요. 네트워크에서는 IP 주소와 MAC 주소를 써요.</p></>,
      note: 'IP 주소로 MAC 주소를 알아내는 ARP가 브로드캐스트를 쓰는 대표적인 예예요. 정해진 무리에게만 보내는 멀티캐스트도 있어요.',
      terms: [['유니캐스트', '한 장치에게만 보내는 전송'], ['브로드캐스트', '같은 네트워크의 모두에게 보내는 전송'], ['ARP', 'IP 주소에 해당하는 MAC 주소를 알아내는 프로토콜']],
      dur: 9, scene: (t) => t < 0.5 ? <Star t={lin(t, 0, 0.42)} shot={{ src: 'A', dst: 'D', out: ['D'] }} note="유니캐스트: D에게만" /> : <Star t={lin(t, 0.5, 0.92)} shot={{ src: 'A', dst: '*', out: ['B', 'C', 'D'] }} note="브로드캐스트: 모두에게" />,
    },
  ],
  quiz: [
    { q: '컴퓨터 6대를 모두 서로 직접 이으려면 선이 몇 개 필요할까요?', options: ['6개', '12개', '15개', '36개'], answer: 2, why: '6 × 5 ÷ 2 = 15개예요. 가운데에 장비를 두면 6개로 충분해요.' },
    { q: '회선 교환과 견준 패킷 교환의 좋은 점은?', options: ['패킷이 늘 순서대로 온다', '길을 여럿이 함께 쓸 수 있다', '헤더가 필요 없다'], answer: 1, why: '전용 길을 차지하지 않아 효율이 좋아요. 대신 순서가 바뀔 수 있어요.' },
    { q: '같은 네트워크의 모두에게 보내는 전송 방식은?', options: ['유니캐스트', '브로드캐스트'], answer: 1, why: '한 호스트에게만 보내는 것은 유니캐스트예요.' },
  ],
}
