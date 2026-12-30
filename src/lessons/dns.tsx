import { during, lin } from '../draw/anim'
import { Block, Line, T, type Tone } from '../draw/flat'
import { Rows } from '../draw/web'
import { UrlLab } from '../labs/UrlLab'
import type { Lesson } from './types'

const WEB = '203.0.113.80'
type Node = 'C' | 'L' | 'R' | 'T' | 'A'
const NODES: Record<Node, [name: string, sub: string, x: number, y: number, tone: Tone]> = {
  C: ['내 컴퓨터', '브라우저', 76, 220, 'blue'], L: ['로컬 네임 서버', '대신 알아봐 줌', 270, 220, 'orange'],
  R: ['루트 네임 서버', '.', 530, 104, 'gray'], T: ['TLD 네임 서버', 'com', 530, 220, 'gray'], A: ['책임 네임 서버', 'example.com', 530, 336, 'green'],
}
type Leg = [from: Node, to: Node, text: string]
const ITER: Leg[] = [
  ['C', 'L', '1. www.example.com의 주소를 알려 주세요'], ['L', 'R', '2. 루트에게 물어봐요'], ['R', 'L', '3. “com은 저 서버가 알아요”'], ['L', 'T', '4. com을 맡은 서버에게 물어봐요'],
  ['T', 'L', '5. “example.com은 저 서버가 알아요”'], ['L', 'A', '6. example.com을 맡은 서버에게 물어봐요'], ['A', 'L', `7. “${WEB}이에요”`], ['L', 'C', '8. 알아낸 주소를 전해 줘요'],
]
const RECUR: Leg[] = [
  ['C', 'L', '1. www.example.com의 주소를 알려 주세요'], ['L', 'R', '2. 루트에게 부탁해요'], ['R', 'T', '3. 루트가 TLD에게 대신 물어봐요'], ['T', 'A', '4. TLD가 책임 네임 서버에게 대신 물어봐요'],
  ['A', 'T', '5. 답이 왔던 길로 돌아가요'], ['T', 'R', '6. 답이 왔던 길로 돌아가요'], ['R', 'L', '7. 답이 왔던 길로 돌아가요'], ['L', 'C', '8. 알아낸 주소를 전해 줘요'],
]
/** 질문과 답이 네임 서버 사이를 오가는 그림. 이름을 가리지 않게 선에서 조금 비켜 간다. answers번째 다리부터는 주소를 알고 있다. */
function Walk({ t, legs, answers }: { t: number; legs: Leg[]; answers: number }) {
  const k = Math.min(legs.length - 1, Math.floor(t * legs.length)), u = lin(t * legs.length - k, 0.08, 0.85), [a, b, text] = legs[k]
  const [, , x0, y0] = NODES[a], [, , x1, y1] = NODES[b], side = x0 === x1, x = x0 + (x1 - x0) * u - (side ? 104 : 0), y = y0 + (y1 - y0) * u - (side ? 0 : 52)
  const wires = [...new Set(legs.map(([p, q]) => [p, q].sort().join('')))] as string[]
  const kind = k >= answers ? '주소' : legs === ITER && k % 2 === 0 && k > 0 ? '소개' : '질문'
  return <g><T x={320} y={34} bold size={17}>{text}</T>
    {wires.map((w) => { const [p, q] = [...w] as Node[]; return <Line key={w} x1={NODES[p][2]} y1={NODES[p][3]} x2={NODES[q][2]} y2={NODES[q][3]} width={3} /> })}
    {(Object.keys(NODES) as Node[]).map((n) => { const [name, sub, nx, ny, tone] = NODES[n], w = n === 'C' ? 116 : 148; return <Block key={n} x={nx - w / 2} y={ny - 32} w={w} h={64} tone={tone} sub={sub}>{name}</Block> })}
    {u > 0 && u < 1 && <Block x={x - 27} y={y - 17} w={54} h={34} tone={kind === '주소' ? 'green' : 'orange'} size={14}>{kind}</Block>}
    <T x={320} y={412} size={14} tone="gray">{t >= 0.99 ? `이제 브라우저가 ${WEB}에 찾아갈 수 있어요` : '질문은 주황, 알아낸 주소는 초록이에요'}</T></g>
}

const LABELS: [string, string, string, Tone, number, number][] = [
  ['www', '3단계 도메인', '이 안의 어느 컴퓨터', 'gray', 28, 110], ['example', '2단계 도메인', '회사나 단체의 이름', 'blue', 158, 196], ['com', '최상위 도메인', '큰 갈래. TLD', 'orange', 374, 110], ['.', '루트 도메인', '보통 적지 않아요', 'green', 504, 108],
]
const URL_PARTS: [string, number, string, string, Tone][] = [
  ['https', 60, '스킴', '어떤 방법으로 다가갈지 정해요. http, https, ftp가 있어요', 'orange'], ['://', 28, '', '', 'gray'], ['www.example.com', 164, '권한 부분', '어느 호스트인지 적어요. 뒤에 :포트 번호를 붙일 수 있어요', 'blue'],
  ['/books', 72, '경로', '호스트 안에서 자원이 있는 자리예요', 'green'], ['?', 18, '', '', 'gray'], ['page=2', 72, '쿼리 문자열', '덧붙이는 조건이에요. 여러 개면 &로 이어요', 'brown'], ['#', 18, '', '', 'gray'], ['review', 72, '프래그먼트', '문서 안의 한 부분이에요. 서버로는 보내지 않아요', 'red'],
]

export const dns: Lesson = {
  id: 'dns', part: '5장 응용 계층', book: '05-1', title: 'DNS와 자원',
  summary: '주소창에 적은 이름이 어떻게 IP 주소로 바뀌는지, 웹 주소의 부분마다 무슨 뜻인지 알아봐요.',
  steps: [
    {
      nav: '도메인 네임', title: '숫자 대신 이름으로 찾아가요',
      body: <><p>웹 서버를 찾아가려면 IP 주소가 필요해요. 하지만 숫자는 외우기 어렵고, 서버를 옮기면 바뀌기도 해요.</p><p>그래서 <b>www.example.com</b> 같은 이름을 써요. 이 이름이 <b>도메인 네임</b>이고, 이름에 맞는 IP 주소를 알려 주는 컴퓨터가 <b>네임 서버</b>예요. 전화번호부와 비슷하죠.</p></>,
      note: '내 컴퓨터에도 작은 전화번호부가 있어요. hosts라는 파일에 이름과 IP 주소를 적어 두면 보통 네임 서버보다 먼저 봐요.',
      terms: [['도메인 네임', 'www.example.com처럼 IP 주소 대신 쓰는 이름'], ['네임 서버', '도메인 네임에 맞는 IP 주소를 알려 주는 서버. DNS 서버라고도 한다.'], ['hosts 파일', '도메인 네임과 IP 주소의 짝을 내 컴퓨터에 직접 적어 두는 파일']],
      dur: 9,
      scene: (t) => {
        const k = t < 0.3 ? 0 : t < 0.58 ? 1 : 2, u = lin(t, [0.04, 0.32, 0.64][k], [0.28, 0.56, 0.94][k]), y = k < 2 ? 130 : 310, f = k === 1 ? 1 - u : u, x = 110 + 420 * f, yy = 220 + (y - 220) * f
        return <g><T x={320} y={36} bold size={17}>{['네임 서버에게 이름을 물어봐요', 'IP 주소를 알려 줘요', '이제 웹 서버를 찾아갈 수 있어요'][k]}</T><Line x1={110} y1={220} x2={530} y2={130} width={3} /><Line x1={110} y1={220} x2={530} y2={310} width={3} />
          <Block x={36} y={184} w={148} h={72} tone="blue" sub="www.example.com">내 컴퓨터</Block><Block x={456} y={94} w={148} h={72} tone="orange" sub="이름과 주소의 짝">네임 서버</Block><Block x={456} y={274} w={148} h={72} tone={t > 0.94 ? 'green' : 'gray'} sub={WEB}>웹 서버</Block>
          {u > 0 && u < 1 && <Block x={x - 74} y={yy - 18} w={148} h={36} tone={k === 1 ? 'green' : 'orange'} size={14}>{['www.example.com?', WEB, '페이지 주세요'][k]}</Block>}
          <T x={320} y={404} tone="gray">{t > 0.58 ? '이름은 사람을 위한 것, IP 주소는 네트워크를 위한 것이에요' : '이름만으로는 패킷을 보낼 수 없어요'}</T></g>
      },
    },
    {
      nav: '이름의 구조', title: '오른쪽부터 읽는 이름',
      body: <><p>도메인 네임은 점으로 나뉘어 있어요. 우리 주소를 &ldquo;대한민국, 서울, 마포구&rdquo;로 좁혀 가듯, 도메인은 <b>오른쪽에서 왼쪽으로</b> 좁혀 가요.</p><p>맨 끝에는 사실 점이 하나 더 있어요. 이것이 <b>루트 도메인</b>이에요. 보통은 적지 않아요. 그다음 com, kr 같은 것이 <b>최상위 도메인</b>(TLD)이에요.</p></>,
      note: 'www.example.com처럼 처음부터 끝까지 다 적어서 호스트 하나를 콕 집는 이름을 전체 주소 도메인 네임(FQDN)이라고 해요.',
      terms: [['루트 도메인', '도메인 네임의 맨 끝에 있는 점. 모든 이름이 시작되는 꼭대기'], ['최상위 도메인', 'TLD(Top-Level Domain). com, net, kr처럼 루트 바로 아래의 도메인'], ['FQDN', 'Fully Qualified Domain Name. 도메인을 모두 적어 호스트 하나를 가리키는 이름'], ['서브도메인', '다른 도메인 아래에 속한 도메인. mail.example.com은 example.com의 서브도메인']],
      dur: 9,
      scene: (t) => {
        const on = 3 - Math.min(3, Math.floor(t * 4))
        return <g><T x={320} y={44} bold size={17}>오른쪽 끝에서 시작해 왼쪽으로 좁혀 가요</T>{LABELS.map(([n, , , tone, x, w], i) => <g key={n} opacity={i >= on ? 1 : 0.3}><Block x={x} y={110} w={w} h={74} tone={tone} mono size={26}>{n}</Block>{(i === 0 || i === 1) && <T x={x + w + 10} y={156} size={26} mono bold>.</T>}</g>)}
          {LABELS.map(([n, name, about, , x, w], i) => i === on && <g key={n}><Line x1={x + w / 2} y1={236} x2={x + w / 2} y2={192} arrow tone="orange" width={3} /><T x={320} y={272} bold size={21}>{name}</T><T x={320} y={308}>{about}</T></g>)}<T x={320} y={394} size={14} tone="gray">숫자가 커질수록 더 좁은 범위예요</T></g>
      },
    },
    {
      nav: '계층적 네임 서버', title: '한 대가 다 외우지 않아요',
      body: <><p>전 세계의 이름을 서버 한 대에 적어 두면, 그 서버가 멈출 때 모두 멈춰요. 그래서 이름의 구조처럼 네임 서버도 <b>층으로 나눠</b> 맡아요.</p><ul><li><b>루트 네임 서버</b>: TLD를 맡은 서버가 어디 있는지 알아요.</li><li><b>TLD 네임 서버</b>: com 아래의 이름을 맡은 서버를 알아요.</li><li><b>책임 네임 서버</b>: 진짜 IP 주소를 알아요.</li></ul><p>이렇게 나눠 관리하는 체계와 그 프로토콜을 <b>DNS</b>라고 해요.</p></>,
      note: '루트 네임 서버의 이름은 a부터 m까지 13개예요. 실제 컴퓨터는 이름마다 여러 대가 전 세계에 흩어져 있어요.',
      terms: [['DNS', 'Domain Name System. 도메인 네임을 층으로 나눠 관리하고 IP 주소로 바꿔 주는 체계이자 프로토콜'], ['루트 네임 서버', '최상위 도메인을 맡은 네임 서버의 주소를 알려 주는 서버'], ['TLD 네임 서버', '최상위 도메인을 맡아, 그 아래 도메인의 네임 서버를 알려 주는 서버'], ['책임 네임 서버', '특정 도메인을 직접 맡아 마지막 답을 가진 네임 서버. Authoritative Name Server']],
      scene: () => <g><Block x={250} y={30} w={140} h={60} tone="orange" sub="루트">.</Block>{([['com', 110], ['org', 320], ['kr', 530]] as const).map(([n, x]) => <g key={n}><Line x1={320} y1={92} x2={x} y2={146} /><Block x={x - 60} y={148} w={120} h={60} tone="blue" sub="TLD" mono size={18}>{n}</Block></g>)}
        {([['example.com', 110, 110], ['wikipedia.org', 320, 320], ['co.kr', 475, 530], ['go.kr', 585, 530]] as const).map(([n, x, p], i) => <g key={n}><Line x1={p} y1={210} x2={x} y2={264} /><Block x={x - (i < 2 ? 72 : 50)} y={266} w={i < 2 ? 144 : 100} h={56} tone={i === 0 ? 'green' : 'gray'} size={i < 2 ? 15 : 16}>{n}</Block></g>)}
        <Line x1={110} y1={324} x2={110} y2={362} /><T x={110} y={382} mono size={14} bold>{`www ${WEB}`}</T><T x={400} y={382} size={14} tone="gray">초록 서버가 www의 진짜 주소를 알아요</T></g>,
    },
    {
      nav: '반복적 질의', title: '소개받고, 또 물어보고',
      body: <><p>내 컴퓨터는 가장 가까운 <b>로컬 네임 서버</b>에게 물어봐요. 주소는 보통 통신사나 공유기가 알려 줘요.</p><p>로컬 네임 서버가 답을 모르면 루트부터 차례로 물어봐요. 루트와 TLD는 답 대신 <b>&ldquo;저 서버에게 물어보세요&rdquo;</b>라고 소개해 줘요. 이런 방식이 <b>반복적 질의</b>예요.</p></>,
      note: '구글의 8.8.8.8이나 클라우드플레어의 1.1.1.1처럼 누구나 쓸 수 있게 열어 둔 공개 DNS 서버를 골라 쓸 수도 있어요.',
      terms: [['로컬 네임 서버', '클라이언트가 가장 먼저 물어보는 네임 서버. Local Name Server'], ['반복적 질의', '네임 서버가 다음에 물어볼 곳을 알려 주면, 물어본 쪽이 직접 다시 묻는 방식. Iterative Query'], ['공개 DNS 서버', '8.8.8.8처럼 누구나 쓸 수 있게 공개한 네임 서버']],
      dur: 18, scene: (t) => <Walk t={t} legs={ITER} answers={6} />,
    },
    {
      nav: '재귀적 질의', title: '끝까지 대신 알아봐 주기',
      body: <><p><b>재귀적 질의</b>에서는 부탁받은 서버가 다음 서버에게 대신 물어봐요. 답은 왔던 길을 거꾸로 돌아와요.</p><p>둘의 차이는 <b>누가 발로 뛰느냐</b>예요. 반복적 질의는 물어본 쪽이, 재귀적 질의는 부탁받은 쪽이 뛰어요.</p></>,
      note: '실제로는 섞어 써요. 내 컴퓨터는 로컬 네임 서버에게 재귀적으로 부탁하고, 로컬 네임 서버는 나머지에게 반복적으로 물어봐요. 루트가 모두를 대신해 뛰면 너무 바빠지니까요.',
      terms: [['재귀적 질의', '부탁받은 네임 서버가 끝까지 대신 물어봐서 마지막 답을 돌려주는 방식. Recursive Query']],
      dur: 18, scene: (t) => <Walk t={t} legs={RECUR} answers={4} />,
    },
    {
      nav: 'DNS 캐시', title: '한 번 물어본 것은 적어 둬요',
      body: <><p>매번 여덟 번씩 오가면 느리고, 루트 네임 서버도 바빠져요. 그래서 알아낸 답을 잠시 저장해 두고 다시 써요. 이것이 <b>DNS 캐시</b>예요.</p><p>답에는 <b>TTL</b>이 붙어 있어요. 이 시간이 지나면 지우고 다시 물어봐요. 그래야 주소가 바뀌어도 따라갈 수 있어요.</p></>,
      note: '3장에서 본 IP 패킷의 TTL은 거쳐 간 라우터 수를 세고, DNS의 TTL은 시간을 세요. 이름은 같지만 쓰임이 달라요.',
      terms: [['DNS 캐시', '알아낸 IP 주소를 잠시 저장해 두고 다시 쓰는 것'], ['TTL(DNS)', 'DNS 답을 캐시에 저장해 둘 수 있는 시간. 보통 초 단위로 적는다.']],
      dur: 11,
      scene: (t) => {
        const known = t > 0.4, old = t > 0.8, left = Math.max(0, Math.round(300 * (1 - lin(t, 0.4, 0.8)))), out = lin(t, 0.1, 0.4), f = out < 0.5 ? out * 2 : 2 - out * 2, u = lin(t, 0.48, 0.62), g = u < 0.5 ? u * 2 : 2 - u * 2
        return <g><T x={320} y={36} bold size={17}>{!known ? '처음에는 멀리까지 물어봐요' : old ? '시간이 다 되면 지우고 다시 물어봐요' : '두 번째는 적어 둔 답을 바로 줘요'}</T><Line x1={90} y1={150} x2={550} y2={150} width={3} />
          <Block x={24} y={118} w={130} h={64} tone="blue">내 컴퓨터</Block><Block x={244} y={118} w={152} h={64} tone="orange">로컬 네임 서버</Block><Block x={496} y={118} w={120} h={64} sub="루트, TLD, 책임">다른 서버들</Block>
          {during(t, 0.1, 0.4) && <Block x={90 + 460 * f - 26} y={82} w={52} h={32} tone={out < 0.5 ? 'orange' : 'green'} size={14}>{out < 0.5 ? '질문' : '주소'}</Block>}{during(t, 0.48, 0.62) && <Block x={90 + 230 * g - 26} y={82} w={52} h={32} tone={u < 0.5 ? 'orange' : 'green'} size={14}>{u < 0.5 ? '질문' : '주소'}</Block>}
          <T x={320} y={226} bold>로컬 네임 서버의 캐시</T><Block x={110} y={248} w={420} h={62} tone={!known || old ? 'gray' : 'green'} sub={known && !old ? `남은 시간 ${left}초` : undefined}>{known && !old ? `www.example.com은 ${WEB}` : '비어 있음'}</Block>
          <rect x={110} y={326} width={420} height={12} fill="var(--slab)" />{known && <rect x={110} y={326} width={(420 * left) / 300} height={12} fill="var(--green)" />}<T x={320} y={378} size={14} tone="gray">TTL이 300이면 5분 동안 저장해 둬요</T></g>
      },
    },
    {
      nav: 'DNS 레코드', title: '네임 서버에 적힌 여러 가지 메모',
      body: <><p>네임 서버에는 주소만 적혀 있지 않아요. 메모마다 <b>타입</b>이 있어서 무엇을 뜻하는지 알 수 있어요. 이 메모를 <b>DNS 레코드</b>라고 해요.</p><p>도메인을 사서 내 사이트를 열 때 직접 적게 되는 것이 바로 이 레코드예요.</p></>,
      terms: [['DNS 레코드', '네임 서버에 저장된 정보 한 줄. 이름, 타입, 값, TTL로 이루어진다.'], ['A 레코드', '도메인 네임에 맞는 IPv4 주소를 적은 레코드. IPv6 주소는 AAAA 레코드에 적는다.'], ['CNAME 레코드', 'Canonical Name. 도메인 네임에 붙인 별명을 적은 레코드'], ['NS 레코드', 'Name Server. 그 도메인을 맡은 네임 서버를 적은 레코드'], ['MX 레코드', 'Mail Exchanger. 그 도메인의 메일을 받을 서버를 적은 레코드']],
      scene: () => <Rows y={24} gap={80} w={110} mono rows={[['A', '이 이름의 IPv4 주소', 'orange', `example.com은 ${WEB}`], ['AAAA', '이 이름의 IPv6 주소', 'orange', 'example.com은 2001:db8::80'], ['CNAME', '이 이름은 저 이름의 별명', 'blue', 'www.example.com은 example.com과 같음'], ['NS', '이 도메인을 맡은 네임 서버', 'green', 'example.com은 ns1.example.com이 맡음'], ['MX', '메일은 이 서버로', 'brown', 'example.com의 메일은 mail.example.com으로']]} />,
    },
    {
      nav: '자원과 URI', title: '웹에서 주고받는 모든 것, 자원',
      body: <><p>HTML 문서, 그림, 동영상, 검색 결과처럼 네트워크로 주고받는 대상을 <b>자원</b>이라고 해요. 자원을 가리키는 이름표가 <b>URI</b>예요.</p><ul><li><b>URL</b>: <b>어디에 있는지</b>로 가리켜요.</li><li><b>URN</b>: <b>이름</b>으로 가리켜요. 자리가 바뀌어도 그대로예요.</li></ul><p>웹에서는 거의 언제나 URL을 써요.</p></>,
      terms: [['자원', 'HTML 문서, 그림, 동영상처럼 네트워크로 주고받는 대상. Resource'], ['URI', 'Uniform Resource Identifier. 자원을 구별하는 식별자. URL과 URN이 있다.'], ['URL', 'Uniform Resource Locator. 자원의 위치로 자원을 가리키는 URI'], ['URN', 'Uniform Resource Name. 위치가 바뀌어도 변하지 않는 이름으로 자원을 가리키는 URI']],
      scene: () => <g><rect x={20} y={56} width={600} height={300} rx={14} fill="var(--slab)" opacity={0.55} /><T x={320} y={88} bold size={20}>URI: 자원을 가리키는 이름표</T>{([['URL', '위치로 가리켜요', 'https://example.com/book', '몇 층 몇 번 책장의 책', 'blue'], ['URN', '이름으로 가리켜요', 'urn:isbn:9780131103627', '책마다 붙은 고유 번호', 'orange']] as const).map(([n, a, ex, like, tone], i) => <g key={n}><Block x={40 + i * 286} y={120} w={274} h={76} tone={tone} size={21} sub={a}>{n}</Block><T x={177 + i * 286} y={236} mono size={16}>{ex}</T><T x={177 + i * 286} y={288} size={14} tone="gray">도서관이라면</T><T x={177 + i * 286} y={314} bold>{like}</T></g>)}</g>,
    },
    {
      nav: 'URL 구조', title: '웹 주소를 조각내 봐요',
      body: <><p>주소창의 긴 글자는 정해진 순서대로 이어 붙인 거예요. 앞에서부터 <b>어떻게</b>, <b>누구에게</b>, <b>무엇을</b>, <b>어떤 조건으로</b> 달라고 하는지 읽을 수 있어요.</p><p>포트 번호가 없으면 스킴의 기본 번호를 써요. http는 80번, https는 443번이에요.</p></>,
      note: 'https는 HTTP로 주고받는 내용을 암호화해서 중간에 누가 엿보거나 바꾸지 못하게 한 거예요.',
      terms: [['스킴', 'URL의 맨 앞에서 자원에 다가가는 방법을 적은 부분. scheme'], ['쿼리 문자열', 'URL의 ? 뒤에 키=값 모양으로 조건을 덧붙인 부분. query string'], ['프래그먼트', 'URL의 # 뒤에 문서 안의 한 부분을 적은 것. fragment'], ['HTTPS', 'HTTP Secure. 주고받는 내용을 TLS로 암호화한 HTTP. 기본 포트는 443']],
      dur: 15,
      scene: (t) => {
        const named = URL_PARTS.filter((p) => p[2]), on = named[Math.min(4, Math.floor(t * 5))]
        let x = 66
        return <g><T x={320} y={56} size={14} tone="gray">https://www.example.com/books?page=2#review</T>{URL_PARTS.map(([s, w, n, , tone], i) => { const at = x; x += w; return n ? <g key={i} opacity={n === on[2] ? 1 : 0.4}><Block x={at} y={120} w={w} h={64} tone={tone} mono size={16}>{s}</Block>{n === on[2] && <Line x1={at + w / 2} y1={236} x2={at + w / 2} y2={192} arrow tone={tone} width={3} />}</g> : <T key={i} x={at + w / 2} y={152} mono size={16}>{s}</T> })}
          <T x={320} y={276} bold size={21}>{on[2]}</T><T x={320} y={314}>{on[3]}</T></g>
      },
    },
    { nav: '직접 해 보기', title: '주소를 직접 나눠 보세요', body: <><p>자주 가는 사이트의 주소를 붙여 넣어도 좋아요. 이 화면 안에서만 나누고 어디로도 보내지 않아요.</p><p>도전: 프래그먼트를 붙였다 떼 보세요. 서버에 부탁하는 것도 바뀌나요?</p></>, lab: UrlLab },
  ],
  quiz: [
    { q: 'www.example.com에서 최상위 도메인은?', options: ['www', 'example', 'com'], answer: 2, why: '맨 끝의 숨은 점이 루트이고, 바로 그 아래인 com이 최상위 도메인이에요.' },
    { q: '루트 네임 서버가 “com은 저 서버에게 물어보세요”라고 소개해 주는 방식은?', options: ['반복적 질의', '재귀적 질의', 'DNS 캐시'], answer: 0, why: '물어본 쪽이 소개받은 서버에 직접 다시 물어봐요. 대신 물어봐 주면 재귀적 질의예요.' },
    { q: 'DNS 답에 붙은 TTL이 뜻하는 것은?', options: ['거칠 수 있는 라우터 수', '캐시에 저장해 둘 수 있는 시간', '네임 서버의 개수'], answer: 1, why: '시간이 지나면 지우고 다시 물어봐요. 라우터 수를 세는 것은 IP의 TTL이에요.' },
    { q: 'https://example.com/a?b=1#c에서 서버로 보내지 않는 부분은?', options: ['/a', 'b=1', 'c'], answer: 2, why: '프래그먼트는 받은 문서 안에서 자리를 찾는 데만 써요.' },
  ],
}
