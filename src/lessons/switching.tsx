import { along, lin } from '../draw/anim'
import { Block, Cross, Line, T } from '../draw/flat'
import { Star } from '../draw/star'
import { SwitchLab } from '../labs/SwitchLab'
import type { Lesson } from './types'

const TRI = [[320, 90], [500, 300], [140, 300]]

export const switching: Lesson = {
  id: 'switching', part: '데이터링크 계층', title: '스위치가 길을 배우는 법',
  summary: '아무도 알려 주지 않아도 스위치는 누가 어디에 있는지 스스로 알아내요.',
  steps: [
    {
      nav: '허브와 스위치', title: '허브는 모두에게, 스위치는 한 명에게',
      body: <><p><b>허브</b>는 물리 계층 장비예요. 주소를 읽을 줄 몰라서 받은 신호를 모든 포트로 내보내요. 상관없는 컴퓨터도 받아서 버려야 하고, 동시에 보내면 충돌해요.</p><p><b>스위치</b>는 데이터링크 계층 장비예요. 프레임의 MAC 주소를 읽고 필요한 포트로만 보내요. 포트마다 따로라서 여럿이 동시에 통신할 수 있어요.</p></>,
      terms: [['충돌 도메인', '동시에 보내면 충돌이 나는 범위. 스위치는 포트마다 이 범위를 나눈다.']],
      dur: 9, scene: (t) => t < 0.5 ? <Star name="허브" color="var(--orange)" t={lin(t, 0, 0.42)} shot={{ src: 'A', dst: 'D', out: ['B', 'C', 'D'] }} note="허브: D에게 보낸 것을 모두가 받아요" /> : <Star t={lin(t, 0.5, 0.92)} shot={{ src: 'A', dst: 'D', out: ['D'] }} note="스위치: D만 받아요" />,
    },
    {
      nav: '학습', title: '보낸 사람을 보고 배워요',
      body: <><p>스위치에는 어떤 주소가 몇 번 포트에 있는지 적는 <b>MAC 주소표</b>가 있어요. 처음에는 비어 있어요.</p><p>A가 보낸 프레임이 1번 포트로 들어오면 <b>출발지 주소</b>를 보고 &ldquo;A는 1번에 있구나&rdquo; 하고 적어요.</p></>,
      note: '한동안 소식이 없는 주소는 지워요. 보통 5분쯤이에요. 컴퓨터를 다른 포트로 옮겨도 곧 새로 배워요.',
      terms: [['MAC 주소표', '주소와 포트를 짝지어 적은 스위치의 표']],
      dur: 5, scene: (t) => <Star table={t > 0.75 ? { A: 1 } : {}} t={lin(t, 0, 1.4) * 0.7} shot={{ src: 'A', dst: 'D', out: [] }} note={t > 0.75 ? 'A는 1번 포트에 있다고 적었어요' : 'A의 프레임이 1번 포트로 들어와요'} />,
    },
    {
      nav: '플러딩', title: '모르면 모두에게 보내요',
      body: <><p>그런데 목적지 D가 어디 있는지는 아직 몰라요. 이럴 때는 들어온 포트만 빼고 <b>모든 포트</b>로 보내요. 이것이 <b>플러딩</b>이에요.</p><p>자기 것이 아닌 B와 C는 버리고, D만 받아요.</p></>,
      terms: [['플러딩', '목적지를 모를 때 들어온 포트를 뺀 모든 포트로 보내는 일']],
      dur: 6, scene: (t) => <Star table={t > 0.45 ? { A: 1 } : {}} t={t} shot={{ src: 'A', dst: 'D', out: ['B', 'C', 'D'] }} note="D의 자리를 몰라서 모두에게 보내요" />,
    },
    {
      nav: '포워딩', title: '알면 그곳으로만 보내요',
      body: <><p>D가 A에게 답장을 보내요. 스위치는 이때 D가 4번 포트에 있다는 것도 배워요.</p><p>목적지 A는 이미 표에 있으니 <b>1번 포트로만</b> 보내요. 몇 번 주고받으면 표가 채워져서 플러딩이 거의 사라져요.</p></>,
      terms: [['포워딩', '표를 보고 알맞은 포트로만 프레임을 보내는 일']],
      dur: 6, scene: (t) => <Star table={t > 0.45 ? { A: 1, D: 4 } : { A: 1 }} t={t} shot={{ src: 'D', dst: 'A', out: ['A'] }} note="A는 1번이라고 적혀 있으니 그곳으로만 보내요" />,
    },
    { nav: '직접 해 보기', title: '스위치를 가르쳐 보세요', body: <><p>프레임을 보내며 표가 채워지는 모습을 보세요.</p><p>도전: 플러딩이 한 번도 일어나지 않게 되려면 최소 몇 번을 보내야 할까요?</p></>, note: '답: 네 대가 한 번씩, 모두 네 번이에요. 받기만 한 컴퓨터의 자리는 배울 수 없거든요. 브로드캐스트는 표가 다 채워져도 늘 모두에게 가요.', lab: SwitchLab },
    {
      nav: '루프와 STP', title: '길이 고리가 되면 끝없이 돌아요',
      body: <><p>선 하나가 끊겨도 괜찮도록 스위치를 고리처럼 잇곤 해요. 그런데 브로드캐스트 프레임이 고리를 <b>영원히</b> 돌며 불어나 네트워크를 마비시켜요. 이더넷 프레임에는 수명이 없거든요.</p><p><b>STP</b>는 고리에서 한 길을 잠시 막아 나무 모양으로 만들어요. 다른 선이 끊기면 막아 둔 길을 다시 열어요.</p></>,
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
      nav: 'VLAN', title: '스위치 하나를 여럿처럼',
      body: <><p><b>VLAN</b>은 스위치 하나를 논리적으로 나눠, 따로 떨어진 LAN처럼 쓰는 기술이에요. 선생님용과 학생용을 한 장비에서 나눌 수 있어요.</p><p>브로드캐스트는 같은 VLAN 안에만 퍼져요. 다른 VLAN과 이야기하려면 라우터를 거쳐야 해요.</p></>,
      note: '여기까지가 데이터링크 계층이에요. 다른 네트워크로 가는 길을 찾는 일은 다음 층인 네트워크 계층이 이어받아요.',
      terms: [['VLAN', '스위치 하나를 논리적으로 나눈 가상의 LAN'], ['브로드캐스트 도메인', '브로드캐스트가 퍼지는 범위. VLAN이나 라우터로 나눈다.']],
      dur: 6, scene: (t) => <Star colors={{ A: 'blue', C: 'blue', B: 'orange', D: 'orange' }} t={t} shot={{ src: 'A', dst: '*', out: ['C'] }} note="A의 브로드캐스트는 같은 파랑 VLAN인 C에게만 가요" />,
    },
  ],
  quiz: [
    { q: '스위치가 MAC 주소표를 채울 때 보는 것은?', options: ['출발지 주소', '목적지 주소', 'IP 주소'], answer: 0, why: '들어온 포트와 출발지 주소를 짝지어 적어요. 목적지 주소는 표에서 찾을 때 써요.' },
    { q: '목적지가 표에 없으면 스위치는?', options: ['버린다', '들어온 포트를 뺀 모든 포트로 보낸다', '보낸 사람에게 돌려준다'], answer: 1, why: '이것이 플러딩이에요.' },
    { q: 'STP가 하는 일은?', options: ['프레임을 암호화한다', '고리에서 일부 길을 막는다', '속도를 높인다'], answer: 1, why: '막아 둔 길은 다른 선이 끊겼을 때 예비로 써요.' },
  ],
}
