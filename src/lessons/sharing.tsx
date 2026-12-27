import { lin } from '../draw/anim'
import { Block, Line, T, type Tone } from '../draw/flat'
import type { Lesson } from './types'

const TONES: Tone[] = ['blue', 'orange', 'green']
const Ends = () => <g>{[0, 1, 2].map((i) => <g key={i}><Block x={12} y={95 + i * 90} w={64} tone={TONES[i]}>{'ABC'[i]}</Block><Block x={564} y={95 + i * 90} w={64} tone={TONES[i]}>{'ABC'[i]}</Block></g>)}</g>
const Tdm = ({ t, slots }: { t: number; slots: (number | null)[] }) => <g><Ends />
  <rect x={130} y={175} width={380} height={60} fill="var(--slab)" stroke="var(--line)" />
  {[0, 1, 2].map((i) => <g key={i}><Line x1={78} y1={115 + i * 90} x2={128} y2={190 + i * 15} /><Line x1={512} y1={190 + i * 15} x2={562} y2={115 + i * 90} arrow /></g>)}
  {slots.map((s, i) => {
    const x = 130 - 48 * (i + 1) + t * (48 * slots.length + 380)
    return x >= 129 && x <= 463 && (s === null ? <rect key={i} x={x} y={183} width={44} height={44} fill="none" stroke="var(--mut)" strokeDasharray="4 4" /> : <Block key={i} x={x} y={183} w={44} h={44} tone={TONES[s]}>{'ABC'[s]}</Block>)
  })}
</g>

export const sharing: Lesson = {
  id: 'sharing', part: '물리 계층', title: '길을 함께 쓰는 법',
  summary: '링크 하나로 양쪽이 말하고, 여러 사람이 나눠 쓰는 방법을 알아봐요.',
  steps: [
    {
      nav: '전송 방향', title: '한쪽만, 번갈아, 동시에',
      body: <><ul><li><b>단방향</b>: 한쪽으로만 보내요. 키보드에서 컴퓨터로 가는 신호가 그래요.</li><li><b>반이중</b>: 양쪽 다 보낼 수 있지만 한 번에 한쪽만 가능해요. 무전기가 그래요.</li><li><b>전이중</b>: 양쪽이 동시에 보내요. 전화 통화와 요즘 랜선 연결이 그래요.</li></ul></>,
      terms: [['단방향', '한쪽 방향으로만 보내는 방식'], ['반이중', '양방향이지만 한 번에 한쪽만 보내는 방식'], ['전이중', '양쪽이 동시에 보내는 방식']],
      dur: 6,
      scene: (t) => {
        const Dot = ({ u, y, back }: { u: number; y: number; back?: boolean }) => (u > 0 && u < 1 ? <rect x={(back ? 505 - u * 390 : 115 + u * 390)} y={y - 9} width={20} height={18} fill={back ? 'var(--orange)' : 'var(--blue)'} stroke="var(--line)" /> : null)
        return <g>{['단방향', '반이중', '전이중'].map((n, i) => <g key={n}><T x={320} y={42 + i * 130} bold size={17}>{n}</T><rect x={110} y={60 + i * 130} width={420} height={56} fill="var(--slab)" /><Block x={24} y={62 + i * 130} w={84} h={52} tone="blue">왼쪽</Block><Block x={532} y={62 + i * 130} w={84} h={52} tone="orange">오른쪽</Block></g>)}
          {[0, 0.15, 0.3, 0.45].map((d) => <g key={d}><Dot u={lin(t, d, d + 0.5)} y={88} /><Dot u={lin(t, d, d + 0.5)} y={334} /><Dot u={lin(t, d, d + 0.5)} y={362} back /></g>)}
          {[0, 0.1].map((d) => <g key={d}><Dot u={lin(t, d, d + 0.35)} y={218} /><Dot u={lin(t, 0.5 + d, 0.85 + d)} y={218} back /></g>)}</g>
      },
    },
    {
      nav: 'FDM', title: '주파수를 나눠 쓰는 FDM',
      body: <><p>링크 하나를 여럿이 나눠 쓰는 기술을 <b>다중화</b>라고 해요.</p><p><b>FDM</b>은 주파수를 차선처럼 나눠요. 라디오 방송국마다 주파수가 다른 것과 같아요. 모두가 <b>동시에</b> 보내지만 각자 자기 차선만 써요.</p></>,
      note: '광섬유에서 색(파장)이 다른 빛을 함께 보내는 방식은 WDM이라고 해요. 원리는 FDM과 같아요.',
      terms: [['다중화', '여러 신호가 링크 하나를 함께 쓰게 하는 기술'], ['FDM', '주파수 대역을 나눠 동시에 보내는 다중화'], ['WDM', '파장이 다른 빛을 광섬유 하나로 함께 보내는 다중화'], ['보호 대역', '옆 대역과 섞이지 않도록 비워 둔 주파수']],
      dur: 5,
      scene: (t) => <g><Ends /><rect x={130} y={80} width={380} height={250} fill="var(--slab)" stroke="var(--line)" />
        {[0, 1, 2].map((i) => <g key={i}><rect x={130} y={90 + i * 82} width={380} height={66} style={{ fill: `var(--${TONES[i]})` }} opacity={0.3} />{[0, 1, 2, 3].map((k) => <Block key={k} x={134 + ((t + k / 4) % 1) * 328} y={103 + i * 82} w={40} tone={TONES[i]}>{'ABC'[i]}</Block>)}</g>)}
        <Line x1={118} y1={332} x2={118} y2={82} arrow /><T x={320} y={52} bold>차선마다 주파수가 달라요</T><T x={320} y={360} tone="gray">차선 사이의 빈틈은 섞이지 않게 비워 둔 보호 대역이에요</T></g>,
    },
    {
      nav: 'TDM', title: '시간을 나눠 쓰는 TDM',
      body: <><p><b>TDM</b>은 시간을 잘게 쪼개 차례를 정해요. A, B, C, 다시 A, B, C 순서로 링크 전체를 잠깐씩 써요.</p><p>차례가 고정되어 있어서 보낼 것이 없는 사람의 칸은 <b>빈 채로</b> 지나가요. 그림의 점선 칸이 그거예요.</p></>,
      terms: [['TDM', '시간을 칸으로 나눠 차례로 보내는 다중화'], ['타임 슬롯', '한 사람에게 주어진 시간 칸']],
      dur: 8, scene: (t) => <g><Tdm t={t} slots={[0, 1, 2, 0, null, 2, 0, null, null, 0, 1, 2]} /><T x={320} y={360} tone="gray">차례가 되었는데 보낼 것이 없으면 칸이 비어요</T></g>,
    },
    {
      nav: '통계적 TDM', title: '보낼 것이 있는 사람만 쓰기',
      body: <><p><b>통계적 TDM</b>은 고정된 차례를 없애고 보낼 것이 있는 사람에게만 칸을 줘요. 낭비가 없지요.</p><p>대신 누구의 데이터인지 순서만 보고는 알 수 없으니 칸마다 <b>주소</b>를 붙여야 해요. 지금의 인터넷도 이렇게 필요할 때마다 나눠 써요.</p></>,
      note: '주소를 붙이는 일은 다음 층인 데이터링크 계층에서 본격적으로 배워요.',
      terms: [['통계적 TDM', '보낼 데이터가 있는 쪽에만 시간 칸을 주는 다중화']],
      dur: 7, scene: (t) => <g><Tdm t={t} slots={[0, 1, 2, 0, 2, 0, 0, 1, 2]} /><T x={320} y={360} tone="gray">같은 데이터를 빈칸 없이 더 짧은 시간에 보내요</T></g>,
    },
  ],
  quiz: [
    { q: '무전기처럼 번갈아 말하는 방식은?', options: ['단방향', '반이중', '전이중'], answer: 1, why: '양쪽 모두 보낼 수 있지만 동시에는 안 되니 반이중이에요.' },
    { q: 'FDM과 TDM의 차이로 알맞은 것은?', options: ['FDM은 주파수를, TDM은 시간을 나눈다', 'FDM은 무선에서만 쓴다', 'TDM은 모두 동시에 보낸다'], answer: 0, why: 'FDM은 각자 다른 주파수로 동시에, TDM은 같은 주파수를 차례로 써요.' },
    { q: '통계적 TDM에서 칸마다 주소가 필요한 이유는?', options: ['칸이 더 커져서', '차례가 정해져 있지 않아 누구 것인지 알 수 없어서', '잡음을 줄이려고'], answer: 1, why: '일반 TDM은 순서가 곧 주인이지만, 통계적 TDM은 순서가 그때그때 달라요.' },
  ],
}
