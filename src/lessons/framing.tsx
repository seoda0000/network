import { Bits, Block, Line, T, type Tone } from '../draw/flat'
import { StuffingLab } from '../labs/StuffingLab'
import { bitStuff, FLAG_BITS } from '../lib/framing'
import type { Lesson } from './types'

type Cell = [string, Tone]
const Row = ({ cells, y, upto = 99, w = 58 }: { cells: Cell[]; y: number; upto?: number; w?: number }) => {
  const x0 = 320 - (cells.length * w) / 2
  return <g>{cells.map(([s, tone], i) => i < upto && <Block key={i} x={x0 + i * w + 2} y={y} w={w - 4} h={46} tone={tone} size={16}>{s}</Block>)}</g>
}

export const framing: Lesson = {
  id: 'framing', part: '데이터링크 계층', title: '프레이밍',
  summary: '끝없이 흐르는 비트에서 한 덩어리의 시작과 끝을 찾는 방법을 배워요.',
  steps: [
    {
      nav: '경계 찾기', title: '띄어쓰기가 없으면 읽을 수 없어요',
      body: <><p>&ldquo;아버지가방에들어가신다&rdquo;처럼, 경계가 없으면 비트도 뜻이 달라져요.</p><p>비트를 덩어리로 나누고 경계를 표시하는 일이 <b>프레이밍</b>이에요. 오류가 나도 덩어리 하나만 다시 보내면 되는 장점도 있어요.</p></>,
      terms: [['프레이밍', '비트의 흐름을 프레임 단위로 나누고 경계를 표시하는 일']],
      dur: 5,
      scene: (t) => {
        const g = Math.min(1, Math.max(0, (t - 0.3) / 0.35)) * 30
        return <g><T x={320} y={70} bold size={17}>{t < 0.4 ? '어디까지가 한 덩어리일까요?' : '경계가 생기니 셋으로 보여요'}</T>{['01101', '10010', '11010'].map((b, k) => <g key={k}>{g > 5 && <rect x={75 + k * 160 + (k - 1) * g} y={150} width={170} height={94} rx={4} fill="var(--slab)" />}<Bits bits={b} x={80 + k * 160 + (k - 1) * g} y={176} cell={32} h={42} /></g>)}{g > 25 && [1, 2, 3].map((n) => <T key={n} x={160 + (n - 1) * 160 + (n - 2) * 30} y={270} bold>{`프레임 ${n}`}</T>)}</g>
      },
    },
    {
      nav: '글자 수 세기', title: '맨 앞에 길이를 적어요',
      body: <><p>가장 쉬운 방법은 프레임 맨 앞에 <b>길이</b>를 적는 거예요. 3이라고 적혀 있으면 자기까지 세 칸을 읽어요.</p><p>하지만 길이 칸 하나가 망가지면 큰일이에요. 그 뒤의 모든 경계가 줄줄이 어긋나고, 다시 맞출 방법이 없어요.</p></>,
      terms: [['문자 수 방식', '프레임 맨 앞에 길이를 적어 경계를 나타내는 방식']],
      dur: 7,
      scene: (t) => {
        const bad = t > 0.45, seq = [bad ? '4' : '3', 'A', 'B', '4', 'C', 'D', 'E', '2', 'F'], starts = bad ? [0, 4] : [0, 3, 7], ends = bad ? [4, 9] : [3, 7, 9]
        return <g><T x={320} y={60} bold size={17} tone={bad ? 'red' : undefined}>{bad ? '3이 4로 망가지면 뒤가 모두 어긋나요' : '길이만큼 읽으면 다음 프레임이에요'}</T>
          <Row y={150} w={64} cells={seq.map((s, i) => [s, starts.includes(i) ? (bad ? 'red' : 'orange') : 'blue'])} />
          {starts.map((s, i) => <g key={i}><Line x1={38 + s * 64} y1={220} x2={26 + ends[i] * 64} y2={220} tone={bad ? 'red' : 'green'} width={4} /><T x={32 + (s + ends[i]) * 32} y={246} size={14} bold>{bad && i ? 'C만큼? 읽을 수 없어요' : `프레임 ${i + 1}`}</T></g>)}</g>
      },
    },
    {
      nav: '바이트 스터핑', title: '특별한 표시로 앞뒤를 감싸요',
      body: <><p>프레임 앞뒤에 <b>플래그</b>라는 특별한 바이트를 붙이면 언제든 경계를 다시 찾을 수 있어요.</p><p>데이터에 우연히 플래그와 같은 값이 있으면 어떡할까요? 그 앞에 &ldquo;진짜 플래그가 아니에요&rdquo;라는 뜻의 <b>ESC</b>를 끼워 넣어요. ESC 자신이 데이터에 있어도 앞에 ESC를 하나 더 넣어요.</p></>,
      terms: [['플래그', '프레임의 시작과 끝을 알리는 특별한 값'], ['바이트 스터핑', '데이터 속의 플래그나 ESC 앞에 ESC를 끼워 넣는 방법']],
      dur: 8,
      scene: (t) => {
        const data: Cell[] = [['A', 'blue'], ['FLAG', 'red'], ['B', 'blue'], ['ESC', 'red'], ['C', 'blue']]
        const sent: Cell[] = [['FLAG', 'brown'], ['A', 'blue'], ['ESC', 'orange'], ['FLAG', 'blue'], ['B', 'blue'], ['ESC', 'orange'], ['ESC', 'blue'], ['C', 'blue'], ['FLAG', 'brown']]
        return <g><T x={320} y={34} bold>보낼 데이터</T><Row y={52} w={64} cells={data} /><Line x1={320} y1={106} x2={320} y2={140} arrow /><T x={320} y={164} bold>선으로 나가는 프레임</T><Row y={182} w={68} cells={sent} upto={Math.floor(t * 16)} />
          {t > 0.62 && <><Line x1={320} y1={236} x2={320} y2={270} arrow /><T x={320} y={294} bold>받는 쪽이 ESC를 뺀 결과</T><Row y={312} w={64} cells={data.map(([s]) => [s, 'green'])} /></>}</g>
      },
    },
    {
      nav: '비트 스터핑', title: '1이 다섯 번이면 0을 끼워요',
      body: <><p>비트 단위로도 똑같이 할 수 있어요. 플래그는 <b>01111110</b>, 곧 1이 여섯 번 이어지는 모양이에요.</p><p>그러니 데이터에서 1이 <b>다섯 번</b> 이어질 때마다 무조건 0을 하나 끼워 넣어요. 그러면 데이터 속에는 플래그가 절대 나타나지 않아요. 받는 쪽은 그 0을 빼요.</p></>,
      note: '다음 비트가 0이어도 끼워 넣어요. 그래야 받는 쪽이 망설이지 않고 뺄 수 있어요.',
      terms: [['비트 스터핑', '1이 다섯 번 이어지면 0을 끼워 넣어 플래그와 헷갈리지 않게 하는 방법. HDLC가 쓴다.']],
      dur: 9,
      scene: (t) => {
        const data = '011111101111', out = bitStuff(data), n = Math.floor(t * (out.length + 2))
        return <g><T x={320} y={34} bold>보낼 데이터</T><Bits bits={data} x={320 - data.length * 19} y={52} cell={38} h={42} tone={() => 'blue'} />
          <T x={320} y={150} bold>0을 끼워 넣은 결과</T>{out.map((b, i) => i < n && <Block key={i} x={320 - out.length * 19 + i * 38} y={168} w={35} h={42} mono size={18} tone={b.stuffed ? 'orange' : 'blue'}>{b.bit}</Block>)}
          {n > 6 && <T x={320 - out.length * 19 + 6 * 38 + 17} y={228} size={14} tone="orange" bold>끼운 0</T>}
          {t > 0.93 && <><T x={320} y={276} bold>앞뒤에 플래그를 붙여 보내요</T><Block x={40} y={296} w={160} h={46} tone="brown" mono>{FLAG_BITS}</Block><Block x={206} y={296} w={228} h={46} tone="blue">데이터</Block><Block x={440} y={296} w={160} h={46} tone="brown" mono>{FLAG_BITS}</Block></>}</g>
      },
    },
    { nav: '직접 해 보기', title: '비트를 끼워 넣어 보세요', body: <><p>아무 비트나 적어 보세요. <b>플래그와 같은 데이터</b>를 눌러 어떻게 달라지는지도 확인하세요.</p><p>1만 10개면 0이 몇 개 끼어들까요? 먼저 짐작해 보세요.</p></>, lab: StuffingLab },
  ],
  quiz: [
    { q: '글자 수 세기 방식의 큰 약점은?', options: ['길이 칸이 망가지면 뒤의 경계가 모두 어긋난다', '짧은 프레임을 못 보낸다', '플래그가 너무 길다'], answer: 0, why: '한번 어긋나면 다시 맞출 표시가 없어요.' },
    { q: '데이터 0111110을 비트 스터핑하면?', options: ['0111110', '01111100', '01111010'], answer: 1, why: '1이 다섯 번 이어진 바로 뒤에 0을 끼워요. 원래 있던 0은 그 뒤에 와요.' },
    { q: '바이트 스터핑에서 데이터 속에 ESC가 있으면?', options: ['그대로 보낸다', '지운다', '앞에 ESC를 하나 더 붙인다'], answer: 2, why: '그래야 받는 쪽이 진짜 데이터인 ESC와 끼워 넣은 ESC를 구별해요.' },
  ],
}
