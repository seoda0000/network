import { during, lin } from '../draw/anim'
import { Bits, Block, Curve, Line, SquareWave, T } from '../draw/flat'
import { encode } from '../lib/encoding'
import type { Lesson } from './types'

const BITS = '10110010'
const X = 50, W = 540
/** 늘 같은 모양으로 나오는 잡음 */
const noise = (u: number) => Math.sin(u * 211) * 0.45 + Math.sin(u * 97 + 1) * 0.35 + Math.sin(u * 389 + 2) * 0.3
const level = (bits: string, u: number) => (bits[Math.min(bits.length - 1, Math.floor(u * bits.length))] === '1' ? 1 : -1)

export const signal: Lesson = {
  id: 'signal', part: '물리 계층', title: '비트를 신호로',
  summary: '0과 1이 선 위에서 어떤 모습인지, 먼 길을 가면 왜 망가지는지 살펴봐요.',
  steps: [
    {
      nav: '전압', title: '선에는 0과 1 대신 전압이 흘러요',
      body: <><p>케이블은 숫자를 모르고, 전기가 얼마나 센지만 전할 수 있어요.</p><p>그래서 약속을 정해요. 전압이 <b>높으면 1, 낮으면 0</b>. 이렇게 데이터를 실은 전압의 변화를 <b>신호</b>라고 하고, 비트를 신호로 바꿔 보내는 일이 물리 계층의 핵심이에요.</p></>,
      terms: [['비트', '0 또는 1. 데이터의 가장 작은 단위'], ['신호', '데이터를 실어 나르는 전압, 빛, 전파의 변화'], ['물리 계층', '비트를 신호로 바꿔 매체로 보내고, 받은 신호를 비트로 되돌리는 층']],
      dur: 6,
      scene: (t) => <g>
        <Bits bits={BITS} x={X} y={60} cell={W / 8} h={46} size={22} tone={(i, b) => (t * 8 >= i ? (b === '1' ? 'orange' : 'blue') : 'gray')} />
        <T x={24} y={210} mono>1</T><T x={24} y={320} mono>0</T>
        <Line x1={X} y1={265} x2={X + W} y2={265} dashed />
        <SquareWave levels={encode(BITS, 'nrzl')} x={X} y={265} w={W} amp={55} upto={t} />
        <circle cx={X + W * t} cy={265 - 55 * level(BITS, t)} r={8} fill="var(--orange)" stroke="var(--line)" />
        <T x={320} y={385} tone="gray">높은 전압은 1, 낮은 전압은 0</T>
      </g>,
    },
    {
      nav: '비트 시간', title: '받는 쪽은 박자에 맞춰 읽어요',
      body: <><p>비트 하나가 차지하는 시간을 <b>비트 시간</b>이라고 해요. 1초에 100만 비트를 보내면 비트 시간은 100만분의 1초예요.</p><p>받는 쪽은 비트 시간마다 한 번, 보통 <b>한가운데</b>에서 전압을 재요. 가장자리는 전압이 바뀌는 중이라 헷갈리기 쉬우니까요.</p></>,
      note: '박자가 조금씩 어긋나면 엉뚱한 비트를 읽게 돼요. 이 문제는 다음 단원에서 풀어요.',
      terms: [['비트 시간', '비트 하나를 보내는 데 쓰는 시간. 전송 속도의 역수'], ['샘플링', '정해진 순간마다 신호의 값을 재는 일']],
      dur: 7,
      scene: (t) => <g>
        <T x={X} y={40} anchor="start" bold>들어온 신호</T>
        <SquareWave levels={encode(BITS, 'nrzl')} x={X} y={150} w={W} amp={45} />
        {[...BITS].map((b, i) => {
          const x = X + ((i + 0.5) * W) / 8, on = t * 8 > i + 0.5
          return <g key={i}><Line x1={X + (i * W) / 8} y1={80} x2={X + (i * W) / 8} y2={290} dashed />
            {on && <><Line x1={x} y1={150 - 45 * level(b, 0)} x2={x} y2={296} tone="orange" /><circle cx={x} cy={150 - 45 * level(b, 0)} r={7} fill="var(--orange)" stroke="var(--line)" /><Block x={x - 22} y={302} w={44} h={40} tone={b === '1' ? 'orange' : 'blue'} mono size={20}>{b}</Block></>}
          </g>
        })}
        <T x={X} y={380} anchor="start" bold>읽은 비트</T>
        <Line x1={X + W * t} y1={76} x2={X + W * t} y2={290} />
      </g>,
    },
    {
      nav: '아날로그와 디지털', title: '아날로그와 디지털 신호',
      body: <><p><b>아날로그 신호</b>는 매끄럽게 이어지며 어떤 값이든 될 수 있어요. 목소리가 그래요.</p><p><b>디지털 신호</b>는 정해진 몇 가지 값만 써요. 값이 몇 개뿐이라 조금 흔들려도 원래 값을 알아맞힐 수 있어요.</p></>,
      terms: [['아날로그 신호', '끊김 없이 이어지며 무수히 많은 값을 갖는 신호'], ['디지털 신호', '정해진 몇 가지 값만 갖는 신호']],
      dur: 5,
      scene: (t) => <g>
        <T x={X} y={36} anchor="start" bold>아날로그: 어떤 값이든 될 수 있어요</T>
        <Curve f={(u) => Math.sin(u * 14) * 0.6 + Math.sin(u * 31) * 0.35} x={X} y={125} w={W} amp={55} upto={t} color="var(--green)" width={3.5} />
        <T x={X} y={236} anchor="start" bold>디지털: 두 값 가운데 하나예요</T>
        <Line x1={X} y1={275} x2={X + W} y2={275} dashed /><Line x1={X} y1={375} x2={X + W} y2={375} dashed />
        <SquareWave levels={encode('1011010011', 'nrzl')} x={X} y={325} w={W} amp={50} upto={t} />
      </g>,
    },
    {
      nav: '감쇠와 잡음', title: '멀리 갈수록 신호가 망가져요',
      body: <><p>신호는 선을 지나며 점점 약해져요. 이것이 <b>감쇠</b>예요. 여기에 다른 전기 장치가 만든 <b>잡음</b>까지 섞여요.</p><p>시간 막대를 움직여 거리를 늘려 보세요. 신호가 잡음보다 충분히 크지 않으면 1을 0으로 잘못 읽어요. 이것이 <b>비트 오류</b>예요.</p></>,
      terms: [['감쇠', '신호가 이동하면서 에너지를 잃고 약해지는 현상'], ['잡음', '신호에 섞여 드는 원하지 않는 에너지'], ['비트 오류', '보낸 비트와 받은 비트가 달라지는 일']],
      dur: 9,
      scene: (t) => {
        const strength = Math.exp(-2.3 * t), rough = 0.05 + 0.32 * t
        const f = (u: number) => level(BITS, u) * strength + noise(u) * rough
        const read = [...BITS].map((_, i) => (f((i + 0.5) / 8) > 0 ? '1' : '0'))
        const bad = read.filter((b, i) => b !== BITS[i]).length
        return <g>
          <T x={X} y={32} anchor="start" bold>{`보낸 비트`}</T><Bits bits={BITS} x={X} y={48} cell={W / 8} h={34} />
          <T x={320} y={112} size={16}>{`이동한 거리 ${Math.round(t * 200)}m`}</T>
          <Line x1={X} y1={210} x2={X + W} y2={210} dashed />
          <Curve f={f} x={X} y={210} w={W} amp={62} n={700} />
          {read.map((_, i) => <circle key={i} cx={X + ((i + 0.5) * W) / 8} cy={210 - 62 * f((i + 0.5) / 8)} r={6} fill="var(--orange)" stroke="var(--line)" />)}
          <T x={X} y={318} anchor="start" bold>읽은 비트</T><Bits bits={read} x={X} y={334} cell={W / 8} h={34} tone={(i, b) => (b !== BITS[i] ? 'red' : b === '1' ? 'orange' : 'blue')} />
          <T x={320} y={402} bold tone={bad ? 'red' : 'green'}>{bad ? `${bad}개를 잘못 읽었어요` : '모두 제대로 읽었어요'}</T>
        </g>
      },
    },
    {
      nav: '리피터', title: '너무 약해지기 전에 새로 그려요',
      body: <><p><b>리피터</b>는 약해진 신호를 읽어서 깨끗한 새 신호로 다시 만들어 보내요. 디지털 신호는 0인지 1인지만 알면 되니까 완전히 새것처럼 되돌릴 수 있어요.</p><p>아날로그 신호를 키우는 증폭기는 잡음까지 함께 키운다는 점이 달라요.</p></>,
      note: '포트가 여러 개인 리피터를 허브라고 불러요. 허브는 뜻을 모른 채 신호만 되살려 모든 포트로 내보내요.',
      terms: [['리피터', '약해진 신호를 읽어 새 신호로 되살리는 물리 계층 장비'], ['허브', '포트가 여러 개인 리피터. 받은 신호를 나머지 모든 포트로 내보낸다.']],
      dur: 7,
      scene: (t) => {
        const near = (u: number) => level('1011', u) * Math.exp(-1.6 * u) + noise(u) * 0.22 * u
        return <g>
          <T x={150} y={90} bold>약해지고 거칠어져요</T><T x={490} y={90} bold>다시 또렷해져요</T>
          <Curve f={near} x={20} y={210} w={235} amp={60} upto={lin(t, 0, 0.42)} />
          {t > 0.42 && <Line x1={256} y1={210} x2={276} y2={210} />}
          <Block x={272} y={165} w={96} h={90} tone={during(t, 0.42, 0.58) ? 'orange' : 'gray'} sub={during(t, 0.42, 0.58) ? '1011' : undefined}>리피터</Block>
          {t > 0.55 && <SquareWave levels={encode('1011', 'nrzl')} x={385} y={210} w={235} amp={60} upto={lin(t, 0.55, 1)} color="var(--green)" />}
          <T x={320} y={340} tone="gray">0인지 1인지 판단한 뒤 처음 전압으로 다시 보내요</T>
        </g>
      },
    },
  ],
  quiz: [
    { q: '받는 쪽이 비트 시간의 한가운데에서 전압을 재는 이유는?', options: ['가장자리는 전압이 바뀌는 중이라 헷갈리기 쉬워서', '한가운데에서 전압이 가장 세지기 때문에', '선을 아끼려고'], answer: 0, why: '한가운데는 값이 가장 안정된 순간이고, 박자가 조금 밀려도 여유가 있어요.' },
    { q: '신호가 이동하면서 약해지는 현상은?', options: ['잡음', '감쇠', '샘플링'], answer: 1, why: '잡음은 다른 에너지가 섞이는 것이고, 약해지는 것은 감쇠예요.' },
    { q: '리피터가 하는 일로 알맞은 것은?', options: ['주소를 보고 길을 고른다', '신호와 잡음을 함께 키운다', '비트를 읽어 깨끗한 신호로 다시 만든다'], answer: 2, why: '리피터는 주소를 보지 않는 물리 계층 장비예요. 잡음까지 키우는 것은 증폭기예요.' },
  ],
}
