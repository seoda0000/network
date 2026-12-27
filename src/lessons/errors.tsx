import { lin } from '../draw/anim'
import { Bits, Block, Cross, Line, T, type Tone } from '../draw/flat'
import { CrcLab } from '../labs/CrcLab'
import { crc } from '../lib/errors'
import type { Lesson } from './types'

const GRID = ['1011', '0110', '1100']
const withParity = (() => {
  const p = (s: string) => String([...s].filter((b) => b === '1').length % 2)
  const rows = GRID.map((r) => r + p(r))
  return [...rows, [0, 1, 2, 3, 4].map((c) => p(rows.map((r) => r[c]).join(''))).join('')]
})()

export const errors: Lesson = {
  id: 'errors', part: '데이터링크 계층', title: '오류 검출',
  summary: '받은 데이터가 망가졌는지 원본 없이 어떻게 알 수 있을까요?',
  steps: [
    {
      nav: '오류의 종류', title: '하나만, 또는 한꺼번에',
      body: <><p>비트 하나만 뒤집히면 <b>단일 비트 오류</b>, 가까운 비트 여럿이 한꺼번에 망가지면 <b>버스트 오류</b>예요.</p><p>잡음은 비트 하나보다 오래 이어지는 일이 많아서 실제로는 버스트 오류가 흔해요.</p><p>알아채려면 데이터에 <b>덤으로</b> 검사용 비트를 붙여야 해요.</p></>,
      note: '버스트 길이는 처음 망가진 비트부터 마지막 망가진 비트까지 세요. 사이에 멀쩡한 비트가 있어도 함께 세요.',
      terms: [['단일 비트 오류', '비트 하나만 바뀌는 오류'], ['버스트 오류', '가까운 여러 비트가 한꺼번에 바뀌는 오류'], ['중복', '오류를 찾으려고 덧붙이는 검사용 비트']],
      dur: 6,
      scene: (t) => {
        const a = '010010110100', b = '010110110100', c = '001101010100'
        return <g><T x={320} y={40} bold>보낸 비트</T><Bits bits={a} x={92} y={58} cell={38} /><T x={320} y={150} bold>단일 비트 오류</T><Bits bits={t > 0.25 ? b : a} x={92} y={168} cell={38} tone={(i, v) => (t > 0.25 && b[i] !== a[i] ? 'red' : v === '1' ? 'orange' : 'blue')} />
          <T x={320} y={260} bold>버스트 오류</T><Bits bits={t > 0.55 ? c : a} x={92} y={278} cell={38} tone={(i, v) => (t > 0.55 && c[i] !== a[i] ? 'red' : v === '1' ? 'orange' : 'blue')} />
          {t > 0.65 && <><Line x1={130} y1={326} x2={358} y2={326} tone="red" width={4} /><T x={244} y={348} size={14} tone="red" bold>버스트 길이 6</T></>}</g>
      },
    },
    {
      nav: '패리티', title: '1의 개수를 짝수로 맞춰요',
      body: <><p><b>짝수 패리티</b>는 비트를 하나 덧붙여 1의 개수를 항상 짝수로 만들어요.</p><p>받는 쪽은 1을 세기만 하면 돼요. 홀수면 어딘가 망가진 거예요. 1의 개수를 홀수로 맞추는 홀수 패리티도 있어요.</p></>,
      terms: [['패리티 비트', '1의 개수를 짝수나 홀수로 맞추려고 붙이는 비트']],
      dur: 8,
      scene: (t) => {
        const sent = '10110010', got = t > 0.6 ? '10010010' : sent
        return <g><T x={320} y={40} bold>데이터 1011001에 패리티 비트를 붙여요</T><Bits bits={t > 0.2 ? sent : sent.slice(0, 7)} x={152} y={62} cell={42} h={42} tone={(i, b) => (i === 7 ? 'brown' : b === '1' ? 'orange' : 'blue')} /><T x={320} y={126} size={14}>1이 4개, 이미 짝수니까 패리티는 0</T>
          {t > 0.4 && <><Line x1={320} y1={148} x2={320} y2={196} arrow /><T x={320} y={218} bold>받은 비트</T><Bits bits={got} x={152} y={236} cell={42} h={42} tone={(i, b) => (got[i] !== sent[i] ? 'red' : i === 7 ? 'brown' : b === '1' ? 'orange' : 'blue')} /><T x={320} y={320} size={18} bold tone={t > 0.6 ? 'red' : 'green'}>{t > 0.6 ? '1이 3개, 홀수예요. 오류를 찾았어요!' : '1이 4개, 짝수예요. 괜찮아요.'}</T></>}</g>
      },
    },
    {
      nav: '패리티의 빈틈', title: '두 개가 뒤집히면 놓쳐요',
      body: <><p>비트 <b>두 개</b>가 뒤집히면 1의 개수는 다시 짝수가 돼요. 패리티는 아무 일도 없었다고 생각해요.</p><p>패리티는 홀수 개의 오류만 찾을 수 있어요. 버스트 오류가 흔한 실제 선에서는 부족하죠.</p></>,
      dur: 6,
      scene: (t) => {
        const a = '10110010', b = t > 0.5 ? '10000010' : t > 0.25 ? '10010010' : a, n = [...b].filter((x) => x === '1').length
        return <g><T x={320} y={70} bold>보낸 비트</T><Bits bits={a} x={152} y={92} cell={42} h={42} /><T x={320} y={190} bold>받은 비트</T><Bits bits={b} x={152} y={212} cell={42} h={42} tone={(i, v) => (a[i] !== v ? 'red' : v === '1' ? 'orange' : 'blue')} /><T x={320} y={300} size={18} bold tone={n % 2 ? 'red' : 'green'}>{`1이 ${n}개, ${n % 2 ? '홀수라서 찾았어요' : '짝수라서 통과예요'}`}</T>{t > 0.5 && <T x={320} y={335} tone="red" bold>실제로는 두 비트가 망가졌는데 놓쳤어요</T>}</g>
      },
    },
    {
      nav: '2차원 패리티', title: '가로와 세로로 겹쳐 검사해요',
      body: <><p>비트를 표처럼 놓고 가로줄과 세로줄마다 패리티를 붙여 볼게요.</p><p>비트 하나가 망가지면 가로 한 줄과 세로 한 줄이 동시에 어긋나요. 두 줄이 만나는 곳이 범인이에요. 위치를 알면 다시 받지 않고도 <b>고칠 수</b> 있어요.</p></>,
      note: '스스로 고칠 수 있게 만든 부호를 오류 정정 부호라고 해요. 해밍 코드가 대표적이에요.',
      terms: [['오류 검출', '오류가 있는지 알아내는 일'], ['오류 정정', '오류의 위치까지 알아내 고치는 일']],
      dur: 7,
      scene: (t) => {
        const hit = t > 0.3 && t < 0.88
        return <g>{withParity.map((row, r) => [...row].map((b, c) => {
          const wrong = hit && r === 1 && c === 2, line = hit && t > 0.5 && (r === 1 || c === 2), v = wrong ? String(1 - +b) : b
          const tone: Tone = wrong ? 'red' : t >= 0.88 && r === 1 && c === 2 ? 'green' : c === 4 || r === 3 ? 'brown' : v === '1' ? 'orange' : 'blue'
          return <g key={`${r}${c}`}>{line && <rect x={166 + c * 62} y={46 + r * 70} width={62} height={70} fill="var(--red)" opacity={0.22} />}<Block x={171 + c * 62} y={52 + r * 70} w={52} h={58} mono size={22} tone={tone}>{v}</Block></g>
        }))}
          {hit && t > 0.5 && <><Cross x={500} y={151} /><Cross x={321} y={350} /></>}
          <T x={320} y={398} bold tone={t >= 0.88 ? 'green' : hit ? 'red' : undefined}>{t >= 0.88 ? '만나는 곳의 비트를 뒤집어 고쳤어요' : hit ? (t > 0.5 ? '둘째 줄과 셋째 칸이 홀수예요' : '비트 하나가 뒤집혔어요') : '갈색 칸이 패리티 비트예요'}</T></g>
      },
    },
    {
      nav: '체크섬', title: '모두 더한 값을 함께 보내요',
      body: <><p><b>체크섬</b>은 데이터를 일정한 크기로 잘라 모두 더하고, 그 합을 뒤집어(보수) 함께 보내요.</p><p>받는 쪽이 체크섬까지 모두 더했을 때 전부 1이 나오면 괜찮은 거예요. 자리가 넘친 올림수는 다시 뒤에 더해요.</p></>,
      note: '계산이 쉬워 소프트웨어로 처리하기 좋아요. 그래서 위층인 IP, TCP, UDP가 주로 써요.',
      terms: [['체크섬', '데이터를 더한 값으로 오류를 검사하는 방법']],
      dur: 8,
      scene: (t) => <g><T x={320} y={34} bold>4비트씩 잘라 더하는 예</T>
        {([['7', '0111'], ['11', '1011'], ['12', '1100']] as const).map(([n, b], i) => t > i * 0.12 && <g key={n}><T x={190} y={77 + i * 42} anchor="end" size={18} bold>{n}</T><Bits bits={b} x={240} y={60 + i * 42} cell={36} /></g>)}
        {t > 0.38 && <><Line x1={150} y1={192} x2={430} y2={192} /><T x={190} y={219} anchor="end" size={18} bold>합 30</T><Bits bits="11110" x={204} y={202} cell={36} tone={(i) => (i === 0 ? 'red' : 'gray')} /></>}
        {t > 0.55 && <><T x={190} y={261} anchor="end" bold>넘친 1을 더해 15</T><Bits bits="1111" x={240} y={244} cell={36} tone={() => 'gray'} /></>}
        {t > 0.72 && <><T x={190} y={303} anchor="end" bold>뒤집어서 체크섬 0</T><Bits bits="0000" x={240} y={286} cell={36} tone={() => 'brown'} /></>}
        {t > 0.86 && <T x={320} y={370} bold tone="green">받는 쪽이 모두 더해 1111이 나오면 통과</T>}</g>,
    },
    {
      nav: 'CRC', title: '나눗셈의 나머지로 검사하는 CRC',
      body: <><p><b>CRC</b>는 보내는 쪽과 받는 쪽이 같은 <b>나누는 수</b>를 정해 둬요. 보내는 쪽은 데이터를 나눈 나머지를 뒤에 붙여, 전체가 딱 나누어떨어지게 만들어요.</p><p>받는 쪽도 나눠 봐요. 나머지가 0이 아니면 오류예요. 뺄셈은 올림과 내림이 없는 XOR이라 회로로 아주 빨리 계산해요.</p></>,
      note: '32비트 CRC는 32비트 이하의 버스트 오류를 모두 찾아요. 이더넷과 와이파이가 이 방식을 써요.',
      terms: [['CRC', '이진 나눗셈의 나머지로 오류를 찾는 방법. 순환 중복 검사'], ['XOR', '두 비트가 다르면 1, 같으면 0이 되는 연산']],
      dur: 9,
      scene: (t) => {
        const r = crc('1001', '1011'), y = (i: number) => 88 + i * 33
        const Row = ({ s, at, i, tone }: { s: string; at: number; i: number; tone?: Tone }) => <Bits bits={s} x={235 + at * 34} y={y(i)} h={29} tone={tone ? () => tone : undefined} />
        const shown = Math.floor(lin(t, 0.12, 0.85) * (r.steps.length * 2 + 0.99))
        return <g><T x={320} y={28} bold>데이터 1001을 1011로 나눠요</T><T x={320} y={56} size={14} tone="gray">뒤에 0을 세 개 붙이고 시작해요</T><Row s="1001000" at={0} i={0} />
          {r.steps.map((s, k) => <g key={k}>{shown >= k * 2 + 1 && <><Row s={s.divisor} at={s.at} i={k * 2 + 1} tone="gray" /><T x={222 + s.at * 34} y={y(k * 2 + 1) + 14} anchor="end" size={14}>XOR</T></>}{shown >= k * 2 + 2 && <Row s={s.after + '1001000'.slice(s.at + s.after.length)} at={s.at} i={k * 2 + 2} />}</g>)}
          {t > 0.88 && <><T x={320} y={352} bold>{`나머지 ${r.remainder}을 붙여서 보내요`}</T><Bits bits={'1001' + r.remainder} x={201} y={372} h={34} tone={(i, b) => (i > 3 ? 'brown' : b === '1' ? 'orange' : 'blue')} /></>}</g>
      },
    },
    { nav: '직접 해 보기', title: 'CRC로 오류를 잡아 보세요', body: <><p>아래쪽의 받은 비트를 눌러 일부러 망가뜨려 보세요. 받는 쪽의 나머지가 어떻게 바뀌나요?</p><p>도전: 나머지가 0이 되어 <b>놓치는</b> 오류도 만들 수 있어요. 나누는 수 1011과 같은 모양으로 비트를 뒤집어 보세요. 첫째, 셋째, 넷째 비트예요.</p></>, lab: CrcLab },
  ],
  quiz: [
    { q: '짝수 패리티에서 데이터 1101에 붙일 비트는?', options: ['0', '1'], answer: 1, why: '1이 3개라 홀수예요. 1을 붙여 4개로 만들어요.' },
    { q: '단순 패리티가 놓치는 경우는?', options: ['비트 1개가 뒤집힐 때', '비트 2개가 뒤집힐 때', '비트 3개가 뒤집힐 때'], answer: 1, why: '짝수 개가 뒤집히면 1의 개수의 홀짝이 그대로예요.' },
    { q: 'CRC에서 받는 쪽이 나눈 나머지가 0이 아니면?', options: ['오류가 있다', '오류가 없다', '더 나눠 봐야 안다'], answer: 0, why: '보내는 쪽이 딱 나누어떨어지게 만들었으니, 나머지가 있으면 중간에 바뀐 거예요.' },
  ],
}
