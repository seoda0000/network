import { lin } from '../draw/anim'
import { Block, Line, T, type Tone } from '../draw/flat'
import type { Lesson } from './types'

const FIELDS: [string, string, number, Tone, string][] = [
  ['프리앰블', '7', 82, 'gray', '1010…을 반복해 받는 쪽이 박자를 맞추게 해요'], ['SFD', '1', 46, 'gray', '10101011, 이제 프레임이 시작된다는 표시예요'], ['수신지', '6', 72, 'orange', '받을 장치의 MAC 주소예요'],
  ['송신지', '6', 72, 'orange', '보낸 장치의 MAC 주소예요'], ['타입/길이', '2', 64, 'green', '1500 이하면 길이, 1536 이상이면 타입이에요. IPv4는 0x0800'], ['데이터', '46~1500', 188, 'blue', '위층에서 받은 패킷이에요. 짧으면 46바이트까지 채워요'], ['FCS', '4', 60, 'brown', '오류를 찾는 CRC 값이에요'],
]

export const ethernet: Lesson = {
  id: 'ethernet', part: '2장 물리 계층과 데이터 링크 계층', book: '02-1', title: '이더넷',
  summary: '유선 LAN의 공통 약속인 이더넷의 표준, 케이블 이름, 프레임 모양을 알아봐요.',
  steps: [
    {
      nav: '이더넷 표준', title: 'LAN의 공통 약속, 이더넷',
      body: <><p>LAN 안에서 가장 널리 쓰는 유선 기술이 <b>이더넷</b>이에요. 어떤 케이블을 쓰고 프레임을 어떤 모양으로 만들지 함께 정해요. 그래서 물리 계층과 데이터 링크 계층에 걸쳐 있어요.</p><p>약속은 <b>IEEE 802.3</b>이라는 이름의 표준으로 정리돼 있어요. 802.3 뒤에 붙는 글자는 버전을 나타내요. 제조사가 달라도 표준을 지키면 서로 통해요.</p></>,
      terms: [['IEEE 802.3', '이더넷의 여러 규격을 모아 놓은 표준']],
      dur: 7,
      scene: (t) => <g><T x={320} y={34} bold>표준은 점점 빨라졌어요</T>{([['802.3i', '10Mbps', 60], ['802.3u', '100Mbps', 150], ['802.3ab', '1Gbps', 250], ['802.3an', '10Gbps', 350]] as const).map(([n, s, w], i) => t > i * 0.2 && <g key={n}><T x={24} y={98 + i * 86} anchor="start" bold>{n}</T><rect x={120} y={72 + i * 86} width={w * lin(t, i * 0.2, i * 0.2 + 0.2)} height={52} fill="var(--blue)" /><T x={132 + w} y={98 + i * 86} anchor="start" bold>{s}</T></g>)}<T x={320} y={420} size={14} tone="gray">막대는 순서만 나타내요. 실제로는 한 단계마다 열 배씩 빨라져요.</T></g>,
    },
    {
      nav: '표기 형태', title: '10BASE-T는 어떻게 읽을까요?',
      body: <><p>이더넷 케이블의 이름은 <b>속도, BASE, 특성</b> 순서로 읽어요.</p><ul><li>숫자는 속도예요. 그냥 숫자면 Mbps, G가 붙으면 Gbps예요.</li><li>BASE는 디지털 신호를 그대로 보내는 베이스밴드라는 뜻이에요.</li><li>뒤의 글자는 매체의 종류 같은 특성이에요.</li></ul></>,
      terms: [['BASE', '베이스밴드. 디지털 신호를 변조하지 않고 그대로 보내는 방식']],
      dur: 12,
      scene: (t) => { const ex = [['10', 'T', '10Mbps', '트위스티드 페어 케이블'], ['1000', 'SX', '1000Mbps', '짧은 파장의 광섬유'], ['1000', 'LX', '1000Mbps', '긴 파장의 광섬유'], ['10G', 'T', '10Gbps', '트위스티드 페어 케이블']][Math.min(3, Math.floor(t * 4))]
        return <g>{([[ex[0], 40, 150, 'blue', ex[2]], ['BASE', 200, 170, 'gray', '베이스밴드'], [ex[1], 400, 190, 'orange', ex[3]]] as const).map(([s, x, w, c, d], i) => <g key={i}><Block x={x} y={110} w={w} h={90} tone={c} size={32}>{s}</Block><Line x1={x + w / 2} y1={206} x2={x + w / 2} y2={250} arrow tone={c} /><T x={x + w / 2} y={274} bold>{d}</T></g>)}<T x={385} y={155} size={32} bold>-</T><T x={320} y={350} tone="gray">{`${ex[0]}BASE-${ex[1]}`}</T></g> },
    },
    {
      nav: '매체 종류', title: '글자로 매체를 알아봐요',
      body: <><p>특성 자리의 첫 글자를 보면 어떤 매체인지 알 수 있어요. 트위스티드 페어와 광섬유는 다음 단원에서 자세히 봐요.</p><p>속도가 같아도 매체가 다르면 이름이 달라요. 1Gbps라도 랜선이면 1000BASE-T, 먼 거리용 광섬유면 1000BASE-LX예요.</p></>,
      scene: () => <g>{([['C', '동축 케이블', '10BASE-5처럼 옛 규격은 거리를 적기도 해요', 'brown'], ['T', '트위스티드 페어 케이블', '우리가 흔히 쓰는 랜선이에요', 'blue'], ['S', '짧은 파장의 광섬유', '가까운 거리에 써요', 'green'], ['L', '긴 파장의 광섬유', '먼 거리에 써요', 'orange']] as const).map(([a, b, c, tone], i) => <g key={a}><Block x={50} y={34 + i * 96} w={80} h={72} tone={tone} size={30}>{a}</Block><T x={160} y={56 + i * 96} anchor="start" bold size={18}>{b}</T><T x={160} y={84 + i * 96} anchor="start" tone="gray">{c}</T></g>)}</g>,
    },
    {
      nav: '프레임 구조', title: '이더넷 프레임 뜯어보기',
      body: <><p>이더넷 프레임은 정해진 순서로 칸이 나뉘어 있어요. 숫자는 바이트예요. 시간 막대를 움직여 한 칸씩 살펴보세요.</p><p>수신지 주소가 앞쪽에 있어서, 스위치는 앞부분만 읽어도 어디로 보낼지 알 수 있어요.</p></>,
      note: 'SFD까지 합쳐 프리앰블 8바이트라고 부르기도 해요. 둘은 박자를 맞추는 신호라서 프레임 길이를 셀 때는 빼요.',
      terms: [['이더넷', '유선 LAN에서 가장 널리 쓰는 표준. IEEE 802.3'], ['프리앰블', '프레임 앞에서 박자를 맞추게 하는 규칙적인 비트'], ['FCS', '프레임 끝에 붙는 CRC 값']],
      dur: 16,
      scene: (t) => {
        const k = Math.min(6, Math.floor(t * 7)); let x = 28
        return <g>{FIELDS.map(([n, b, w, tone], i) => { const at = x; x += w; return <g key={n} opacity={i === k ? 1 : 0.5}><Block x={at} y={i === k ? 88 : 100} w={w - 3} h={76} tone={tone} size={14}>{n}</Block><T x={at + w / 2} y={196} size={14}>{b}</T>{i === k && <Line x1={at + w / 2} y1={212} x2={320} y2={262} tone={tone} />}</g> })}
          <Block x={60} y={264} w={520} h={92} tone={FIELDS[k][3]} /><T x={320} y={290} bold size={18}>{`${FIELDS[k][0]} ${FIELDS[k][1]}바이트`}</T><T x={320} y={326}>{FIELDS[k][4]}</T></g>
      },
    },
    {
      nav: '프레임 길이', title: '너무 짧아도, 너무 길어도 안 돼요',
      body: <><p>이더넷 프레임은 <b>64바이트 이상</b>이어야 해요. 너무 짧으면 충돌 소식이 돌아오기 전에 다 보내 버려서 충돌을 알아챌 수 없거든요.</p><p>데이터는 <b>1,500바이트까지</b>예요. 이 한도를 <b>MTU</b>라고 해요. 한 장치가 선을 너무 오래 차지하지 못하게 막아 줘요.</p></>,
      note: '10Mbps 이더넷에서 64바이트(512비트)를 보내는 데 51.2µs가 걸려요. 신호가 가장 먼 곳까지 갔다 오는 시간보다 길게 잡은 거예요.',
      terms: [['MTU', '프레임 하나에 실을 수 있는 데이터의 최대 크기. 이더넷은 1,500바이트']],
      dur: 8,
      scene: (t) => {
        const go = lin(t, 0, 0.45), back = lin(t, 0.45, 0.9)
        return <g><T x={320} y={34} bold>충돌 소식은 한 번 왕복해야 도착해요</T><Block x={20} y={62} w={70} h={54} tone="blue">A</Block><Block x={550} y={62} w={70} h={54}>D</Block><rect x={92} y={80} width={456} height={18} fill="var(--slab)" /><rect x={92} y={80} width={456 * go} height={18} fill="var(--blue)" />{t > 0.45 && <rect x={548 - 456 * back} y={80} width={456 * back} height={18} fill="var(--red)" />}{t > 0.45 && <T x={548} y={138} anchor="end" tone="red" bold>여기서 충돌</T>}
          {([['짧은 프레임', 0.35, 200, '소식이 오기 전에 끝나서 모르고 지나가요', 'red'], ['64바이트 프레임', 0.95, 310, '보내는 중에 소식이 와서 알아채요', 'green']] as const).map(([n, len, y, msg, tone]) => <g key={n}><T x={20} y={y + 18} anchor="start" bold>{n}</T><rect x={150} y={y} width={470 * Math.min(t, len)} height={36} fill="var(--blue)" />{t > 0.9 && <T x={150} y={y + 56} anchor="start" bold tone={tone}>{msg}</T>}</g>)}
          {t > 0.9 && <Line x1={150 + 470 * 0.9} y1={186} x2={150 + 470 * 0.9} y2={350} tone="red" dashed />}</g>
      },
    },
    {
      nav: '토큰 링', title: '이더넷 말고 토큰 링도 있었어요',
      body: <><p><b>토큰 링</b>은 호스트들을 고리처럼 잇고 <b>토큰</b>이라는 발언권을 돌려요. 토큰을 가진 호스트만 보낼 수 있어요.</p><p>동시에 보내는 일이 없어 부딪히지 않지만, 혼자 보내고 싶을 때도 차례를 기다려야 해요. 지금은 이더넷에 밀려 거의 쓰지 않아요.</p></>,
      terms: [['토큰 링', '고리로 이은 호스트들이 토큰을 돌려 가며 차례로 보내는 LAN 기술']],
      dur: 9,
      scene: (t) => {
        const at = (u: number) => [320 + 150 * Math.sin(u * 2 * Math.PI), 200 - 130 * Math.cos(u * 2 * Math.PI)], hold = t > 0.25 && t < 0.55, u = t <= 0.25 ? t : hold ? 0.25 : 0.25 + ((t - 0.55) / 0.45) * 0.75, [x, y] = at(u)
        return <g><ellipse cx={320} cy={200} rx={150} ry={130} fill="none" stroke="var(--line)" strokeWidth={4} />{['A', 'B', 'C', 'D'].map((n, i) => { const [px, py] = at(i / 4); return <Block key={n} x={px - 34} y={py - 24} w={68} h={48} tone={hold && i === 1 ? 'green' : 'blue'} size={18}>{n}</Block> })}
          <circle cx={hold ? 526 : x} cy={y} r={18} fill="var(--orange)" stroke="var(--line)" strokeWidth={2} /><T x={320} y={200} bold>{hold ? 'B가 토큰을 잡고 보내요' : '토큰이 돌고 있어요'}</T><T x={320} y={394} tone="gray">주황색 원이 토큰이에요</T></g>
      },
    },
  ],
  quiz: [
    { q: '10GBASE-T를 바르게 읽은 것은?', options: ['10Mbps, 광섬유', '10Gbps, 트위스티드 페어 케이블', '10Gbps, 동축 케이블'], answer: 1, why: '10G는 10Gbps, T는 트위스티드 페어예요.' },
    { q: '이더넷 프레임 끝의 FCS가 하는 일은?', options: ['수신지를 알린다', '박자를 맞춘다', '오류를 찾는다'], answer: 2, why: 'FCS에는 CRC 값이 들어 있어요. 값이 맞지 않으면 프레임을 버려요.' },
    { q: '타입/길이 칸의 값이 1536 이상이면 무엇을 뜻할까요?', options: ['데이터의 길이', '안에 든 프로토콜의 종류'], answer: 1, why: '1500 이하면 길이, 1536 이상이면 타입이에요.' },
  ],
}
