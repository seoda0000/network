import { lin } from '../draw/anim'
import { Block, Curve, Line, T } from '../draw/flat'
import { DelayLab } from '../labs/DelayLab'
import { formatRate, nyquist, shannon } from '../lib/capacity'
import type { Lesson } from './types'

/** 링크 위를 지나가는 프레임. 길이는 전송 지연, 이동은 전파 지연을 나타낸다. */
const Road = ({ t, y, tx, pr, name, tone }: { t: number; y: number; tx: number; pr: number; name: string; tone: 'blue' | 'orange' }) => {
  const head = lin(t, 0, pr), tail = lin(t, tx, tx + pr)
  const x = (u: number) => 70 + u * 500
  return <g>
    <T x={70} y={y - 34} anchor="start" bold>{name}</T>
    <rect x={70} y={y - 14} width={500} height={28} fill="var(--slab)" />
    {head > tail && <rect x={x(tail)} y={y - 14} width={x(head) - x(tail)} height={28} style={{ fill: `var(--${tone})` }} />}
    <Block x={14} y={y - 24} w={54} h={48} size={14}>보냄</Block><Block x={572} y={y - 24} w={54} h={48} size={14} tone={t >= tx + pr ? 'green' : 'gray'}>받음</Block>
  </g>
}

export const speed: Lesson = {
  id: 'speed', part: '물리 계층', title: '속도와 지연',
  summary: '인터넷이 빠르다는 말에는 두 가지 뜻이 있어요. 많이 보내는 것과 일찍 도착하는 것이에요.',
  steps: [
    {
      nav: '전송 속도', title: '1초에 몇 비트를 보내나요?',
      body: <><p><b>전송 속도</b>는 1초에 보내는 비트 수예요. 단위는 <b>bps</b>이고, 100Mbps는 1초에 1억 비트예요.</p><p>파일 크기는 바이트로 말하니 주의하세요. 1바이트는 8비트라서, 100Mbps로는 1초에 최대 12.5MB를 받아요.</p></>,
      terms: [['bps', '1초에 보내는 비트 수. bits per second'], ['대역폭', '원래는 신호가 쓰는 주파수의 폭(Hz). 링크의 최대 전송 속도를 뜻하기도 한다.'], ['처리량', '실제로 측정한 전송 속도. 보통 최대 속도보다 낮다.']],
      dur: 5,
      scene: (t) => <g>{([['10Mbps', 1, 90], ['100Mbps', 3, 200], ['1Gbps', 9, 310]] as const).map(([name, n, y]) => <g key={name}>
        <T x={20} y={y} anchor="start" bold size={17}>{name}</T><rect x={120} y={y - 38} width={500} height={76} fill="var(--slab)" />
        {Array.from({ length: n * 6 }, (_, i) => {
          const row = i % n, u = (t * 1.5 + Math.floor(i / n) / 6 + row * 0.047) % 1, s = n === 1 ? 20 : n === 3 ? 14 : 7
          return <rect key={i} x={122 + u * (496 - s)} y={y - 38 + (76 / n) * (row + 0.5) - s / 2} width={s} height={s} fill={i % 2 ? 'var(--blue)' : 'var(--orange)'} />
        })}</g>)}
        <T x={320} y={392} tone="gray">비트가 달리는 빠르기는 같아요. 한꺼번에 지나가는 양이 달라요.</T></g>,
    },
    {
      nav: '전송 지연', title: '선에 다 올리는 데 걸리는 시간',
      body: <><p><b>전송 지연</b>은 데이터의 첫 비트부터 마지막 비트까지 선에 밀어 넣는 시간이에요.</p><p><b>크기 ÷ 전송 속도</b>로 구해요. 1,500바이트를 100Mbps로 보내면 12,000비트 ÷ 1억 bps = 120µs예요.</p><p>링크가 빠를수록 짧아져요.</p></>,
      terms: [['전송 지연', '데이터 전체를 링크에 밀어 넣는 데 걸리는 시간. 크기를 전송 속도로 나눈다.']],
      dur: 7, scene: (t) => <g transform="translate(0,20)"><Road t={t} y={130} tx={0.6} pr={0.3} name="느린 링크" tone="blue" /><Road t={t} y={260} tx={0.15} pr={0.3} name="빠른 링크" tone="orange" /><T x={320} y={340} tone="gray">같은 크기, 같은 거리예요. 막대가 짧을수록 빨리 올린 거예요.</T></g>,
    },
    {
      nav: '전파 지연', title: '선을 건너가는 데 걸리는 시간',
      body: <><p><b>전파 지연</b>은 비트 하나가 선의 이쪽 끝에서 저쪽 끝까지 가는 시간이에요.</p><p><b>거리 ÷ 신호 속도</b>로 구해요. 케이블 속 신호는 1초에 약 20만 km를 가니, 400km를 가면 약 2ms예요.</p><p>링크 속도를 아무리 올려도 전파 지연은 줄지 않아요.</p></>,
      terms: [['전파 지연', '신호가 링크를 건너가는 데 걸리는 시간. 거리를 신호 속도로 나눈다.']],
      dur: 7, scene: (t) => <g transform="translate(0,20)"><Road t={t} y={130} tx={0.12} pr={0.25} name="가까운 곳" tone="blue" /><Road t={t} y={260} tx={0.12} pr={0.85} name="먼 곳" tone="orange" /><T x={320} y={340} tone="gray">선에 올리는 시간은 같지만 도착하는 때가 달라요.</T></g>,
    },
    { nav: '지연 계산', title: '어느 쪽이 더 오래 걸릴까요?', body: <><p>크기, 속도, 거리를 바꿔 보세요.</p><p>짧은 프레임을 바다 건너로 보낼 때와 큰 사진을 옆 컴퓨터로 보낼 때, 무엇이 시간을 잡아먹나요?</p></>, note: '실제로는 라우터에서 순서를 기다리는 큐잉 지연과, 헤더를 살피는 처리 지연도 더해져요.', lab: DelayLab },
    {
      nav: '나이퀴스트', title: '잡음이 없을 때의 한계',
      body: <><p>신호를 무한히 빨리 바꿀 수는 없어요. 대역폭이 B Hz인 선에서는 1초에 최대 <b>2B번</b>만 바꿀 수 있어요.</p><p>신호 단계가 L가지면 최대 속도는 <b>2 × B × log₂L</b>이에요. 3,000Hz에서 2단계면 6,000bps, 4단계면 12,000bps예요.</p></>,
      terms: [['나이퀴스트 공식', '잡음이 없는 채널의 최대 비트율. 2 × 대역폭 × log₂(단계 수)']],
      dur: 9,
      scene: (t) => {
        const k = Math.min(3, Math.floor(t * 4) + 1), L = 2 ** k
        const seq = [0, 5, 2, 7, 3, 6, 1, 4].map((v) => v % L)
        return <g><T x={320} y={38} size={18} bold>{`신호 ${L}단계, 한 번에 ${k}비트`}</T>
          {Array.from({ length: L }, (_, i) => <Line key={i} x1={60} y1={290 - (i * 200) / (L - 1)} x2={600} y2={290 - (i * 200) / (L - 1)} dashed />)}
          {seq.map((v, i) => { const y = 290 - (v * 200) / (L - 1); return <g key={i}><Line x1={60 + i * 67.5} y1={y} x2={127.5 + i * 67.5} y2={y} tone="blue" width={5} /><T x={94 + i * 67.5} y={y - 16} mono size={14}>{v.toString(2).padStart(k, '0')}</T></g> })}
          <T x={320} y={350} size={17}>{`2 × 3,000Hz × ${k} = `}<tspan fontWeight={700}>{formatRate(nyquist(3000, L))}</tspan></T></g>
      },
    },
    {
      nav: '섀넌', title: '잡음이 있을 때의 진짜 한계',
      body: <><p>단계를 계속 늘리면 끝없이 빨라질까요? 아니에요. 단계가 촘촘해지면 잡음 때문에 구별할 수 없어요.</p><p><b>섀넌 공식</b>은 잡음까지 생각한 한계를 알려 줘요. 최대 속도는 <b>B × log₂(1 + SNR)</b>이고, SNR은 신호가 잡음보다 몇 배 센지예요.</p></>,
      note: 'SNR은 보통 dB로 적어요. 10dB는 10배, 20dB는 100배, 30dB는 1,000배예요.',
      terms: [['SNR', '신호 대 잡음비. 신호 세기를 잡음 세기로 나눈 값'], ['섀넌 용량', '잡음이 있는 채널에서 오류 없이 보낼 수 있는 최대 비트율']],
      dur: 9,
      scene: (t) => {
        const db = Math.round(t * 40)
        return <g><T x={24} y={32} anchor="start" bold>{`SNR ${db}dB`}</T>
          <Curve f={(u) => Math.sin(u * 25) * 0.85 + (Math.sin(u * 311) + Math.sin(u * 173 + 1)) * 0.5 * 10 ** (-db / 20)} x={40} y={150} w={560} amp={48} n={700} />
          <rect x={40} y={290} width={560} height={34} fill="var(--slab)" /><rect x={40} y={290} width={(560 * shannon(3000, db)) / shannon(3000, 40)} height={34} fill="var(--green)" />
          <T x={40} y={270} anchor="start">대역폭 3,000Hz에서 낼 수 있는 최대 속도</T><T x={320} y={360} size={22} bold>{formatRate(shannon(3000, db))}</T></g>
      },
    },
  ],
  quiz: [
    { q: '링크를 100Mbps에서 1Gbps로 바꾸면 줄어드는 것은?', options: ['전송 지연', '전파 지연', '둘 다'], answer: 0, why: '전파 지연은 거리와 신호 속도로만 정해져요.' },
    { q: '1,000바이트를 1Mbps로 보낼 때 전송 지연은?', options: ['1ms', '8ms', '125ms'], answer: 1, why: '8,000비트 ÷ 1,000,000bps = 0.008초, 곧 8ms예요. 바이트를 비트로 바꾸는 걸 잊지 마세요.' },
    { q: '신호 단계를 계속 늘려도 속도에 한계가 있는 까닭은?', options: ['선이 무거워져서', '잡음 때문에 촘촘한 단계를 구별할 수 없어서', '비트가 모자라서'], answer: 1, why: '잡음이 있는 채널의 한계를 알려 주는 것이 섀넌 공식이에요.' },
  ],
}
