import { AckLab } from '../labs/AckLab'
import { Block, Ladder, Line, T } from '../draw/flat'
import type { Lesson } from './types'

export const tcperror: Lesson = {
  id: 'tcperror', part: '4장 전송 계층', book: '04-3 앞부분', title: 'TCP의 오류 제어',
  summary: '사라진 세그먼트를 TCP가 어떻게 알아채고 다시 보내는지, 중복 ACK는 왜 생기는지 따라가 봐요.',
  steps: [
    {
      nav: '알아채는 법', title: '보내는 쪽은 사라진 줄 몰라요',
      body: <><p>세그먼트가 가다가 사라져도 아무도 알려 주지 않아요. 그래서 보내는 쪽은 두 가지 단서로 짐작해요.</p><ul><li><b>타임아웃</b>: 기다려도 ACK가 오지 않아요.</li><li><b>중복 ACK 세 번</b>: 같은 번호의 ACK가 자꾸 와요.</li></ul><p>둘 중 하나가 생기면 사라졌다고 보고 다시 보내요. 이것이 TCP의 <b>오류 제어</b>예요.</p></>,
      note: '체크섬이 틀린 세그먼트는 받는 쪽이 조용히 버려요. 보내는 쪽에서 보면 사라진 것과 똑같아요.',
      terms: [['오류 제어', '사라지거나 망가진 데이터를 알아채고 다시 보내는 일']],
      scene: () => <g><Block x={200} y={30} w={240} h={64} tone="red" size={18}>세그먼트가 사라짐</Block><Line x1={270} y1={100} x2={170} y2={158} arrow /><Line x1={370} y1={100} x2={470} y2={158} arrow />
        <Block x={40} y={166} w={260} h={84} tone="orange" size={18} sub="ACK가 아예 안 와요">타임아웃</Block><Block x={340} y={166} w={260} h={84} tone="orange" size={18} sub="같은 ACK가 자꾸 와요">중복 ACK 세 번</Block>
        <Line x1={170} y1={256} x2={170} y2={306} arrow /><Line x1={470} y1={256} x2={470} y2={306} arrow /><Block x={40} y={314} w={260} h={70} tone="blue" size={17}>시간이 다 되면 재전송</Block><Block x={340} y={314} w={260} h={70} tone="green" size={17}>기다리지 않고 빠른 재전송</Block></g>,
    },
    {
      nav: '타임아웃', title: '답이 없으면 시간이 끝날 때 다시',
      body: <><p>TCP는 세그먼트를 보낼 때 <b>재전송 타이머</b>를 켜요. 정해 둔 시간(<b>RTO</b>)이 지나도록 ACK가 없으면 다시 보내요.</p><p>RTO는 보통 답이 오는 데 걸리는 시간(<b>RTT</b>)보다 조금 길게 잡아요. 너무 짧으면 멀쩡한 것을 또 보내고, 너무 길면 오래 멈춰 있어요.</p></>,
      note: '네트워크 사정은 계속 바뀌어요. 그래서 TCP는 RTT를 꾸준히 재면서 RTO를 고쳐요.',
      terms: [['RTT', 'Round Trip Time. 보낸 뒤 답이 올 때까지 걸리는 왕복 시간'], ['RTO', 'Retransmission Timeout. ACK를 기다리는 최대 시간. 지나면 다시 보낸다.'], ['재전송 타이머', '세그먼트를 보낼 때 켜고, 끝나면 다시 보내게 하는 타이머']],
      dur: 9,
      scene: (t) => <Ladder t={t} left="송신 호스트" right="수신 호스트" timers={[{ a: 0.03, b: 0.52, text: 'RTO' }]} msgs={[{ from: 'L', a: 0.03, b: 0.2, text: '1~100', lost: true }, { from: 'L', a: 0.54, b: 0.7, text: '1~100 다시', tone: 'orange' }, { from: 'R', a: 0.75, b: 0.91, text: 'ACK 101' }]} notes={[{ side: 'R', at: 0.24, text: '아무것도 안 옴' }, { side: 'L', at: 0.55, text: '시간 초과', tone: 'red' }, { side: 'R', at: 0.72, text: '잘 받음', tone: 'green' }]} />,
    },
    {
      nav: 'ACK의 뜻', title: 'ACK는 “다음엔 이걸 주세요”예요',
      body: <><p>중복 ACK를 이해하려면 ACK의 뜻부터 알아야 해요. ACK 201은 &ldquo;201번을 받았다&rdquo;가 아니라 &ldquo;<b>200번까지 빠짐없이 받았으니 201번을 주세요</b>&rdquo;예요.</p><p>모두 순서대로 오면 ACK 번호가 101, 201, 301로 계속 커져요.</p></>,
      note: '앞에서부터 이어진 데까지만 알리는 방식이라 누적 ACK라고 해요. 그림의 세그먼트에는 100바이트씩 들어 있어요.',
      terms: [['누적 확인 응답', '빈틈없이 이어서 받은 마지막 바이트의 다음 번호를 알리는 방식']],
      dur: 9,
      scene: (t) => <Ladder t={t} left="송신 호스트" right="수신 호스트" msgs={[{ from: 'L', a: 0.03, b: 0.16, text: '1~100' }, { from: 'R', a: 0.19, b: 0.32, text: 'ACK 101' }, { from: 'L', a: 0.35, b: 0.48, text: '101~200' }, { from: 'R', a: 0.51, b: 0.64, text: 'ACK 201' }, { from: 'L', a: 0.67, b: 0.8, text: '201~300' }, { from: 'R', a: 0.83, b: 0.96, text: 'ACK 301' }]} notes={[{ side: 'R', at: 0.19, text: '101번 주세요' }, { side: 'R', at: 0.51, text: '201번 주세요' }, { side: 'R', at: 0.83, text: '301번 주세요' }]} />,
    },
    {
      nav: '중복 ACK', title: '빈칸이 있으면 같은 말을 되풀이해요',
      body: <><p>이제 101번 세그먼트가 사라졌어요. 뒤이어 201번이 도착해도 받는 쪽은 <b>아직 101번이 필요해요</b>. 그래서 또 ACK 101을 보내요.</p><p>301번, 401번이 와도 마찬가지예요. <b>뒤의 세그먼트가 도착할 때마다</b> 같은 ACK가 하나씩 더 나가요. 이것이 <b>중복 ACK</b>예요.</p></>,
      note: '중복 ACK는 고장이 아니에요. “뒤의 것은 오는데 101번만 비었어요”라는 유용한 신호예요. 먼저 온 201번부터의 데이터는 보통 버리지 않고 보관해요.',
      terms: [['중복 ACK', '빈 번호가 채워지지 않아 같은 확인 응답 번호를 되풀이해 보내는 ACK']],
      dur: 13,
      scene: (t) => <Ladder t={t} left="송신 호스트" right="수신 호스트" msgs={[{ from: 'L', a: 0.02, b: 0.2, text: '1~100' }, { from: 'L', a: 0.14, b: 0.32, text: '101~200', lost: true }, { from: 'L', a: 0.26, b: 0.44, text: '201~300' }, { from: 'L', a: 0.38, b: 0.56, text: '301~400' }, { from: 'L', a: 0.5, b: 0.68, text: '401~500' }, { from: 'R', a: 0.22, b: 0.4, text: 'ACK 101' }, { from: 'R', a: 0.46, b: 0.64, text: 'ACK 101', tone: 'red' }, { from: 'R', a: 0.58, b: 0.76, text: 'ACK 101', tone: 'red' }, { from: 'R', a: 0.7, b: 0.88, text: 'ACK 101', tone: 'red' }]} notes={[{ side: 'R', at: 0.21, text: '101번 주세요' }, { side: 'R', at: 0.32, text: '101번이 안 옴', tone: 'red' }, { side: 'R', at: 0.45, text: '101번 주세요' }, { side: 'R', at: 0.57, text: '101번 달라니까요' }, { side: 'R', at: 0.69, text: '아직 101번이요' }, { side: 'L', at: 0.65, text: '중복 1', tone: 'red' }, { side: 'L', at: 0.77, text: '중복 2', tone: 'red' }, { side: 'L', at: 0.89, text: '중복 3', tone: 'red' }]} />,
    },
    {
      nav: '왜 세 번', title: '한 번으로는 아직 몰라요',
      body: <><p>중복 ACK가 한 번 왔다고 꼭 사라진 것은 아니에요. 그림처럼 101번이 <b>조금 늦게</b> 왔을 뿐일 수도 있어요. 패킷은 저마다 다른 길로 갈 수 있으니까요.</p><p>순서만 바뀐 것이라면 곧 빈칸이 채워지고 ACK 번호가 다시 커져요. 그래서 성급하게 다시 보내지 않고 <b>세 번</b>까지 지켜봐요.</p></>,
      note: '처음 온 ACK 101은 정상적인 답이라 세지 않아요. 그 뒤에 똑같은 것이 세 번 더 와야 해요. 그러니 같은 ACK를 모두 네 번 받는 셈이에요.',
      dur: 10,
      scene: (t) => <Ladder t={t} left="송신 호스트" right="수신 호스트" msgs={[{ from: 'L', a: 0.02, b: 0.18, text: '1~100' }, { from: 'L', a: 0.14, b: 0.56, text: '101~200', tone: 'orange' }, { from: 'L', a: 0.28, b: 0.42, text: '201~300' }, { from: 'R', a: 0.2, b: 0.36, text: 'ACK 101' }, { from: 'R', a: 0.46, b: 0.62, text: 'ACK 101', tone: 'red' }, { from: 'R', a: 0.62, b: 0.78, text: 'ACK 301' }]} notes={[{ side: 'R', at: 0.2, text: '101번 주세요' }, { side: 'R', at: 0.43, text: '201번이 먼저 옴' }, { side: 'R', at: 0.57, text: '101번이 늦게 옴', tone: 'orange' }, { side: 'L', at: 0.62, text: '중복 1', tone: 'red' }, { side: 'L', at: 0.79, text: '사라진 게 아니었네', tone: 'green' }]} />,
    },
    {
      nav: '빠른 재전송', title: '세 번 모이면 바로 다시 보내요',
      body: <><p>같은 ACK가 세 번이나 더 왔다면 정말 사라졌을 가능성이 커요. TCP는 타이머가 끝나기를 기다리지 않고 <b>바로</b> 그 세그먼트를 다시 보내요. 이것이 <b>빠른 재전송</b>이에요.</p><p>빈칸이 채워지는 순간 보관해 둔 것까지 이어져서, ACK가 단숨에 501로 넘어가요.</p></>,
      note: '뒤에 보낸 세그먼트가 적으면 중복 ACK가 세 번 모이지 않아요. 그럴 때는 타임아웃을 기다려야 해요.',
      terms: [['빠른 재전송', '중복 ACK를 세 번 받으면 타이머가 끝나기 전에 바로 다시 보내는 방법. Fast Retransmit']],
      dur: 13,
      scene: (t) => <Ladder t={t} left="송신 호스트" right="수신 호스트" msgs={[{ from: 'L', a: 0.01, b: 0.12, text: '1~100' }, { from: 'L', a: 0.11, b: 0.22, text: '101~200', lost: true }, { from: 'L', a: 0.21, b: 0.32, text: '201~300' }, { from: 'L', a: 0.31, b: 0.42, text: '301~400' }, { from: 'L', a: 0.41, b: 0.52, text: '401~500' }, { from: 'R', a: 0.13, b: 0.24, text: 'ACK 101' }, { from: 'R', a: 0.33, b: 0.44, text: 'ACK 101', tone: 'red' }, { from: 'R', a: 0.43, b: 0.54, text: 'ACK 101', tone: 'red' }, { from: 'R', a: 0.53, b: 0.64, text: 'ACK 101', tone: 'red' }, { from: 'L', a: 0.67, b: 0.79, text: '101~200', tone: 'orange' }, { from: 'R', a: 0.82, b: 0.94, text: 'ACK 501' }]} notes={[{ side: 'L', at: 0.44, text: '중복 1', tone: 'red' }, { side: 'L', at: 0.54, text: '중복 2', tone: 'red' }, { side: 'L', at: 0.64, text: '중복 3', tone: 'red' }, { side: 'L', at: 0.71, text: '바로 다시!', tone: 'orange' }, { side: 'R', at: 0.8, text: '빈칸이 채워짐', tone: 'green' }, { side: 'R', at: 0.86, text: '501번 주세요', tone: 'green' }]} />,
    },
    { nav: '직접 해 보기', title: '세그먼트를 잃어버려 보세요', body: <><p>어떤 세그먼트가 사라지느냐에 따라 중복 ACK 개수가 달라져요.</p><p>도전: 마지막 501~600번만 잃어버리면 중복 ACK가 몇 번 올까요? 빠른 재전송을 할 수 있을까요?</p></>, lab: AckLab },
    {
      nav: 'ARQ 세 가지', title: '다시 보내는 방식은 셋이에요',
      body: <><p>확인 응답과 타이머로 다시 보내는 방식을 통틀어 <b>ARQ</b>라고 해요.</p><ul><li><b>정지-대기</b>: 하나 보내고 답을 기다려요.</li><li><b>Go-Back-N</b>: 이어서 보내고, 사라지면 거기부터 모두 다시 보내요.</li><li><b>선택적 반복</b>: 이어서 보내고, 사라진 것만 다시 보내요.</li></ul><p>답을 기다리지 않고 이어서 보내는 것을 <b>파이프라이닝</b>이라고 해요.</p><p><a href="#/arq/1">움직이는 그림으로 하나씩 보기</a></p></>,
      note: '요즘 TCP는 누적 ACK를 쓰면서도, SACK이라는 옵션으로 먼저 받은 구간을 알려 줘서 사라진 것만 다시 보낼 때가 많아요.',
      terms: [['SACK', 'Selective Acknowledgment. 띄엄띄엄 받은 구간까지 알려 주는 TCP 옵션']],
      scene: () => <g>{([['정지-대기', [1, 1, 0, 0, 0], '하나씩만 보내서 느려요', 'blue'], ['Go-Back-N', [1, 2, 2, 2, 2], '2번부터 모두 다시', 'orange'], ['선택적 반복', [1, 2, 1, 1, 1], '2번만 다시', 'green']] as const).map(([n, cells, d, tone], k) => <g key={n}><Block x={20} y={44 + k * 122} w={142} h={62} tone={tone} size={17}>{n}</Block>{cells.map((c, i) => <Block key={i} x={184 + i * 50} y={51 + k * 122} w={44} h={48} tone={c === 2 ? 'orange' : c === 1 ? 'green' : 'gray'} size={18}>{i + 1}</Block>)}<T x={448} y={75 + k * 122} anchor="start">{d}</T></g>)}{([['잘 받음', 'green'], ['다시 보냄', 'orange'], ['아직 못 보냄', 'gray']] as const).map(([n, tone], i) => <g key={n}><Block x={120 + i * 150} y={400} w={22} h={22} tone={tone} /><T x={150 + i * 150} y={411} anchor="start">{n}</T></g>)}</g>,
    },
  ],
  quiz: [
    { q: 'ACK 301의 뜻은?', options: ['301번 바이트를 받았다', '300번까지 받았으니 301번을 달라', '세그먼트 301개를 받았다'], answer: 1, why: '확인 응답 번호는 다음에 받고 싶은 번호예요.' },
    { q: '중복 ACK가 생기는 까닭은?', options: ['앞의 번호가 비었는데 뒤의 세그먼트가 도착해서', '받는 쪽이 실수로 여러 번 보내서', '연결이 끊겨서'], answer: 0, why: '빈칸이 채워질 때까지 같은 번호를 계속 요청해요.' },
    { q: '1~100번을 받은 뒤 101번이 사라지고 201, 301, 401번이 도착했어요. ACK 101은 모두 몇 번 갈까요?', options: ['1번', '3번', '4번'], answer: 2, why: '1~100번에 대한 정상 ACK 한 번에 중복 ACK 세 번을 더해 네 번이에요.' },
    { q: '빠른 재전송이 타임아웃보다 빠른 까닭은?', options: ['세그먼트가 작아서', '타이머가 끝나기를 기다리지 않아서', 'ACK를 받지 않아서'], answer: 1, why: '중복 ACK 세 번을 신호로 삼아 바로 다시 보내요.' },
  ],
}
