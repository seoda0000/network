import { along, during, lin } from '../draw/anim'
import { Block, Ladder, Line, T } from '../draw/flat'
import type { Lesson } from './types'

const HOMES = [['우리 집', 100], ['옆집', 310]] as const

export const assign: Lesson = {
  id: 'assign', part: '3장 네트워크 계층', book: '03-2 뒷부분', title: 'IP 주소를 나눠 주는 법',
  summary: '집 안에서만 쓰는 주소와 밖에서 쓰는 주소, 그리고 주소를 자동으로 받는 과정을 살펴봐요.',
  steps: [
    {
      nav: '공인과 사설', title: '밖에서 쓰는 주소, 안에서 쓰는 주소',
      body: <><p><b>공인 IP 주소</b>는 전 세계에서 하나뿐이에요. 인터넷에서 통하는 주소라 통신사 같은 기관에서 받아야 해요.</p><p><b>사설 IP 주소</b>는 집이나 회사 안에서만 쓰는 주소예요. 마음대로 쓸 수 있고, 우리 집과 옆집이 같은 주소를 써도 괜찮아요. 주소가 모자라는 문제를 크게 덜어 줘요.</p></>,
      note: '사설 주소로 정해 둔 범위는 셋이에요. 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16',
      terms: [['공인 IP 주소', '인터넷에서 쓰는, 전 세계에서 하나뿐인 주소'], ['사설 IP 주소', '사설 네트워크 안에서만 쓰는 주소. 다른 네트워크와 겹쳐도 된다.']],
      scene: () => <g><Block x={210} y={24} w={220} h={56} size={18}>인터넷</Block>{HOMES.map(([n, y], k) => <g key={n} transform={`translate(${k * 320},${100 - y})`}><rect x={14} y={y + 90} width={292} height={196} rx={14} fill="var(--slab)" opacity={0.6} /><Line x1={160} y1={y + 62} x2={k ? 10 : 310} y2={y - 20} width={4} /><Block x={70} y={y + 58} w={180} h={62} tone="orange" sub={k ? '203.0.113.9' : '203.0.113.5'}>공유기</Block><Line x1={90} y1={y + 200} x2={140} y2={y + 124} /><Line x1={230} y1={y + 200} x2={180} y2={y + 124} />{['192.168.0.2', '192.168.0.3'].map((a, i) => <Block key={a} x={24 + i * 140} y={y + 180} w={132} h={56} tone="blue" sub={a}>{i ? '스마트폰' : '노트북'}</Block>)}<T x={160} y={y + 262} bold>{n}</T></g>)}<T x={320} y={416} size={14} tone="gray">주황은 공인 주소라 서로 달라요. 파랑은 사설 주소라 같아도 돼요.</T></g>,
    },
    {
      nav: 'NAT', title: '공유기가 주소를 바꿔 줘요',
      body: <><p>사설 주소로는 인터넷에서 답장을 받을 수 없어요. 그래서 공유기가 나가는 패킷의 송신지를 자기 <b>공인 주소로 바꿔</b> 보내요. 이것이 <b>NAT</b>예요.</p><p>답장이 오면 적어 둔 기록을 보고 원래의 사설 주소로 되돌려 전해 줘요. 덕분에 여러 기기가 공인 주소 하나로 인터넷을 써요.</p></>,
      note: '기기가 여러 대면 포트 번호까지 함께 적어 누구의 답장인지 구별해요. 4장에서 다시 만나요.',
      terms: [['NAT', '사설 IP 주소와 공인 IP 주소를 서로 바꿔 주는 기술']],
      dur: 12,
      scene: (t) => {
        const out = t < 0.5, inside = out ? t < 0.22 : t > 0.78
        const [x] = out ? along([[90, 0], [320, 0], [550, 0]], lin(t, 0.04, 0.44)) : along([[550, 0], [320, 0], [90, 0]], lin(t, 0.54, 0.96))
        const priv = '192.168.0.2', pub = '203.0.113.5', web = '198.51.100.7'
        return <g><Line x1={90} y1={330} x2={550} y2={330} width={5} /><Block x={30} y={300} w={120} h={60} tone="blue" sub={priv}>노트북</Block><Block x={256} y={300} w={128} h={60} tone="orange" sub={pub}>공유기</Block><Block x={490} y={300} w={126} h={60} tone="green" sub={web}>웹 서버</Block>
          <T x={320} y={40} bold size={17}>{out ? '나갈 때는 송신지를 바꿔요' : '돌아올 때는 수신지를 되돌려요'}</T>
          <Block x={150} y={76} w={340} h={52} tone={out ? (inside ? 'blue' : 'orange') : 'green'} size={17}>{`송신지 ${out ? (inside ? priv : pub) : web}`}</Block><Block x={150} y={134} w={340} h={52} tone={out ? 'green' : inside ? 'blue' : 'orange'} size={17}>{`수신지 ${out ? web : inside ? priv : pub}`}</Block>
          {(during(t, 0.04, 0.44) || during(t, 0.54, 0.96)) && <Block x={x - 28} y={244} w={56} h={36}>패킷</Block>}<T x={320} y={400} tone="gray">{`공유기의 기록: 안쪽 ${priv}, 바깥쪽 ${pub}`}</T></g>
      },
    },
    {
      nav: '정적 할당', title: '주소를 손으로 적어 넣기',
      body: <><p><b>정적 할당</b>은 사람이 직접 주소를 정해 넣는 방법이에요. 이렇게 정한 주소는 바꾸기 전까지 그대로예요. 프린터나 서버처럼 늘 같은 자리에 있어야 하는 장치에 알맞아요.</p><p>넣어야 하는 값은 보통 네 가지예요. 이 가운데 <b>게이트웨이</b>는 네트워크 밖으로 나가는 첫 번째 문이에요. 집에서는 공유기가 맡아요.</p></>,
      note: '주소가 겹치거나 게이트웨이를 잘못 적으면 인터넷이 안 돼요.',
      terms: [['정적 할당', '사람이 직접 IP 주소를 정하는 방법'], ['기본 게이트웨이', '네트워크 밖으로 나갈 때 처음 거치는 장비. 보통 라우터나 공유기'], ['DNS 서버', '도메인 네임에 해당하는 IP 주소를 알려 주는 서버. 5장에서 배운다.']],
      scene: () => <g>{([['IP 주소', '192.168.0.10', '내 주소', 'blue'], ['서브넷 마스크', '255.255.255.0', '어디까지가 우리 네트워크인지', 'orange'], ['게이트웨이', '192.168.0.1', '밖으로 나가는 문', 'green'], ['DNS 서버', '192.168.0.1', '이름을 주소로 바꿔 줄 곳', 'gray']] as const).map(([n, v, d, tone], i) => <g key={n}><Block x={40} y={30 + i * 96} w={170} h={64} tone={tone} size={17}>{n}</Block><T x={236} y={50 + i * 96} anchor="start" mono size={20}>{v}</T><T x={236} y={79 + i * 96} anchor="start" tone="gray">{d}</T></g>)}</g>,
    },
    {
      nav: 'DHCP', title: '주소를 자동으로 빌려주는 DHCP',
      body: <><p>카페 와이파이에 붙을 때마다 주소를 손으로 적지는 않죠. <b>DHCP</b> 서버가 자동으로 빌려주기 때문이에요. 집에서는 보통 공유기가 이 일도 해요.</p><p>찾고, 제안하고, 요청하고, 확인하는 네 단계를 거쳐요. 이렇게 받은 주소를 <b>동적 IP 주소</b>라고 해요.</p></>,
      note: '아직 주소가 없으니 Discover와 Request는 브로드캐스트로 보내요. 이때 송신지 주소는 0.0.0.0이에요.',
      terms: [['DHCP', '호스트에게 IP 주소를 자동으로 빌려주는 프로토콜'], ['동적 IP 주소', '자동으로 할당받아 바뀔 수 있는 주소']],
      dur: 11,
      scene: (t) => <Ladder t={t} left="호스트" right="DHCP 서버" msgs={[{ from: 'L', a: 0.03, b: 0.19, text: 'Discover' }, { from: 'R', a: 0.25, b: 0.41, text: 'Offer' }, { from: 'L', a: 0.48, b: 0.64, text: 'Request' }, { from: 'R', a: 0.7, b: 0.86, text: 'ACK' }]} notes={[{ side: 'L', at: 0.04, text: '서버 계세요?' }, { side: 'R', at: 0.24, text: '.23번 어때요?' }, { side: 'L', at: 0.47, text: '그걸로 할게요' }, { side: 'R', at: 0.69, text: '빌려드릴게요' }, { side: 'L', at: 0.88, text: '이제 .23번!', tone: 'green' }]} />,
    },
    {
      nav: '임대 갱신', title: '빌린 주소에는 기한이 있어요',
      body: <><p>DHCP로 받은 주소는 정해진 시간 동안만 쓸 수 있어요. 이 시간을 <b>임대 기간</b>이라고 해요. 손님이 떠나면 주소를 돌려받아 다른 손님에게 줄 수 있죠.</p><p>계속 쓰고 싶으면 기한이 끝나기 전에 연장해요. 보통 절반이 지났을 때 한 번 묻고, 안 되면 87.5%쯤에 다시 물어요.</p></>,
      terms: [['임대 기간', 'DHCP로 받은 주소를 쓸 수 있는 시간'], ['임대 갱신', '기한이 끝나기 전에 임대 기간을 연장하는 일']],
      dur: 8,
      scene: (t) => { const ok = t > 0.62, used = ok ? lin(t, 0.62, 1) * 0.35 : lin(t, 0, 0.5) * 0.5; return <g><T x={320} y={50} bold size={17}>{ok ? '연장해서 처음부터 다시 세요' : t > 0.5 ? '절반이 지나서 연장을 부탁해요' : '주소를 쓰는 중이에요'}</T><rect x={60} y={150} width={520} height={60} fill="var(--slab)" /><rect x={60} y={150} width={520 * used} height={60} style={{ fill: ok ? 'var(--green)' : 'var(--blue)' }} />{([[0.5, '50%'], [0.875, '87.5%']] as const).map(([v, n]) => <g key={n}><Line x1={60 + 520 * v} y1={132} x2={60 + 520 * v} y2={228} dashed tone="orange" /><T x={60 + 520 * v} y={246} bold>{n}</T></g>)}<T x={60} y={116} anchor="start">빌린 때</T><T x={580} y={116} anchor="end">끝나는 때</T>{t > 0.5 && <Block x={180} y={300} w={280} h={54} tone={ok ? 'green' : 'orange'}>{ok ? '서버: 좋아요' : '호스트: 더 써도 되나요?'}</Block>}</g> },
    },
    {
      nav: '예약 주소', title: '0.0.0.0과 127.0.0.1',
      body: <><p>따로 쓸 데를 정해 둔 주소도 있어요.</p><ul><li><b>127.0.0.1</b>은 <b>루프백 주소</b>예요. 나 자신을 가리켜서, 보낸 패킷이 밖으로 나가지 않고 돌아와요. localhost가 이 주소예요.</li><li><b>0.0.0.0</b>은 &ldquo;이 네트워크의 이 호스트&rdquo;예요. 아직 주소를 받지 못했을 때 송신지로 써요.</li></ul></>,
      note: '지금 보고 있는 이 사이트의 주소 localhost도 내 컴퓨터를 가리켜요. 라우팅 테이블의 0.0.0.0/0은 뜻이 달라서, 모든 주소를 나타내요.',
      terms: [['루프백 주소', '나 자신을 가리키는 주소. 127.0.0.0/8이며 주로 127.0.0.1을 쓴다.']],
      dur: 7,
      scene: (t) => { const [x, y] = along([[160, 190], [160, 290], [160, 190]], lin(t, 0.05, 0.95)); const v = lin(t, 0.05, 0.95); return <g><T x={160} y={40} mono size={22}>127.0.0.1</T><rect x={30} y={70} width={260} height={270} rx={14} fill="var(--slab)" opacity={0.6} /><Block x={90} y={100} w={140} h={52} tone="blue">내 프로그램</Block><Block x={90} y={270} w={140} h={48}>네트워크 기능</Block><Line x1={160} y1={154} x2={160} y2={268} /><Block x={x - 30} y={y - 17} w={60} h={34} tone="orange">패킷</Block><T x={160} y={372} tone="gray">컴퓨터 밖으로 나가지 않아요</T>
        <T x={480} y={40} mono size={22}>0.0.0.0</T><rect x={350} y={70} width={260} height={270} rx={14} fill="var(--slab)" opacity={0.6} /><Block x={410} y={100} w={140} h={52} tone="gray">새 컴퓨터</Block><T x={480} y={196} bold>{v < 0.5 ? '아직 주소가 없어요' : '주소 좀 주세요'}</T>{v >= 0.5 && <><Line x1={480} y1={216} x2={480} y2={264} arrow tone="orange" /><Block x={410} y={270} w={140} h={48} tone="orange">DHCP Discover</Block></>}<T x={480} y={372} tone="gray">주소를 받기 전에 써요</T></g> },
    },
  ],
  quiz: [
    { q: '다음 중 사설 IP 주소는?', options: ['8.8.8.8', '192.168.0.10', '203.0.113.5'], answer: 1, why: '192.168.0.0/16은 사설 주소로 정해 둔 범위예요.' },
    { q: '사설 주소를 쓰는 노트북이 웹 서버의 답장을 받을 수 있는 까닭은?', options: ['웹 서버가 사설 주소를 알아서', '공유기의 NAT가 주소를 바꿔 줘서', 'ARP가 답장을 전해 줘서'], answer: 1, why: '웹 서버는 공유기의 공인 주소로 답하고, 공유기가 원래 주소로 되돌려요.' },
    { q: 'DHCP의 네 단계를 순서대로 놓은 것은?', options: ['Request, Offer, Discover, ACK', 'Discover, Offer, Request, ACK', 'Offer, Discover, ACK, Request'], answer: 1, why: '찾고, 제안하고, 요청하고, 확인해요.' },
  ],
}
