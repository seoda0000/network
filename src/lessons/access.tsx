import { lin } from '../draw/anim'
import { Block, Lanes, Line, T } from '../draw/flat'
import { Burst, Cable, Floor, Packet, Pc } from '../draw/iso'
import type { Lesson } from './types'

const ABC = ['A', 'B', 'C']

export const access: Lesson = {
  id: 'access', part: '데이터링크 계층', title: '매체 접근 제어',
  summary: '선 하나를 여럿이 함께 쓸 때, 누가 언제 말할지 정하는 방법이에요.',
  steps: [
    {
      nav: '충돌', title: '동시에 말하면 아무도 못 알아들어요',
      body: <><p>여러 컴퓨터가 선 하나를 함께 쓰면, 두 대가 동시에 보낼 때 신호가 섞여 둘 다 망가져요. 이것이 <b>충돌</b>이에요.</p><p>누가 언제 보낼지 정하는 규칙이 <b>매체 접근 제어</b>, 줄여서 MAC이에요.</p></>,
      terms: [['매체 접근 제어', '함께 쓰는 매체를 누가 언제 쓸지 정하는 규칙'], ['충돌', '둘 이상이 동시에 보내 신호가 섞이는 일'], ['버스 연결', '모두가 선 하나에 나란히 붙는 방식']],
      dur: 5,
      scene: (t) => {
        const s = [[-6, -3.5], [0, -3.5], [6, -3.5]], bus = s.map(([x]) => [x, 2])
        return <g transform="translate(-20,28)"><Floor /><Cable pts={[[-8.5, 2], [8.5, 2]]} color="var(--orange)" />{s.map((p, i) => <Cable key={i} pts={[p, bus[i]]} />)}{s.map((p, i) => <Pc key={i} at={p} label={ABC[i]} />)}
          {t < 0.7 && <><Packet pts={[s[0], bus[0], [0, 2]]} u={lin(t, 0, 0.7)} color="var(--blue)" label="A" size={1.4} /><Packet pts={[s[2], bus[2], [0, 2]]} u={lin(t, 0, 0.7)} color="var(--green)" label="C" size={1.4} /></>}{t >= 0.7 && <Burst at={[0, 2]} text="충돌!" />}</g>
      },
    },
    {
      nav: 'ALOHA', title: '일단 보내고 보는 ALOHA',
      body: <><p><b>ALOHA</b>는 하와이 대학교에서 섬 사이를 무선으로 이으려고 만들었어요. 보낼 것이 있으면 그냥 보내고, 충돌하면 잠시 뒤에 다시 보내요.</p><p>단순하지만 많이 부딪혀요. 가장 잘될 때도 전체 시간의 약 <b>18%</b>만 제대로 써요.</p></>,
      note: '시간을 칸으로 나눠 칸이 시작할 때만 보내게 하면 약 37%까지 올라요. 이것을 슬롯 ALOHA라고 해요.',
      terms: [['ALOHA', '보낼 것이 있으면 바로 보내는 방식'], ['슬롯 ALOHA', '정해진 시간 칸이 시작할 때만 보내는 ALOHA']],
      dur: 8, scene: (t) => <Lanes t={t} names={ABC} bars={[{ lane: 0, a: 0.05, b: 0.23, text: '성공', tone: 'green' }, { lane: 1, a: 0.32, b: 0.5, text: '충돌', tone: 'red' }, { lane: 2, a: 0.42, b: 0.6, text: '충돌', tone: 'red' }, { lane: 1, a: 0.66, b: 0.82, text: '다시, 성공', tone: 'green' }, { lane: 2, a: 0.83, b: 0.99, text: '다시, 성공', tone: 'green' }]} marks={[{ at: 0.42, text: '여기서 겹쳤어요' }]} />,
    },
    {
      nav: 'CSMA', title: '먼저 듣고 말하는 CSMA',
      body: <><p><b>CSMA</b>는 보내기 전에 선이 비었는지 들어 봐요. 누가 말하고 있으면 기다려요.</p><p>그래도 충돌은 생겨요. 신호가 건너가는 데 시간이 걸려서, A가 이미 보냈는데 C에게는 <b>아직 안 들릴 수</b> 있거든요.</p></>,
      terms: [['CSMA', '보내기 전에 매체가 비었는지 살피는 방식. 반송파 감지 다중 접근']],
      dur: 7,
      scene: (t) => {
        const a = lin(t, 0.05, 0.85), c = lin(t, 0.4, 1.2)
        return <g><T x={320} y={40} bold size={17}>{t < 0.4 ? 'A가 듣고, 비어서 보내기 시작해요' : a + c < 1 ? 'C에게는 아직 안 들려서 C도 보내요' : '가운데에서 부딪혀요'}</T><Block x={20} y={90} w={90} h={60} tone="blue">A</Block><Block x={530} y={90} w={90} h={60} tone={t > 0.4 ? 'green' : 'gray'} sub={t < 0.4 ? '조용하네?' : undefined}>C</Block>
          <rect x={65} y={200} width={510} height={50} fill="var(--slab)" /><Line x1={65} y1={152} x2={65} y2={198} /><Line x1={575} y1={152} x2={575} y2={198} />
          <rect x={65} y={200} width={510 * a} height={50} fill="var(--blue)" opacity={0.75} />{c > 0 && <rect x={575 - 510 * c} y={200} width={510 * c} height={50} fill="var(--green)" opacity={0.75} />}
          {a + c > 1 && <rect x={575 - 510 * c} y={194} width={510 * (a + c - 1)} height={62} fill="var(--red)" />}<T x={320} y={300} tone="gray">색칠된 곳까지 신호가 퍼졌어요</T></g>
      },
    },
    {
      nav: 'CSMA/CD', title: '부딪히면 바로 멈추는 CSMA/CD',
      body: <><p><b>CSMA/CD</b>는 보내면서도 계속 들어요. 충돌을 알아채면 바로 멈추고, 모두에게 알리는 <b>잼 신호</b>를 보내요.</p><p>그다음 각자 <b>무작위 시간</b>을 기다렸다가 다시 시도해요. 또 부딪힐수록 기다리는 범위를 두 배씩 늘려요.</p></>,
      note: '허브를 쓰던 옛 이더넷의 방식이에요. 요즘처럼 스위치에 전이중으로 이으면 충돌이 생기지 않아 쓸 일이 없어요.',
      terms: [['CSMA/CD', '보내면서 충돌을 살피고, 부딪히면 멈췄다 다시 보내는 방식'], ['잼 신호', '충돌이 났다고 모두에게 알리는 신호'], ['이진 지수 백오프', '충돌할 때마다 무작위 대기 시간의 범위를 두 배로 늘리는 방법']],
      dur: 9, scene: (t) => <Lanes t={t} names={ABC} bars={[{ lane: 0, a: 0.06, b: 0.2, text: '보냄' }, { lane: 2, a: 0.1, b: 0.2, text: '보냄' }, { lane: 0, a: 0.2, b: 0.28, text: '잼', tone: 'red' }, { lane: 2, a: 0.2, b: 0.28, text: '잼', tone: 'red' }, { lane: 0, a: 0.28, b: 0.4, text: '대기', tone: 'gray' }, { lane: 2, a: 0.28, b: 0.7, text: '더 오래 대기', tone: 'gray' }, { lane: 0, a: 0.4, b: 0.68, text: '다시, 성공', tone: 'green' }, { lane: 2, a: 0.72, b: 0.99, text: '다시, 성공', tone: 'green' }]} marks={[{ at: 0.2, text: '충돌 감지' }]} />,
    },
    {
      nav: 'CSMA/CA', title: '미리 피하는 CSMA/CA',
      body: <><p>무선에서는 내 신호가 너무 커서 보내는 동안 남의 신호를 듣기 어려워요. 그래서 와이파이는 충돌을 <b>미리 피하는</b> CSMA/CA를 써요.</p><p>조용해져도 바로 보내지 않고 정해진 시간(DIFS)과 무작위 시간을 더 기다려요. 받는 쪽은 짧은 시간(SIFS) 뒤에 ACK로 답해요.</p></>,
      note: '서로 들리지 않는 두 장치가 동시에 보내는 ‘숨은 터미널’ 문제는, 보내기 전에 RTS와 CTS로 허락을 주고받아 줄여요.',
      terms: [['CSMA/CA', '무작위로 기다려 충돌을 미리 피하는 방식. 와이파이가 쓴다.'], ['숨은 터미널', '서로의 신호가 들리지 않아 같은 곳에 동시에 보내는 문제'], ['RTS와 CTS', '보내도 되는지 묻고 허락하는 짧은 프레임']],
      dur: 9, scene: (t) => <Lanes t={t} names={['A', '공유기', 'B']} bars={[{ lane: 0, a: 0.03, b: 0.15, text: 'DIFS', tone: 'gray' }, { lane: 0, a: 0.15, b: 0.27, text: '무작위', tone: 'orange' }, { lane: 0, a: 0.27, b: 0.58, text: '데이터' }, { lane: 1, a: 0.63, b: 0.76, text: 'ACK', tone: 'green' }, { lane: 2, a: 0.27, b: 0.76, text: '다른 신호가 들려서 기다림', tone: 'gray' }, { lane: 2, a: 0.77, b: 0.89, text: 'DIFS', tone: 'gray' }, { lane: 2, a: 0.89, b: 1, text: '무작위', tone: 'orange' }]} marks={[{ at: 0.6, text: 'SIFS만 기다리고 응답', tone: 'green' }]} />,
    },
    {
      nav: '차례 정하기', title: '순서를 정하면 부딪히지 않아요',
      body: <><p>처음부터 차례를 정하는 방법도 있어요.</p><ul><li><b>폴링</b>: 대표 하나가 돌아가며 보낼 것이 있는지 물어요.</li><li><b>토큰 전달</b>: 발언권인 토큰을 돌리고, 가진 사람만 보내요.</li></ul><p>충돌은 없지만, 혼자 보내고 싶을 때도 차례를 기다려야 해요.</p></>,
      note: '앞 단원에서 본 FDM과 TDM처럼 채널을 미리 나눠 주는 방법도 있어요. FDMA, TDMA라고 불러요.',
      terms: [['토큰 전달', '토큰을 가진 장치만 보내는 방식'], ['폴링', '대표 장치가 차례로 물어보고 보내게 하는 방식']],
      dur: 9,
      scene: (t) => {
        const at = (u: number) => [320 + 150 * Math.sin(u * 2 * Math.PI), 200 - 130 * Math.cos(u * 2 * Math.PI)], hold = t > 0.25 && t < 0.55, u = t <= 0.25 ? t : hold ? 0.25 : 0.25 + ((t - 0.55) / 0.45) * 0.75, [x, y] = at(u)
        return <g><ellipse cx={320} cy={200} rx={150} ry={130} fill="none" stroke="var(--line)" strokeWidth={4} />{['A', 'B', 'C', 'D'].map((n, i) => { const [px, py] = at(i / 4); return <Block key={n} x={px - 34} y={py - 24} w={68} h={48} tone={hold && i === 1 ? 'green' : 'blue'} size={18}>{n}</Block> })}
          <circle cx={hold ? 526 : x} cy={y} r={18} fill="var(--orange)" stroke="var(--line)" strokeWidth={2} /><T x={320} y={200} bold>{hold ? 'B가 토큰을 잡고 보내요' : '토큰이 돌고 있어요'}</T><T x={320} y={394} tone="gray">주황색 원이 토큰이에요</T></g>
      },
    },
  ],
  quiz: [
    { q: '먼저 듣고 보내는데도 CSMA에서 충돌이 나는 이유는?', options: ['신호가 퍼지는 데 시간이 걸려서', '선이 너무 굵어서', '모두가 토큰을 가져서'], answer: 0, why: '멀리 있는 장치에는 이미 시작된 신호가 아직 도착하지 않았을 수 있어요.' },
    { q: '와이파이가 CSMA/CD 대신 CSMA/CA를 쓰는 이유는?', options: ['더 싸서', '보내는 동안 충돌을 알아채기 어려워서', '선이 있어서'], answer: 1, why: '내 신호가 훨씬 커서 남의 신호가 묻혀요. 그래서 미리 피해요.' },
    { q: 'CSMA/CD에서 충돌한 뒤 무작위로 기다리는 이유는?', options: ['쉬려고', '같은 시간을 기다리면 또 부딪히니까', '잼 신호가 길어서'], answer: 1, why: '둘이 똑같이 기다리면 똑같이 다시 부딪혀요.' },
  ],
}
