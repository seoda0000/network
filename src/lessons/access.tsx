import { Lanes } from '../draw/flat'
import type { Lesson } from './types'

const ABC = ['A', 'B', 'C']

export const access: Lesson = {
  id: 'access', part: '심화', title: 'ALOHA와 CSMA/CA',
  summary: '02-3에서 배운 CSMA/CD의 앞 세대와, 와이파이가 쓰는 방식을 견줘 봐요.',
  steps: [
    {
      nav: 'ALOHA', title: '일단 보내고 보는 ALOHA',
      body: <><p><b>ALOHA</b>는 하와이 대학교에서 섬 사이를 무선으로 이으려고 만들었어요. 보낼 것이 있으면 그냥 보내고, 충돌하면 잠시 뒤에 다시 보내요.</p><p>단순하지만 많이 부딪혀요. 가장 잘될 때도 전체 시간의 약 <b>18%</b>만 제대로 써요.</p></>,
      note: '시간을 칸으로 나눠 칸이 시작할 때만 보내게 하면 약 37%까지 올라요. 이것을 슬롯 ALOHA라고 해요.',
      terms: [['ALOHA', '보낼 것이 있으면 바로 보내는 방식'], ['슬롯 ALOHA', '정해진 시간 칸이 시작할 때만 보내는 ALOHA']],
      dur: 8, scene: (t) => <Lanes t={t} names={ABC} bars={[{ lane: 0, a: 0.05, b: 0.23, text: '성공', tone: 'green' }, { lane: 1, a: 0.32, b: 0.5, text: '충돌', tone: 'red' }, { lane: 2, a: 0.42, b: 0.6, text: '충돌', tone: 'red' }, { lane: 1, a: 0.66, b: 0.82, text: '다시, 성공', tone: 'green' }, { lane: 2, a: 0.83, b: 0.99, text: '다시, 성공', tone: 'green' }]} marks={[{ at: 0.42, text: '여기서 겹쳤어요' }]} />,
    },
    {
      nav: 'CSMA/CA', title: '미리 피하는 CSMA/CA',
      body: <><p>무선에서는 내 신호가 너무 커서 보내는 동안 남의 신호를 듣기 어려워요. 그래서 와이파이는 충돌을 <b>미리 피하는</b> CSMA/CA를 써요.</p><p>조용해져도 바로 보내지 않고 정해진 시간(DIFS)과 무작위 시간을 더 기다려요. 받는 쪽은 짧은 시간(SIFS) 뒤에 ACK로 답해요.</p></>,
      note: '서로 들리지 않는 두 장치가 동시에 보내는 ‘숨은 터미널’ 문제는, 보내기 전에 RTS와 CTS로 허락을 주고받아 줄여요.',
      terms: [['CSMA/CA', '무작위로 기다려 충돌을 미리 피하는 방식. 와이파이가 쓴다.'], ['숨은 터미널', '서로의 신호가 들리지 않아 같은 곳에 동시에 보내는 문제'], ['RTS와 CTS', '보내도 되는지 묻고 허락하는 짧은 프레임']],
      dur: 9, scene: (t) => <Lanes t={t} names={['A', '공유기', 'B']} bars={[{ lane: 0, a: 0.03, b: 0.15, text: 'DIFS', tone: 'gray' }, { lane: 0, a: 0.15, b: 0.27, text: '무작위', tone: 'orange' }, { lane: 0, a: 0.27, b: 0.58, text: '데이터' }, { lane: 1, a: 0.63, b: 0.76, text: 'ACK', tone: 'green' }, { lane: 2, a: 0.27, b: 0.76, text: '다른 신호가 들려서 기다림', tone: 'gray' }, { lane: 2, a: 0.77, b: 0.89, text: 'DIFS', tone: 'gray' }, { lane: 2, a: 0.89, b: 1, text: '무작위', tone: 'orange' }]} marks={[{ at: 0.6, text: 'SIFS만 기다리고 응답', tone: 'green' }]} />,
    },
  ],
  quiz: [
    { q: 'ALOHA가 자주 충돌하는 이유는?', options: ['다른 신호를 듣지 않고 바로 보내서', '토큰을 잃어버려서', '선이 너무 길어서'], answer: 0, why: '보낼 것이 있으면 곧바로 보내니 남이 보내는 중이어도 겹쳐요.' },
    { q: '와이파이가 CSMA/CD 대신 CSMA/CA를 쓰는 이유는?', options: ['더 싸서', '보내는 동안 충돌을 알아채기 어려워서', '선이 있어서'], answer: 1, why: '내 신호가 훨씬 커서 남의 신호가 묻혀요. 그래서 미리 피해요.' },
  ],
}
