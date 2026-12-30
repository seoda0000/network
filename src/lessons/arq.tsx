import { Block, Ladder, Line, T } from '../draw/flat'
import type { Lesson } from './types'

export const arq: Lesson = {
  id: 'arq', part: '심화', title: '흐름 제어와 재전송',
  summary: '프레임이 사라지거나 너무 빨리 오면 어떻게 할까요? 확인 응답으로 풀어요. TCP가 이 방법을 어떻게 쓰는지는 4장에 있어요.',
  steps: [
    {
      nav: '정지 대기', title: '하나 보내고 답을 기다려요',
      body: <><p><b>정지 대기</b> 방식은 프레임을 하나 보내고 잘 받았다는 답이 올 때까지 멈춰요. 이 답을 <b>ACK</b>라고 해요.</p><p>받는 쪽이 준비되면 ACK를 보내니, 받는 쪽이 감당하지 못할 만큼 쏟아지는 일도 막아요. 이것이 <b>흐름 제어</b>예요.</p></>,
      note: '그림은 위에서 아래로 시간이 흘러요. 선이 비스듬한 것은 건너가는 데 시간이 걸리기 때문이에요.',
      terms: [['ACK', '프레임을 잘 받았다고 알리는 확인 응답'], ['흐름 제어', '받는 쪽이 처리할 수 있는 만큼만 보내도록 조절하는 일'], ['정지 대기', '프레임 하나를 보내고 ACK를 받은 뒤 다음 것을 보내는 방식']],
      dur: 8, scene: (t) => <Ladder t={t} msgs={[{ from: 'L', a: 0.03, b: 0.2, text: '프레임 0' }, { from: 'R', a: 0.24, b: 0.41, text: 'ACK' }, { from: 'L', a: 0.45, b: 0.62, text: '프레임 1' }, { from: 'R', a: 0.66, b: 0.83, text: 'ACK' }]} notes={[{ side: 'L', at: 0.24, text: '기다리는 중' }, { side: 'R', at: 0.22, text: '잘 받음', tone: 'green' }, { side: 'R', at: 0.64, text: '잘 받음', tone: 'green' }]} />,
    },
    {
      nav: '타이머', title: '답이 없으면 다시 보내요',
      body: <><p>프레임이 가다가 사라지면 받는 쪽은 온 줄도 몰라요. 답이 영영 오지 않겠죠.</p><p>그래서 보내는 쪽은 보낼 때 <b>타이머</b>를 켜요. 시간이 다 되도록 ACK가 없으면 같은 프레임을 다시 보내요. 이렇게 자동으로 다시 보내는 방식을 <b>ARQ</b>라고 해요.</p></>,
      terms: [['ARQ', '확인 응답과 타이머로 자동 재전송을 하는 오류 제어 방식'], ['타임아웃', '정해 둔 시간 안에 응답이 오지 않는 일']],
      dur: 8, scene: (t) => <Ladder t={t} timers={[{ a: 0.03, b: 0.48, text: '타이머' }]} msgs={[{ from: 'L', a: 0.03, b: 0.22, text: '프레임 0', lost: true }, { from: 'L', a: 0.5, b: 0.68, text: '프레임 0 다시' }, { from: 'R', a: 0.72, b: 0.9, text: 'ACK' }]} notes={[{ side: 'R', at: 0.25, text: '아무것도 안 옴' }, { side: 'L', at: 0.51, text: '시간 초과', tone: 'red' }, { side: 'R', at: 0.7, text: '잘 받음', tone: 'green' }]} />,
    },
    {
      nav: '순서 번호', title: '번호가 있어야 중복을 알아요',
      body: <><p>이번에는 프레임이 아니라 <b>ACK가 사라졌어요</b>. 보내는 쪽은 이유를 모르니 같은 프레임을 다시 보내요.</p><p>번호가 없으면 받는 쪽은 새 데이터로 착각해 두 번 받아들여요. <b>순서 번호</b>가 있으면 0번을 이미 받았다는 걸 알고, 버린 뒤 ACK만 다시 보내요.</p></>,
      note: '정지 대기에서는 한 번에 하나만 오가니 번호는 0과 1만 있으면 충분해요.',
      terms: [['순서 번호', '프레임마다 붙여 순서와 중복을 알아내는 번호']],
      dur: 9, scene: (t) => <Ladder t={t} timers={[{ a: 0.03, b: 0.48, text: '타이머' }]} msgs={[{ from: 'L', a: 0.03, b: 0.18, text: '프레임 0' }, { from: 'R', a: 0.21, b: 0.36, text: 'ACK', lost: true }, { from: 'L', a: 0.5, b: 0.66, text: '프레임 0 다시' }, { from: 'R', a: 0.71, b: 0.87, text: 'ACK' }]} notes={[{ side: 'R', at: 0.19, text: '0번 받음', tone: 'green' }, { side: 'L', at: 0.51, text: '시간 초과', tone: 'red' }, { side: 'R', at: 0.68, text: '또 0번? 버림', tone: 'red' }]} />,
    },
    {
      nav: '슬라이딩 윈도우', title: '기다리는 동안 더 보내요',
      body: <><p>정지 대기는 링크가 길수록 노는 시간이 많아요. 그래서 ACK를 기다리지 않고 <b>여러 개를 이어서</b> 보내요.</p><p>답 없이 보낼 수 있는 개수가 <b>윈도우 크기</b>예요. ACK가 오면 창이 한 칸씩 옆으로 미끄러져 다음 프레임을 보낼 수 있어요.</p></>,
      terms: [['슬라이딩 윈도우', 'ACK 없이 보낼 수 있는 프레임의 범위를 창처럼 옮기는 방식'], ['파이프라이닝', '앞의 응답을 기다리지 않고 이어서 보내는 일']],
      dur: 9,
      scene: (t) => {
        const acked = Math.max(0, Math.min(5, Math.floor((t - 0.3) * 8))), sent = Math.min(9, acked + Math.min(4, Math.floor(t * 16)))
        return <g><T x={320} y={60} size={17} bold>윈도우 크기 4</T>{Array.from({ length: 9 }, (_, i) => <Block key={i} x={52 + i * 60} y={160} w={52} h={62} size={20} tone={i < acked ? 'green' : i < sent ? 'blue' : 'gray'}>{i}</Block>)}
          <rect x={46 + acked * 60} y={148} width={244} height={86} fill="none" stroke="var(--orange)" strokeWidth={5} rx={5} /><T x={168 + acked * 60} y={256} bold tone="orange">지금 보낼 수 있는 범위</T>
          {([['ACK 받음', 'green'], ['보내고 기다리는 중', 'blue'], ['아직 안 보냄', 'gray']] as const).map(([n, c], i) => <g key={n}><Block x={64 + i * 190} y={326} w={24} h={24} tone={c} /><T x={96 + i * 190} y={338} anchor="start">{n}</T></g>)}</g>
      },
    },
    {
      nav: 'Go-Back-N', title: '망가진 곳부터 모두 다시',
      body: <><p>이어서 보내다가 1번이 사라졌어요. <b>Go-Back-N</b>에서 받는 쪽은 순서대로만 받아요. 1번을 기다리니 멀쩡히 온 2번과 3번도 버려요.</p><p>보내는 쪽은 타이머가 끝나면 <b>1번부터 모두</b> 다시 보내요. 받는 쪽은 간단하지만 낭비가 있어요.</p></>,
      note: '여기서 ACK 1은 “다음에는 1번을 주세요”라는 뜻이에요. 0번까지는 다 받았다는 말도 되죠.',
      terms: [['Go-Back-N', '오류가 난 프레임부터 뒤의 것을 모두 다시 보내는 ARQ'], ['누적 ACK', '그 번호 앞까지 모두 받았다고 한 번에 알리는 응답']],
      dur: 11, scene: (t) => <Ladder t={t} timers={[{ a: 0.12, b: 0.55, text: '1번 타이머' }]} msgs={[{ from: 'L', a: 0.02, b: 0.14, text: '0' }, { from: 'L', a: 0.12, b: 0.24, text: '1', lost: true }, { from: 'L', a: 0.22, b: 0.34, text: '2' }, { from: 'L', a: 0.32, b: 0.44, text: '3' }, { from: 'R', a: 0.15, b: 0.27, text: 'ACK 1' }, { from: 'L', a: 0.57, b: 0.69, text: '1', tone: 'orange' }, { from: 'L', a: 0.67, b: 0.79, text: '2', tone: 'orange' }, { from: 'L', a: 0.77, b: 0.89, text: '3', tone: 'orange' }]} notes={[{ side: 'R', at: 0.14, text: '0 받음', tone: 'green' }, { side: 'R', at: 0.34, text: '2 버림', tone: 'red' }, { side: 'R', at: 0.44, text: '3 버림', tone: 'red' }, { side: 'L', at: 0.6, text: '1부터 다시', tone: 'orange' }, { side: 'R', at: 0.69, text: '1 받음', tone: 'green' }, { side: 'R', at: 0.79, text: '2 받음', tone: 'green' }, { side: 'R', at: 0.89, text: '3 받음', tone: 'green' }]} />,
    },
    {
      nav: '선택적 반복', title: '없어진 것만 다시',
      body: <><p><b>선택적 반복</b>에서 받는 쪽은 순서가 어긋난 2번과 3번을 버리지 않고 보관해요. 보내는 쪽은 <b>1번만</b> 다시 보내면 돼요.</p><p>낭비가 적은 대신, 받는 쪽에 보관할 공간이 필요하고 처리가 복잡해요.</p></>,
      note: '이 그림의 ACK 2는 “2번을 받았어요”라는 뜻이에요. 앞의 Go-Back-N과 의미가 달라요.',
      terms: [['선택적 반복', '없어진 프레임만 골라 다시 보내는 ARQ. Selective Repeat']],
      dur: 11, scene: (t) => <Ladder t={t} timers={[{ a: 0.12, b: 0.6, text: '1번 타이머' }]} msgs={[{ from: 'L', a: 0.02, b: 0.14, text: '0' }, { from: 'L', a: 0.12, b: 0.24, text: '1', lost: true }, { from: 'L', a: 0.22, b: 0.34, text: '2' }, { from: 'L', a: 0.32, b: 0.44, text: '3' }, { from: 'R', a: 0.15, b: 0.27, text: 'ACK 0' }, { from: 'R', a: 0.35, b: 0.47, text: 'ACK 2' }, { from: 'R', a: 0.45, b: 0.57, text: 'ACK 3' }, { from: 'L', a: 0.62, b: 0.74, text: '1', tone: 'orange' }, { from: 'R', a: 0.78, b: 0.9, text: 'ACK 1' }]} notes={[{ side: 'R', at: 0.14, text: '0 받음', tone: 'green' }, { side: 'R', at: 0.34, text: '2 보관', tone: 'orange' }, { side: 'R', at: 0.44, text: '3 보관', tone: 'orange' }, { side: 'L', at: 0.65, text: '1만 다시', tone: 'orange' }, { side: 'R', at: 0.75, text: '1, 2, 3 완성', tone: 'green' }]} />,
    },
    {
      nav: '견줘 보기', title: '세 방식을 견줘 보면',
      body: <><p>오류가 드물면 Go-Back-N도 충분히 빨라요. 오류가 잦거나 다시 보내는 값이 비싸면 선택적 반복이 나아요.</p><p>요즘 이더넷은 오류가 드물어서 재전송을 아예 하지 않아요. 대신 오류가 잦은 와이파이는 프레임마다 ACK를 주고받아요.</p></>,
      scene: () => <g>{(['', '보내는 쪽 윈도우', '받는 쪽 윈도우', '다시 보내는 양'] as const).map((h, i) => <T key={h} x={i ? 245 + (i - 1) * 150 : 90} y={50} bold>{h}</T>)}
        {([['정지 대기', '1', '1', '그 프레임 하나'], ['Go-Back-N', '여러 개', '1', '그 뒤로 모두'], ['선택적 반복', '여러 개', '여러 개', '그 프레임 하나']] as const).map((r, k) => <g key={r[0]}><Line x1={20} y1={80 + k * 100} x2={620} y2={80 + k * 100} /><Block x={24} y={104 + k * 100} w={136} h={52} tone={(['blue', 'orange', 'green'] as const)[k]} size={16}>{r[0]}</Block>{r.slice(1).map((c, i) => <T key={i} x={245 + i * 150} y={130 + k * 100} size={16}>{c}</T>)}</g>)}</g>,
    },
  ],
  quiz: [
    { q: 'ACK가 사라졌을 때 중복을 알아채게 해 주는 것은?', options: ['타이머', '순서 번호', '플래그'], answer: 1, why: '타이머는 다시 보내게 하고, 순서 번호는 이미 받은 것인지 구별하게 해요.' },
    { q: 'Go-Back-N에서 0~4번을 보냈는데 2번이 사라졌다면 다시 보낼 것은?', options: ['2번만', '2, 3, 4번', '0번부터 모두'], answer: 1, why: '받는 쪽이 3번과 4번을 버렸기 때문에 2번부터 모두 다시 보내요.' },
    { q: '정지 대기가 특히 비효율적인 링크는?', options: ['짧고 느린 링크', '길고 빠른 링크'], answer: 1, why: '금방 보내고 오래 기다리니 링크가 노는 시간이 길어요.' },
  ],
}
