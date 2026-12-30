import { along, during, lin } from '../draw/anim'
import { Block, Cross, Line, T, type Tone } from '../draw/flat'
import type { Lesson } from './types'

const APPS: [string, string, Tone][] = [['웹 브라우저', '52001', 'blue'], ['메신저', '52002', 'orange'], ['게임', '52003', 'green']]
const PUB = '203.0.113.5'
/** 안쪽 기기 둘. 안에서 쓰는 포트 번호가 일부러 같다. */
const INNER: [string, string, string, Tone][] = [['노트북', '192.168.0.2:1025', '6200', 'blue'], ['스마트폰', '192.168.0.3:1025', '6201', 'green']]

export const transport: Lesson = {
  id: 'transport', part: '4장 전송 계층', book: '04-1', title: '전송 계층 개요: IP의 한계와 포트',
  summary: 'IP가 해 주지 않는 일은 무엇인지, 컴퓨터에 도착한 데이터가 어떻게 알맞은 프로그램을 찾아가는지 알아봐요.',
  steps: [
    {
      nav: 'IP의 한계', title: 'IP는 보내기만 하고 확인하지 않아요',
      body: <><p>3장에서 본 IP는 패킷을 먼 곳까지 보내 줘요. 하지만 잘 도착했는지는 책임지지 않아요.</p><ul><li><b>신뢰할 수 없는 프로토콜</b>: 패킷이 사라지거나 순서가 바뀌어도 그대로 둬요. 최선을 다할 뿐 약속은 하지 않아서 <b>최선형 전달</b>이라고 해요.</li><li><b>비연결형 프로토콜</b>: 상대가 받을 준비가 됐는지 묻지 않고 바로 보내요.</li></ul></>,
      note: '일부러 이렇게 만들었어요. 라우터가 확인하느라 늦어지지 않으니 빨라요. 꼼꼼함이 필요하면 위에 있는 전송 계층이 맡아요.',
      terms: [['최선형 전달', '최선을 다해 보내지만 도착과 순서를 보장하지 않는 IP의 전달 방식'], ['비연결형 프로토콜', '연결을 맺는 과정 없이 바로 보내는 프로토콜. IP와 UDP']],
      dur: 8,
      scene: (t) => {
        const paths = [[[110, 210], [320, 90], [530, 210]], [[110, 210], [320, 210], [530, 210]], [[110, 210], [320, 330], [530, 210]]]
        const ends = [0.9, 0.6, 0.62], got = [3, 1].filter((n) => t >= ends[n - 1])
        return <g><T x={320} y={34} bold size={17}>1, 2, 3 순서로 보냈는데</T>
          {paths.map((p, i) => <polyline key={i} points={p.map((q) => q.join(',')).join(' ')} fill="none" stroke="var(--mut)" strokeWidth={3} />)}
          {[90, 210, 330].map((y) => <Block key={y} x={278} y={y - 21} w={84} h={42}>라우터</Block>)}
          <Block x={50} y={180} w={110} h={60} tone="blue">송신 호스트</Block><Block x={480} y={180} w={110} h={60} tone="green">수신 호스트</Block>
          {paths.map((p, i) => { const u = lin(t, 0.05 + i * 0.07, ends[i]), stop = i === 1 ? Math.min(u, 0.75) : u, [x, y] = along(p, stop); return u > 0 && u < 1 && !(i === 1 && u >= 0.75) && <Block key={i} x={x - 18} y={y - 18} w={36} h={36} tone="orange">{i + 1}</Block> })}
          {t > 0.05 + 0.07 + 0.75 * 0.48 && <><Cross x={425} y={210} /><T x={425} y={238} bold tone="red">사라짐</T></>}
          <T x={320} y={394} bold>{`도착한 순서: ${got.join(', ') || '아직 없음'}`}</T><T x={320} y={420} size={14} tone="gray">IP는 이 일을 알아채지도, 다시 보내지도 않아요</T></g>
      },
    },
    {
      nav: '전송 계층의 일', title: '전송 계층이 두 가지를 채워 줘요',
      body: <><p>네트워크 계층과 응용 계층 사이에 있는 <b>전송 계층</b>이 IP의 빈 곳을 메워요.</p><ul><li><b>신뢰성과 연결</b>: TCP는 연결을 맺고, 사라진 것을 다시 보내고, 순서를 맞춰요.</li><li><b>프로그램 구별</b>: 컴퓨터 안의 어느 프로그램에게 갈 데이터인지 <b>포트</b>로 알려 줘요.</li></ul><p>대표 프로토콜은 <b>TCP</b>와 <b>UDP</b>예요. UDP는 신뢰성을 포기하고 빠르게 보내요.</p></>,
      terms: [['전송 계층', '프로그램과 프로그램 사이의 데이터 전달을 맡는 층'], ['TCP', 'Transmission Control Protocol. 연결을 맺고 빠짐없이 순서대로 전달하는 전송 계층 프로토콜'], ['UDP', 'User Datagram Protocol. 연결 없이 빠르게 보내는 전송 계층 프로토콜']],
      scene: () => <g>{([['응용 계층', '웹 브라우저, 메신저, 게임', 'gray', '무엇을 주고받을까?'], ['전송 계층', 'TCP, UDP', 'orange', '어느 프로그램에게? 다 왔나?'], ['네트워크 계층', 'IP', 'gray', '어느 컴퓨터까지?']] as const).map(([n, s, tone, q], i) => <g key={n}><Block x={40} y={56 + i * 116} w={250} h={84} tone={tone} size={19} sub={s}>{n}</Block><Line x1={300} y1={98 + i * 116} x2={336} y2={98 + i * 116} tone={tone} /><T x={350} y={98 + i * 116} anchor="start" size={17} bold={i === 1}>{q}</T></g>)}</g>,
    },
    {
      nav: '포트', title: '컴퓨터까지 왔으면, 이제 어느 프로그램?',
      body: <><p>IP 주소는 컴퓨터까지만 데려다줘요. 그런데 컴퓨터 안에서는 브라우저, 메신저, 게임이 동시에 데이터를 기다려요.</p><p>그래서 프로그램마다 번호를 붙여요. 이 번호가 <b>포트 번호</b>예요. IP 주소가 아파트 주소라면 포트 번호는 호수와 같아요.</p><p>둘을 함께 <b>IP 주소:포트 번호</b>로 적으면 특정 컴퓨터의 특정 프로그램을 가리킬 수 있어요.</p></>,
      note: '스위치에 있는 구멍도 포트라고 부르지만 다른 것이에요. 여기서는 프로그램을 구별하는 번호를 말해요.',
      terms: [['포트 번호', '컴퓨터 안에서 실행 중인 프로그램을 구별하는 16비트 번호. 0부터 65535까지']],
      dur: 9,
      scene: (t) => {
        const order = [1, 0, 2], k = Math.min(2, Math.floor(t * 3)), v = t * 3 - k, i = order[k], y = 100 + i * 105
        const [x, py] = along([[60, 205], [250, 205], [430, y]], lin(v, 0.05, 0.8)), here = v > 0.8
        return <g><T x={440} y={32} bold size={17}>192.168.0.2 컴퓨터</T><rect x={210} y={52} width={412} height={316} rx={14} fill="var(--slab)" opacity={0.6} />
          {APPS.map(([n, p, tone], j) => <g key={n}><Line x1={250} y1={205} x2={430} y2={100 + j * 105} width={3} /><Block x={430} y={66 + j * 105} w={170} h={68} tone={here && j === i ? 'green' : tone} size={17} sub={`포트 ${p}`}>{here && j === i ? '도착!' : n}</Block></g>)}
          <Line x1={30} y1={205} x2={250} y2={205} width={4} />
          {!here && <Block x={Math.min(x, 480) - 48} y={py - 24} w={96} h={48} tone="orange" size={14} sub={`포트 ${APPS[i][1]}`}>데이터</Block>}
          <T x={320} y={404} tone="gray">수신지 포트 번호를 보고 알맞은 프로그램에게 넘겨요</T></g>
      },
    },
    {
      nav: '포트의 종류', title: '번호마다 쓰임이 나뉘어 있어요',
      body: <><p>포트 번호는 세 구간으로 나눠요.</p><ul><li><b>잘 알려진 포트</b>: 유명한 서비스가 쓰는 번호예요.</li><li><b>등록된 포트</b>: 회사나 프로그램이 등록해 두고 쓰는 번호예요.</li><li><b>동적 포트</b>: 누구나 잠깐 빌려 쓰는 번호예요.</li></ul><p>서버는 손님이 찾아올 수 있게 정해진 번호를 써요. 웹 브라우저 같은 클라이언트는 보통 동적 포트에서 아무거나 받아 써요.</p></>,
      note: '운영체제에 따라 클라이언트가 빌리는 범위는 조금씩 달라요. 리눅스는 보통 32768번부터 써요.',
      terms: [['잘 알려진 포트', '0부터 1023까지. HTTP, DNS처럼 널리 쓰는 서비스의 번호. 시스템 포트라고도 한다.'], ['등록된 포트', '1024부터 49151까지. 특정 프로그램이 등록해 쓰는 번호'], ['동적 포트', '49152부터 65535까지. 클라이언트가 잠깐 쓰는 번호. 사설 포트, 임시 포트라고도 한다.']],
      scene: () => <g>{([['잘 알려진 포트', '0 ~ 1023', 'orange'], ['등록된 포트', '1024 ~ 49151', 'blue'], ['동적 포트', '49152 ~ 65535', 'green']] as const).map(([n, r, tone], i) => <Block key={n} x={24 + i * 200} y={36} w={192} h={78} tone={tone} size={18} sub={r}>{n}</Block>)}<T x={320} y={156} bold size={17}>자주 만나는 잘 알려진 포트</T>{([['20, 21', 'FTP', '파일 전송'], ['22', 'SSH', '원격 접속'], ['53', 'DNS', '이름을 주소로'], ['67, 68', 'DHCP', '주소 빌리기'], ['80', 'HTTP', '웹'], ['443', 'HTTPS', '암호화한 웹']] as const).map(([p, n, d], i) => <g key={n} transform={`translate(${24 + (i % 2) * 304},${182 + Math.floor(i / 2) * 78})`}><Block x={0} y={0} w={96} h={56} tone="orange" mono size={19}>{p}</Block><T x={112} y={18} anchor="start" bold size={17}>{n}</T><T x={112} y={42} anchor="start" size={14} tone="gray">{d}</T></g>)}</g>,
    },
    {
      nav: '포트와 NAT', title: '주소 하나를 여럿이 나눠 쓰는 비밀',
      body: <><p>3장에서 공유기가 주소를 바꿔 준다고 했죠. 그런데 노트북과 스마트폰이 같은 공인 주소로 나가면, 답장은 누구 것일까요?</p><p>공유기는 주소와 함께 <b>포트 번호도 바꿔서</b> 표에 적어 둬요. 답장이 6201번으로 오면 스마트폰 것임을 알 수 있어요. 이것을 <b>NAPT</b>라고 해요.</p></>,
      note: 'NAPT는 PAT라고도 불러요. 덕분에 공인 IP 주소 하나로 많은 기기가 인터넷을 써요.',
      terms: [['NAPT', 'Network Address Port Translation. 포트 번호까지 바꿔서 공인 IP 주소 하나를 여러 기기가 나눠 쓰는 NAT. PAT라고도 한다.'], ['NAT 테이블', '안쪽 주소와 바깥쪽 주소의 짝을 적어 둔 표']],
      dur: 12,
      scene: (t) => {
        const back = t > 0.55, k = back ? 1 : t < 0.27 ? 0 : 1, v = back ? lin(t, 0.6, 0.95) : lin(t, k ? 0.28 : 0.02, k ? 0.52 : 0.26), y0 = 70 + k * 110
        const way = [[130, y0], [320, 125], [560, 125]], [x, y] = along(back ? way.toReversed() : way, v), out = back ? v < 0.55 : v > 0.45
        return <g>{INNER.map(([n, a, , tone], i) => <g key={n}><Line x1={100} y1={70 + i * 110} x2={320} y2={125} width={4} /><Block x={14} y={38 + i * 110} w={166} h={64} tone={tone} sub={a}>{n}</Block></g>)}
          <Line x1={320} y1={125} x2={560} y2={125} width={4} /><Block x={262} y={93} w={116} h={64} tone="orange" sub={PUB}>공유기</Block><Block x={516} y={93} w={110} h={64}>웹 서버</Block>
          {v > 0 && v < 1 && <Block x={x - 78} y={y - 62} w={156} h={28} tone={out ? 'orange' : INNER[k][3]} size={13} mono>{out ? `${PUB}:${INNER[k][2]}` : INNER[k][1]}</Block>}
          <T x={320} y={236} bold>{back ? '6201번으로 온 답장이니 스마트폰에게' : '안쪽 포트가 같아도 바깥 포트를 다르게 줘요'}</T>
          {([['안쪽 주소', '바깥쪽 주소'], ...INNER.map(([, a, p]) => [a, `${PUB}:${p}`])]).map((r, j) => (j === 0 || t > [0, 0.13, 0.4][j]) && <g key={j}>{r.map((c, i) => <Block key={i} x={90 + i * 232} y={264 + j * 48} w={226} h={42} mono={j > 0} size={j ? 16 : 15} tone={!j ? 'gray' : back && j === 2 ? 'green' : i ? 'orange' : 'blue'}>{c}</Block>)}</g>)}</g>
      },
    },
    {
      nav: '포트 포워딩', title: '밖에서 먼저 찾아올 수 있게',
      body: <><p>NAT 테이블에는 안에서 먼저 나간 기록만 있어요. 그래서 밖에서 먼저 말을 걸면 공유기는 누구에게 줄지 몰라요.</p><p>집에 게임 서버를 열었다면 공유기에 미리 적어 두면 돼요. &ldquo;8080번으로 오면 192.168.0.4의 80번으로 보내 줘.&rdquo; 이것이 <b>포트 포워딩</b>이에요.</p></>,
      note: '포트를 열면 인터넷의 누구나 그 컴퓨터에 말을 걸 수 있어요. 꼭 필요한 번호만 열어야 안전해요.',
      terms: [['포트 포워딩', '정해 둔 포트로 온 데이터를 안쪽의 특정 기기로 넘기도록 공유기에 미리 적어 두는 일']],
      dur: 10,
      scene: (t) => {
        const set = t > 0.45, u = set ? lin(t, 0.52, 0.92) : lin(t, 0.05, 0.3), [x, y] = along(set ? [[560, 150], [330, 150], [120, 150]] : [[560, 150], [390, 150]], u)
        return <g><T x={320} y={40} bold size={17}>{set ? '미리 적어 두면 안쪽까지 가요' : '기록이 없으면 공유기에서 막혀요'}</T><Line x1={100} y1={150} x2={560} y2={150} width={4} />
          <Block x={24} y={116} w={150} h={68} tone={t > 0.92 ? 'green' : 'blue'} sub="192.168.0.4:80">우리 집 서버</Block><Block x={266} y={116} w={128} h={68} tone="orange" sub={PUB}>공유기</Block><Block x={510} y={116} w={106} h={68}>바깥 친구</Block>
          {u > 0 && u < 1 && <Block x={x - 60} y={y - 72} w={120} h={30} tone="orange" size={14}>{x > 330 ? '포트 8080' : '포트 80'}</Block>}
          {!set && t > 0.3 && <><Cross x={420} y={150} /><T x={420} y={204} bold tone="red">누구 거지?</T></>}
          <Block x={140} y={256} w={360} h={44}>포트 포워딩 표</Block>{set ? <Block x={140} y={304} w={360} h={54} tone="green">8080번으로 오면 192.168.0.4:80으로</Block> : <T x={320} y={330} tone="gray">비어 있음</T>}</g>
      },
    },
    {
      nav: 'ICMP', title: '무슨 일이 있었는지 알려 주는 ICMP',
      body: <><p>IP는 패킷이 버려져도 말이 없어요. <b>ICMP</b>는 그 사정을 송신 호스트에게 알려 줘요. 내용은 두 가지예요.</p><ul><li><b>오류 보고</b>: 수신지에 갈 수 없거나, TTL이 0이 되어 버렸을 때</li><li><b>네트워크 진단</b>: 살아 있는지 묻고 답할 때. <b>ping</b> 명령이 이것을 써요.</li></ul></>,
      note: 'ICMP가 IP를 믿을 수 있게 만들어 주지는 않아요. 알려만 줄 뿐 다시 보내지 않고, ICMP 메시지도 사라질 수 있어요. ICMP는 IP 패킷에 실려 가지만 네트워크 계층 프로토콜로 봐요.',
      terms: [['ICMP', 'Internet Control Message Protocol. IP 패킷을 보내다 생긴 오류나 네트워크 상태를 알려 주는 프로토콜'], ['ping', 'ICMP로 상대에게 닿는지, 얼마나 걸리는지 확인하는 명령'], ['traceroute', 'TTL을 1씩 늘려 보내며 거쳐 가는 라우터를 알아내는 명령. 윈도우에서는 tracert']],
      dur: 9,
      scene: (t) => {
        const X = [76, 239, 402, 565], go = lin(t, 0.04, 0.5), back = lin(t, 0.62, 0.95), x = 76 + 326 * go, ttl = x >= 402 ? 0 : x >= 239 ? 1 : 2, dead = t >= 0.5
        return <g><T x={320} y={40} bold size={17}>{dead ? 'TTL이 0이 되어 라우터 2가 버렸어요' : 'TTL이 2인 패킷을 보내요'}</T><Line x1={76} y1={210} x2={565} y2={210} width={4} />
          {['A', '라우터 1', '라우터 2', 'B'].map((n, i) => <Block key={n} x={X[i] - 50} y={180} w={100} h={60} tone={i % 3 ? 'gray' : 'blue'}>{n}</Block>)}
          {!dead && go > 0 && <Block x={x - 38} y={122} w={76} h={40} tone="orange">{`TTL ${ttl}`}</Block>}{dead && <><Cross x={402} y={146} /><T x={402} y={112} bold tone="red">버림</T></>}
          {during(t, 0.62, 0.95) && <Block x={402 - 326 * back - 74} y={262} w={148} h={44} tone="green">ICMP: 시간 초과</Block>}
          <T x={320} y={350} tone={t > 0.95 ? 'green' : 'gray'} bold={t > 0.95}>{t > 0.95 ? 'A: 라우터 2에서 버려졌구나' : 'ICMP 메시지가 돌아와 사정을 알려 줘요'}</T><T x={320} y={384} size={14} tone="gray">traceroute는 이 답을 모아서 지나는 라우터를 알아내요</T></g>
      },
    },
  ],
  quiz: [
    { q: 'IP를 비연결형 프로토콜이라고 하는 까닭은?', options: ['케이블 없이 보내서', '상대와 연결을 맺지 않고 바로 보내서', '패킷에 주소가 없어서'], answer: 1, why: '상대가 준비됐는지 확인하는 과정 없이 바로 보내요.' },
    { q: '한 컴퓨터 안에서 데이터를 받을 프로그램을 구별하는 것은?', options: ['MAC 주소', 'IP 주소', '포트 번호'], answer: 2, why: 'IP 주소는 컴퓨터까지, 포트 번호는 프로그램까지 데려다줘요.' },
    { q: 'HTTPS 서버가 기본으로 쓰는 포트 번호는?', options: ['53', '80', '443'], answer: 2, why: '53은 DNS, 80은 HTTP예요.' },
    { q: 'ICMP가 하는 일로 맞는 것은?', options: ['사라진 패킷을 다시 보내기', '오류와 네트워크 상태 알려 주기', '포트 번호 바꾸기'], answer: 1, why: '사정을 알려 줄 뿐 다시 보내 주지는 않아요. 재전송은 TCP가 해요.' },
  ],
}
