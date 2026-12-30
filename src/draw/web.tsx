import { lin } from './anim'
import { Block, soft, solid, T, type Tone } from './flat'

/** 줄마다 글을 적은 종이. HTTP 메시지처럼 모양 그대로 보여 줄 때 쓴다. */
export function Sheet({ x, y, w, lines, tone = 'gray', size = 14, gap = 24 }: { x: number; y: number; w: number; lines: string[]; tone?: Tone; size?: number; gap?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={lines.length * gap + 16} rx={3} style={{ fill: soft(tone), stroke: solid(tone) }} strokeWidth={1.5} />
      {lines.map((l, i) => <T key={i} x={x + 12} y={y + 8 + gap * (i + 0.5)} anchor="start" size={size} mono bold={i === 0}>{l}</T>)}
    </g>
  )
}

export interface Round {
  title: string; req: string[]; res: string[]; resTone?: Tone
  /** 응답을 받은 뒤 클라이언트, 요청을 받은 뒤 서버 아래에 적는 말 */
  left?: string[]; right?: string[]
  foot?: string
}
/** 요청 하나와 응답 하나를 주고받는 그림. 여러 번이면 차례로 보여 준다. */
export function Exchange({ t, rounds, client = '브라우저', server = '서버' }: { t: number; rounds: Round[]; client?: string; server?: string }) {
  const k = Math.min(rounds.length - 1, Math.floor(t * rounds.length)), v = t * rounds.length - k, r = rounds[k]
  const go = lin(v, 0.04, 0.28), back = lin(v, 0.4, 0.64), W = 276, X0 = 128, X1 = 236
  const say = (x: number, words: string[] = []) => words.map((s, i) => <T key={i} x={x} y={276 + i * 22} size={14} bold>{s}</T>)
  return (
    <g>
      <T x={320} y={28} bold size={17}>{r.title}</T>
      <Block x={12} y={186} w={104} h={66} tone="blue">{client}</Block><Block x={524} y={186} w={104} h={66} tone="green">{server}</Block>
      {go > 0 && <><T x={X0 + (X1 - X0) * go + W / 2} y={62} size={14} tone="gray">요청</T><Sheet x={X0 + (X1 - X0) * go} y={76} w={W} lines={r.req} tone="blue" /></>}
      {back > 0 && <><T x={X1 - (X1 - X0) * back + W / 2} y={234} size={14} tone="gray">응답</T><Sheet x={X1 - (X1 - X0) * back} y={248} w={W} lines={r.res} tone={r.resTone ?? 'green'} /></>}
      {v > 0.3 && say(576, r.right)}{v > 0.66 && say(64, r.left)}
      {r.foot && v > 0.66 && <T x={320} y={414} bold>{r.foot}</T>}
    </g>
  )
}

/** 이름, 값, 설명이 한 줄씩 이어지는 표 */
export function Rows({ rows, y = 24, gap = 52, w = 150, mono, on }: { rows: readonly (readonly [string, string, Tone, string?])[]; y?: number; gap?: number; w?: number; mono?: boolean; on?: number }) {
  return (
    <g>
      {rows.map(([name, about, tone, more], i) => (
        <g key={name} opacity={on === undefined || on === i ? 1 : 0.4}>
          <Block x={24} y={y + i * gap} w={w} h={gap - 10} tone={tone} mono={mono} size={16}>{name}</Block>
          <T x={w + 44} y={y + i * gap + (gap - 10) / 2 - (more ? 11 : 0)} anchor="start" size={16} bold={!!more}>{about}</T>
          {more && <T x={w + 44} y={y + i * gap + (gap - 10) / 2 + 12} anchor="start" size={14} tone="gray">{more}</T>}
        </g>
      ))}
    </g>
  )
}
