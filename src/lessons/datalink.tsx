import { during, lin } from '../draw/anim'
import { Block, Line, T } from '../draw/flat'
import { Cable, Device, Floor, Packet, Pc } from '../draw/iso'
import type { Lesson } from './types'

export const datalink: Lesson = {
  id: 'datalink', part: '데이터링크 계층', title: '데이터링크 계층이 하는 일',
  summary: '신호를 보내는 것만으로는 모자라요. 한 링크를 믿고 쓸 수 있게 만드는 층을 만나요.',
  steps: [
    {
      nav: '왜 필요할까', title: '비트만으로는 알 수 없는 것들',
      body: <><p>물리 계층은 비트를 그저 흘려보내요. 받는 쪽에는 이런 궁금증이 남아요.</p><ul><li>어디서부터 어디까지가 한 덩어리일까?</li><li>누구에게 온 걸까?</li><li>오는 길에 망가지지는 않았을까?</li></ul><p><b>데이터링크 계층</b>이 이 질문에 답해요.</p></>,
      terms: [['데이터링크 계층', '비트를 프레임으로 묶어 바로 이어진 장치까지 전달하는 층']],
      dur: 7,
      scene: (t) => {
        const bits = '0110100111010010110001011010'
        return <g><rect x={20} y={70} width={600} height={64} fill="var(--slab)" />{[...bits].map((b, i) => <T key={i} x={20 + ((i * 21.4 + t * 200) % 600)} y={102} mono size={20}>{b}</T>)}
          {['시작과 끝은 어디?', '누구에게 온 걸까?', '망가지지 않았을까?'].map((q, i) => t > 0.15 + i * 0.22 && <g key={q}><Block x={30 + i * 200} y={190} w={180} h={54} tone="red">{q}</Block>{t > 0.25 + i * 0.22 && <><Line x1={120 + i * 200} y1={248} x2={120 + i * 200} y2={290} arrow /><Block x={30 + i * 200} y={294} w={180} h={54} tone="green" size={17}>{['프레이밍', '주소', '오류 검출'][i]}</Block></>}</g>)}</g>
      },
    },
    {
      nav: '한 구간씩', title: '바로 옆 장치까지만 책임져요',
      body: <><p>데이터는 여러 장치를 거쳐 목적지에 가요. 장치에서 장치로 건너는 한 구간을 <b>홉</b>이라고 해요.</p><p>데이터링크 계층은 <b>한 홉만</b> 책임져요. 라우터를 지날 때마다 이전 프레임을 벗기고, 다음 구간에 맞는 새 프레임으로 다시 포장해요. 안에 든 패킷은 그대로예요.</p></>,
      terms: [['홉', '한 장치에서 바로 이어진 다음 장치까지의 한 구간'], ['노드', '네트워크에 이어진 장치 하나']],
      dur: 8,
      scene: (t) => {
        const a = [-5.8, 5.8], r = [0, 0], b = [5.8, -5.8]
        return <g><Floor /><Cable pts={[a, r]} color="var(--blue)" /><Cable pts={[r, b]} color="var(--green)" /><Pc at={a} label="컴퓨터" /><Device at={r} label="라우터" ports={2} /><Pc at={b} label="서버" color={t > 0.95 ? 'var(--green)' : undefined} />
          <Packet pts={[a, r]} u={lin(t, 0.03, 0.42)} color="var(--blue)" label="패킷" size={1.7} /><Packet pts={[r, b]} u={lin(t, 0.56, 0.95)} color="var(--green)" label="패킷" size={1.7} />
          <T x={190} y={360} bold tone="blue">첫 번째 프레임</T><T x={450} y={360} bold tone="green">두 번째 프레임</T>{during(t, 0.42, 0.56) && <T x={320} y={130} bold>벗기고 다시 포장하는 중</T>}</g>
      },
    },
    {
      nav: '다섯 가지 일', title: '이 층이 맡은 다섯 가지',
      body: <><p>앞으로 배울 단원이 바로 이 다섯 가지예요.</p><p>네트워크 종류에 따라 일부만 맡기도 해요. 예를 들어 이더넷은 망가진 프레임을 버리기만 하고, 다시 보내는 일은 위층에 맡겨요.</p></>,
      scene: () => <g>{([['프레이밍', '비트 묶음의 시작과 끝을 표시', 'brown'], ['주소 지정', '누가 누구에게 보내는지 표시', 'orange'], ['오류 제어', '망가진 프레임을 찾고 다시 받기', 'red'], ['흐름 제어', '받는 쪽이 넘치지 않게 조절', 'green'], ['매체 접근 제어', '함께 쓰는 선의 차례를 정하기', 'blue']] as const).map(([a, b, c], i) => <g key={a}><Block x={40} y={24 + i * 80} w={180} h={58} tone={c} size={18}>{a}</Block><T x={246} y={53 + i * 80} anchor="start" size={17}>{b}</T></g>)}</g>,
    },
    {
      nav: 'LLC와 MAC', title: '두 개의 작은 층, LLC와 MAC',
      body: <><p>IEEE 802 표준은 데이터링크 계층을 둘로 나눠요.</p><ul><li><b>LLC</b>: 위층과 이어 주는 창구예요. 어떤 매체를 쓰든 같은 모습을 보여 줘요.</li><li><b>MAC</b>: 매체에 직접 닿는 부분이에요. 차례를 정하고 MAC 주소를 써요.</li></ul></>,
      note: '랜카드가 물리 계층과 MAC의 일을 함께 처리해요.',
      terms: [['LLC', '데이터링크 계층의 위쪽 부분. 네트워크 계층과 이어 준다.'], ['MAC', '데이터링크 계층의 아래쪽 부분. 매체 접근과 주소를 맡는다.'], ['랜카드(NIC)', '컴퓨터를 네트워크에 잇는 장치. MAC 주소를 가지고 있다.']],
      scene: () => <g><Block x={50} y={30} w={540} h={58} size={17}>네트워크 계층</Block><rect x={50} y={112} width={540} height={196} fill="none" stroke="var(--blue)" strokeWidth={2.5} strokeDasharray="7 5" /><T x={66} y={132} anchor="start" bold tone="blue">데이터링크 계층</T><Block x={70} y={150} w={500} h={58} tone="blue" size={18}>LLC</Block>
        {['이더넷 MAC', '와이파이 MAC'].map((n, i) => <g key={n}><Block x={70 + i * 255} y={226} w={245} h={62} tone="orange" size={17}>{n}</Block><Block x={70 + i * 255} y={332} w={245} h={62} size={17}>{['구리선, 광섬유', '전파'][i]}</Block></g>)}</g>,
    },
  ],
  quiz: [
    { q: '데이터링크 계층이 책임지는 범위는?', options: ['처음 컴퓨터부터 마지막 서버까지', '바로 이어진 다음 장치까지', '앱에서 앱까지'], answer: 1, why: '한 홉만 책임져요. 끝에서 끝까지 길을 찾는 일은 네트워크 계층이 해요.' },
    { q: '라우터를 지날 때 바뀌는 것은?', options: ['프레임', '패킷 속 데이터', '아무것도 안 바뀐다'], answer: 0, why: '구간마다 프레임을 새로 만들어요. 속에 든 데이터는 그대로예요.' },
    { q: '받는 쪽이 넘치지 않게 속도를 맞추는 일은?', options: ['프레이밍', '오류 제어', '흐름 제어'], answer: 2, why: '흐름 제어는 보내는 양을 받는 쪽의 처리 능력에 맞춰요.' },
  ],
}
