import { carrier, type Mod } from '../draw/carrier'
import { Bits, Block, Curve, Line, T } from '../draw/flat'
import { ModulationLab } from '../labs/ModulationLab'
import type { Lesson } from './types'

const X = 40, W = 560, BITS = '10110'
const Show = ({ t, mod, hint }: { t: number; mod: Mod; hint: string }) => <g>
  <Bits bits={BITS} x={X} y={56} cell={W / 5} h={46} size={22} />
  {Array.from({ length: 6 }, (_, i) => <Line key={i} x1={X + (i * W) / 5} y1={116} x2={X + (i * W) / 5} y2={330} dashed />)}
  <Curve f={carrier(BITS, mod)} x={X} y={225} w={W} amp={75} upto={t} n={700} width={3.5} />
  <T x={320} y={376} bold>{hint}</T>
</g>

export const modulation: Lesson = {
  id: 'modulation', part: '물리 계층', title: '변조',
  summary: '전파에는 네모난 전압을 그대로 실을 수 없어요. 물결의 모양을 바꿔 비트를 실어요.',
  steps: [
    {
      nav: '반송파', title: '물결에 비트를 실어요',
      body: <><p>와이파이나 이동통신은 전파를 써요. 전파는 일정하게 출렁이는 물결이에요. 이 물결을 <b>반송파</b>라고 불러요.</p><p>물결에는 바꿀 수 있는 것이 세 가지 있어요. <b>크기, 빠르기, 출발점</b>이에요. 이걸 비트에 맞춰 바꾸는 일이 <b>변조</b>예요.</p></>,
      terms: [['반송파', '데이터를 싣기 전의 일정한 물결'], ['변조', '비트에 맞춰 반송파의 모양을 바꾸는 일'], ['진폭', '물결의 크기'], ['주파수', '1초 동안 출렁이는 횟수. 단위는 Hz'], ['위상', '물결이 어느 지점에서 출발하는지 나타내는 값']],
      dur: 5,
      scene: (t) => <g>
        {([['진폭이 달라요', (u: number) => Math.sin(u * 25) * (u > 0.5 ? 1 : 0.35)], ['주파수가 달라요', (u: number) => Math.sin(u * 8 * Math.PI * (u > 0.5 ? 2 : 1))], ['위상이 달라요', (u: number) => Math.sin(u * 8 * Math.PI) * (u > 0.5 ? -1 : 1)]] as const).map(([name, f], i) => <g key={name}>
          <T x={24} y={80 + i * 130} anchor="start" bold>{name}</T>
          <Curve f={f} x={170} y={80 + i * 130} w={440} amp={42} upto={t} width={3} color={['var(--blue)', 'var(--green)', 'var(--orange)'][i]} />
        </g>)}
        <Line x1={390} y1={24} x2={390} y2={400} dashed />
      </g>,
    },
    {
      nav: 'ASK', title: 'ASK는 크기를 바꿔요', body: <><p><b>ASK</b>는 1이면 크게, 0이면 작게 출렁여요.</p><p>간단하지만 약점이 있어요. 잡음은 주로 물결의 크기를 흔들기 때문에 0과 1을 헷갈리기 쉬워요.</p></>,
      terms: [['ASK', '진폭을 바꿔 비트를 싣는 변조. 진폭 편이 변조']], dur: 6, scene: (t) => <Show t={t} mod="ask" hint="1은 크게, 0은 작게" />,
    },
    {
      nav: 'FSK', title: 'FSK는 빠르기를 바꿔요', body: <><p><b>FSK</b>는 1과 0에 서로 다른 주파수를 써요. 크기가 흔들려도 빠르기만 구별하면 되니 잡음에 강해요.</p><p>대신 주파수를 두 개 이상 쓰니 대역폭을 더 차지해요.</p></>,
      terms: [['FSK', '주파수를 바꿔 비트를 싣는 변조. 주파수 편이 변조']], dur: 6, scene: (t) => <Show t={t} mod="fsk" hint="1은 촘촘하게, 0은 느슨하게" />,
    },
    {
      nav: 'PSK', title: 'PSK는 출발점을 바꿔요', body: <><p><b>PSK</b>는 물결의 출발점을 바꿔요. 0은 위로, 1은 아래로 출발해요.</p><p>0과 1이 만나는 곳에서 물결이 꺾이는 모습을 찾아보세요. 크기와 주파수는 그대로라서 잡음에 강하고 대역폭도 아껴요.</p></>,
      terms: [['PSK', '위상을 바꿔 비트를 싣는 변조. 위상 편이 변조']], dur: 6, scene: (t) => <Show t={t} mod="psk" hint="1은 0을 위아래로 뒤집은 모양" />,
    },
    {
      nav: 'QAM', title: 'QAM은 한 번에 여러 비트를 보내요',
      body: <><p>크기와 위상을 <b>함께</b> 바꾸면 구별되는 모양이 많아져요. 모양이 16가지면 한 번에 4비트를 보낼 수 있어요. 이것이 <b>16-QAM</b>이에요.</p><p>그림의 점 하나가 모양 하나예요. 중심에서 멀수록 진폭이 크고, 방향이 위상이에요. 점이 촘촘할수록 빠르지만 잡음에 헷갈리기 쉬워요.</p></>,
      note: '한 번에 보내는 모양 하나를 심볼이라고 해요. 1초에 보내는 심볼 수가 보레이트이고, 여기에 심볼당 비트 수를 곱하면 비트율이에요.',
      terms: [['QAM', '진폭과 위상을 함께 바꾸는 변조'], ['심볼', '한 번에 보내는 신호 모양 하나'], ['보레이트', '1초에 보내는 심볼의 수. 단위는 baud']],
      dur: 10,
      scene: (t) => {
        const gray = ['00', '01', '11', '10'], pick = [5, 11, 0, 14, 7, 9][Math.min(5, Math.floor(t * 6))]
        const at = (i: number) => [200 + ((i % 4) - 1.5) * 84, 210 + (Math.floor(i / 4) - 1.5) * 84]
        const [px, py] = at(pick), dx = (px - 200) / 178, dy = (210 - py) / 178
        return <g>
          <Line x1={24} y1={210} x2={376} y2={210} /><Line x1={200} y1={34} x2={200} y2={386} />
          <Line x1={200} y1={210} x2={px} y2={py} tone="orange" arrow width={3.5} />
          {Array.from({ length: 16 }, (_, i) => <g key={i}><circle cx={at(i)[0]} cy={at(i)[1]} r={i === pick ? 11 : 7} fill={i === pick ? 'var(--orange)' : 'var(--blue)'} stroke="var(--line)" /><T x={at(i)[0]} y={at(i)[1] + 23} mono size={14}>{gray[i % 4] + gray[Math.floor(i / 4)]}</T></g>)}
          <Block x={440} y={70} w={150} h={56} tone="orange" mono size={24}>{gray[pick % 4] + gray[Math.floor(pick / 4)]}</Block>
          <T x={515} y={48} bold>한 번에 4비트</T><Line x1={515} y1={136} x2={515} y2={176} arrow />
          <Curve f={(u) => dx * Math.cos(u * 4 * Math.PI) - dy * Math.sin(u * 4 * Math.PI)} x={425} y={260} w={180} amp={70} width={3.5} />
          <T x={515} y={356} size={14} tone="gray">이 물결 모양으로 보내요</T>
        </g>
      },
    },
    { nav: '직접 해 보기', title: '비트를 바꿔 견줘 보세요', body: <><p>같은 비트를 세 가지 변조로 나란히 그렸어요.</p><p>비트를 하나씩 눌러 뒤집으면서 어느 부분의 물결이 바뀌는지 찾아보세요. 모두 1로 만들면 어떤 모양이 될까요?</p></>, lab: ModulationLab },
  ],
  quiz: [
    { q: '잡음에 가장 약한 변조는?', options: ['ASK', 'FSK', 'PSK'], answer: 0, why: '잡음은 주로 진폭을 흔드는데, ASK는 진폭으로 비트를 구별하거든요.' },
    { q: '64-QAM은 한 번에 몇 비트를 보낼까요?', options: ['4비트', '6비트', '8비트', '64비트'], answer: 1, why: '모양이 64가지이고 2의 6제곱이 64이니 6비트예요.' },
    { q: '심볼 하나에 4비트를 싣고 1초에 1,000심볼을 보내면 비트율은?', options: ['250bps', '1,000bps', '4,000bps'], answer: 2, why: '보레이트 1,000에 심볼당 4비트를 곱해 4,000bps예요.' },
  ],
}
