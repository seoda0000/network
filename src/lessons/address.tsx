import { lin } from '../draw/anim'
import { Bits, Block, Line, T, type Tone } from '../draw/flat'
import { SubnetLab } from '../labs/SubnetLab'
import { parseIp, subnet, toBits32, toIp } from '../lib/ip'
import type { ReactNode } from 'react'
import type { Lesson } from './types'

/** 네 옥텟 가운데 앞의 net개를 네트워크 부분으로 칠한다. */
const Octets = ({ y, parts, net, h = 50 }: { y: number; parts: (string | number)[]; net: number; h?: number }) => <g>
  {parts.map((p, i) => <Block key={i} x={150 + i * 118} y={y} w={112} h={h} tone={i < net ? 'orange' : 'blue'} mono size={18}>{p}</Block>)}
</g>
const HOST = parseIp('192.168.0.77')!
const last = (n: number) => toBits32(n).slice(24)

export const address: Lesson = {
  id: 'address', part: '3장 네트워크 계층', book: '03-2 앞부분', title: 'IP 주소',
  summary: 'IP 주소 하나에 들어 있는 두 가지 정보와, 그 경계를 정하는 방법을 배워요.',
  steps: [
    {
      nav: '두 부분', title: '동네와 집을 함께 담은 주소',
      body: <><p>IP 주소는 두 부분으로 이루어져요.</p><ul><li><b>네트워크 주소</b>: 어느 네트워크인지 알려요. 동네 이름과 같아요.</li><li><b>호스트 주소</b>: 그 안의 어느 호스트인지 알려요. 집 번호와 같아요.</li></ul><p>같은 네트워크에 있는 호스트들은 네트워크 주소가 모두 같아요. 라우터는 이 부분만 보고 길을 찾아요.</p></>,
      note: '교재마다 네트워크 ID, 호스트 ID라고도 불러요.',
      terms: [['네트워크 주소', 'IP 주소에서 호스트가 속한 네트워크를 나타내는 부분'], ['호스트 주소', 'IP 주소에서 네트워크 안의 호스트를 나타내는 부분']],
      scene: () => <g>{[['우리 집', '192.168.0', ['.5', '.7', '.9']], ['도서관', '172.16.3', ['.5', '.20', '.31']]].map(([n, net, hosts], k) => <g key={k}><rect x={20 + k * 310} y={50} width={290} height={300} rx={14} fill="var(--slab)" opacity={0.6} /><T x={165 + k * 310} y={78} bold size={17}>{n as string}</T>{(hosts as string[]).map((h, i) => <g key={h}><Block x={50 + k * 310} y={110 + i * 74} w={140} h={52} tone="orange" mono size={18}>{net as string}</Block><Block x={192 + k * 310} y={110 + i * 74} w={88} h={52} tone="blue" mono size={18}>{h}</Block></g>)}</g>)}<Block x={150} y={376} w={24} h={24} tone="orange" /><T x={184} y={389} anchor="start">네트워크 주소</T><Block x={350} y={376} w={24} h={24} tone="blue" /><T x={384} y={389} anchor="start">호스트 주소</T></g>,
    },
    {
      nav: '클래스풀', title: '크기를 A, B, C로 나눴던 때',
      body: <><p>어디까지가 네트워크 주소일까요? 처음에는 <b>클래스</b>로 정했어요.</p><p>A 클래스는 네트워크 부분이 8비트라 호스트가 아주 많고, C 클래스는 24비트라 254대까지만 돼요. 주소의 맨 앞 숫자를 보면 어느 클래스인지 알 수 있어요.</p></>,
      note: 'D 클래스는 멀티캐스트용, E 클래스는 연구용으로 따로 떼어 두었어요.',
      terms: [['클래스풀 주소 체계', '클래스에 따라 네트워크 부분의 길이를 정하는 옛 방식']],
      scene: () => <g>{([['A', 1, '0~127', '16,777,214대'], ['B', 2, '128~191', '65,534대'], ['C', 3, '192~223', '254대']] as const).map(([n, net, range, hosts], i) => <g key={n}><Block x={20} y={40 + i * 125} w={104} h={50} size={20}>{`${n} 클래스`}</Block><Octets y={40 + i * 125} net={net} parts={[0, 1, 2, 3].map((k) => (k < net ? '네트워크' : '호스트'))} /><T x={150} y={112 + i * 125} anchor="start">{`첫 숫자 ${range}`}</T><T x={616} y={112 + i * 125} anchor="end">{`한 네트워크에 ${hosts}`}</T></g>)}</g>,
    },
    {
      nav: '낭비 문제', title: '중간 크기가 없으면 낭비가 커요',
      body: <><p>컴퓨터가 300대인 회사를 생각해 봐요. C 클래스는 254대까지라 모자라고, B 클래스를 받으면 6만 개가 넘는 주소가 놀아요.</p><p>그래서 경계를 클래스에 묶지 않고 필요한 만큼 자유롭게 정하는 <b>클래스리스 주소 체계</b>를 쓰게 됐어요. 지금은 모두 이 방식이에요.</p></>,
      terms: [['클래스리스 주소 체계', '클래스 대신 서브넷 마스크로 네트워크 부분의 길이를 자유롭게 정하는 방식'], ['서브네팅', '네트워크를 더 작은 네트워크로 나누는 일']],
      dur: 6,
      scene: (t) => <g><T x={320} y={34} bold size={17}>300대가 쓸 주소를 고른다면</T>{([['C 클래스', '254개, 46대가 못 받아요', 30, 'red'], ['B 클래스', '65,534개, 거의 다 놀아요', 560, 'red'], ['클래스리스 /23', '510개, 알맞아요', 60, 'green']] as const).map(([n, d, w, tone], i) => t > i * 0.25 && <g key={n}><T x={40} y={92 + i * 112} anchor="start" bold>{n}</T><T x={600} y={92 + i * 112} anchor="end" bold tone={tone}>{d}</T><rect x={40} y={108 + i * 112} width={w * lin(t, i * 0.25, i * 0.25 + 0.2)} height={42} style={{ fill: `var(--${tone})` }} opacity={0.65} /><rect x={40} y={108 + i * 112} width={Math.min(w, i === 1 ? 4 : 35)} height={42} fill="var(--blue)" /></g>)}<T x={320} y={412} size={14} tone="gray">파랑은 실제로 쓰는 주소예요. 막대 길이는 비율을 줄여 그렸어요.</T></g>,
    },
    {
      nav: '서브넷 마스크', title: '경계를 알려 주는 서브넷 마스크',
      body: <><p><b>서브넷 마스크</b>는 네트워크 부분은 1, 호스트 부분은 0으로 채운 32비트예요. IP 주소와 짝을 이뤄 경계가 어디인지 알려 줘요.</p><p>255.255.255.0은 앞의 24비트가 모두 1이에요. 그러니 앞의 세 덩어리가 네트워크 주소예요.</p></>,
      terms: [['서브넷 마스크', '네트워크 부분을 1, 호스트 부분을 0으로 표시한 32비트 값']],
      scene: () => <g><T x={76} y={85} bold>IP 주소</T><Octets y={60} net={3} parts={[192, 168, 0, 77]} /><T x={76} y={185} bold>마스크</T><Octets y={160} net={3} parts={[255, 255, 255, 0]} /><T x={76} y={277} bold>2진수로</T><Octets y={252} net={3} parts={['11111111', '11111111', '11111111', '00000000']} /><Line x1={150} y1={330} x2={498} y2={330} tone="orange" width={4} /><T x={324} y={356} bold>1이 있는 곳은 네트워크</T><Line x1={506} y1={330} x2={616} y2={330} tone="blue" width={4} /><T x={561} y={356} bold>0은 호스트</T></g>,
    },
    {
      nav: 'AND 연산', title: '겹쳐 보면 네트워크 주소가 나와요',
      body: <><p>IP 주소와 서브넷 마스크를 <b>비트 AND</b> 하면 네트워크 주소가 나와요. AND는 둘 다 1일 때만 1이에요.</p><p>마스크가 1인 자리는 원래 비트가 그대로 남고, 0인 자리는 모두 0이 돼요. 그림은 192.168.0.77과 /26 마스크의 마지막 8비트예요.</p></>,
      terms: [['비트 AND', '두 비트가 모두 1일 때만 1이 되는 연산']],
      dur: 9,
      scene: (t) => {
        const s = subnet(HOST, 26), n = Math.floor(t * 9.5), W = 52, x = 190
        const tone = (i: number): Tone => (i < 2 ? 'orange' : 'blue')
        return <g><T x={170} y={83} anchor="end" bold>IP의 77</T><Bits bits={last(HOST)} x={x} y={60} cell={W} h={46} size={20} tone={tone} /><T x={170} y={153} anchor="end" bold>마스크의 192</T><Bits bits={last(s.mask)} x={x} y={130} cell={W} h={46} size={20} tone={tone} /><Line x1={60} y1={200} x2={610} y2={200} /><T x={170} y={245} anchor="end" bold>AND 결과</T><Bits bits={last(s.network).slice(0, n)} x={x} y={222} cell={W} h={46} size={20} tone={tone} />
          {n < 8 && <rect x={x + n * W - 2} y={52} width={W + 2} height={226} fill="none" stroke="var(--green)" strokeWidth={4} rx={4} />}{n > 7 && <><T x={320} y={324} size={18} bold>{`01000000은 64예요`}</T><T x={320} y={364} size={18} bold tone="green">{`네트워크 주소는 ${toIp(s.network)}`}</T></>}</g>
      },
    },
    {
      nav: 'CIDR 표기', title: '마스크를 짧게 적는 법',
      body: <><p>서브넷 마스크를 매번 적으면 길어요. 그래서 1이 몇 개인지만 세어 주소 뒤에 <b>/24</b>처럼 붙여요. 이것이 <b>CIDR 표기법</b>이에요.</p><p>숫자가 1 커질 때마다 네트워크는 반으로 나뉘어요. /24는 주소가 256개, /25는 128개, /26은 64개예요.</p></>,
      note: '첫 주소와 마지막 주소는 따로 쓰는 데가 있어서, 호스트에게 줄 수 있는 것은 2개씩 적어요.',
      terms: [['CIDR 표기법', 'IP 주소 뒤에 /와 네트워크 부분의 비트 수를 적는 방법']],
      dur: 10,
      scene: (t) => { const p = 24 + Math.min(4, Math.floor(t * 5)), n = 2 ** (p - 24); return <g><T x={320} y={52} mono size={30}>{`192.168.0.0/${p}`}</T><T x={320} y={96} tone="gray">{`마스크 ${toIp(subnet(HOST, p).mask)}`}</T>{Array.from({ length: n }, (_, i) => <Block key={i} x={40 + (i * 560) / n} y={140} w={560 / n - 3} h={110} tone={i % 2 ? 'blue' : 'orange'} mono size={n > 8 ? 10 : n > 4 ? 15 : 18}>{`.${(i * 256) / n}`}</Block>)}<T x={320} y={296} size={18} bold>{`네트워크 ${n}개, 주소는 ${256 / n}개씩`}</T><T x={320} y={330}>{`호스트에 줄 수 있는 주소는 ${256 / n - 2}개씩`}</T></g> },
    },
    {
      nav: '특별한 두 주소', title: '맨 앞과 맨 뒤는 비워 둬요',
      body: <><p>한 네트워크에서 두 주소는 호스트에게 주지 않아요.</p><ul><li>호스트 부분이 <b>모두 0</b>이면 네트워크 자체를 가리켜요.</li><li>호스트 부분이 <b>모두 1</b>이면 그 네트워크의 모두에게 보내는 브로드캐스트 주소예요.</li></ul><p>그래서 줄 수 있는 호스트 주소는 늘 전체에서 <b>2를 뺀</b> 개수예요.</p></>,
      terms: [['브로드캐스트 주소', '호스트 부분이 모두 1인 주소. 그 네트워크의 모든 호스트를 뜻한다.']],
      scene: () => <g><T x={320} y={40} mono size={24}>192.168.0.0/24</T>{([['.0', '네트워크 자체', 'red', 80], ['.1', '', 'green', 60], ['.2', '', 'green', 60], ['...', '호스트에 주는 주소 254개', 'green', 190], ['.254', '', 'green', 70], ['.255', '브로드캐스트', 'red', 80]] as const).reduce<{ x: number; out: ReactNode[] }>((a, [n, d, tone, w]) => { a.out.push(<g key={n}><Block x={a.x} y={120} w={w - 4} h={84} tone={tone} mono size={18}>{n}</Block>{d && <><Line x1={a.x + w / 2 - 2} y1={210} x2={a.x + w / 2 - 2} y2={250} tone={tone} /><T x={a.x + w / 2 - 2} y={272} bold size={14}>{d}</T></>}</g>); return { x: a.x + w, out: a.out } }, { x: 52, out: [] }).out}<T x={320} y={346} size={18}>256 − 2 = <tspan fontWeight={700}>254개</tspan></T></g>,
    },
    { nav: '직접 해 보기', title: '서브넷을 직접 나눠 보세요', body: <><p>접두사 길이를 옮기면서 주황과 파랑의 경계가 어떻게 움직이는지 보세요.</p><p>도전: 컴퓨터가 50대인 교실에 알맞은 가장 작은 네트워크는 / 몇일까요?</p></>, note: '답: /26이에요. 62대까지 쓸 수 있어요. /27은 30대까지라 모자라요.', lab: SubnetLab },
  ],
  quiz: [
    { q: '서브넷 마스크 255.255.255.0을 CIDR로 적으면?', options: ['/8', '/16', '/24', '/32'], answer: 2, why: '255는 1이 여덟 개예요. 세 번 나오니 24개예요.' },
    { q: '/24 네트워크에서 호스트에게 줄 수 있는 주소는?', options: ['256개', '255개', '254개'], answer: 2, why: '네트워크 주소와 브로드캐스트 주소 2개를 빼요.' },
    { q: '10.0.0.5/24와 10.0.1.5/24는 같은 네트워크일까요?', options: ['같다', '다르다'], answer: 1, why: '앞의 24비트가 10.0.0과 10.0.1로 달라요. /16이었다면 같은 네트워크예요.' },
  ],
}
