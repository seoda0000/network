import { along, lin } from '../draw/anim'
import { Block, Cross, Line, T, type Tone } from '../draw/flat'
import { Star } from '../draw/star'
import { fragment } from '../lib/ip'
import type { Lesson } from './types'

/** 호스트, 라우터 둘, 호스트가 한 줄로 이어진 길 */
const HOPS = ['A', '라우터 1', '라우터 2', 'B']
const hopX = (i: number) => 70 + i * 167
function Path({ y, done = -1 }: { y: number; done?: number }) {
  return <g>
    <Line x1={hopX(0)} y1={y} x2={hopX(3)} y2={y} width={5} />
    {HOPS.map((n, i) => <Block key={n} x={hopX(i) - 46} y={y - 27} w={92} h={54} tone={i === done ? 'green' : i % 3 ? 'gray' : 'blue'}>{n}</Block>)}
  </g>
}

const V4: [string, string, number, number, number, Tone, string][] = [
  ['버전', '4비트', 0, 0, 4, 'gray', 'IPv4면 4, IPv6면 6이 들어가요'],
  ['헤더 길이', '4비트', 0, 4, 4, 'gray', '헤더가 어디까지인지 알려요. 보통 20바이트예요'],
  ['서비스 유형', '8비트', 0, 8, 8, 'gray', '먼저 처리해야 하는지 같은 품질 정보를 담아요'],
  ['전체 길이', '16비트', 0, 16, 16, 'gray', '헤더와 데이터를 합친 크기예요'],
  ['식별자', '16비트', 1, 0, 16, 'orange', '나뉜 조각들이 같은 패킷이었음을 알려요'],
  ['플래그', '3비트', 1, 16, 4, 'orange', '나눠도 되는지, 뒤에 조각이 더 있는지 알려요'],
  ['단편화 오프셋', '13비트', 1, 20, 12, 'orange', '이 조각이 원래 어느 자리였는지 알려요'],
  ['TTL', '8비트', 2, 0, 8, 'red', '라우터를 지날 때마다 1씩 줄고, 0이 되면 버려요'],
  ['프로토콜', '8비트', 2, 8, 8, 'green', '안에 든 것이 TCP(6)인지 UDP(17)인지 알려요'],
  ['헤더 체크섬', '16비트', 2, 16, 16, 'gray', '헤더가 망가지지 않았는지 검사해요'],
  ['송신지 IP 주소', '32비트', 3, 0, 32, 'blue', '처음 보낸 호스트의 IP 주소예요'],
  ['수신지 IP 주소', '32비트', 4, 0, 32, 'blue', '마지막에 받을 호스트의 IP 주소예요'],
]
const PIECES = fragment(4000, 1500)

export const ip: Lesson = {
  id: 'ip', part: '3장 네트워크 계층', book: '03-1', title: 'LAN을 넘어서는 네트워크 계층',
  summary: 'MAC 주소만으로는 왜 먼 곳에 갈 수 없는지, IP가 그 문제를 어떻게 푸는지 알아봐요.',
  steps: [
    {
      nav: 'LAN의 한계', title: 'MAC 주소만으로는 멀리 못 가요',
      body: <><p>2장에서 본 스위치는 LAN 안에서만 통해요. 다른 네트워크로 가려면 두 가지가 모자라요.</p><ul><li>어느 길로 가야 하는지 고를 수 없어요. 이 일을 <b>라우팅</b>이라고 해요.</li><li>MAC 주소에는 어느 네트워크에 있는지가 적혀 있지 않아요. 전 세계의 MAC 주소를 모두 외울 수도 없죠.</li></ul><p>이 두 문제를 <b>네트워크 계층</b>이 풀어요.</p></>,
      terms: [['네트워크 계층', '서로 다른 네트워크에 있는 호스트까지 데이터를 전달하는 층'], ['라우팅', '패킷이 갈 길을 정하는 일']],
      dur: 8,
      scene: (t) => {
        const second = t > 0.5, u = second ? lin(t, 0.55, 0.95) : lin(t, 0.05, 0.35)
        const pts = second ? [[110, 215], [320, 215], [530, 215]] : [[110, 215], [250, 215]]
        const [x, y] = along(pts, u)
        return <g><T x={320} y={36} bold size={17}>{second ? 'IP 주소가 있으면 찾아갈 수 있어요' : 'MAC 주소만 보면 LAN 밖은 알 수 없어요'}</T>
          {['우리 집 LAN', '먼 곳의 LAN'].map((n, i) => <g key={n}><rect x={20 + i * 390} y={80} width={210} height={270} rx={14} fill="var(--slab)" opacity={0.6} /><T x={125 + i * 390} y={104} bold>{n}</T></g>)}
          <Line x1={110} y1={215} x2={530} y2={215} width={4} /><Block x={64} y={186} w={92} h={58} tone="blue">A</Block><Block x={484} y={186} w={92} h={58} tone={t > 0.95 ? 'green' : 'blue'}>B</Block><Block x={270} y={186} w={100} h={58}>라우터</Block>
          {!second && t > 0.35 && <><Cross x={250} y={215} /><T x={320} y={286} bold tone="red">B가 어느 네트워크에 있지?</T></>}
          {(second ? t > 0.55 && t < 0.95 : t < 0.35) && <Block x={x - 34} y={y - 62} w={68} h={34} tone={second ? 'green' : 'orange'}>{second ? 'IP: B' : 'MAC: B'}</Block>}</g>
      },
    },
    {
      nav: 'IP와 MAC', title: 'IP 주소는 그대로, MAC 주소는 구간마다',
      body: <><p>택배로 치면 <b>IP 주소는 받는 집 주소</b>, <b>MAC 주소는 받는 사람</b>과 비슷해요. 먼저 집을 찾아가고, 그 안에서 사람을 찾아요.</p><p>패킷이 가는 동안 수신지 IP 주소는 B 그대로예요. 하지만 프레임의 수신지 MAC 주소는 구간마다 <b>바로 다음 장비</b>로 바뀌어요.</p></>,
      note: '공유기의 NAT를 지날 때는 IP 주소가 바뀌기도 해요. 03-2 뒷부분에서 배워요.',
      terms: [['IP 주소', '네트워크 계층에서 호스트를 찾아가는 데 쓰는 주소. 논리 주소라고도 한다.']],
      dur: 9,
      scene: (t) => {
        const leg = Math.min(2, Math.floor(t * 3)), u = lin(t * 3 - leg, 0.1, 0.9), x = hopX(leg) + 167 * u
        return <g><Path y={330} done={t > 0.96 ? 3 : -1} />
          <Block x={90} y={60} w={460} h={56} tone="blue" size={17}>수신지 IP 주소: B</Block><T x={320} y={136} size={14} tone="gray">끝까지 바뀌지 않아요</T>
          <Block x={90} y={164} w={460} h={56} tone="orange" size={17}>{`수신지 MAC 주소: ${HOPS[leg + 1]}`}</Block><T x={320} y={240} size={14} tone="gray">{`${leg + 1}번째 구간`}</T>
          <Block x={x - 20} y={272} w={40} h={26} tone="orange" size={13}>패킷</Block></g>
      },
    },
    {
      nav: 'IP 주소 형태', title: '숫자 네 개로 적는 32비트 주소',
      body: <><p>IPv4 주소는 <b>32비트</b>예요. 외우기 어려우니 8비트씩 넷으로 끊어 10진수로 적고 점으로 이어요. 8비트 한 덩어리를 <b>옥텟</b>이라고 해요.</p><p>8비트로 나타낼 수 있는 수는 0부터 255까지예요. 그래서 300.1.1.1 같은 주소는 없어요.</p></>,
      terms: [['옥텟', 'IP 주소에서 점으로 나뉜 8비트 한 덩어리'], ['IPv4', '32비트 주소를 쓰는 인터넷 프로토콜']],
      scene: () => <g><T x={320} y={50} bold size={17}>사람이 읽는 모양</T>{[192, 168, 0, 1].map((n, i) => <g key={i}><Block x={28 + i * 150} y={80} w={134} h={78} tone={(['orange', 'orange', 'orange', 'blue'] as const)[i]} mono size={30}>{n}</Block>{i < 3 && <T x={170 + i * 150} y={140} size={30} bold>.</T>}<Line x1={95 + i * 150} y1={166} x2={95 + i * 150} y2={232} arrow /><Block x={28 + i * 150} y={240} w={134} h={56} mono size={18}>{n.toString(2).padStart(8, '0')}</Block></g>)}<T x={320} y={336} bold size={17}>컴퓨터가 읽는 모양</T><T x={320} y={372} tone="gray">8비트 × 4 = 32비트</T></g>,
    },
    {
      nav: '단편화', title: '너무 크면 나눠서 보내요',
      body: <><p>IP가 하는 큰 일은 둘이에요. 하나는 <b>주소 지정</b>, 다른 하나는 <b>단편화</b>예요.</p><p>패킷이 링크의 <b>MTU</b>보다 크면 여러 조각으로 나눠 보내고, 받는 호스트가 다시 합쳐요. 4,000바이트 패킷은 MTU가 1,500바이트인 이더넷을 지날 때 세 조각이 돼요.</p></>,
      note: '헤더 20바이트도 MTU에 들어가요. 그래서 한 조각에 실을 수 있는 데이터는 1,480바이트예요.',
      terms: [['IP', '주소를 지정하고 필요하면 패킷을 나눠, 다른 네트워크까지 보내는 프로토콜'], ['단편화', 'MTU보다 큰 패킷을 여러 조각으로 나누는 일']],
      dur: 9,
      scene: (t) => <g><T x={320} y={32} bold>4,000바이트 패킷</T><Block x={60} y={50} w={48} h={50} tone="orange" size={13}>헤더</Block><Block x={110} y={50} w={470} h={50} tone="blue">데이터 3,980바이트</Block>
        {t > 0.2 && <><Line x1={320} y1={106} x2={320} y2={136} arrow /><T x={320} y={154} bold tone="red">MTU 1,500바이트에 맞게 나눠요</T></>}
        {PIECES.map((p, i) => t > 0.3 + i * 0.15 && <g key={i}><Block x={60} y={176 + i * 68} w={48} h={48} tone="orange" size={13}>헤더</Block><Block x={110} y={176 + i * 68} w={p.size * 0.158} h={48} tone="blue" size={14}>{`${p.size.toLocaleString('ko-KR')}바이트`}</Block><T x={370} y={190 + i * 68} anchor="start" size={14}>{`오프셋 ${p.offset} (${(p.offset * 8).toLocaleString('ko-KR')}바이트째)`}</T><T x={370} y={211 + i * 68} anchor="start" size={14} tone="gray">{p.more ? '뒤에 조각이 더 있음' : '마지막 조각'}</T></g>)}
        {t > 0.85 && <T x={320} y={410} bold tone="green">받는 호스트가 오프셋을 보고 다시 합쳐요</T>}</g>,
    },
    {
      nav: 'IPv4 패킷', title: 'IPv4 헤더 뜯어보기',
      body: <><p>한 줄이 32비트예요. 시간 막대를 움직여 한 칸씩 살펴보세요.</p><p>주황색 세 칸은 단편화에 쓰여요. <b>TTL</b>은 패킷의 남은 수명이에요. 길이 잘못되어 고리를 돌더라도 언젠가는 버려지게 해요. 2장의 이더넷 프레임에는 이런 수명이 없었죠.</p></>,
      note: 'TTL이 0이 되어 패킷을 버리면, 라우터는 보낸 호스트에게 ICMP 메시지로 알려 줘요.',
      terms: [['TTL', '패킷이 거칠 수 있는 남은 홉 수. 라우터를 지날 때마다 1씩 준다.'], ['식별자', '나뉜 조각들이 원래 같은 패킷이었음을 나타내는 번호'], ['단편화 오프셋', '조각이 원래 데이터의 어디에 있었는지 나타내는 값']],
      dur: 24,
      scene: (t) => {
        const k = Math.min(V4.length - 1, Math.floor(t * V4.length)), W = 580 / 32
        return <g>{V4.map(([n, , row, at, w, tone], i) => <Block key={n} x={30 + at * W} y={30 + row * 52} w={w * W - 3} h={48} tone={tone} size={w < 5 ? 12 : 14} opacity={i === k ? 1 : 0.45}>{n}</Block>)}
          <Block x={60} y={312} w={520} h={96} tone={V4[k][5]} /><T x={320} y={340} bold size={18}>{`${V4[k][0]} ${V4[k][1]}`}</T><T x={320} y={376}>{V4[k][6]}</T></g>
      },
    },
    {
      nav: 'IPv6', title: '주소가 모자라서 나온 IPv6',
      body: <><p>32비트로 만들 수 있는 주소는 약 43억 개예요. 사람보다 적으니 금세 모자라요.</p><p><b>IPv6</b>은 주소를 <b>128비트</b>로 늘렸어요. 16비트씩 여덟 묶음을 16진수로 적고 쌍점으로 이어요. 0만 이어지는 묶음은 한 번 <b>::</b>로 줄여 쓸 수 있어요.</p></>,
      note: 'IPv6 헤더는 40바이트로 늘 같고, 라우터는 중간에서 패킷을 나누지 않아요. TTL은 홉 제한이라는 이름으로 바뀌었어요.',
      terms: [['IPv6', '128비트 주소를 쓰는 인터넷 프로토콜'], ['홉 제한', 'IPv6에서 TTL과 같은 일을 하는 필드']],
      scene: () => <g><T x={30} y={40} anchor="start" bold>IPv4 32비트</T><rect x={30} y={58} width={145} height={36} fill="var(--orange)" /><T x={190} y={76} anchor="start">약 43억 개</T><T x={30} y={136} anchor="start" bold>IPv6 128비트</T><rect x={30} y={154} width={580} height={36} fill="var(--blue)" /><T x={320} y={212} tone="gray">약 3.4 × 10의 38제곱 개</T>
        {['2001', '0db8', '0000', '0000', '0000', '0000', '0000', '0001'].map((h, i) => <g key={i}><Block x={30 + i * 73} y={250} w={62} h={46} tone={i > 1 && i < 7 ? 'gray' : 'blue'} mono size={17}>{h}</Block>{i < 7 && <T x={97.5 + i * 73} y={273} bold>:</T>}</g>)}
        <Line x1={320} y1={302} x2={320} y2={338} arrow /><T x={320} y={368} mono size={26}>2001:db8::1</T><T x={320} y={404} size={14} tone="gray">묶음 앞의 0은 빼고, 이어지는 0 묶음은 ::로 줄여요</T></g>,
    },
    {
      nav: 'ARP', title: 'IP 주소로 MAC 주소를 알아내는 ARP',
      body: <><p>같은 LAN의 D에게 보내려는데 IP 주소만 알고 MAC 주소는 몰라요. 이때 <b>ARP</b>를 써요.</p><ul><li>&ldquo;이 IP 주소를 쓰는 분 누구세요?&rdquo; 하고 <b>브로드캐스트</b>로 물어요.</li><li>주인인 D만 자기 MAC 주소를 <b>유니캐스트</b>로 알려 줘요.</li><li>A는 답을 <b>ARP 테이블</b>에 적어 두고 한동안 다시 써요.</li></ul></>,
      note: 'ARP는 같은 네트워크 안에서만 통해요. 상대가 다른 네트워크에 있으면 라우터의 MAC 주소를 알아내서 라우터에게 보내요.',
      terms: [['ARP', '같은 네트워크에 있는 호스트의 IP 주소로 MAC 주소를 알아내는 프로토콜'], ['ARP 테이블', '알아낸 IP 주소와 MAC 주소를 짝지어 적어 둔 표']],
      dur: 11,
      scene: (t) => <g>{t < 0.5 ? <Star t={lin(t, 0, 0.44)} shot={{ src: 'A', dst: '*', out: ['B', 'C', 'D'] }} note="ARP 요청: 10.0.0.4 쓰는 분 누구세요?" /> : <Star t={lin(t, 0.5, 0.92)} shot={{ src: 'D', dst: 'A', out: ['A'] }} note="ARP 응답: 저예요. 제 MAC 주소를 알려 드릴게요" />}
        <T x={562} y={92} bold size={14}>A의 ARP 테이블</T><Block x={492} y={108} w={70} h={28} size={13}>IP</Block><Block x={562} y={108} w={66} h={28} size={13}>MAC</Block>{t > 0.92 ? <><Block x={492} y={140} w={70} h={28} tone="blue" size={13}>10.0.0.4</Block><Block x={562} y={140} w={66} h={28} tone="orange" size={13}>D의 주소</Block></> : <T x={560} y={156} size={14} tone="gray">비어 있음</T>}</g>,
    },
    {
      nav: '단편화 피하기', title: '처음부터 알맞은 크기로 보내요',
      body: <><p>조각이 많으면 헤더도 그만큼 늘고, 조각 하나만 잃어도 전체를 못 써요. 그래서 되도록 나누지 않는 편이 좋아요.</p><p>길 위의 MTU 가운데 가장 작은 값을 <b>경로 MTU</b>라고 해요. 이 값을 먼저 알아내서 그 크기로 보내는 방법이 <b>경로 MTU 발견</b>이에요. 요즘 호스트는 대부분 이렇게 해요.</p></>,
      terms: [['경로 MTU', '나누지 않고 끝까지 보낼 수 있는 가장 큰 크기'], ['경로 MTU 발견', '나누지 말라고 표시한 패킷을 보내 보며 경로 MTU를 알아내는 방법']],
      dur: 10,
      scene: (t) => {
        const fit = t > 0.55, x = fit ? hopX(0) + 501 * lin(t, 0.6, 0.95) : hopX(0) + 167 * lin(t, 0.05, 0.3), back = lin(t, 0.36, 0.55)
        return <g><T x={320} y={40} bold size={17}>{fit ? '1,400바이트로 보내면 한 번에 지나가요' : t < 0.32 ? '나누지 말라고 표시한 1,500바이트 패킷' : '너무 커서 못 지나간다고 알려 줘요'}</T><Path y={250} done={t > 0.95 ? 3 : -1} />
          {[1500, 1400, 1500].map((m, i) => <T key={i} x={hopX(i) + 84} y={300} size={14} bold={i === 1} tone={i === 1 ? 'red' : 'gray'}>{`MTU ${m.toLocaleString('ko-KR')}`}</T>)}
          {!fit && t < 0.36 && <Block x={x - 38} y={160} w={76} h={42} tone="orange">1,500</Block>}{t > 0.32 && !fit && <><Cross x={hopX(1) + 75} y={250} /><Block x={hopX(1) - 167 * back - 58} y={160} w={116} h={42} tone="red" size={14}>1,400까지만!</Block></>}
          {fit && t < 0.95 && <Block x={x - 36} y={162} w={72} h={38} tone="green">1,400</Block>}<T x={320} y={360} tone="gray">이 길의 경로 MTU는 가장 작은 값인 1,400바이트예요</T></g>
      },
    },
  ],
  quiz: [
    { q: '라우터를 여러 번 지나는 동안 구간마다 바뀌는 것은?', options: ['수신지 IP 주소', '프레임의 수신지 MAC 주소', '보내려는 데이터'], answer: 1, why: '프레임은 구간마다 새로 만들고, 수신지 MAC 주소는 바로 다음 장비를 가리켜요.' },
    { q: 'IPv4 헤더에서 패킷이 끝없이 도는 것을 막는 필드는?', options: ['식별자', '프로토콜', 'TTL'], answer: 2, why: '라우터를 지날 때마다 1씩 줄고, 0이 되면 버려요.' },
    { q: 'ARP 요청을 브로드캐스트로 보내는 이유는?', options: ['상대의 MAC 주소를 아직 몰라서', '더 빨라서', '다른 네트워크까지 가려고'], answer: 0, why: 'MAC 주소를 모르니 한 명을 콕 집어 보낼 수 없어요. 응답은 유니캐스트로 와요.' },
  ],
}
