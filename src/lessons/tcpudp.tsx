import { Block, Ladder, Line, T, type Tone } from '../draw/flat'
import type { Lesson } from './types'

type Field = [name: string, size: string, row: number, start: number, bits: number, tone: Tone, about: string]
const TCP: Field[] = [
  ['송신지 포트', '16비트', 0, 0, 16, 'blue', '보낸 프로그램의 포트 번호예요'],
  ['수신지 포트', '16비트', 0, 16, 16, 'blue', '받을 프로그램의 포트 번호예요'],
  ['순서 번호', '32비트', 1, 0, 32, 'orange', '이 세그먼트의 첫 바이트가 몇 번째인지 알려요'],
  ['확인 응답 번호', '32비트', 2, 0, 32, 'green', '다음에 받고 싶은 바이트의 번호예요'],
  ['오프셋', '4비트', 3, 0, 4, 'gray', '데이터 오프셋. 헤더가 어디까지인지 알려요'],
  ['예약', '4비트', 3, 4, 4, 'gray', '아직 쓰지 않고 비워 둔 자리예요'],
  ['제어 비트', '8비트', 3, 8, 8, 'brown', 'SYN, ACK, FIN처럼 이 세그먼트가 무슨 일을 하는지 알려요'],
  ['윈도우', '16비트', 3, 16, 16, 'green', '지금 더 받을 수 있는 바이트 수예요. 흐름 제어에 써요'],
  ['체크섬', '16비트', 4, 0, 16, 'gray', '가는 동안 망가지지 않았는지 검사해요'],
  ['긴급 포인터', '16비트', 4, 16, 16, 'gray', '급한 데이터가 어디까지인지 알려요. 거의 쓰지 않아요'],
]
const UDP: Field[] = [
  ['송신지 포트', '16비트', 0, 0, 16, 'blue', '보낸 프로그램의 포트 번호예요'],
  ['수신지 포트', '16비트', 0, 16, 16, 'blue', '받을 프로그램의 포트 번호예요'],
  ['길이', '16비트', 1, 0, 16, 'gray', '헤더와 데이터를 합친 바이트 수예요'],
  ['체크섬', '16비트', 1, 16, 16, 'gray', '가는 동안 망가지지 않았는지 검사해요'],
]
/** 한 줄이 32비트인 헤더. 시간이 흐르면 필드를 하나씩 짚는다. */
function Header({ t, fields, top }: { t: number; fields: Field[]; top: number }) {
  const on = Math.min(fields.length - 1, Math.floor(t * fields.length)), bit = 600 / 32
  return <g><T x={20} y={top - 18} anchor="start" size={14} tone="gray">0</T><T x={620} y={top - 18} anchor="end" size={14} tone="gray">32비트</T>
    {fields.map(([n, size, row, start, bits, tone], i) => <g key={n} opacity={i === on ? 1 : 0.5}><Block x={20 + start * bit + 1} y={top + row * 54} w={bits * bit - 2} h={50} tone={tone} size={bits < 5 ? 14 : 16} sub={size}>{n}</Block></g>)}
    <T x={320} y={378} bold size={18}>{fields[on][0]}</T><T x={320} y={410}>{fields[on][6]}</T></g>
}

export const tcpudp: Lesson = {
  id: 'tcpudp', part: '4장 전송 계층', book: '04-2', title: 'TCP와 UDP',
  summary: '꼼꼼한 TCP가 연결을 맺고 끊는 과정을 따라가고, 단순하고 빠른 UDP와 견줘 봐요.',
  steps: [
    {
      nav: 'TCP의 세 단계', title: '연결하고, 주고받고, 끊어요',
      body: <><p>TCP는 전화 통화와 비슷해요. &ldquo;여보세요&rdquo;로 상대를 확인하고, 이야기하고, &ldquo;끊을게&rdquo;로 마쳐요.</p><p>이렇게 데이터를 보내기 전에 연결부터 맺는 프로토콜을 <b>연결형 프로토콜</b>이라고 해요.</p></>,
      terms: [['연결형 프로토콜', '데이터를 보내기 전에 연결을 맺는 프로토콜. 대표는 TCP']],
      dur: 7,
      scene: (t) => <g>{([['1. 연결 수립', '쓰리 웨이 핸드셰이크', 'orange'], ['2. 데이터 송수신', '오류, 흐름, 혼잡 제어', 'blue'], ['3. 연결 종료', '포 웨이 핸드셰이크', 'brown']] as const).map(([n, s, tone], i) => <g key={n} opacity={t * 3 >= i ? 1 : 0.3}><Block x={150} y={36 + i * 132} w={340} h={84} tone={tone} size={20} sub={s}>{n}</Block>{i < 2 && <Line x1={320} y1={124 + i * 132} x2={320} y2={162 + i * 132} arrow />}</g>)}</g>,
    },
    {
      nav: 'MSS', title: '한 번에 실을 수 있는 크기',
      body: <><p>TCP는 데이터를 <b>세그먼트</b>로 잘라서 보내요. 세그먼트 하나에 실을 수 있는 가장 큰 데이터 크기가 <b>MSS</b>예요.</p><p>이더넷의 MTU는 1,500바이트예요. 여기서 IP 헤더 20바이트와 TCP 헤더 20바이트를 빼면 1,460바이트가 남아요.</p></>,
      note: 'MTU는 IP 헤더와 TCP 헤더까지 더한 크기이고, MSS는 헤더를 뺀 데이터만의 크기예요. 헤더에 옵션이 붙으면 실을 수 있는 데이터는 조금 더 줄어요.',
      terms: [['세그먼트', 'TCP가 주고받는 데이터의 단위'], ['MSS', 'Maximum Segment Size. 세그먼트 하나에 담을 수 있는 데이터의 최대 크기. TCP 헤더는 빼고 센다.']],
      scene: () => <g><T x={320} y={64} bold size={17}>MTU 1,500바이트</T><Line x1={30} y1={92} x2={610} y2={92} /><Line x1={30} y1={82} x2={30} y2={102} /><Line x1={610} y1={82} x2={610} y2={102} />
        <Block x={30} y={124} w={96} h={90} tone="green" sub="20바이트">IP 헤더</Block><Block x={128} y={124} w={96} h={90} tone="orange" sub="20바이트">TCP 헤더</Block><Block x={226} y={124} w={384} h={90} tone="blue" size={18} sub="1,460바이트">데이터</Block>
        <Line x1={226} y1={246} x2={610} y2={246} tone="blue" /><Line x1={226} y1={236} x2={226} y2={256} tone="blue" /><Line x1={610} y1={236} x2={610} y2={256} tone="blue" /><T x={418} y={276} bold size={17} tone="blue">MSS 1,460바이트</T>
        <T x={320} y={350} size={18}>1,500 − 20 − 20 = 1,460</T><T x={320} y={384} size={14} tone="gray">보기 쉽게 헤더를 실제 비율보다 크게 그렸어요</T></g>,
    },
    {
      nav: 'TCP 헤더', title: 'TCP 세그먼트의 머리말',
      body: <><p>세그먼트 앞에는 헤더가 붙어요. 기본 크기는 20바이트예요.</p><p>칸이 많지만 눈여겨볼 것은 넷이에요. <b>순서 번호</b>, <b>확인 응답 번호</b>, <b>제어 비트</b>, <b>윈도우</b>. TCP의 꼼꼼함은 모두 여기서 나와요.</p></>,
      note: '제어 비트를 플래그 비트라고도 해요. 옵션이 붙으면 헤더는 60바이트까지 길어져요.',
      terms: [['순서 번호(TCP)', '세그먼트에 든 첫 바이트에 붙은 번호'], ['확인 응답 번호', '다음에 받기를 기대하는 순서 번호'], ['윈도우 필드', '수신 호스트가 더 받을 수 있는 바이트 수를 적는 칸']],
      dur: 22, scene: (t) => <Header t={t} fields={TCP} top={60} />,
    },
    {
      nav: '제어 비트', title: '스위치처럼 켜고 끄는 여덟 비트',
      body: <><p><b>제어 비트</b>는 이 세그먼트가 무슨 일을 하는지 알려 줘요. 비트마다 뜻이 있고, 켜져 있으면 1이에요.</p><p>먼저 넷만 기억하면 돼요. 연결을 시작하는 <b>SYN</b>, 확인하는 <b>ACK</b>, 끝내는 <b>FIN</b>, 급히 끊는 <b>RST</b>예요.</p></>,
      note: '둘을 함께 켤 수도 있어요. SYN과 ACK를 켠 세그먼트를 SYN+ACK라고 적어요. CWR와 ECE는 04-3 뒷부분의 ECN에서 다시 나와요.',
      terms: [['SYN', 'Synchronize. 연결을 시작하려고 켜는 제어 비트'], ['FIN', 'Finish. 보낼 것이 끝나서 연결을 마치려고 켜는 제어 비트'], ['RST', 'Reset. 연결을 강제로 끊으려고 켜는 제어 비트']],
      scene: () => <g>{([['CWR', '혼잡 때문에 속도를 줄였어요', 'gray'], ['ECE', '길이 혼잡하대요', 'gray'], ['URG', '급한 데이터가 있어요', 'gray'], ['ACK', '잘 받았어요', 'green'], ['PSH', '모으지 말고 바로 앱에 주세요', 'gray'], ['RST', '연결을 강제로 끊어요', 'red'], ['SYN', '연결할까요?', 'orange'], ['FIN', '저는 다 보냈어요', 'brown']] as const).map(([n, d, tone], i) => <g key={n}><Block x={70} y={18 + i * 51} w={110} h={42} tone={tone} mono size={19}>{n}</Block><T x={204} y={39 + i * 51} anchor="start" size={16} bold={tone !== 'gray'}>{d}</T></g>)}</g>,
    },
    {
      nav: '번호 읽기', title: '바이트마다 번호가 있어요',
      body: <><p>TCP는 세그먼트가 아니라 <b>바이트마다</b> 번호를 매겨요. 순서 번호에는 그 세그먼트의 첫 바이트 번호를 적어요.</p><p>받는 쪽은 확인 응답 번호에 <b>다음에 받을 번호</b>를 적어요. 600은 &ldquo;599번까지 받았으니 600번부터 주세요&rdquo;라는 뜻이에요.</p></>,
      note: '첫 번호는 0이나 1이 아니라 매번 다르게 골라요. 이것을 초기 순서 번호(ISN)라고 해요. 그림에서는 데이터가 100번부터 시작한다고 했어요.',
      terms: [['초기 순서 번호', '연결을 맺을 때 처음 정하는 순서 번호. ISN(Initial Sequence Number)']],
      dur: 10,
      scene: (t) => <Ladder t={t} left="송신 호스트" right="수신 호스트" msgs={[{ from: 'L', a: 0.03, b: 0.17, text: '순서 100' }, { from: 'R', a: 0.21, b: 0.35, text: 'ACK 600' }, { from: 'L', a: 0.39, b: 0.53, text: '순서 600' }, { from: 'R', a: 0.57, b: 0.71, text: 'ACK 1100' }, { from: 'L', a: 0.75, b: 0.89, text: '순서 1100' }]} notes={[{ side: 'L', at: 0.04, text: '500바이트' }, { side: 'R', at: 0.19, text: '100~599 받음', tone: 'green' }, { side: 'L', at: 0.4, text: '500바이트' }, { side: 'R', at: 0.55, text: '600~1099 받음', tone: 'green' }, { side: 'L', at: 0.76, text: '500바이트' }, { side: 'R', at: 0.91, text: '1100~1599 받음', tone: 'green' }]} />,
    },
    {
      nav: '연결 수립', title: '세 번 오가며 연결해요',
      body: <><p>TCP의 연결은 세그먼트 세 개로 시작해요. 그래서 <b>쓰리 웨이 핸드셰이크</b>라고 해요.</p><ul><li><b>SYN</b>: 연결할까요? 제 번호는 100부터예요.</li><li><b>SYN+ACK</b>: 좋아요. 제 번호는 500부터예요.</li><li><b>ACK</b>: 네, 확인했어요.</li></ul><p>세 번이어야 양쪽 모두 상대가 내 말을 들었다는 것을 알아요.</p></>,
      note: '먼저 연결을 거는 쪽(보통 클라이언트)이 액티브 오픈, 기다리다 받는 쪽(보통 서버)이 패시브 오픈이에요. SYN도 번호를 하나 쓰기 때문에 확인 번호가 101이 돼요.',
      terms: [['쓰리 웨이 핸드셰이크', 'SYN, SYN+ACK, ACK 세 번으로 TCP 연결을 맺는 과정'], ['액티브 오픈과 패시브 오픈', '먼저 연결을 요청하는 동작과 요청을 기다렸다 받는 동작']],
      dur: 9,
      scene: (t) => <Ladder t={t} left="클라이언트" right="서버" msgs={[{ from: 'L', a: 0.06, b: 0.28, text: 'SYN', tone: 'orange' }, { from: 'R', a: 0.36, b: 0.58, text: 'SYN+ACK', tone: 'orange' }, { from: 'L', a: 0.66, b: 0.88, text: 'ACK', tone: 'green' }]} notes={[{ side: 'L', at: 0.07, text: '순서 100' }, { side: 'R', at: 0.34, text: '순서 500' }, { side: 'R', at: 0.4, text: '확인 101' }, { side: 'L', at: 0.64, text: '순서 101' }, { side: 'L', at: 0.7, text: '확인 501' }, { side: 'R', at: 0.91, text: '연결 완료!', tone: 'green' }]} />,
    },
    {
      nav: '연결 종료', title: '양쪽이 한 번씩 끝인사를 해요',
      body: <><p>끊을 때는 양쪽이 각자 <b>FIN</b>을 보내고 각자 <b>ACK</b>를 받아요. 네 번 오가서 <b>포 웨이 핸드셰이크</b>라고 해요.</p><p>B가 ACK와 FIN을 따로 보내는 까닭은 아직 보낼 데이터가 남았을 수 있어서예요. 남은 것을 다 보낸 뒤 FIN을 보내요.</p></>,
      note: 'B에게 남은 데이터가 없으면 ACK와 FIN을 한 세그먼트에 담아 세 번 만에 끝나기도 해요. 먼저 FIN을 보내는 쪽이 액티브 클로즈, 받는 쪽이 패시브 클로즈예요.',
      terms: [['포 웨이 핸드셰이크', 'FIN과 ACK를 양쪽이 주고받아 TCP 연결을 끝내는 과정'], ['액티브 클로즈와 패시브 클로즈', '먼저 연결을 끝내려는 동작과 그 요청을 받는 동작']],
      dur: 10,
      scene: (t) => <Ladder t={t} left="A" right="B" msgs={[{ from: 'L', a: 0.03, b: 0.19, text: 'FIN', tone: 'brown' }, { from: 'R', a: 0.23, b: 0.39, text: 'ACK' }, { from: 'R', a: 0.52, b: 0.68, text: 'FIN', tone: 'brown' }, { from: 'L', a: 0.72, b: 0.88, text: 'ACK', tone: 'green' }]} notes={[{ side: 'L', at: 0.04, text: '저는 다 보냈어요' }, { side: 'R', at: 0.22, text: '알겠어요' }, { side: 'R', at: 0.38, text: '남은 것 보내는 중', tone: 'orange' }, { side: 'R', at: 0.51, text: '저도 끝났어요' }, { side: 'L', at: 0.71, text: '알겠어요' }, { side: 'L', at: 0.86, text: '잠깐 기다림', tone: 'orange' }, { side: 'R', at: 0.9, text: '끝', tone: 'green' }]} />,
    },
    {
      nav: 'TCP 상태', title: '지금 어디쯤인지 나타내는 상태',
      body: <><p>TCP는 상대와의 관계를 <b>상태</b>로 기억해요. 그래서 <b>스테이트풀 프로토콜</b>이라고 해요.</p><ul><li><b>LISTEN</b>: 서버가 손님을 기다려요.</li><li><b>ESTABLISHED</b>: 연결이 되어 데이터를 주고받아요.</li><li><b>TIME-WAIT</b>: 먼저 끊은 쪽이 마지막 ACK를 보내고 잠시 기다려요.</li></ul></>,
      note: 'TIME-WAIT가 필요한 까닭은 마지막 ACK가 사라질 수 있어서예요. 상대가 FIN을 다시 보내면 ACK로 답해 줘야 해요. 명령 창에서 netstat을 실행하면 내 컴퓨터의 상태를 볼 수 있어요.',
      terms: [['스테이트풀 프로토콜', '통신하는 동안의 상태를 기억하는 프로토콜'], ['ESTABLISHED', '연결이 맺어져 데이터를 주고받는 상태'], ['TIME-WAIT', '마지막 ACK를 보낸 뒤 완전히 끝내기 전에 기다리는 상태']],
      dur: 15,
      scene: (t) => <Ladder t={t} left="클라이언트" right="서버" msgs={[{ from: 'L', a: 0.03, b: 0.11, text: 'SYN', tone: 'orange' }, { from: 'R', a: 0.14, b: 0.22, text: 'SYN+ACK', tone: 'orange' }, { from: 'L', a: 0.25, b: 0.33, text: 'ACK', tone: 'green' }, { from: 'L', a: 0.5, b: 0.58, text: 'FIN', tone: 'brown' }, { from: 'R', a: 0.61, b: 0.69, text: 'ACK' }, { from: 'R', a: 0.73, b: 0.81, text: 'FIN', tone: 'brown' }, { from: 'L', a: 0.84, b: 0.92, text: 'ACK', tone: 'green' }]} notes={[{ side: 'R', at: 0.02, text: 'LISTEN' }, { side: 'L', at: 0.04, text: 'SYN-SENT' }, { side: 'R', at: 0.12, text: 'SYN-RECEIVED' }, { side: 'L', at: 0.23, text: 'ESTABLISHED', tone: 'green' }, { side: 'R', at: 0.34, text: 'ESTABLISHED', tone: 'green' }, { side: 'L', at: 0.5, text: 'FIN-WAIT-1' }, { side: 'R', at: 0.59, text: 'CLOSE-WAIT' }, { side: 'L', at: 0.7, text: 'FIN-WAIT-2' }, { side: 'R', at: 0.73, text: 'LAST-ACK' }, { side: 'L', at: 0.83, text: 'TIME-WAIT', tone: 'orange' }, { side: 'R', at: 0.93, text: 'CLOSED' }, { side: 'L', at: 0.98, text: 'CLOSED' }]} />,
    },
    {
      nav: 'UDP', title: '꼭 필요한 것만 담은 UDP',
      body: <><p><b>UDP</b> 헤더는 칸이 넷뿐이고 크기는 8바이트예요. 순서 번호도, 확인 응답 번호도, 윈도우도 없어요.</p><p>연결도 재전송도 하지 않는 대신 준비 시간이 짧고 가벼워요. 조금 잃어버려도 제때 오는 것이 중요한 실시간 방송이나 통화에 알맞아요.</p></>,
      note: '상태를 기억하지 않아서 스테이트리스 프로토콜이라고도 해요. 꼼꼼함이 필요하면 UDP 위에 프로그램이 직접 만들기도 해요. HTTP/3가 쓰는 QUIC이 그래요.',
      terms: [['UDP 데이터그램', 'UDP가 주고받는 데이터의 단위. 헤더는 8바이트'], ['스테이트리스 프로토콜', '상태를 기억하지 않는 프로토콜']],
      dur: 10, scene: (t) => <Header t={t} fields={UDP} top={130} />,
    },
    {
      nav: '견줘 보기', title: 'TCP와 UDP, 무엇을 쓸까',
      body: <><p>TCP는 받았는지 확인하는 등기 우편, UDP는 넣어 두고 가는 전단지와 비슷해요.</p><p>글자 하나라도 빠지면 안 되는 웹 문서, 파일, 메일에는 TCP를 써요. 짧은 질문이나 실시간 영상에는 UDP를 자주 써요.</p></>,
      scene: () => <g>{(['', 'TCP', 'UDP'] as const).map((h, i) => i > 0 && <Block key={h} x={200 + (i - 1) * 212} y={24} w={204} h={50} tone={i === 1 ? 'orange' : 'blue'} size={20}>{h}</Block>)}
        {([['연결', '먼저 맺어요', '맺지 않아요'], ['사라지면', '다시 보내요', '그대로 둬요'], ['순서', '맞춰 줘요', '맞추지 않아요'], ['헤더', '20바이트부터', '8바이트'], ['쓰는 곳', '웹, 파일, 메일', 'DNS, 통화, 게임']] as const).map((r, k) => <g key={r[0]}><Line x1={20} y1={92 + k * 66} x2={620} y2={92 + k * 66} /><T x={100} y={126 + k * 66} bold size={17}>{r[0]}</T><T x={302} y={126 + k * 66} size={16}>{r[1]}</T><T x={514} y={126 + k * 66} size={16}>{r[2]}</T></g>)}</g>,
    },
  ],
  quiz: [
    { q: '연결을 맺을 때 오가는 순서로 맞는 것은?', options: ['SYN, SYN+ACK, ACK', 'SYN, ACK, FIN', 'ACK, SYN, SYN+ACK'], answer: 0, why: '걸고, 받아 주면서 되묻고, 확인해요.' },
    { q: '순서 번호 1000인 세그먼트에 데이터가 500바이트 들어 있어요. 잘 받았다면 확인 응답 번호는?', options: ['1000', '1001', '1500'], answer: 2, why: '1000~1499번을 받았으니 다음에 받을 1500번을 적어요.' },
    { q: 'TIME-WAIT 상태에서 기다리는 까닭은?', options: ['상대의 버퍼가 꽉 차서', '마지막 ACK가 사라졌을 때 다시 답하려고', '새 연결을 받으려고'], answer: 1, why: 'ACK가 사라지면 상대가 FIN을 다시 보내요. 그때 답해 줘야 해요.' },
    { q: 'UDP 헤더에 없는 것은?', options: ['수신지 포트', '체크섬', '순서 번호'], answer: 2, why: 'UDP는 순서를 맞추지 않으니 순서 번호가 없어요.' },
  ],
}
