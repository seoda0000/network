import { along, lin } from '../draw/anim'
import { Block, Line, T } from '../draw/flat'
import { Exchange, Rows, Sheet } from '../draw/web'
import { CacheLab } from '../labs/CacheLab'
import type { Lesson } from './types'

export const webtech: Lesson = {
  id: 'webtech', part: '5장 응용 계층', book: '05-3 뒷부분', title: '캐시, 쿠키, 콘텐츠 협상',
  summary: '한 번 받은 것은 다시 받지 않고, 나를 기억하고, 내게 맞는 언어로 보여 주는 비결이에요. 모두 헤더로 해요.',
  steps: [
    {
      nav: '캐시', title: '받은 것을 가까이 저장해 둬요',
      body: <><p>사이트의 로고는 어느 페이지에서나 똑같아요. 볼 때마다 새로 받으면 시간도 데이터도 아깝죠. 그래서 응답의 <b>사본</b>을 가까운 곳에 저장해 두고 다시 써요. 이것이 <b>캐시</b>예요.</p><ul><li><b>개인 전용 캐시</b>: 내 브라우저 안에 있어서 나만 써요.</li><li><b>공용 캐시</b>: 중간 서버에 있어서 여럿이 함께 써요.</li></ul></>,
      note: '중간에서 요청과 응답을 대신 전해 주는 서버를 프록시라고 해요. 공용 캐시는 주로 프록시에 있어요.',
      terms: [['캐시', '자원의 사본을 가까운 곳에 저장해 두고 다시 쓰는 것. HTTP 캐시, 웹 캐시라고도 한다.'], ['개인 전용 캐시', '브라우저에 저장해서 한 사용자만 쓰는 캐시. private cache'], ['공용 캐시', '프록시처럼 중간 서버에 저장해서 여러 클라이언트가 함께 쓰는 캐시. shared cache'], ['프록시', '클라이언트와 서버 사이에서 요청과 응답을 대신 전해 주는 서버. Proxy']],
      dur: 11,
      scene: (t) => {
        const k = Math.min(2, Math.floor(t * 3)), v = t * 3 - k, far = [560, 90, 330][k], y = k === 2 ? 320 : 150, u = lin(v, 0.08, 0.85), f = u < 0.5 ? u * 2 : 2 - u * 2
        const [x, py] = along([[90, y], [330, 220], [560, 220]], f * ((far === 560 ? 1 : 250 / 480)))
        return <g><T x={320} y={36} bold size={17}>{['처음에는 먼 서버까지 다녀와요', '다시 볼 때는 내 브라우저의 사본을 써요', '친구는 중간에 저장된 사본을 받아요'][k]}</T><Line x1={90} y1={150} x2={330} y2={220} width={3} /><Line x1={90} y1={320} x2={330} y2={220} width={3} /><Line x1={330} y1={220} x2={560} y2={220} width={3} />
          <Block x={20} y={116} w={140} h={68} tone={k >= 1 ? 'green' : 'blue'} sub={k >= 1 || v > 0.85 ? '로고 사본' : undefined}>내 브라우저</Block><Block x={20} y={286} w={140} h={68} tone="blue" sub={k === 2 && v > 0.85 ? '로고 사본' : undefined}>친구 브라우저</Block><Block x={260} y={186} w={140} h={68} tone={k === 2 ? 'green' : 'gray'} sub={k >= 1 || u > 0.75 ? '로고 사본' : undefined}>중간 서버</Block><Block x={496} y={186} w={124} h={68} tone="orange" sub="진짜 로고">웹 서버</Block>
          {k !== 1 && u > 0 && u < 1 && <Block x={x - 26} y={py - 17} w={52} h={34} tone={u < 0.5 ? 'orange' : 'green'} size={14}>{u < 0.5 ? '요청' : '로고'}</Block>}<T x={320} y={408} tone="gray">가까울수록 빠르고, 서버도 덜 바빠요</T></g>
      },
    },
    {
      nav: '유효 기간', title: '언제까지 써도 되는지 적어 줘요',
      body: <><p>사본을 영영 쓰면 서버의 자원이 바뀌어도 모르겠죠. 그래서 서버는 우유의 유통 기한처럼 <b>유효 기간</b>을 함께 보내요.</p><ul><li><b>Cache-Control: max-age=60</b>: 60초 동안 써도 돼요.</li><li><b>Expires</b>: 이 날짜까지 써도 돼요.</li></ul><p>기간 안에는 서버에 묻지도 않고 사본을 써요. 그래서 아주 빨라요.</p></>,
      note: '둘 다 있으면 max-age를 따라요. no-cache는 이름과 달리 “저장은 하되 쓸 때마다 물어보세요”이고, 아예 저장하지 말라는 것은 no-store예요.',
      terms: [['Cache-Control 헤더', '캐시를 어떻게 쓸지 알려 주는 헤더. max-age에는 유효 기간을 초로 적는다.'], ['Expires 헤더', '캐시를 써도 되는 마지막 날짜를 적는 응답 헤더'], ['no-cache와 no-store', '저장하되 쓸 때마다 서버에 확인하라는 뜻과 아예 저장하지 말라는 뜻'], ['캐시 신선도', '저장한 사본이 원본과 얼마나 같은지를 이르는 말. cache freshness']],
      dur: 10,
      scene: (t) => {
        const sec = Math.round(90 * t), ok = sec < 60, w = 560
        return <g><Sheet x={150} y={36} w={340} lines={['HTTP/1.1 200 OK', 'Cache-Control: max-age=60', '(로고 그림)']} tone="green" /><T x={320} y={176} bold size={20}>{`받은 지 ${sec}초`}</T><rect x={40} y={210} width={w} height={34} fill="var(--slab)" /><rect x={40} y={210} width={(w * Math.min(sec, 60)) / 90} height={34} fill="var(--green)" /><rect x={40 + (w * 60) / 90} y={210} width={(w * Math.max(0, sec - 60)) / 90} height={34} fill="var(--brown)" />
          <Line x1={40 + (w * 60) / 90} y1={200} x2={40 + (w * 60) / 90} y2={256} tone="red" width={3} /><T x={40 + (w * 60) / 90} y={274} size={14} tone="red" bold>60초</T><Block x={150} y={312} w={340} h={64} tone={ok ? 'green' : 'brown'} size={17} sub={ok ? '서버에 묻지 않음' : '바뀌었는지 서버에 확인'}>{ok ? '사본을 바로 써요' : '기간이 지났어요'}</Block></g>
      },
    },
    {
      nav: '날짜로 확인', title: '기간이 지나면 버릴까요? 먼저 물어봐요',
      body: <><p>유효 기간이 지났다고 자원이 꼭 바뀐 것은 아니에요. 그래서 새로 받기 전에 물어봐요. &ldquo;이 날짜 이후로 바뀌었나요?&rdquo; 이것이 <b>If-Modified-Since</b> 헤더예요.</p><p>그대로라면 서버는 <b>304 Not Modified</b>로 답해요. 본문이 없어서 아주 가벼워요. 브라우저는 가진 사본을 계속 써요.</p></>,
      note: '물어볼 날짜는 처음 응답에 온 Last-Modified 헤더에서 알 수 있어요. 바뀌었다면 서버는 200과 함께 새 자원을 보내 줘요.',
      terms: [['Last-Modified 헤더', '자원이 마지막으로 바뀐 시각을 적는 응답 헤더'], ['If-Modified-Since 헤더', '적은 날짜 이후로 바뀌었을 때만 자원을 보내 달라는 요청 헤더'], ['304 Not Modified', '자원이 바뀌지 않았으니 저장한 사본을 쓰라는 상태 코드. 본문이 없다.']],
      dur: 13, scene: (t) => <Exchange t={t} rounds={[{ title: '처음 받을 때 날짜도 함께 와요', req: ['GET /logo.png HTTP/1.1', 'Host: example.com'], res: ['HTTP/1.1 200 OK', 'Last-Modified:', '  Mon, 07 Dec 2026 …', '(로고 그림 50KB)'], left: ['사본과', '날짜 저장'] }, { title: '기간이 지난 뒤에는 날짜로 물어봐요', req: ['GET /logo.png HTTP/1.1', 'If-Modified-Since:', '  Mon, 07 Dec 2026 …'], res: ['HTTP/1.1 304 Not Modified', '(본문 없음)'], left: ['사본을', '계속 쓰자'], right: ['그대로네'], foot: '50KB를 다시 받지 않아도 돼요' }]} />,
    },
    {
      nav: 'ETag로 확인', title: '날짜 대신 판 번호로 물어봐요',
      body: <><p>날짜만으로는 아쉬울 때가 있어요. 1초 안에 두 번 바뀌거나, 저장만 다시 해서 날짜만 바뀌기도 하니까요.</p><p>그래서 자원의 판마다 <b>엔티티 태그</b>(ETag)를 붙여요. 내용이 바뀌면 태그도 바뀌어요. 브라우저는 <b>If-None-Match</b> 헤더에 가진 태그를 적어 &ldquo;아직 이 판인가요?&rdquo;라고 물어봐요.</p></>,
      terms: [['ETag', 'Entity Tag. 자원의 특정한 판을 구별하는 이름표. 내용이 바뀌면 값도 바뀐다.'], ['If-None-Match 헤더', '적은 ETag와 다를 때만 자원을 보내 달라는 요청 헤더']],
      dur: 13, scene: (t) => <Exchange t={t} rounds={[{ title: '판이 같으면 304', req: ['GET /logo.png HTTP/1.1', 'If-None-Match: "v1"'], res: ['HTTP/1.1 304 Not Modified', 'ETag: "v1"'], left: ['v1 사본을', '계속 쓰자'], right: ['지금도 v1'] }, { title: '판이 바뀌었으면 200과 새 자원', req: ['GET /logo.png HTTP/1.1', 'If-None-Match: "v1"'], res: ['HTTP/1.1 200 OK', 'ETag: "v2"', '(새 로고 그림)'], resTone: 'orange', left: ['v2로', '바꿔 저장'], right: ['지금은 v2'] }]} />,
    },
    { nav: '직접 해 보기', title: '사본은 언제 새로 바뀔까요?', body: <><p>그림을 열고, 시간을 보내고, 서버의 그림을 바꿔 보세요. 서버가 무엇을 돌려주는지 살펴보세요.</p><p>도전: 그림을 연 바로 다음에 서버의 그림을 바꾸고 다시 열어 보세요. 새 그림이 보이나요?</p></>, note: '개발자들은 급히 바뀌는 자원의 유효 기간을 짧게 하거나, 바꿀 때마다 파일 이름을 다르게 해서 이 문제를 피해요.', lab: CacheLab },
    {
      nav: '쿠키', title: '기억하지 않는 서버를 위한 이름표',
      body: <><p>HTTP는 스테이트리스라서 서버가 손님을 기억하지 못해요. 그래서 서버가 이름표를 만들어 주고, 손님이 올 때마다 보여 주게 해요. 이 이름표가 <b>쿠키</b>예요.</p><ul><li>서버는 <b>Set-Cookie</b> 헤더로 쿠키를 줘요.</li><li>브라우저는 저장해 두었다가 다음 요청부터 <b>Cookie</b> 헤더에 넣어 보내요.</li></ul></>,
      note: '만드는 것은 서버, 저장하는 것은 브라우저예요. 쿠키는 브라우저의 개발자 도구에서 직접 볼 수 있어요.',
      terms: [['쿠키', '서버가 만들어 클라이언트에 저장하게 하는 이름=값 모양의 작은 데이터. Cookie'], ['Set-Cookie 헤더', '클라이언트에게 쿠키를 저장하라고 알리는 응답 헤더'], ['Cookie 헤더', '저장해 둔 쿠키를 서버에 보내는 요청 헤더']],
      dur: 13, scene: (t) => <Exchange t={t} rounds={[{ title: '처음 온 손님에게 이름표를 줘요', req: ['GET / HTTP/1.1', 'Host: shop.example'], res: ['HTTP/1.1 200 OK', 'Set-Cookie: theme=dark', 'Set-Cookie: lang=ko'], left: ['쿠키 저장', 'theme=dark', 'lang=ko'], right: ['처음', '오셨네요'] }, { title: '다음부터는 이름표를 보여 줘요', req: ['GET /cart HTTP/1.1', 'Host: shop.example', 'Cookie: theme=dark; lang=ko'], res: ['HTTP/1.1 200 OK', '(어두운 한국어 화면)'], right: ['아, 그', '손님!'], foot: '브라우저가 알아서 넣어 보내요' }]} />,
    },
    {
      nav: '세션 인증', title: '로그인이 유지되는 비결',
      body: <><p>쿠키에 비밀번호를 넣어 두면 위험하겠죠. 그래서 로그인에 성공하면 서버는 아무 뜻 없는 긴 번호를 만들어 줘요. 이것이 <b>세션 아이디</b>예요.</p><p>누구의 번호인지는 <b>서버만</b> 알아요. 브라우저가 쿠키로 번호를 보내면 서버는 표에서 찾아 누구인지 알아내요. 놀이공원의 보관함 열쇠와 비슷해요.</p></>,
      note: '세션 아이디를 훔치면 그 사람인 척할 수 있어요. 그래서 다음 단계의 Secure와 HttpOnly로 지켜요.',
      terms: [['세션 인증', '로그인한 사용자의 정보를 서버에 저장하고, 세션 아이디로 사용자를 확인하는 방법'], ['세션 아이디', '서버가 저장한 세션을 찾기 위한 고유한 번호. 주로 쿠키에 담아 주고받는다. Session ID']],
      dur: 14, scene: (t) => <Exchange t={t} rounds={[{ title: '1. 로그인하면 세션 아이디를 받아요', req: ['POST /login HTTP/1.1', '', '(아이디와 비밀번호)'], res: ['HTTP/1.1 200 OK', 'Set-Cookie: sid=a7f3k9'], left: ['쿠키 저장', 'sid=a7f3k9'], right: ['표에 적기', 'a7f3k9는', '하늘'] }, { title: '2. 다음 요청부터는 번호만 보여 줘요', req: ['GET /mypage HTTP/1.1', 'Cookie: sid=a7f3k9'], res: ['HTTP/1.1 200 OK', '하늘님의 페이지'], right: ['a7f3k9?', '하늘이네'], foot: '비밀번호를 다시 보내지 않아도 돼요' }]} />,
    },
    {
      nav: '쿠키의 속성', title: '이 쿠키는 어디까지, 언제까지',
      body: <><p>쿠키 뒤에 세미콜론으로 <b>속성</b>을 붙이면 쓰임을 제한할 수 있어요.</p><p>로그인에 쓰는 쿠키라면 <b>Secure</b>와 <b>HttpOnly</b>를 꼭 붙여요. 중간에서 엿보거나, 나쁜 스크립트가 훔쳐 가는 것을 막아 줘요.</p></>,
      note: 'Expires나 Max-Age가 없으면 브라우저를 닫을 때 지워지는 세션 쿠키가 돼요. 다른 사이트에서 보낸 요청에 쿠키를 넣을지 정하는 SameSite 속성도 있어요.',
      terms: [['Secure 속성', 'HTTPS로 보낼 때만 쿠키를 보내게 하는 속성'], ['HttpOnly 속성', '자바스크립트가 쿠키를 읽지 못하고 HTTP로만 주고받게 하는 속성']],
      dur: 14, scene: (t) => <g><Rows y={20} gap={80} w={210} mono on={Math.min(4, Math.floor(t * 5))} rows={[['Domain=shop.example', '어느 도메인에 보낼지', 'blue', '그 아래 서브도메인까지 보내요'], ['Path=/cart', '어느 경로부터 보낼지', 'blue', '/cart 아래의 주소에만 보내요'], ['Max-Age=3600', '언제까지 저장할지', 'orange', '3,600초 뒤에 지워요. Expires에는 날짜를 적어요'], ['Secure', 'HTTPS일 때만', 'green', '암호화하지 않은 HTTP로는 보내지 않아요'], ['HttpOnly', '자바스크립트는 볼 수 없게', 'green', '나쁜 스크립트가 훔쳐 가지 못해요']]} /></g>,
    },
    {
      nav: '웹 스토리지', title: '서버에 보내지 않는 저장 공간',
      body: <><p>쿠키는 요청마다 따라가서 크면 느려져요. 브라우저 안에서만 쓸 데이터는 <b>웹 스토리지</b>에 저장해요. 쿠키보다 훨씬 많이 담을 수 있고 저절로 보내지지 않아요.</p><ul><li><b>로컬 스토리지</b>: 지울 때까지 남아 있어요.</li><li><b>세션 스토리지</b>: 탭을 닫으면 사라져요.</li></ul></>,
      note: '이 사이트가 여러분이 본 단계와 용어 카드 기록을 기억하는 곳이 바로 로컬 스토리지예요.',
      terms: [['웹 스토리지', '브라우저 안에 키와 값으로 데이터를 저장하는 공간. 서버로 저절로 보내지지 않는다.'], ['로컬 스토리지', '따로 지우지 않으면 계속 남는 웹 스토리지. local storage'], ['세션 스토리지', '탭을 닫으면 사라지는 웹 스토리지. session storage']],
      scene: () => <g>{(['쿠키', '로컬 스토리지', '세션 스토리지'] as const).map((h, i) => <Block key={h} x={124 + i * 168} y={28} w={160} h={52} tone={(['orange', 'blue', 'green'] as const)[i]} size={17}>{h}</Block>)}{([['서버로', '요청마다 보냄', '보내지 않음', '보내지 않음'], ['크기', '4KB 정도', '5MB 정도', '5MB 정도'], ['남는 기간', '정한 날까지', '지울 때까지', '탭 닫을 때까지'], ['쓰는 곳', '로그인 유지', '화면 설정', '쓰다 만 글']] as const).map((r, k) => <g key={r[0]}><Line x1={16} y1={102 + k * 78} x2={624} y2={102 + k * 78} />{r.map((c, i) => <T key={i} x={i ? 36 + i * 168 : 62} y={141 + k * 78} bold={!i} size={16}>{c}</T>)}</g>)}</g>,
    },
    {
      nav: '콘텐츠 협상', title: '같은 주소, 나에게 맞는 모습',
      body: <><p>같은 자원도 한국어 문서와 영어 문서, HTML과 JSON처럼 여러 모습일 수 있어요. 주고받는 그 모습 하나하나를 자원의 <b>표현</b>이라고 해요.</p><p>브라우저가 요청에 &ldquo;저는 이런 것이 좋아요&rdquo;라고 적으면 서버가 알맞은 표현을 골라 줘요. 이것이 <b>콘텐츠 협상</b>이에요.</p></>,
      terms: [['표현', '주고받을 수 있게 특정한 모습으로 나타낸 자원. 언어나 형식이 다를 수 있다. Representation'], ['콘텐츠 협상', '같은 자원의 여러 표현 가운데 클라이언트에 알맞은 것을 제공하는 방법. Content Negotiation'], ['Accept 헤더', '받고 싶은 미디어 타입을 적는 요청 헤더'], ['Accept-Language 헤더', '받고 싶은 언어를 적는 요청 헤더'], ['Accept-Encoding 헤더', '받을 수 있는 압축 방법을 적는 요청 헤더']],
      dur: 13, scene: (t) => <Exchange t={t} rounds={[{ title: '한국어를 좋아하는 브라우저', req: ['GET /hello HTTP/1.1', 'Accept: text/html', 'Accept-Language: ko'], res: ['HTTP/1.1 200 OK', 'Content-Language: ko', '<p>안녕하세요</p>'], right: ['한국어로', '줘야지'] }, { title: '영어를 좋아하는 브라우저', req: ['GET /hello HTTP/1.1', 'Accept: text/html', 'Accept-Language: en'], res: ['HTTP/1.1 200 OK', 'Content-Language: en', '<p>Hello</p>'], right: ['영어로', '줘야지'], foot: '주소는 /hello로 똑같아요' }]} />,
    },
    {
      nav: 'q값', title: '얼마나 좋아하는지도 적어요',
      body: <><p>좋아하는 것이 여럿이면 순위를 매겨요. <b>q값</b>은 0부터 1까지이고, 클수록 더 원한다는 뜻이에요. 적지 않으면 1이에요.</p><p>1순위가 서버에 없으면 그다음으로 q값이 큰 것을 받아요.</p></>,
      note: '콘텐츠 협상은 부탁이지 명령이 아니에요. 맞는 것이 하나도 없으면 서버는 기본 표현을 주거나 406 Not Acceptable로 답해요.',
      terms: [['q값', 'Quality value. 원하는 표현의 우선순위를 0부터 1까지로 나타낸 값. 적지 않으면 1이다.']],
      dur: 9,
      scene: (t) => {
        const no = t > 0.4, pick = t > 0.7
        return <g><Sheet x={110} y={26} w={420} lines={['Accept-Language: ko, en;q=0.8, ja;q=0.3']} tone="blue" /><T x={320} y={100}>한국어가 가장 좋고, 없으면 영어, 그다음은 일본어예요</T>{([['한국어', 1, false], ['영어', 0.8, true], ['일본어', 0.3, true]] as const).map(([n, q, has], i) => <g key={n}><T x={36} y={161 + i * 70} anchor="start" bold size={17}>{n}</T><rect x={110} y={142 + i * 70} width={300} height={38} fill="var(--slab)" /><rect x={110} y={142 + i * 70} width={300 * q * lin(t, 0.02, 0.25)} height={38} fill={pick && i === 1 ? 'var(--green)' : 'var(--blue)'} opacity={no && !has ? 0.3 : 0.8} /><T x={424} y={161 + i * 70} anchor="start" mono>{`q=${q}`}</T>{no && <T x={490} y={161 + i * 70} anchor="start" bold={i === 1} tone={has ? 'green' : 'red'}>{has ? '서버에 있음' : '서버에 없음'}</T>}</g>)}
          {pick && <Block x={170} y={360} w={300} h={50} tone="green">영어 문서를 받아요</Block>}</g>
      },
    },
  ],
  quiz: [
    { q: '유효 기간이 지난 사본을 서버에 물어봤더니 304가 왔어요. 브라우저는 어떻게 할까요?', options: ['오류 화면을 보여 준다', '저장한 사본을 계속 쓴다', '사본을 지우고 처음부터 다시 받는다'], answer: 1, why: '304 Not Modified는 바뀌지 않았다는 뜻이에요. 본문 없이 와서 가벼워요.' },
    { q: 'If-None-Match 헤더에 적는 것은?', options: ['마지막으로 바뀐 날짜', '가진 사본의 ETag', '쿠키 값'], answer: 1, why: '날짜로 물어볼 때는 If-Modified-Since를 써요.' },
    { q: '세션 인증에서 쿠키에 담기는 것은?', options: ['비밀번호', '세션 아이디', '회원 정보 전체'], answer: 1, why: '회원 정보는 서버가 갖고, 쿠키에는 찾을 번호만 담아요.' },
    { q: '자바스크립트가 쿠키를 읽지 못하게 하는 속성은?', options: ['Secure', 'HttpOnly', 'Path'], answer: 1, why: 'Secure는 HTTPS로만 보내게 하는 속성이에요.' },
    { q: 'Accept-Language: en;q=0.5, ko;q=0.9를 보냈고 서버에는 둘 다 있어요. 무엇을 받을까요?', options: ['영어', '한국어'], answer: 1, why: '적은 순서가 아니라 q값이 큰 쪽이 먼저예요.' },
  ],
}
