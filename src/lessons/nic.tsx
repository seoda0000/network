import { along, lin } from '../draw/anim'
import { Block, Curve, Line, SquareWave, T } from '../draw/flat'
import { encode } from '../lib/encoding'
import type { Lesson } from './types'

/** 케이블을 자른 면. foil은 은박, braid는 그물 실드 */
function Cut({ x, foil, braid }: { x: number; foil?: boolean; braid?: boolean }) {
  return <g transform={`translate(${x},170)`}>
    <circle r={84} fill="var(--slab)" stroke="var(--line)" strokeWidth={4} />
    {braid && <circle r={74} fill="none" stroke="var(--metal)" strokeWidth={10} strokeDasharray="7 4" />}
    {foil && <circle r={74} fill="none" stroke="var(--orange)" strokeWidth={5} />}
    {(['orange', 'green', 'blue', 'brown'] as const).map((c, i) => { const cx = i % 2 ? 29 : -29, cy = i < 2 ? -29 : 29; return <g key={c} stroke="var(--line)"><circle cx={cx - 11} cy={cy} r={11} fill={`var(--${c})`} /><circle cx={cx + 11} cy={cy} r={11} style={{ fill: `color-mix(in oklab, var(--${c}) 35%, var(--panel))` }} /></g> })}
  </g>
}
function Categories() {
  return <div className="scroll"><table style={{ minWidth: 480 }}>
    <thead><tr>{['카테고리', '지원 대역폭', '최대 속도', '주요 규격'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{[['Cat 5', '100MHz', '100Mbps', '100BASE-TX'], ['Cat 5e', '100MHz', '1Gbps', '1000BASE-T'], ['Cat 6', '250MHz', '10Gbps (약 55m까지)', '10GBASE-T'], ['Cat 6A', '500MHz', '10Gbps', '10GBASE-T'], ['Cat 7', '600MHz', '10Gbps', '10GBASE-T'], ['Cat 8', '2,000MHz', '40Gbps (약 30m까지)', '40GBASE-T']].map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i}>{c}</th>))}</tr>)}</tbody>
  </table></div>
}

export const nic: Lesson = {
  id: 'nic', part: '2장 물리 계층과 데이터 링크 계층', book: '02-2', title: 'NIC와 케이블',
  summary: '컴퓨터를 케이블에 꽂는 자리와, 신호가 지나는 두 가지 대표 케이블을 살펴봐요.',
  steps: [
    {
      nav: 'NIC', title: '컴퓨터와 케이블을 잇는 NIC',
      body: <><p><b>NIC</b>는 호스트를 통신 매체에 잇는 장치예요. 랜카드, 네트워크 어댑터라고도 불러요. 요즘은 메인보드에 들어 있는 일이 많아요.</p><p>케이블로 들어온 신호를 컴퓨터가 아는 프레임으로 바꾸고, 반대로도 바꿔요. 자기에게 온 프레임인지, 망가지지 않았는지도 살펴서 아니면 버려요.</p></>,
      terms: [['NIC', '호스트를 통신 매체에 잇는 장치. 랜카드라고도 하며 MAC 주소를 가진다.']],
      dur: 7,
      scene: (t) => <g><T x={110} y={90} bold>케이블의 신호</T><SquareWave levels={encode('10110010', 'manchester')} x={20} y={190} w={200} amp={40} upto={lin(t, 0, 0.4)} /><Block x={250} y={130} w={130} h={120} tone="orange" size={22} sub={t > 0.4 && t < 0.65 ? '내 주소 맞나?' : '신호와 프레임 변환'}>NIC</Block>{t > 0.65 && <><Line x1={386} y1={190} x2={426} y2={190} arrow /><Block x={432} y={160} w={190} h={60} tone="blue" size={18}>프레임</Block><T x={527} y={90} bold>컴퓨터 안</T></>}<T x={320} y={330} tone="gray">수신지 주소와 FCS를 확인하고, 맞지 않으면 버려요</T></g>,
    },
    {
      nav: 'MAC 주소', title: '랜카드마다 붙은 주소',
      body: <><p><b>MAC 주소</b>는 랜카드에 붙은 48비트 주소예요. 두 자리 16진수 여섯 묶음으로 적어요.</p><p>앞의 세 묶음은 <b>제조사</b> 번호이고, 뒤의 세 묶음은 제조사가 제품마다 다르게 붙여요.</p></>,
      note: '비트가 모두 1인 FF:FF:FF:FF:FF:FF는 LAN의 모두에게 보내는 브로드캐스트 주소예요. 요즘 스마트폰은 추적을 막으려고 임의의 MAC 주소를 쓰기도 해요.',
      terms: [['MAC 주소', '랜카드를 구별하는 48비트 주소. 물리 주소라고도 한다.'], ['OUI', 'MAC 주소 앞 24비트. 제조사를 나타낸다.']],
      scene: () => <g>{['00', '1A', '2B', '3C', '4D', '5E'].map((h, i) => <g key={i}><Block x={32 + i * 98} y={130} w={84} h={74} tone={i < 3 ? 'orange' : 'blue'} mono size={28}>{h}</Block>{i < 5 && <T x={123 + i * 98} y={166} size={24} bold>:</T>}<T x={74 + i * 98} y={224} mono size={14}>{parseInt(h, 16).toString(2).padStart(8, '0')}</T></g>)}
        <Line x1={32} y1={252} x2={312} y2={252} tone="orange" width={4} /><T x={172} y={278} bold>제조사 번호 24비트</T><Line x1={326} y1={252} x2={606} y2={252} tone="blue" width={4} /><T x={466} y={278} bold>제품 번호 24비트</T></g>,
    },
    {
      nav: '트위스티드 페어', title: '랜선 속 전선은 왜 꼬여 있을까요?',
      body: <><p>랜선 안에는 전선 여덟 가닥이 두 가닥씩 꼬여 있어요. 이것이 <b>트위스티드 페어 케이블</b>이에요.</p><p>한 쌍에는 서로 반대인 전압을 보내고, 받는 쪽은 둘의 <b>차이</b>를 봐요. 꼬아 두면 잡음이 두 선에 거의 똑같이 끼어들어요. 똑같은 값은 빼면 사라지니 원래 신호만 남아요.</p></>,
      terms: [['트위스티드 페어 케이블', '두 가닥씩 꼬아 간섭을 줄인 구리선. 꼬임쌍선이라고도 한다.'], ['RJ-45', '랜선 끝에 달린 플러그의 흔한 이름']],
      dur: 6,
      scene: (t) => {
        const n = (u: number) => Math.exp(-(((u - 0.55) * 14) ** 2)) * 0.9, s = (u: number) => (Math.floor(u * 6) % 2 ? -0.45 : 0.45)
        return <g>
          <Curve f={(u) => Math.sin(u * 38)} x={30} y={60} w={580} amp={20} width={9} color="var(--orange)" /><Curve f={(u) => -Math.sin(u * 38)} x={30} y={60} w={580} amp={20} width={9} color="var(--blue)" />
          <T x={20} y={150} anchor="start" bold>전선 1</T><Curve f={(u) => s(u) + n(u)} x={120} y={158} w={480} upto={t} color="var(--orange)" width={3} />
          <T x={20} y={240} anchor="start" bold>전선 2</T><Curve f={(u) => -s(u) + n(u)} x={120} y={248} w={480} upto={t} color="var(--blue)" width={3} />
          {t > 0.55 && <T x={384} y={108} size={14} tone="red" bold>잡음이 두 선에 똑같이 끼어들어요</T>}
          <Line x1={20} y1={300} x2={620} y2={300} />
          <T x={20} y={350} anchor="start" bold>둘의 차이</T><Curve f={(u) => 2 * s(u)} x={120} y={350} w={480} upto={t} color="var(--green)" width={4} />
          {t > 0.7 && <T x={360} y={412} size={14} tone="green" bold>빼면 잡음이 사라져요</T>}
        </g>
      },
    },
    {
      nav: '실드', title: '감싸면 잡음에 더 강해요',
      body: <><p>전선 바깥을 금속으로 감싸 잡음을 막기도 해요. 이 보호막이 <b>실드</b>예요. 감싼 방법으로 이름을 나눠요.</p><ul><li><b>STP</b>: 그물 모양의 브레이드 실드로 감쌌어요.</li><li><b>FTP</b>: 얇은 포일 실드로 감쌌어요.</li><li><b>UTP</b>: 감싸지 않았어요. 값이 싸고 흔해요.</li></ul></>,
      note: '실제 제품에는 S/FTP처럼 적기도 해요. 빗금 앞은 케이블 전체를 감싼 실드, 뒤는 전선 쌍마다 감싼 실드를 뜻해요.',
      terms: [['실드', '잡음을 막으려고 전선을 감싼 금속 보호막'], ['STP', '브레이드 실드로 감싼 트위스티드 페어 케이블'], ['FTP', '포일 실드로 감싼 트위스티드 페어 케이블'], ['UTP', '실드가 없는 트위스티드 페어 케이블']],
      scene: () => <g><Cut x={110} braid /><Cut x={320} foil /><Cut x={530} />{[['STP', '그물 실드'], ['FTP', '포일 실드'], ['UTP', '실드 없음']].map(([a, b], i) => <g key={a}><T x={110 + i * 210} y={292} size={20} bold>{a}</T><T x={110 + i * 210} y={322}>{b}</T></g>)}<T x={320} y={384} tone="gray">케이블을 자른 모습이에요. 색이 같은 두 가닥이 한 쌍이에요.</T></g>,
    },
    {
      nav: '카테고리', title: '숫자가 클수록 빠른 케이블',
      body: <><p>랜선에 적힌 <b>Cat</b> 뒤의 숫자는 성능 등급인 <b>카테고리</b>예요. 숫자가 클수록 넓은 대역폭을 지원하고 빨라요.</p><p>집에 있는 랜선의 겉면을 읽어 보세요. 공유기와 컴퓨터가 1Gbps를 지원해도, 케이블이 Cat 5면 그만큼 빠르지 않을 수 있어요.</p></>,
      note: '긴 거리에서는 속도가 낮아져요. 괄호가 없는 규격은 100m까지를 기준으로 해요.',
      terms: [['카테고리', '트위스티드 페어 케이블의 성능 등급. Cat 5e, Cat 6 등']],
      lab: Categories,
    },
    {
      nav: '광섬유', title: '빛을 가두는 광섬유',
      body: <><p><b>광섬유</b>는 머리카락처럼 가는 유리에 빛을 보내요. 빛이 켜지면 1, 꺼지면 0이에요.</p><p>안쪽 코어와 바깥쪽 클래딩은 빛을 꺾는 정도가 달라요. 비스듬히 들어온 빛은 경계에서 <b>모두 반사</b>되어 밖으로 새지 않고 나아가요.</p><p>전기 간섭을 받지 않고 감쇠도 적어 멀리, 빠르게 보내요.</p></>,
      terms: [['광섬유', '빛으로 데이터를 보내는 가는 유리 섬유'], ['전반사', '빛이 경계에서 밖으로 나가지 않고 모두 반사되는 현상'], ['코어와 클래딩', '빛이 지나는 안쪽 유리와, 그것을 감싸 빛을 가두는 바깥쪽 유리']],
      dur: 5,
      scene: (t) => {
        const pts = Array.from({ length: 8 }, (_, i) => [20 + i * 86, i % 2 ? 160 : 270])
        const [x, y] = along(pts, lin(t, 0, 1)), passed = pts.filter((p) => p[0] < x)
        return <g><rect x={0} y={100} width={640} height={230} fill="var(--slab)" /><rect x={0} y={160} width={640} height={110} fill="var(--panel)" stroke="var(--line)" />
          <polyline points={[...passed, [x, y]].map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--orange)" strokeWidth={6} strokeLinejoin="round" /><circle cx={x} cy={y} r={10} fill="var(--orange)" stroke="var(--line)" />
          <T x={320} y={130} bold>클래딩</T><T x={320} y={300} bold>클래딩</T><T x={60} y={182} bold>코어</T><T x={320} y={372} tone="gray">경계에 부딪힐 때마다 모두 반사돼요</T></g>
      },
    },
    {
      nav: '싱글과 멀티 모드', title: '빛이 가는 길이 하나인가, 여럿인가',
      body: <><p>빛이 지나는 <b>코어</b>의 굵기에 따라 둘로 나눠요.</p><ul><li><b>싱글 모드</b>: 코어가 8~10µm로 가늘어 빛이 한 길로만 가요. 멀리 보내지만 비싸요. 긴 파장을 써요.</li><li><b>멀티 모드</b>: 코어가 50~62.5µm로 굵어 여러 길로 가요. 길마다 도착이 조금씩 달라 신호가 번져서 가까운 거리에 써요.</li></ul></>,
      note: '앞에서 본 1000BASE-LX의 L은 긴 파장, 1000BASE-SX의 S는 짧은 파장이에요. LX는 주로 싱글 모드, SX는 멀티 모드와 써요.',
      terms: [['싱글 모드 광섬유', '코어가 가늘어 빛이 한 길로 가는 광섬유. 먼 거리에 쓴다.'], ['멀티 모드 광섬유', '코어가 굵어 빛이 여러 길로 가는 광섬유. 가까운 거리에 쓴다.']],
      dur: 6,
      scene: (t) => { const zig = (n: number, h: number) => Array.from({ length: n + 1 }, (_, i) => [30 + (i * 580) / n, 300 + (i % 2 ? -h : h)]); const rays = [[[30, 300], [610, 300]], zig(5, 46), zig(9, 46)]; return <g><T x={320} y={34} bold>싱글 모드</T><rect x={30} y={60} width={580} height={100} fill="var(--slab)" /><rect x={30} y={101} width={580} height={18} fill="var(--panel)" stroke="var(--line)" /><Line x1={30} y1={110} x2={30 + 580 * lin(t, 0, 0.75)} y2={110} tone="orange" width={5} /><T x={320} y={204} bold>멀티 모드</T><rect x={30} y={230} width={580} height={140} fill="var(--slab)" /><rect x={30} y={250} width={580} height={100} fill="var(--panel)" stroke="var(--line)" />{rays.map((r, i) => { const u = lin(t, 0, [0.7, 0.85, 1][i]), [x, y] = along(r, u); return <g key={i}><polyline points={[...r.filter((p) => p[0] < x), [x, y]].map((p) => p.join(',')).join(' ')} fill="none" stroke={`var(--${(['orange', 'blue', 'green'] as const)[i]})`} strokeWidth={4} /><circle cx={x} cy={y} r={7} fill={`var(--${(['orange', 'blue', 'green'] as const)[i]})`} stroke="var(--line)" /></g> })}<T x={320} y={402} tone="gray">많이 꺾인 빛일수록 늦게 도착해요</T></g> },
    },
  ],
  quiz: [
    { q: 'NIC가 하는 일이 아닌 것은?', options: ['신호와 프레임을 서로 바꾼다', '나에게 온 프레임인지 확인한다', '다른 네트워크로 가는 길을 고른다'], answer: 2, why: '길을 고르는 일은 네트워크 계층의 라우터가 해요.' },
    { q: '실드가 없는 트위스티드 페어 케이블은?', options: ['STP', 'FTP', 'UTP'], answer: 2, why: 'U는 감싸지 않았다는 unshielded의 첫 글자예요.' },
    { q: '도시 사이처럼 먼 거리에 알맞은 광섬유는?', options: ['싱글 모드', '멀티 모드'], answer: 0, why: '빛이 한 길로만 가서 멀리 가도 신호가 덜 번져요.' },
  ],
}
