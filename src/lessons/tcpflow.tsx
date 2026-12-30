import { along, clamp, lin } from '../draw/anim'
import { Block, Cross, Ladder, Line, T, type Tone } from '../draw/flat'
import { WindowLab } from '../labs/WindowLab'
import { cwndTrace, type CwndPoint } from '../lib/tcp'
import type { Lesson } from './types'

/** 가로축은 RTT, 세로축은 혼잡 윈도우 */
function CwndChart({ t, trace, marks = [], limit }: { t: number; trace: CwndPoint[]; marks?: { at: number; text: string; dy?: number }[]; limit?: boolean }) {
  const max = Math.max(...trace.map((p) => p.cwnd)) * 1.25, X = (r: number) => 64 + (r * 545) / (trace.length - 1), Y = (v: number) => 360 - (v / max) * 300
  const pts = trace.map((p, i) => [X(i), Y(p.cwnd)]), now = t * (trace.length - 1), n = Math.floor(now)
  const head = n < pts.length - 1 ? along([pts[n], pts[n + 1]], now - n) : pts[pts.length - 1]
  return <g><Line x1={64} y1={360} x2={626} y2={360} arrow /><Line x1={64} y1={360} x2={64} y2={40} arrow /><T x={626} y={384} anchor="end" size={14} tone="gray">시간 (RTT)</T><T x={40} y={22} anchor="start" size={14} tone="gray">혼잡 윈도우 (세그먼트 수)</T>
    {[5, 10, 15, 20].filter((v) => v < max).map((v) => <g key={v}><line x1={64} x2={609} y1={Y(v)} y2={Y(v)} stroke="var(--grid)" /><T x={52} y={Y(v)} anchor="end" size={14} tone="gray">{v}</T></g>)}
    {limit && trace.slice(0, -1).map((p, i) => i <= now && <Line key={i} x1={X(i)} y1={Y(p.ssthresh)} x2={X(i + 1)} y2={Y(p.ssthresh)} tone="brown" dashed />)}
    {pts.slice(0, -1).map((p, i) => i <= n && <Line key={i} x1={p[0]} y1={p[1]} x2={i === n ? head[0] : pts[i + 1][0]} y2={i === n ? head[1] : pts[i + 1][1]} width={4} tone={limit && trace[i].phase === 'slow' ? 'orange' : trace[i + 1].cwnd < trace[i].cwnd ? 'red' : 'blue'} />)}
    <circle cx={head[0]} cy={head[1]} r={7} fill="var(--ink)" />
    {marks.map((m) => now >= m.at && <T key={m.at} x={X(m.at)} y={Y(trace[m.at].cwnd) - 18 + (m.dy ?? 0)} size={14} bold tone="red">{m.text}</T>)}</g>
}
const SAW = cwndTrace(22, 1, { 7: 'dup', 13: 'dup', 18: 'dup' })
const RENO = cwndTrace(20, 16, { 8: 'dup', 13: 'timeout' })

export const tcpflow: Lesson = {
  id: 'tcpflow', part: '4장 전송 계층', book: '04-3 뒷부분', title: 'TCP의 흐름 제어와 혼잡 제어',
  summary: '받는 쪽이 넘치지 않게, 네트워크가 막히지 않게. TCP가 보내는 속도를 조절하는 두 가지 방법이에요.',
  steps: [
    {
      nav: '흐름 제어', title: '받는 쪽이 넘치면 안 돼요',
      body: <><p>도착한 데이터는 앱이 읽어 갈 때까지 <b>수신 버퍼</b>에서 기다려요. 앱이 읽는 것보다 빨리 쏟아지면 버퍼가 꽉 차고, 그 뒤에 온 데이터는 버려져요.</p><p>그래서 받는 쪽이 처리할 수 있는 만큼만 보내게 해요. 이것이 <b>흐름 제어</b>예요. 얼마나 보낼지는 <b>수신 호스트</b>가 정해요.</p></>,
      terms: [['수신 버퍼', '도착한 데이터를 앱이 읽어 갈 때까지 담아 두는 공간'], ['흐름 제어', '수신 호스트가 처리할 수 있는 만큼만 보내도록 조절하는 일']],
      dur: 8,
      scene: (t) => {
        const fill = clamp(t / 0.7), over = t > 0.7, drop = lin((t * 6) % 1, 0, 0.9), out = lin((t * 2.5) % 1, 0, 0.9)
        return <g><T x={320} y={32} bold size={17}>{over ? '버퍼가 넘쳐서 데이터를 잃어버려요' : '들어오는 속도가 읽는 속도보다 빨라요'}</T><T x={196} y={92} anchor="end" bold>빠르게 도착</T><Block x={292} y={56 + 54 * drop} w={56} h={34} tone="orange" size={13}>데이터</Block>
          <rect x={220} y={134} width={200} height={190} fill="var(--slab)" opacity={0.6} /><rect x={220} y={324 - 190 * fill} width={200} height={190 * fill} fill="var(--blue)" opacity={0.65} /><path d="M220 130V324H420V130" fill="none" stroke="var(--line)" strokeWidth={4} /><T x={320} y={300} bold size={17}>수신 버퍼</T>
          {over && <><Cross x={470} y={150} /><T x={494} y={150} anchor="start" bold tone="red">버려짐</T></>}<Block x={292} y={330 + 26 * out} w={56} h={30} tone="green" size={13}>읽기</Block><T x={196} y={356} anchor="end" bold>앱이 천천히 읽음</T><T x={320} y={416} tone="gray">{`버퍼 ${Math.round(fill * 100)}% 참`}</T></g>
      },
    },
    {
      nav: '윈도우 알리기', title: 'ACK에 “몇 바이트 더 돼요”를 적어요',
      body: <><p>수신 호스트는 남은 양을 어떻게 알려 줄까요? 따로 편지를 쓰지 않아요. <b>어차피 보내는 ACK 세그먼트</b>의 TCP 헤더에 있는 <b>윈도우 필드</b>에 적어요.</p><p>이 값을 <b>수신 윈도우</b>라고 해요. 버퍼의 빈 공간과 같아서, 데이터가 쌓이면 줄고 앱이 읽으면 다시 늘어요. 송신 호스트는 ACK를 받을 때마다 새 값에 맞춰요.</p></>,
      note: '윈도우 필드는 16비트라 65,535까지만 적을 수 있어요. 요즘은 연결을 맺을 때 “이 값에 몇 배를 곱해 읽어 주세요” 하고 정해 두는 윈도우 스케일 옵션으로 더 크게 써요.',
      terms: [['수신 윈도우', '수신 호스트가 지금 더 받을 수 있는 바이트 수. TCP 헤더의 윈도우 필드로 알린다. rwnd(receive window)'], ['윈도우 스케일', '65,535바이트보다 큰 윈도우를 알리기 위한 TCP 옵션']],
      dur: 12,
      scene: (t) => <Ladder t={t} left="송신 호스트" right="수신 호스트" msgs={[{ from: 'R', a: 0.02, b: 0.14, text: '윈도우 500' }, { from: 'L', a: 0.18, b: 0.3, text: '1~300' }, { from: 'R', a: 0.34, b: 0.46, text: 'ACK, 윈도우 200', tone: 'orange' }, { from: 'L', a: 0.5, b: 0.62, text: '301~500' }, { from: 'R', a: 0.78, b: 0.9, text: 'ACK, 윈도우 400', tone: 'orange' }]} notes={[{ side: 'R', at: 0.03, text: '버퍼 500 비어 있음' }, { side: 'L', at: 0.17, text: '500까지 되네' }, { side: 'R', at: 0.32, text: '300 쌓임, 200 남음' }, { side: 'L', at: 0.49, text: '200만 보내자' }, { side: 'R', at: 0.64, text: '버퍼 꽉 참', tone: 'red' }, { side: 'R', at: 0.75, text: '앱이 400 읽음', tone: 'green' }, { side: 'L', at: 0.92, text: '이제 400까지', tone: 'green' }]} />,
    },
    {
      nav: '슬라이딩 윈도우', title: '보낼 수 있는 창이 옆으로 움직여요',
      body: <><p>송신 호스트는 ACK를 기다리지 않고 <b>윈도우 안의 데이터</b>를 이어서 보내요. ACK가 오면 확인된 만큼 창이 오른쪽으로 미끄러져요. 이것이 <b>슬라이딩 윈도우</b>예요.</p><p>창의 크기도 늘 같지 않아요. 수신 호스트가 알려 준 윈도우 값에 따라 넓어지거나 좁아져요.</p></>,
      terms: [['송신 윈도우', 'ACK를 받지 않고 보낼 수 있는 데이터의 범위']],
      dur: 10,
      scene: (t) => {
        const acked = t < 0.35 ? 0 : t < 0.65 ? 2 : 4, size = t < 0.65 ? 4 : 2, sent = Math.max(acked, Math.min(acked + size, t < 0.35 ? Math.floor(t * 16) : t < 0.65 ? 4 + Math.floor((t - 0.35) * 14) : 6))
        return <g><T x={320} y={44} size={17} bold>{t < 0.35 ? '윈도우 400: 네 칸을 이어서 보내요' : t < 0.65 ? 'ACK 201, 윈도우 400: 창이 두 칸 움직여요' : 'ACK 401, 윈도우 200: 창이 좁아져요'}</T>{Array.from({ length: 8 }, (_, i) => <Block key={i} x={38 + i * 71} y={140} w={64} h={62} size={17} tone={i < acked ? 'green' : i < sent ? 'blue' : 'gray'}>{i * 100 + 1}</Block>)}
          <rect x={32 + acked * 71} y={128} width={size * 71 + 5} height={86} fill="none" stroke="var(--orange)" strokeWidth={5} rx={5} /><T x={35 + (acked + size / 2) * 71} y={238} bold tone="orange">송신 윈도우</T><T x={320} y={290} size={14} tone="gray">한 칸은 100바이트이고, 숫자는 첫 바이트의 번호예요</T>
          {([['ACK 받음', 'green'], ['보내고 기다리는 중', 'blue'], ['아직 안 보냄', 'gray']] as const).map(([n, c], i) => <g key={n}><Block x={64 + i * 190} y={346} w={24} h={24} tone={c} /><T x={96 + i * 190} y={358} anchor="start">{n}</T></g>)}</g>
      },
    },
    {
      nav: '윈도우 0', title: '꽉 찼으면 멈추고 가끔 물어봐요',
      body: <><p>버퍼가 꽉 차면 수신 호스트는 <b>윈도우 0</b>을 알려요. 송신 호스트는 보내기를 멈춰요.</p><p>자리가 나면 수신 호스트가 새 윈도우를 알려 줘요. 그런데 그 소식이 사라지면 둘 다 영영 기다리게 돼요. 그래서 송신 호스트는 가끔 아주 작은 세그먼트를 보내 물어봐요. 이것이 <b>윈도우 프로브</b>예요.</p></>,
      terms: [['윈도우 프로브', '윈도우가 0일 때 자리가 났는지 물어보려고 보내는 작은 세그먼트. Window Probe']],
      dur: 11,
      scene: (t) => <Ladder t={t} left="송신 호스트" right="수신 호스트" msgs={[{ from: 'R', a: 0.04, b: 0.18, text: '윈도우 0', tone: 'red' }, { from: 'R', a: 0.3, b: 0.46, text: '윈도우 300', lost: true }, { from: 'L', a: 0.57, b: 0.7, text: '프로브', tone: 'orange' }, { from: 'R', a: 0.73, b: 0.86, text: '윈도우 300' }]} notes={[{ side: 'R', at: 0.03, text: '버퍼 꽉 참', tone: 'red' }, { side: 'L', at: 0.21, text: '멈추고 기다림' }, { side: 'R', at: 0.28, text: '앱이 읽음', tone: 'green' }, { side: 'L', at: 0.58, text: '자리 났어요?', tone: 'orange' }, { side: 'R', at: 0.72, text: '300 비었어요', tone: 'green' }, { side: 'L', at: 0.88, text: '다시 보내자', tone: 'green' }]} />,
    },
    { nav: '직접 해 보기', title: '버퍼를 채우고 비워 보세요', body: <><p>데이터를 보내면 윈도우가 줄고, 앱이 읽으면 늘어나요. 아래에 쌓이는 답에서 ACK 번호와 윈도우 값을 함께 보세요.</p><p>도전: 윈도우를 0으로 만든 다음 다시 보낼 수 있게 해 보세요. 앱이 읽을 때 ACK 번호도 바뀌나요?</p></>, lab: WindowLab },
    {
      nav: '혼잡', title: '이번에는 길이 막혀요',
      body: <><p>받는 쪽에 자리가 넉넉해도 <b>중간 길</b>이 막힐 수 있어요. 여러 호스트의 패킷이 한 라우터에 몰리면 줄이 길어지고, 넘친 패킷은 버려져요. 이것이 <b>혼잡</b>이에요.</p><p>흐름 제어는 받는 쪽을, <b>혼잡 제어</b>는 네트워크를 지켜요. 얼마나 보낼지는 <b>송신 호스트</b>가 스스로 짐작해서 정해요.</p></>,
      note: '막혔는데 모두가 재전송까지 하면 더 막혀요. 그래서 혼잡이 느껴지면 다 같이 속도를 줄여야 해요.',
      terms: [['혼잡', '패킷이 너무 많이 몰려 늦어지거나 사라지는 상태'], ['혼잡 제어', '네트워크가 막히지 않도록 송신 호스트가 보내는 양을 조절하는 일']],
      dur: 9,
      scene: (t) => {
        const jam = t > 0.45
        return <g><T x={320} y={34} bold size={17}>{jam ? '라우터에 줄이 넘쳐서 버려져요' : '한꺼번에 한 라우터로 몰려요'}</T>{[100, 210, 320].map((y, i) => <g key={y}><Line x1={90} y1={y} x2={300} y2={210} width={7} /><Block x={24} y={y - 24} w={92} h={48} tone="blue">{`호스트 ${i + 1}`}</Block></g>)}<Line x1={300} y1={210} x2={560} y2={210} width={3} />
          {[100, 210, 320].flatMap((y, i) => [0, 1, 2].map((k) => { const u = (t * 3 + k / 3 + i / 9) % 1, [x, py] = along([[118, y + ((210 - y) * 28) / 210], [262, 210 + ((y - 210) * 38) / 210]], u); return <Block key={`${i}${k}`} x={x - 10} y={py - 10} w={20} h={20} tone="orange" /> }))}
          <Block x={258} y={172} w={124} h={76} tone={jam ? 'red' : 'gray'} size={17}>라우터</Block>{Array.from({ length: Math.min(6, Math.floor(t * 13)) }, (_, i) => <Block key={i} x={262 + i * 20} y={256} w={17} h={22} tone="orange" />)}<T x={320} y={296} size={14} tone="gray">차례를 기다리는 줄</T>
          {[0, 1].map((k) => { const u = (t * 2 + k / 2) % 1; return <Block key={k} x={384 + u * 108} y={200} w={20} h={20} tone="orange" /> })}<Block x={514} y={180} w={106} h={60} tone="green" sub="버퍼 여유">수신 호스트</Block>{jam && <><Cross x={320} y={340} /><T x={320} y={372} bold tone="red">버려짐</T></>}</g>
      },
    },
    {
      nav: '혼잡 윈도우', title: '둘 가운데 작은 쪽을 따라요',
      body: <><p>송신 호스트는 혼잡 없이 보낼 수 있을 것 같은 양을 <b>혼잡 윈도우</b>로 정해 둬요. 상대가 알려 주는 값이 아니라 스스로 계산하는 값이에요.</p><p>한 번에 보낼 수 있는 양은 <b>수신 윈도우와 혼잡 윈도우 가운데 작은 값</b>이에요. 받는 쪽도, 길도 넘치면 안 되니까요.</p></>,
      terms: [['혼잡 윈도우', '혼잡 없이 보낼 수 있다고 송신 호스트가 짐작한 양. cwnd(congestion window)']],
      dur: 8,
      scene: (t) => {
        const c = 1 + Math.min(7, Math.floor(t * 9)), r = 5, m = Math.min(c, r)
        return <g>{([['수신 윈도우', '수신 호스트가 알려 줌', r, 'green'], ['혼잡 윈도우', '송신 호스트가 계산', c, 'orange'], ['보낼 수 있는 양', '둘 중 작은 값', m, 'blue']] as [string, string, number, Tone][]).map(([n, s, v, tone], i) => <g key={n}>{i === 2 && <Line x1={20} y1={282} x2={620} y2={282} />}<T x={24} y={78 + i * 122} anchor="start" bold size={17}>{n}</T><T x={24} y={104 + i * 122} anchor="start" size={14} tone="gray">{s}</T>{Array.from({ length: v }, (_, k) => <Block key={k} x={190 + k * 48} y={66 + i * 122} w={42} h={50} tone={tone} />)}<T x={606} y={91 + i * 122} anchor="end" bold size={20}>{v}</T></g>)}<T x={320} y={412} bold>{c < r ? '지금은 길이 걱정이에요' : c > r ? '지금은 받는 쪽이 걱정이에요' : '둘이 같아요'}</T></g>
      },
    },
    {
      nav: 'AIMD', title: '조금씩 늘리고, 막히면 절반으로',
      body: <><p>길이 얼마나 넓은지는 보내 봐야 알아요. 그래서 문제가 없으면 왕복할 때마다 <b>하나씩</b> 늘리고, 혼잡이 느껴지면 <b>절반으로</b> 뚝 줄여요.</p><p>이 방법이 <b>AIMD</b>예요. 그래프가 톱니처럼 생겼죠.</p></>,
      note: '혼잡은 어떻게 느낄까요? 앞 단원에서 본 중복 ACK 세 번과 타임아웃이 그 신호예요.',
      terms: [['AIMD', 'Additive Increase, Multiplicative Decrease. 더하기로 늘리고 절반으로 줄이는 혼잡 제어 방법']],
      dur: 10, scene: (t) => <CwndChart t={t} trace={SAW} marks={[{ at: 7, text: '혼잡!' }, { at: 13, text: '혼잡!' }, { at: 18, text: '혼잡!' }]} />,
    },
    {
      nav: '느린 시작', title: '두 배씩 키우다가 조심조심',
      body: <><p>하나씩만 늘리면 처음에 너무 오래 걸려요. 그래서 세 가지를 섞어 써요.</p><ul><li><b>느린 시작</b>: 1에서 시작해 왕복할 때마다 두 배로 키워요.</li><li><b>혼잡 회피</b>: <b>느린 시작 임계치</b>에 닿으면 하나씩만 늘려요.</li><li><b>빠른 회복</b>: 중복 ACK 세 번이면 절반으로 줄이고 바로 혼잡 회피로 가요.</li></ul><p>타임아웃은 더 심각한 신호예요. 1로 돌아가 느린 시작부터 다시 해요.</p></>,
      note: '중복 ACK가 온다는 것은 뒤의 세그먼트가 도착하고 있다는 뜻이라 길이 완전히 막히지는 않았어요. 그래서 덜 줄여요. 그림은 빠른 회복을 단순하게 그렸고, 실제로는 운영체제마다 조금씩 달라요.',
      terms: [['느린 시작', '혼잡 윈도우를 1에서 시작해 RTT마다 두 배로 키우는 방법. Slow Start'], ['혼잡 회피', '혼잡 윈도우를 RTT마다 1씩 늘리는 방법. Congestion Avoidance'], ['빠른 회복', '중복 ACK 세 번을 받으면 느린 시작을 건너뛰고 혼잡 회피로 가는 방법. Fast Recovery'], ['느린 시작 임계치', '느린 시작을 멈추고 혼잡 회피로 바꾸는 기준값. ssthresh(slow start threshold)']],
      dur: 13,
      scene: (t) => <g><CwndChart t={t} trace={RENO} limit marks={[{ at: 8, text: '중복 ACK 세 번' }, { at: 13, text: '타임아웃' }]} />{([['느린 시작', 'orange'], ['혼잡 회피', 'blue'], ['임계치', 'brown']] as const).map(([n, tone], i) => <g key={n}><Line x1={100 + i * 160} y1={414} x2={128 + i * 160} y2={414} tone={tone} width={4} dashed={i === 2} /><T x={138 + i * 160} y={414} anchor="start" size={14}>{n}</T></g>)}</g>,
    },
    {
      nav: 'ECN', title: '라우터가 미리 귀띔해 줘요',
      body: <><p>지금까지는 패킷을 잃고 나서야 혼잡을 짐작했어요. <b>ECN</b>은 라우터가 미리 알려 주는 방법이에요.</p><ul><li>줄이 길어지면 라우터가 IP 헤더에 <b>혼잡 표시</b>를 남겨요.</li><li>수신 호스트는 ACK의 <b>ECE</b> 비트를 켜서 송신 호스트에게 전해요.</li><li>송신 호스트는 혼잡 윈도우를 줄이고 <b>CWR</b> 비트를 켜서 알려요.</li></ul></>,
      note: '패킷을 버리지 않고도 알 수 있어서 빨라요. 다만 양쪽 호스트가 모두 ECN을 지원해야 쓸 수 있고, 길 위의 라우터도 지원해야 표시가 남아요.',
      terms: [['ECN', 'Explicit Congestion Notification. 명시적 혼잡 알림. 라우터가 IP 헤더에 혼잡을 표시해서 알려 주는 방법'], ['ECE', 'ECN-Echo. 혼잡 표시를 받았다고 송신 호스트에게 알리는 TCP 제어 비트'], ['CWR', 'Congestion Window Reduced. 혼잡 윈도우를 줄였다고 알리는 TCP 제어 비트']],
      dur: 13,
      scene: (t) => {
        const leg = t < 0.36 ? 0 : t < 0.68 ? 1 : 2, u = lin(t, [0.03, 0.38, 0.7][leg], [0.34, 0.66, 0.97][leg]), x = leg === 1 ? 560 - 480 * u : 80 + 480 * u, marked = leg === 0 && x > 320
        return <g><T x={320} y={40} bold size={17}>{['1. 라우터가 혼잡 표시를 남겨요', '2. 수신 호스트가 ACK로 전해 줘요', '3. 송신 호스트가 줄이고 알려 줘요'][leg]}</T><Line x1={80} y1={220} x2={560} y2={220} width={4} />
          <Block x={24} y={186} w={112} h={68} tone="blue" sub={leg === 2 ? '윈도우 절반' : undefined}>송신 호스트</Block><Block x={258} y={186} w={124} h={68} tone={leg ? 'gray' : 'red'} sub="줄이 길어짐">라우터</Block><Block x={504} y={186} w={112} h={68} tone="green">수신 호스트</Block>
          {u > 0 && u < 1 && <Block x={x - 58} y={112} w={116} h={48} tone={leg === 1 ? 'green' : leg === 2 ? 'brown' : marked ? 'red' : 'orange'} sub={leg === 1 ? 'ECE 켜짐' : leg === 2 ? 'CWR 켜짐' : marked ? '혼잡 표시' : undefined}>{leg === 1 ? 'ACK' : '데이터'}</Block>}
          <T x={320} y={330} tone="gray">패킷을 버리지 않았는데도 혼잡을 알게 됐어요</T></g>
      },
    },
  ],
  quiz: [
    { q: '수신 호스트는 더 받을 수 있는 양을 어떻게 알려 줄까요?', options: ['ICMP 메시지로', 'ACK 세그먼트의 윈도우 필드로', '새 연결을 맺어서'], answer: 1, why: '어차피 보내는 ACK의 TCP 헤더에 윈도우 값을 적어요.' },
    { q: '수신 버퍼가 500바이트인데 앱이 읽지 않은 데이터가 300바이트 있어요. 알려 줄 윈도우는?', options: ['200', '300', '500'], answer: 0, why: '윈도우는 버퍼의 빈 공간이에요. 500 − 300 = 200' },
    { q: '수신 윈도우가 10, 혼잡 윈도우가 4라면 한 번에 보낼 수 있는 양은?', options: ['4', '10', '14'], answer: 0, why: '둘 가운데 작은 쪽을 따라요.' },
    { q: '타임아웃이 일어나면 혼잡 윈도우는?', options: ['그대로 둔다', '절반으로 줄이고 혼잡 회피로 간다', '1로 줄이고 느린 시작을 한다'], answer: 2, why: '절반으로 줄이고 혼잡 회피로 가는 것은 중복 ACK 세 번일 때예요.' },
  ],
}
