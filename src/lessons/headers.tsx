import { lin } from '../draw/anim'
import { Block, Line, T } from '../draw/flat'
import { Exchange, Rows, Sheet } from '../draw/web'
import type { Lesson } from './types'

const SHOPS = [['flower.example', '꽃집'], ['book.example', '책방'], ['cafe.example', '카페']] as const

export const headers: Lesson = {
  id: 'headers', part: '5장 응용 계층', book: '05-3 앞부분', title: 'HTTP 헤더',
  summary: '메시지에 덧붙이는 메모, 헤더. 요청과 응답에 자주 나오는 것부터 하나씩 읽어 봐요.',
  steps: [
    {
      nav: 'Host', title: '한 건물에 가게가 여럿이면',
      body: <><p>서버 한 대, IP 주소 하나로 여러 사이트를 운영하는 일이 많아요. IP 주소만으로는 어느 사이트를 찾아왔는지 알 수 없어요.</p><p>그래서 요청에는 <b>Host</b> 헤더로 찾아온 사이트의 이름을 적어요. HTTP/1.1에서는 꼭 있어야 하는 헤더예요.</p></>,
      terms: [['Host 헤더', '요청을 보낼 호스트의 도메인 네임과 포트 번호를 적는 요청 헤더']],
      dur: 11,
      scene: (t) => {
        const k = Math.min(2, Math.floor(t * 3)), v = t * 3 - k, i = [1, 0, 2][k], u = lin(v, 0.06, 0.6), here = v > 0.65
        return <g><T x={320} y={34} bold size={17}>주소는 같아도 Host를 보고 나눠요</T><rect x={410} y={60} width={214} height={330} rx={14} fill="var(--slab)" opacity={0.6} /><T x={517} y={84} size={14} bold>서버 203.0.113.80</T>
          {SHOPS.map(([h, n], j) => <Block key={h} x={426} y={106 + j * 92} w={182} h={74} tone={here && j === i ? 'green' : 'gray'} size={18} sub={h}>{n}</Block>)}
          <Line x1={80} y1={216} x2={410} y2={216} width={3} /><Block x={16} y={182} w={108} h={68} tone="blue">브라우저</Block><Sheet x={130 + 48 * u} y={118} w={222} lines={['GET / HTTP/1.1', `Host: ${SHOPS[i][0]}`]} tone="blue" /></g>
      },
    },
    {
      nav: '나를 소개하기', title: '어떤 프로그램이고 어디서 왔는지',
      body: <><p>요청에는 보내는 쪽의 정보도 담겨요.</p><ul><li><b>User-Agent</b>: 어떤 브라우저와 운영체제를 쓰는지 적어요. 서버가 휴대전화용 화면을 보여 줄지 정할 때 참고해요.</li><li><b>Referer</b>: 바로 전에 보던 페이지의 주소예요. 어디서 링크를 눌러 왔는지 알 수 있어요.</li></ul></>,
      note: 'Referer는 referrer를 잘못 적은 것이 그대로 굳어진 이름이에요. 두 값 모두 보내는 쪽이 바꿀 수 있어서 그대로 믿으면 안 돼요.',
      terms: [['User-Agent 헤더', '요청을 보낸 프로그램의 정보를 적는 요청 헤더. 브라우저와 운영체제 등이 들어간다.'], ['Referer 헤더', '요청하기 직전에 머물던 주소를 적는 요청 헤더']],
      dur: 9, scene: (t) => <Exchange t={t} rounds={[{ title: '검색 결과에서 책방 링크를 눌렀어요', req: ['GET / HTTP/1.1', 'Host: book.example', 'User-Agent: Mozilla/5.0 …', 'Referer: https://find.example/'], res: ['HTTP/1.1 200 OK', '(책방 첫 화면)'], right: ['검색에서', '왔구나'], foot: '서버는 손님이 어디서 왔는지 셀 수 있어요' }]} />,
    },
    {
      nav: '인증 헤더', title: '누구인지 묻고 답하기',
      body: <><p>아무나 볼 수 없는 자원이면 서버는 401과 함께 <b>WWW-Authenticate</b> 헤더로 인증 방법을 알려 줘요. 브라우저는 <b>Authorization</b> 헤더에 신분을 적어 다시 요청해요.</p><p>가장 단순한 방법이 <b>Basic 인증</b>이에요. 아이디와 비밀번호를 콜론으로 이어서 <b>Base64</b>로 바꿔 보내요.</p></>,
      note: 'Base64는 암호가 아니라 글자를 바꿔 적는 방법이라 누구나 되돌릴 수 있어요. 그래서 Basic 인증은 꼭 HTTPS와 함께 써야 해요.',
      terms: [['WWW-Authenticate 헤더', '자원을 보려면 어떤 방법으로 인증해야 하는지 알려 주는 응답 헤더. 401과 함께 온다.'], ['Authorization 헤더', '인증 방법과 인증 정보를 적는 요청 헤더'], ['Basic 인증', '아이디:비밀번호를 Base64로 바꿔 보내는 단순한 HTTP 인증 방법']],
      dur: 13, scene: (t) => <Exchange t={t} rounds={[{ title: '1. 그냥 들어가려고 하면', req: ['GET /secret HTTP/1.1', 'Host: example.com'], res: ['HTTP/1.1 401 Unauthorized', 'WWW-Authenticate: Basic'], resTone: 'orange', right: ['누구세요?'], left: ['아이디와', '비밀번호를', '입력'] }, { title: '2. 신분을 적어서 다시', req: ['GET /secret HTTP/1.1', 'Authorization: Basic', '  dXNlcjpwYXNz'], res: ['HTTP/1.1 200 OK', '(비밀 문서)'], right: ['user님', '맞네요'], foot: 'dXNlcjpwYXNz는 user:pass를 Base64로 바꾼 거예요' }]} />,
    },
    {
      nav: '응답 헤더', title: '서버가 덧붙이는 안내',
      body: <><p>상태 코드만으로는 부족할 때가 있어요. 서버는 헤더로 <b>그래서 어떻게 하면 되는지</b>를 알려 줘요.</p><p>코드와 짝지어 외우면 쉬워요. 405에는 <b>Allow</b>, 503에는 <b>Retry-After</b>, 3으로 시작하는 리다이렉션에는 <b>Location</b>이 따라와요.</p></>,
      terms: [['Server 헤더', '요청을 처리한 서버 프로그램의 정보를 적는 응답 헤더'], ['Allow 헤더', '그 자원에 쓸 수 있는 메서드를 알려 주는 응답 헤더. 405와 함께 온다.'], ['Retry-After 헤더', '언제 다시 요청하면 되는지 알려 주는 응답 헤더. 503과 함께 자주 온다.'], ['Location 헤더', '새 자원의 위치나 다시 요청할 곳을 알려 주는 응답 헤더']],
      dur: 12,
      scene: (t) => {
        const on = Math.min(3, Math.floor(t * 4)), all = [['상태 코드와 상관없이', 'HTTP/1.1 200 OK', 'Server: nginx', '저는 nginx라는 프로그램이에요', 'gray'], ['쓸 수 없는 메서드라면', 'HTTP/1.1 405 Method Not Allowed', 'Allow: GET, HEAD', 'GET이나 HEAD로 다시 부탁하세요', 'orange'], ['지금 바쁘다면', 'HTTP/1.1 503 Service Unavailable', 'Retry-After: 120', '120초 뒤에 다시 오세요', 'red'], ['다른 곳에 있다면', 'HTTP/1.1 302 Found', 'Location: /new', '/new로 가세요', 'blue']] as const
        return <g>{all.map(([when, line, head, say, tone], i) => <g key={head} opacity={i === on ? 1 : 0.4}><T x={24} y={50 + i * 104} anchor="start" size={14} tone="gray">{when}</T><Sheet x={20} y={64 + i * 104 - 2} w={300} lines={[line, head]} tone={tone} gap={22} /><Line x1={328} y1={92 + i * 104} x2={362} y2={92 + i * 104} arrow /><T x={374} y={92 + i * 104} anchor="start" size={16} bold>{say}</T></g>)}</g>
      },
    },
    {
      nav: '함께 쓰는 헤더', title: '요청과 응답 모두에 나오는 헤더',
      body: <><p>보내는 쪽이 누구든 쓸 수 있는 헤더도 있어요. 특히 <b>Content</b>로 시작하는 헤더는 본문이 무엇이고 얼마나 큰지 설명해요.</p><p>택배 상자에 붙은 송장처럼, 열어 보기 전에 무엇이 들었는지 알려 주는 거예요.</p></>,
      note: 'Content-Encoding의 gzip은 본문을 압축했다는 뜻이에요. 받는 쪽은 압축을 풀고 나서 Content-Type대로 읽어요.',
      terms: [['Date 헤더', '메시지를 만든 날짜와 시각을 적는 헤더'], ['Connection 헤더', '주고받은 뒤 연결을 유지할지 끊을지 적는 헤더. keep-alive나 close'], ['Content-Length 헤더', '본문의 크기를 바이트 단위로 적는 헤더'], ['Content-Type 헤더', '본문의 미디어 타입과 문자 인코딩을 적는 헤더'], ['Content-Language 헤더', '본문이 어느 언어로 쓰였는지 적는 헤더'], ['Content-Encoding 헤더', '본문을 어떤 방법으로 압축했는지 적는 헤더']],
      dur: 14, scene: (t) => <Rows y={24} gap={66} w={290} mono on={Math.min(5, Math.floor(t * 6))} rows={[['Date: Wed, 30 Dec 2026 …', '언제 만든 메시지인지', 'gray'], ['Connection: keep-alive', '연결을 유지할지', 'gray'], ['Content-Length: 1024', '본문은 1,024바이트', 'blue'], ['Content-Type: text/html', '본문은 HTML 문서', 'orange'], ['Content-Language: ko', '본문은 한국어', 'green'], ['Content-Encoding: gzip', '본문을 gzip으로 압축함', 'brown']]} />,
    },
  ],
  quiz: [
    { q: 'IP 주소가 같은 서버에서 여러 사이트를 구별하게 해 주는 헤더는?', options: ['Host', 'Referer', 'Server'], answer: 0, why: '찾아온 사이트의 이름을 Host 헤더에 적어요.' },
    { q: '401 응답과 함께 인증 방법을 알려 주는 헤더는?', options: ['Authorization', 'WWW-Authenticate', 'Retry-After'], answer: 1, why: '서버가 WWW-Authenticate로 물으면 클라이언트가 Authorization으로 답해요.' },
    { q: 'Basic 인증을 HTTPS 없이 쓰면 위험한 까닭은?', options: ['비밀번호가 너무 길어져서', 'Base64는 누구나 되돌릴 수 있어서', '서버가 답하지 않아서'], answer: 1, why: 'Base64는 암호화가 아니에요. 중간에서 본 사람이 비밀번호를 알 수 있어요.' },
    { q: '405 응답과 함께 쓸 수 있는 메서드를 알려 주는 헤더는?', options: ['Allow', 'Location', 'Content-Type'], answer: 0, why: '예를 들어 Allow: GET, HEAD는 이 둘만 된다는 뜻이에요.' },
  ],
}
