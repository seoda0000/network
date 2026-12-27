import { along, lin } from '../draw/anim'
import { Block, Line, T, type Tone } from '../draw/flat'
import { RouteLab, ROUTES } from '../labs/RouteLab'
import { matchRoutes, parseIp } from '../lib/ip'
import type { Lesson } from './types'

const N: Record<string, number[]> = { S: [80, 210], X: [320, 90], Y: [230, 330], Z: [410, 330], D: [560, 210] }
/** 위쪽은 홉이 적지만 느린 길, 아래쪽은 홉이 많지만 빠른 길 */
function TwoWays({ t, pick }: { t: number; pick: 'hop' | 'cost' }) {
  const top = pick === 'hop', way = (top ? ['S', 'X', 'D'] : ['S', 'Y', 'Z', 'D']).map((k) => N[k]), chosen = t > 0.4
  const [x, y] = along(way, lin(t, 0.48, 0.95))
  return <g>
    {([['S', 'X', '10Mbps', 10], ['X', 'D', '10Mbps', 10], ['S', 'Y', '1Gbps', 1], ['Y', 'Z', '1Gbps', 1], ['Z', 'D', '1Gbps', 1]] as const).map(([a, b, bw, cost], i) => {
      const [p, q] = [N[a], N[b]], on = chosen && i < 2 === top
      return <g key={i}><line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={on ? 'var(--orange)' : 'var(--mut)'} strokeWidth={on ? 9 : 4} /><T x={(p[0] + q[0]) / 2} y={(p[1] + q[1]) / 2 + (i < 2 ? -26 : 26)} size={14}>{pick === 'hop' ? bw : `비용 ${cost}`}</T></g>
    })}
    {Object.entries(N).map(([k, [a, b]]) => <Block key={k} x={a - 38} y={b - 25} w={76} h={50} tone={k === 'S' || k === 'D' ? 'blue' : 'gray'}>{k === 'S' ? '출발' : k === 'D' ? '도착' : '라우터'}</Block>)}
    {t > 0.48 && t < 0.95 && <Block x={x - 24} y={y - 16} w={48} h={32} tone="orange" size={13}>패킷</Block>}
    <T x={320} y={32} bold>{pick === 'hop' ? '위쪽은 2홉, 아래쪽은 3홉' : '위쪽은 비용 20, 아래쪽은 비용 3'}</T>
    <T x={320} y={400} bold tone="orange">{chosen ? (pick === 'hop' ? 'RIP는 느려도 홉이 적은 위쪽을 골라요' : 'OSPF는 비용이 적은 아래쪽을 골라요') : '어느 길을 고를까요?'}</T>
  </g>
}
const DEST = '10.1.2.3'

export const routing: Lesson = {
  id: 'routing', part: '3장 네트워크 계층', book: '03-3', title: '라우팅',
  summary: '수많은 갈림길에서 라우터가 어떻게 길을 고르고, 길 정보를 주고받는지 배워요.',
  steps: [
    {
      nav: '라우터', title: '라우터에서 라우터로 건너가요',
      body: <><p><b>라우터</b>는 패킷의 수신지 IP 주소를 보고 다음으로 보낼 곳을 정해요. 패킷은 이렇게 여러 라우터를 징검다리처럼 건너가요. 한 번 건너는 것을 <b>홉</b>이라고 해요.</p><p>라우터는 전체 길을 다 알지 못해요. 다음에 누구에게 넘길지만 알면 돼요.</p></>,
      note: '윈도우에서 tracert, 맥과 리눅스에서 traceroute 명령을 쓰면 거쳐 가는 라우터를 볼 수 있어요.',
      dur: 8,
      scene: (t) => { const pts = [[70, 330], [190, 220], [330, 300], [440, 160], [570, 90]], u = lin(t, 0.05, 0.95), [x, y] = along(pts, u); return <g><polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--mut)" strokeWidth={5} /><Line x1={190} y1={220} x2={250} y2={100} /><Line x1={330} y1={300} x2={510} y2={330} /><Line x1={250} y1={100} x2={440} y2={160} /><Line x1={440} y1={160} x2={510} y2={330} />{[[250, 100], [510, 330]].map(([a, b], i) => <Block key={i} x={a - 40} y={b - 24} w={80} h={48} opacity={0.6}>라우터</Block>)}{pts.map(([a, b], i) => <Block key={i} x={a - 42} y={b - 25} w={84} h={50} tone={i % 4 ? 'gray' : 'blue'}>{i === 0 ? '내 컴퓨터' : i === 4 ? '서버' : '라우터'}</Block>)}{u < 1 && <Block x={x - 24} y={y - 48} w={48} h={32} tone="orange" size={13}>패킷</Block>}<T x={320} y={408} tone="gray">흐린 라우터들은 다른 길이에요. 그때그때 알맞은 쪽을 골라요.</T></g> },
    },
    {
      nav: '라우팅 테이블', title: '길 안내판, 라우팅 테이블',
      body: <><p>라우터는 <b>라우팅 테이블</b>을 보고 보낼 곳을 정해요. 표에는 수신지 네트워크와 서브넷 마스크, 다음에 넘길 라우터(게이트웨이), 내보낼 인터페이스, 그리고 메트릭이 적혀 있어요.</p><p><b>메트릭</b>은 그 길을 가는 데 드는 비용이에요. 같은 곳으로 가는 길이 여럿이면 메트릭이 작은 쪽을 골라요.</p></>,
      terms: [['라우팅 테이블', '수신지까지 가려면 어디로 보내야 하는지 적어 둔 표'], ['메트릭', '그 경로로 가는 데 드는 비용. 작을수록 좋다.'], ['인터페이스', '패킷을 내보내는 출입구. 랜카드의 포트 같은 것']],
      scene: () => <g>{([['수신지 네트워크', '게이트웨이', '인터페이스', '메트릭'], ['192.168.0.0/24', '직접 연결', '1번', '0'], ['10.0.0.0/8', '라우터 B', '2번', '5'], ['0.0.0.0/0', '라우터 A', '3번', '10']]).map((r, k) => r.map((c, i) => <Block key={`${k}${i}`} x={[20, 220, 350, 490][i]} y={50 + k * 76} w={[194, 124, 134, 130][i]} h={68} size={k && !i ? 17 : 15} tone={!k ? 'gray' : i === 0 ? 'orange' : i === 1 ? 'blue' : 'gray'}>{c}</Block>))}<T x={320} y={386} tone="gray">맨 아랫줄은 어디에도 맞지 않을 때 쓰는 길이에요</T></g>,
    },
    {
      nav: '경로 고르기', title: '가장 자세한 안내를 따라요',
      body: <><p>수신지가 여러 줄에 맞을 때도 있어요. 그럴 때는 <b>접두사가 가장 긴</b> 줄, 곧 가장 자세한 줄을 골라요. &ldquo;서울은 저쪽&rdquo;보다 &ldquo;서울 종로구는 이쪽&rdquo;을 따르는 것과 같아요.</p><p>아무 데도 맞지 않으면 <b>디폴트 라우트</b>인 0.0.0.0/0으로 보내요. 그것마저 없으면 패킷을 버려요.</p></>,
      terms: [['디폴트 라우트', '맞는 경로가 없을 때 쓰는 기본 경로. 0.0.0.0/0'], ['최장 접두사 일치', '맞는 경로 가운데 접두사가 가장 긴 것을 고르는 규칙']],
      dur: 9,
      scene: (t) => { const { matched, best } = matchRoutes(ROUTES, parseIp(DEST)!), k = Math.floor(t * 6); return <g><T x={320} y={44} bold size={18}>{`수신지 ${DEST}`}</T>{ROUTES.map((r, i) => { const hit = matched.includes(r), seen = k > i, win = k > 4 && r === best; const tone: Tone = win ? 'green' : seen && hit ? 'orange' : 'gray'; return <g key={r.net + r.prefix} opacity={k > 4 && !win ? 0.45 : 1}><Block x={30} y={80 + i * 72} w={230} h={58} tone={tone} mono size={18}>{`${r.net}/${r.prefix}`}</Block><T x={284} y={109 + i * 72} anchor="start">{r.via}</T>{seen && <T x={616} y={109 + i * 72} anchor="end" bold tone={win ? 'green' : hit ? 'orange' : 'gray'}>{win ? '가장 자세해요' : hit ? '맞아요' : '달라요'}</T>}</g> })}<T x={320} y={396} bold tone="green">{k > 4 ? `${best!.via}로 보내요` : ''}</T></g> },
    },
    { nav: '직접 해 보기', title: '라우터가 되어 보세요', body: <><p>수신지 주소를 바꾸면 어느 줄이 뽑히는지 보세요.</p><p>도전: 디폴트 라우트를 지운 다음 8.8.8.8로 보내면 어떻게 될까요?</p></>, lab: RouteLab },
    {
      nav: '정적과 동적', title: '손으로 적을까, 스스로 배울까',
      body: <><p><b>정적 라우팅</b>은 사람이 표를 직접 채워요. 작고 단순한 네트워크에는 편하지만, 선이 끊겨도 저절로 바뀌지 않아요.</p><p><b>동적 라우팅</b>은 라우터끼리 길 정보를 주고받으며 표를 스스로 고쳐요. 길이 끊기면 다른 길을 찾아 돌아가요. 이때 쓰는 약속이 <b>라우팅 프로토콜</b>이에요.</p></>,
      terms: [['정적 라우팅', '사람이 라우팅 테이블을 직접 채우는 방식'], ['동적 라우팅', '라우터가 정보를 주고받아 라우팅 테이블을 스스로 고치는 방식'], ['라우팅 프로토콜', '라우터끼리 길 정보를 주고받는 약속']],
      dur: 9,
      scene: (t) => { const cut = t > 0.3; return <g>{(['정적 라우팅', '동적 라우팅'] as const).map((n, i) => { const y = 120 + i * 200, detour = i === 1 && t > 0.5, pts = detour ? [[80, y], [320, y + 72], [560, y]] : [[80, y], [320, y], [560, y]], u = detour ? lin(t, 0.55, 0.92) : lin(t, 0.4, 0.62), [x, yy] = along(pts, u); return <g key={n}><T x={80} y={y - 68} bold size={17}>{n}</T><Line x1={80} y1={y} x2={320} y2={y} width={4} /><Line x1={320} y1={y} x2={560} y2={y} width={4} dashed={cut} tone={cut ? 'red' : 'gray'} /><Line x1={80} y1={y} x2={320} y2={y + 72} width={4} tone={detour ? 'green' : 'gray'} /><Line x1={320} y1={y + 72} x2={560} y2={y} width={4} tone={detour ? 'green' : 'gray'} />{[[80, y, '출발'], [320, y, '라우터'], [320, y + 72, '라우터'], [560, y, '도착']].map(([a, b, s], k) => <Block key={k} x={(a as number) - 38} y={(b as number) - 21} w={76} h={42} tone={k % 3 ? 'gray' : 'blue'}>{s}</Block>)}{cut && <T x={450} y={y - 24} bold tone="red">끊김</T>}{(i === 0 ? t > 0.4 && u < 0.7 : detour && t > 0.55 && u < 1) && <Block x={x - 24} y={yy - 40} w={48} h={30} tone="orange" size={13}>패킷</Block>}{t > 0.65 && <T x={616} y={y - 68} anchor="end" bold tone={i ? 'green' : 'red'}>{i ? '스스로 돌아가요' : '사람이 고칠 때까지 막혀요'}</T>}</g> })}</g> },
    },
    {
      nav: 'AS', title: '인터넷은 커다란 동네들의 모임',
      body: <><p>라우터가 너무 많아서 전 세계의 길을 모두 알 수는 없어요. 그래서 통신사나 큰 회사가 맡은 네트워크 묶음을 하나로 봐요. 이것이 <b>AS</b>예요.</p><p>AS <b>안에서</b> 쓰는 라우팅 프로토콜은 <b>IGP</b>, AS <b>사이에서</b> 쓰는 것은 <b>EGP</b>예요.</p></>,
      terms: [['AS', '한 기관이 같은 정책으로 관리하는 네트워크 묶음. 자율 시스템. 저마다 번호가 있다.'], ['IGP', 'AS 안에서 쓰는 라우팅 프로토콜. RIP, OSPF 등'], ['EGP', 'AS 사이에서 쓰는 라우팅 프로토콜. 대표는 BGP']],
      scene: () => <g>{[0, 1].map((k) => <g key={k} transform={`translate(${k * 350},0)`}><rect x={20} y={70} width={250} height={250} rx={60} fill="var(--slab)" opacity={0.65} /><T x={145} y={48} bold size={18}>{k ? '통신사 나' : '통신사 가'}</T>{[[80, 130], [80, 260], [k ? 80 : 210, 195]].slice(0, 2).map(([a, b], i) => <Line key={i} x1={k ? a + 130 : a} y1={b} x2={k ? 80 : 210} y2={195} tone="blue" width={4} />)}<Line x1={k ? 210 : 80} y1={130} x2={k ? 210 : 80} y2={260} tone="blue" width={4} />{[130, 260].map((y) => <Block key={y} x={(k ? 210 : 80) - 34} y={y - 22} w={68} h={44}>라우터</Block>)}</g>)}<Line x1={210} y1={195} x2={430} y2={195} tone="orange" width={7} />{[210, 430].map((x) => <Block key={x} x={x - 36} y={171} w={72} h={48} tone="orange">라우터</Block>)}<T x={320} y={160} bold tone="orange">BGP</T><T x={145} y={350} bold tone="blue">안에서는 IGP</T><T x={495} y={350} bold tone="blue">안에서는 IGP</T><T x={320} y={394} tone="gray">AS의 경계에 있는 라우터가 다른 AS와 정보를 나눠요</T></g>,
    },
    {
      nav: 'RIP', title: '홉이 적은 길을 고르는 RIP',
      body: <><p><b>RIP</b>는 <b>거리 벡터</b> 방식이에요. 이웃 라우터끼리 표를 주기적으로 나누고, 거쳐 가는 라우터 수인 홉이 가장 적은 길을 골라요.</p><p>단순하지만 길의 속도는 보지 않아요. 그림처럼 느린 길을 고르기도 해요. 또 15홉까지만 갈 수 있어서 큰 네트워크에는 맞지 않아요.</p></>,
      terms: [['거리 벡터', '이웃에게 들은 거리 정보로 가장 짧은 길을 고르는 방식'], ['RIP', '홉 수가 가장 적은 길을 고르는 거리 벡터 방식의 IGP']],
      dur: 8, scene: (t) => <TwoWays t={t} pick="hop" />,
    },
    {
      nav: 'OSPF', title: '지도를 그려 빠른 길을 찾는 OSPF',
      body: <><p><b>OSPF</b>는 <b>링크 상태</b> 방식이에요. 라우터마다 자기 링크의 정보를 모두에게 알려서, 다 같이 같은 지도를 가져요. 그 지도에서 비용이 가장 적은 길을 계산해요.</p><p>비용은 보통 대역폭이 클수록 작아요. 그래서 홉이 많아도 빠른 길을 고를 수 있어요. 링크에 변화가 생기면 바로 알려서 빨리 적응해요.</p></>,
      note: '네트워크가 커지면 지도도 커져요. 그래서 OSPF는 AS를 에어리어라는 구역으로 나눠서 관리해요.',
      terms: [['링크 상태', '네트워크 전체의 연결 정보를 모아 최적의 길을 계산하는 방식'], ['OSPF', '비용이 가장 적은 길을 고르는 링크 상태 방식의 IGP'], ['에어리어', 'OSPF가 AS를 나누는 구역']],
      dur: 8, scene: (t) => <TwoWays t={t} pick="cost" />,
    },
    {
      nav: 'BGP', title: 'AS와 AS를 잇는 BGP',
      body: <><p><b>BGP</b>는 AS 사이에서 길 정보를 주고받아요. 인터넷 전체를 묶어 주는 프로토콜이에요.</p><p>수신지까지 어떤 AS들을 거치는지 목록(<b>AS 경로</b>)을 함께 알려요. 자기 번호가 이미 목록에 있으면 빙 돌아온 것이니 버려요. 또 가장 짧은 길보다 회사끼리의 계약 같은 <b>정책</b>을 먼저 따지기도 해요.</p></>,
      terms: [['BGP', 'AS 사이에서 길 정보를 주고받는 대표적인 EGP'], ['AS 경로', '수신지까지 거치는 AS 번호의 목록']],
      dur: 10,
      scene: (t) => { const at = [[110, 110], [530, 110], [530, 310], [110, 310]], leg = Math.min(3, Math.floor(t * 4.4)), list = [1, 2, 3].slice(0, Math.min(3, leg + 1)), back = leg === 3; const u = back ? 1 : lin(t * 4.4 - leg, 0.1, 0.9), [x, y] = along([at[leg], at[(leg + 1) % 4]], back ? lin(t * 4.4 - 3, 0.05, 0.6) : u); return <g>{at.map(([a, b], i) => { const [c, d] = at[(i + 1) % 4]; return <Line key={i} x1={a} y1={b} x2={c} y2={d} width={5} /> })}{at.map(([a, b], i) => <Block key={i} x={a - 62} y={b - 36} w={124} h={72} tone={i === 0 ? 'blue' : 'gray'} size={18} sub={i === 0 ? '여기서 시작' : undefined}>{`AS ${i + 1}`}</Block>)}<Block x={x - 56} y={y - 18} w={112} h={36} tone="orange" size={14}>{`경로 ${back ? '1, 2, 3, 4' : list.join(', ')}`}</Block><T x={320} y={210} bold size={17} tone={back && t > 0.84 ? 'red' : undefined}>{back && t > 0.84 ? 'AS 1: 내 번호가 있네? 버려요' : '지나온 AS 번호를 적어 가요'}</T><T x={320} y={404} tone="gray">같은 정보가 끝없이 도는 것을 막아 줘요</T></g> },
    },
  ],
  quiz: [
    { q: '라우팅 테이블에 10.0.0.0/8과 10.1.0.0/16이 있을 때 10.1.5.5로 가는 패킷은?', options: ['10.0.0.0/8 줄을 따른다', '10.1.0.0/16 줄을 따른다', '버린다'], answer: 1, why: '둘 다 맞지만 접두사가 더 긴 /16이 더 자세한 안내예요.' },
    { q: '홉 수가 가장 적은 길을 고르는 프로토콜은?', options: ['RIP', 'OSPF', 'BGP'], answer: 0, why: 'OSPF는 대역폭 같은 것으로 정한 비용을, BGP는 AS 경로와 정책을 봐요.' },
    { q: 'AS와 AS 사이에서 쓰는 프로토콜은?', options: ['RIP', 'OSPF', 'BGP'], answer: 2, why: 'RIP와 OSPF는 AS 안에서 쓰는 IGP예요.' },
  ],
}
