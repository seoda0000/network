import { lin } from '../draw/anim'
import { Block, Line, T, type Tone } from '../draw/flat'
import { Star } from '../draw/star'
import type { Lesson } from './types'

const FIELDS: [string, string, number, Tone, string][] = [
  ['프리앰블', '7', 82, 'gray', '1010…을 반복해 받는 쪽이 박자를 맞추게 해요'], ['SFD', '1', 46, 'gray', '10101011, 이제 프레임이 시작된다는 표시예요'], ['목적지', '6', 72, 'orange', '받을 장치의 MAC 주소예요'],
  ['출발지', '6', 72, 'orange', '보낸 장치의 MAC 주소예요'], ['종류', '2', 52, 'green', '안에 무엇이 들었는지 알려요. IPv4는 0x0800'], ['데이터', '46~1500', 200, 'blue', '위층에서 받은 패킷이에요. 짧으면 46바이트까지 채워요'], ['FCS', '4', 60, 'brown', '오류를 찾는 CRC 값이에요'],
]

export const ethernet: Lesson = {
  id: 'ethernet', part: '데이터링크 계층', title: 'MAC 주소와 이더넷',
  summary: '유선 LAN의 표준인 이더넷이 프레임을 어떻게 생기게 만들었는지 뜯어봐요.',
  steps: [
    {
      nav: 'MAC 주소', title: '랜카드마다 붙은 주소',
      body: <><p><b>MAC 주소</b>는 랜카드에 붙은 48비트 주소예요. 두 자리 16진수 여섯 묶음으로 적어요.</p><p>앞의 세 묶음은 <b>제조사</b> 번호이고, 뒤의 세 묶음은 제조사가 제품마다 다르게 붙여요.</p></>,
      note: '요즘 스마트폰은 추적을 막으려고 와이파이마다 임의의 MAC 주소를 쓰기도 해요.',
      terms: [['MAC 주소', '랜카드를 구별하는 48비트 주소. 물리 주소라고도 한다.'], ['OUI', 'MAC 주소 앞 24비트. 제조사를 나타낸다.']],
      scene: () => <g>{['00', '1A', '2B', '3C', '4D', '5E'].map((h, i) => <g key={i}><Block x={32 + i * 98} y={130} w={84} h={74} tone={i < 3 ? 'orange' : 'blue'} mono size={28}>{h}</Block>{i < 5 && <T x={123 + i * 98} y={166} size={24} bold>:</T>}<T x={74 + i * 98} y={224} mono size={14}>{parseInt(h, 16).toString(2).padStart(8, '0')}</T></g>)}
        <Line x1={32} y1={252} x2={312} y2={252} tone="orange" width={4} /><T x={172} y={278} bold>제조사 번호 24비트</T><Line x1={326} y1={252} x2={606} y2={252} tone="blue" width={4} /><T x={466} y={278} bold>제품 번호 24비트</T></g>,
    },
    {
      nav: '프레임 구조', title: '이더넷 프레임 뜯어보기',
      body: <><p>이더넷 프레임은 정해진 순서로 칸이 나뉘어 있어요. 숫자는 바이트예요. 시간 막대를 움직여 한 칸씩 살펴보세요.</p><p>목적지가 앞쪽에 있어서, 스위치는 앞부분만 읽어도 어디로 보낼지 알 수 있어요.</p></>,
      note: '프리앰블과 SFD는 박자를 맞추는 신호라서 프레임 길이를 셀 때 넣지 않아요.',
      terms: [['이더넷', '유선 LAN에서 가장 널리 쓰는 표준. IEEE 802.3'], ['프리앰블', '프레임 앞에서 박자를 맞추게 하는 규칙적인 비트'], ['FCS', '프레임 끝에 붙는 CRC 값']],
      dur: 16,
      scene: (t) => {
        const k = Math.min(6, Math.floor(t * 7)); let x = 28
        return <g>{FIELDS.map(([n, b, w, tone], i) => { const at = x; x += w; return <g key={n} opacity={i === k ? 1 : 0.5}><Block x={at} y={i === k ? 88 : 100} w={w - 3} h={76} tone={tone} size={14}>{n}</Block><T x={at + w / 2} y={196} size={14}>{b}</T>{i === k && <Line x1={at + w / 2} y1={212} x2={320} y2={262} tone={tone} />}</g> })}
          <Block x={60} y={264} w={520} h={92} tone={FIELDS[k][3]} /><T x={320} y={290} bold size={18}>{`${FIELDS[k][0]} ${FIELDS[k][1]}바이트`}</T><T x={320} y={326}>{FIELDS[k][4]}</T></g>
      },
    },
    {
      nav: '유니캐스트', title: '한 명에게, 또는 모두에게',
      body: <><p>한 장치에게 보내면 <b>유니캐스트</b>, 같은 LAN의 모두에게 보내면 <b>브로드캐스트</b>예요.</p><p>브로드캐스트의 목적지 주소는 비트가 모두 1인 <b>FF:FF:FF:FF:FF:FF</b>예요. 상대의 주소를 아직 모를 때 이렇게 모두에게 물어봐요.</p></>,
      note: 'IP 주소로 MAC 주소를 알아내는 ARP가 브로드캐스트를 쓰는 대표적인 예예요. 정해진 무리에게만 보내는 멀티캐스트도 있어요.',
      terms: [['유니캐스트', '한 장치에게만 보내는 전송'], ['브로드캐스트', '같은 네트워크의 모두에게 보내는 전송'], ['ARP', 'IP 주소에 해당하는 MAC 주소를 알아내는 프로토콜']],
      dur: 9, scene: (t) => t < 0.5 ? <Star t={lin(t, 0, 0.42)} shot={{ src: 'A', dst: 'D', out: ['D'] }} note="유니캐스트: D에게만" /> : <Star t={lin(t, 0.5, 0.92)} shot={{ src: 'A', dst: '*', out: ['B', 'C', 'D'] }} note="브로드캐스트: 모두에게" />,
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
  ],
  quiz: [
    { q: 'MAC 주소의 길이는?', options: ['32비트', '48비트', '128비트'], answer: 1, why: '두 자리 16진수(8비트)가 여섯 묶음이니 48비트예요. 32비트와 128비트는 IPv4와 IPv6 주소의 길이예요.' },
    { q: '이더넷 프레임 끝의 FCS가 하는 일은?', options: ['목적지를 알린다', '박자를 맞춘다', '오류를 찾는다'], answer: 2, why: 'FCS에는 CRC 값이 들어 있어요. 값이 맞지 않으면 프레임을 버려요.' },
    { q: 'FF:FF:FF:FF:FF:FF로 보내면 누가 받나요?', options: ['아무도 안 받는다', '같은 LAN의 모두', '인터넷의 모두'], answer: 1, why: '브로드캐스트는 같은 LAN 안에서만 퍼져요. 라우터는 이 프레임을 넘기지 않아요.' },
  ],
}
