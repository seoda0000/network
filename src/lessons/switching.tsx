import { along, lin, seg } from '../draw/anim'
import { Block, Cross, Line, T } from '../draw/flat'
import { Star } from '../draw/star'
import { SwitchLab } from '../labs/SwitchLab'
import type { Lesson } from './types'

const TRI = [[320, 90], [500, 300], [140, 300]]

export const switching: Lesson = {
  id: 'switching', part: '2장 물리 계층과 데이터 링크 계층', book: '02-4', title: '스위치',
  summary: '아무도 알려 주지 않아도 스위치는 누가 어디에 있는지 스스로 알아내요.',
  steps: [
    {
      nav: '스위치의 특징', title: '허브는 모두에게, 스위치는 한 명에게',
      body: <><p><b>허브</b>는 물리 계층 장비예요. 주소를 읽을 줄 몰라서 받은 신호를 모든 포트로 내보내요. 상관없는 컴퓨터도 받아서 버려야 하고, 동시에 보내면 충돌해요.</p><p><b>스위치</b>는 데이터 링크 계층 장비예요. 프레임의 MAC 주소를 읽고 필요한 포트로만 보내요. 포트마다 따로라서 여럿이 동시에 통신할 수 있고, <b>전이중</b>이라 CSMA/CD도 필요 없어요.</p></>,
      terms: [['스위치', 'MAC 주소를 읽고 받는 장치 쪽 포트로만 프레임을 보내는 데이터 링크 계층 장비']],
      dur: 9, scene: (t) => t < 0.5 ? <Star name="허브" color="var(--orange)" t={lin(t, 0, 0.42)} shot={{ src: 'A', dst: 'D', out: ['B', 'C', 'D'] }} note="허브: D에게 보낸 것을 모두가 받아요" /> : <Star t={lin(t, 0.5, 0.92)} shot={{ src: 'A', dst: 'D', out: ['D'] }} note="스위치: D만 받아요" />,
    },
    {
      nav: '학습', title: '보낸 사람을 보고 배워요',
      body: <><p>스위치에는 어떤 주소가 몇 번 포트에 있는지 적는 <b>MAC 주소 테이블</b>가 있어요. 처음에는 비어 있어요.</p><p>A가 보낸 프레임이 1번 포트로 들어오면 <b>송신지 주소</b>를 보고 &ldquo;A는 1번에 있구나&rdquo; 하고 적어요.</p></>,
      note: '한동안 소식이 없는 주소는 지워요. 이것을 에이징이라고 하고, 보통 5분쯤이에요. 컴퓨터를 다른 포트로 옮겨도 곧 새로 배워요.',
      terms: [['MAC 주소 테이블', '주소와 포트를 짝지어 적은 스위치의 표'], ['에이징', '한동안 쓰지 않은 주소를 테이블에서 지우는 일']],
      dur: 5, scene: (t) => <Star table={t > 0.75 ? { A: 1 } : {}} t={lin(t, 0, 1.4) * 0.7} shot={{ src: 'A', dst: 'D', out: [] }} note={t > 0.75 ? 'A는 1번 포트에 있다고 적었어요' : 'A의 프레임이 1번 포트로 들어와요'} />,
    },
    {
      nav: '플러딩', title: '모르면 모두에게 보내요',
      body: <><p>그런데 수신지 D가 어디 있는지는 아직 몰라요. 이럴 때는 들어온 포트만 빼고 <b>모든 포트</b>로 보내요. 이것이 <b>플러딩</b>이에요.</p><p>자기 것이 아닌 B와 C는 버리고, D만 받아요.</p></>,
      terms: [['플러딩', '수신지를 모를 때 들어온 포트를 뺀 모든 포트로 보내는 일']],
      dur: 6, scene: (t) => <Star table={t > 0.45 ? { A: 1 } : {}} t={t} shot={{ src: 'A', dst: 'D', out: ['B', 'C', 'D'] }} note="D의 자리를 몰라서 모두에게 보내요" />,
    },
    {
      nav: '포워딩과 필터링', title: '알면 그곳으로만 보내요',
      body: <><p>D가 A에게 답장을 보내요. 스위치는 이때 D가 4번 포트에 있다는 것도 배워요.</p><p>수신지 A는 이미 표에 있으니 <b>1번 포트로만</b> 보내요. 이렇게 내보내는 것이 <b>포워딩</b>, 나머지 포트로는 막는 것이 <b>필터링</b>이에요.</p></>,
      terms: [['포워딩', '표를 보고 알맞은 포트로 프레임을 내보내는 일'], ['필터링', '상관없는 포트로는 프레임을 내보내지 않는 일']],
      dur: 6, scene: (t) => <Star table={t > 0.45 ? { A: 1, D: 4 } : { A: 1 }} t={t} shot={{ src: 'D', dst: 'A', out: ['A'] }} note="A는 1번이라고 적혀 있으니 그곳으로만 보내요" />,
    },
    { nav: '직접 해 보기', title: '스위치를 가르쳐 보세요', body: <><p>프레임을 보내며 표가 채워지는 모습을 보세요.</p><p>도전: 플러딩이 한 번도 일어나지 않게 되려면 최소 몇 번을 보내야 할까요?</p></>, note: '답: 네 대가 한 번씩, 모두 네 번이에요. 받기만 한 컴퓨터의 자리는 배울 수 없거든요. 브로드캐스트는 표가 다 채워져도 늘 모두에게 가요.', lab: SwitchLab },
    {
      nav: '루프와 STP', title: '길이 고리가 되면 끝없이 돌아요',
      body: <><p>선 하나가 끊겨도 괜찮도록 스위치를 고리처럼 잇곤 해요. 그런데 브로드캐스트 프레임이 고리를 <b>영원히</b> 돌며 불어나 네트워크를 마비시켜요. 이더넷 프레임에는 수명이 없거든요.</p><p><b>STP</b>는 고리에서 한 길을 잠시 막아 나무 모양으로 만들어요. 다른 선이 끊기면 막아 둔 길을 다시 열어요.</p></>,
      note: '교재에는 없는 덤이에요. 가볍게 읽고 넘어가도 괜찮아요.',
      terms: [['브로드캐스트 폭풍', '프레임이 고리를 돌며 끝없이 불어나는 현상'], ['STP', '고리가 생기지 않게 일부 길을 막는 프로토콜. 스패닝 트리 프로토콜']],
      dur: 10,
      scene: (t) => {
        const stp = t > 0.55, ring = [...TRI, TRI[0]], dots = stp ? 0 : Math.min(10, 1 + Math.floor(t * 18))
        return <g><T x={320} y={34} bold size={17} tone={stp ? 'green' : 'red'}>{stp ? 'STP가 한 길을 막았어요' : '프레임이 돌면서 계속 불어나요'}</T>
          <Line x1={320} y1={90} x2={500} y2={300} width={6} /><Line x1={320} y1={90} x2={140} y2={300} width={6} /><Line x1={500} y1={300} x2={140} y2={300} width={6} dashed={stp} tone={stp ? 'red' : 'gray'} />
          {Array.from({ length: dots }, (_, i) => { const u = (t * 5 + i * 0.137) % 1, [x, y] = along(ring, i % 2 ? 1 - u : u); return <circle key={i} cx={x} cy={y} r={10} fill="var(--orange)" stroke="var(--line)" /> })}
          {stp && <><Cross x={320} y={300} r={14} />{[1, 2].map((k) => { const [x, y] = along([TRI[0], TRI[k]], lin(t, 0.65, 0.9)); return t < 0.9 && <circle key={k} cx={x} cy={y} r={10} fill="var(--green)" stroke="var(--line)" /> })}</>}
          {TRI.map(([x, y], i) => <Block key={i} x={x - 58} y={y - 26} w={116} h={52} tone="blue">{`스위치 ${i + 1}`}</Block>)}<T x={320} y={384} tone="gray">{stp ? '프레임이 한 번씩만 도착하고 멈춰요' : '멈춰 줄 장치가 없어요'}</T></g>
      },
    },
    {
      nav: '포트 기반 VLAN', title: '스위치 하나를 여럿처럼',
      body: <><p><b>VLAN</b>은 스위치 하나를 논리적으로 나눠, 따로 떨어진 LAN처럼 쓰는 기술이에요. 포트마다 어느 VLAN인지 정하는 방식이 <b>포트 기반 VLAN</b>이에요. 그림에서는 1번과 3번이 파랑, 2번과 4번이 주황이에요.</p><p>브로드캐스트는 같은 VLAN 안에만 퍼져요. 다른 VLAN과 이야기하려면 라우터를 거쳐야 해요.</p></>,
      note: '스위치 두 대에 걸친 VLAN은 트렁크 포트로 이어요. 프레임에 VLAN 번호표(802.1Q 태그)를 붙여 구별해요.',
      terms: [['VLAN', '스위치 하나를 논리적으로 나눈 가상의 LAN'], ['포트 기반 VLAN', '스위치의 포트마다 VLAN을 정하는 방식'], ['브로드캐스트 도메인', '브로드캐스트가 퍼지는 범위. VLAN이나 라우터로 나눈다.']],
      dur: 6, scene: (t) => <Star colors={{ A: 'blue', C: 'blue', B: 'orange', D: 'orange' }} t={t} shot={{ src: 'A', dst: '*', out: ['C'] }} note="A의 브로드캐스트는 같은 파랑 VLAN인 C에게만 가요" />,
    },
    {
      nav: 'MAC 기반 VLAN', title: '자리를 옮겨도 따라가는 VLAN',
      body: <><p><b>MAC 기반 VLAN</b>은 포트가 아니라 <b>MAC 주소</b>로 어느 VLAN인지 정해요.</p><p>A가 1번에서 5번 포트로 자리를 옮겨도 여전히 파랑 VLAN이에요. 포트 기반이라면 옮긴 포트의 VLAN으로 바뀌어요.</p></>,
      note: '여기까지가 교재 2장이에요. 다른 네트워크로 가는 길을 찾는 일은 3장 네트워크 계층이 이어받아요.',
      terms: [['MAC 기반 VLAN', '송신지 MAC 주소로 VLAN을 정하는 방식']],
      dur: 8,
      scene: (t) => { const u = seg(t, 0.35, 0.65), x = 90 + 460 * u, y = 270 + 50 * Math.sin(u * Math.PI); return <g><T x={320} y={40} bold>{t < 0.35 ? 'A는 1번 포트에 꽂혀 있어요' : t < 0.65 ? '5번 포트로 옮기는 중' : '포트가 바뀌어도 파랑 VLAN이에요'}</T><rect x={40} y={90} width={560} height={90} fill="var(--slab)" stroke="var(--line)" />{[1, 2, 3, 4, 5].map((n) => <Block key={n} x={-25 + n * 115 - 32} y={112} w={64} h={46} tone={(n === 1 && t < 0.35) || (n === 5 && t > 0.65) ? 'blue' : 'gray'}>{`${n}번`}</Block>)}{(t < 0.35 || t > 0.65) && <Line x1={x} y1={160} x2={x} y2={268} tone="blue" width={5} />}<Block x={x - 45} y={y} w={90} h={56} tone="blue" sub="VLAN 파랑">A</Block></g> },
    },
  ],
  quiz: [
    { q: '스위치가 MAC 주소 테이블을 채울 때 보는 것은?', options: ['송신지 주소', '수신지 주소', 'IP 주소'], answer: 0, why: '들어온 포트와 송신지 주소를 짝지어 적어요. 수신지 주소는 표에서 찾을 때 써요.' },
    { q: '수신지가 표에 없으면 스위치는?', options: ['버린다', '들어온 포트를 뺀 모든 포트로 보낸다', '보낸 사람에게 돌려준다'], answer: 1, why: '이것이 플러딩이에요.' },
    { q: 'STP가 하는 일은?', options: ['프레임을 암호화한다', '고리에서 일부 길을 막는다', '속도를 높인다'], answer: 1, why: '막아 둔 길은 다른 선이 끊겼을 때 예비로 써요.' },
  ],
}
