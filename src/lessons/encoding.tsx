import { EncodingLab } from '../labs/EncodingLab'
import { Bits, Line, SquareWave, T } from '../draw/flat'
import { encode, type Scheme } from '../lib/encoding'
import type { Lesson } from './types'

const X = 50, W = 540
const Play = ({ t, bits, scheme, hint, mid }: { t: number; bits: string; scheme: Scheme; hint: string; mid?: boolean }) => {
  const levels = encode(bits, scheme)
  const cell = W / bits.length
  return <g>
    <Bits bits={bits} x={X} y={56} cell={cell} h={46} size={22} />
    {[...bits, ''].map((_, i) => <Line key={i} x1={X + i * cell} y1={116} x2={X + i * cell} y2={330} dashed />)}
    <Line x1={X} y1={225} x2={X + W} y2={225} />
    <SquareWave levels={levels} x={X} y={225} w={W} amp={60} upto={t} />
    {levels.slice(1).map((v, i) => {
      const at = (i + 1) / levels.length
      const show = v !== levels[i] && t > at && (!mid || i % 2 === 0)
      return show && <circle key={i} cx={X + W * at} cy={225} r={7} fill="var(--orange)" stroke="var(--line)" />
    })}
    <T x={320} y={376} bold>{hint}</T>
  </g>
}

export const encoding: Lesson = {
  id: 'encoding', part: '물리 계층', title: '선로 부호화',
  summary: '비트를 전압으로 바꾸는 규칙은 여러 가지예요. 규칙마다 무엇이 나은지 견줘 봐요.',
  steps: [
    {
      nav: 'NRZ-L', title: '가장 단순한 규칙, NRZ-L',
      body: <><p>비트를 전압으로 바꾸는 규칙을 <b>선로 부호화</b>라고 해요.</p><p><b>NRZ-L</b>은 1이면 높은 전압, 0이면 낮은 전압을 비트 시간 내내 유지해요. 이해하기 쉽고 만들기도 쉬워요.</p></>,
      note: '교과서에 따라 0을 높은 전압으로 두기도 해요. 어느 쪽이든 보내는 쪽과 받는 쪽의 약속만 같으면 돼요.',
      terms: [['선로 부호화', '비트를 디지털 신호로 바꾸는 규칙. 라인 코딩이라고도 한다.'], ['NRZ-L', '비트 값에 따라 전압의 높낮이를 정하는 방식']],
      dur: 6, scene: (t) => <Play t={t} bits="01001101" scheme="nrzl" hint="전압의 높낮이가 곧 비트예요" />,
    },
    {
      nav: '동기화 문제', title: '같은 비트가 이어지면 박자를 놓쳐요',
      body: <><p>0이 길게 이어지면 NRZ-L의 전압은 줄곧 평평해요. 받는 쪽은 자기 시계만 믿고 0을 세야 해요.</p><p>그런데 두 시계는 완전히 같지 않아요. 그림처럼 받는 쪽 시계가 조금 느리면 0 열 개를 <b>아홉 개로</b> 세어 버려요.</p><p>신호가 바뀌는 순간이 있으면 그때 시계를 다시 맞출 수 있어요. 이것을 <b>동기화</b>라고 해요.</p></>,
      terms: [['동기화', '보내는 쪽과 받는 쪽의 박자를 맞추는 일']],
      dur: 8,
      scene: (t) => <g>
        <T x={X} y={34} anchor="start" bold>보낸 비트 10개</T><Bits bits="0000000000" x={X} y={50} cell={W / 10} />
        <Line x1={X} y1={125} x2={X + W} y2={125} dashed />
        <SquareWave levels={encode('0000000000', 'nrzl')} x={X} y={125} w={W} amp={35} upto={t} />
        <T x={X} y={312} anchor="start" bold>느린 시계로 읽기</T>
        {Array.from({ length: 9 }, (_, i) => {
          const x = X + (i + 0.5) * W / 8.9
          return X + W * t > x && <g key={i}><Line x1={x} y1={162} x2={x} y2={250} tone="orange" /><Bits bits="0" x={x - 17} y={252} /></g>
        })}
        {t > 0.97 && <T x={320} y={360} size={18} bold tone="red">9개로 읽었어요. 비트 하나가 사라졌어요.</T>}
      </g>,
    },
    {
      nav: 'NRZ-I', title: '1이면 뒤집는 NRZ-I',
      body: <><p><b>NRZ-I</b>는 높낮이 대신 <b>변화</b>를 봐요. 1이면 전압을 뒤집고, 0이면 그대로 둬요.</p><p>1이 이어질 때는 계속 바뀌니 박자를 맞출 수 있어요. 하지만 0이 이어지면 여전히 평평해요.</p></>,
      note: '주황색 점이 신호가 바뀌는 곳, 곧 시계를 맞출 기회예요.',
      terms: [['NRZ-I', '1일 때 전압을 뒤집고 0일 때 유지하는 방식']],
      dur: 6, scene: (t) => <Play t={t} bits="01110000" scheme="nrzi" hint="1을 만날 때마다 전압이 뒤집혀요" />,
    },
    {
      nav: '맨체스터', title: '비트마다 꼭 한 번 바뀌는 맨체스터',
      body: <><p><b>맨체스터 부호화</b>는 비트 한가운데에서 반드시 전압을 바꿔요. 올라가면 1, 내려가면 0이에요.</p><p>어떤 비트가 와도 박자를 맞출 수 있어요. 대신 같은 시간에 신호가 최대 두 배 자주 바뀌니 <b>대역폭이 두 배</b> 필요해요.</p></>,
      note: '이 그림은 이더넷 표준(IEEE 802.3)의 약속을 따라요. 일부 교과서는 1과 0을 반대로 그리니 수업 자료의 약속을 확인하세요.',
      terms: [['맨체스터 부호화', '비트 한가운데의 변화 방향으로 값을 나타내는 방식. 초기 10Mbps 이더넷이 썼다.']],
      dur: 6, scene: (t) => <Play t={t} bits="01001101" scheme="manchester" mid hint="비트 한가운데마다 변화가 있어요" />,
    },
    {
      nav: '직접 해 보기', title: '다섯 가지를 나란히 견줘요',
      body: <><p>비트를 누르면 0과 1이 바뀌어요. 먼저 <b>0만 계속</b>을 눌러 보세요.</p><p>변화가 한 번도 없는 방식은 어느 것인가요? 어떤 비트를 넣어도 변화가 많은 방식은요?</p></>,
      note: <>AMI는 전압을 세 단계로 써요. 1의 +와 −가 번갈아 나와서 평균 전압이 0에 가까워요.</>,
      terms: [['AMI', '0은 0V로, 1은 양과 음의 전압을 번갈아 나타내는 방식'], ['차등 맨체스터', '한가운데에서 늘 바뀌고, 비트가 시작할 때 바뀌는지로 값을 나타내는 방식']],
      lab: EncodingLab,
    },
  ],
  quiz: [
    { q: '0이 100개 이어질 때 NRZ-L의 문제는?', options: ['전압이 너무 높아진다', '신호에 변화가 없어 박자를 맞추기 어렵다', '0을 표현할 수 없다'], answer: 1, why: '변화가 없으면 두 시계의 차이가 쌓여 비트 수를 잘못 셀 수 있어요.' },
    { q: 'NRZ-I에서 전압이 뒤집히는 때는?', options: ['1을 보낼 때', '0을 보낼 때', '비트마다 늘'], answer: 0, why: '1이면 뒤집고 0이면 그대로 둬요.' },
    { q: '맨체스터 부호화의 단점은?', options: ['동기화를 할 수 없다', '더 넓은 대역폭이 필요하다', '0을 연속으로 보낼 수 없다'], answer: 1, why: '비트마다 변화를 넣느라 신호가 최대 두 배 자주 바뀌어요.' },
  ],
}
