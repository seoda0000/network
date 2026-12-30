import type { ReactNode } from 'react'

export type Tone = 'blue' | 'orange' | 'green' | 'brown' | 'red' | 'gray'
export const soft = (tone: Tone) => (tone === 'gray' ? 'var(--slab)' : `color-mix(in oklab, var(--${tone}) 24%, var(--panel))`)
export const solid = (tone: Tone) => (tone === 'gray' ? 'var(--mut)' : `var(--${tone})`)

interface TProps {
  x: number; y: number; children: ReactNode
  size?: number; bold?: boolean; anchor?: 'start' | 'middle' | 'end'
  tone?: Tone; mono?: boolean; opacity?: number
}
export function T({ x, y, children, size = 15, bold, anchor = 'middle', tone, mono, opacity }: TProps) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 400} textAnchor={anchor} dominantBaseline="central" opacity={opacity}
      className={mono ? 'mono' : undefined} style={tone && { fill: tone === 'gray' ? 'var(--mut)' : `var(--${tone}-text)` }}>
      {children}
    </text>
  )
}

export function Block({ x, y, w, h = 40, tone = 'gray', children, size = 15, sub, opacity, mono }: {
  x: number; y: number; w: number; h?: number; tone?: Tone; children?: ReactNode; size?: number; sub?: string; opacity?: number; mono?: boolean
}) {
  return (
    <g opacity={opacity}>
      <rect x={x} y={y} width={w} height={h} rx={3} style={{ fill: soft(tone), stroke: solid(tone) }} strokeWidth={1.5} />
      <T x={x + w / 2} y={y + h / 2 - (sub ? 9 : 0)} size={size} bold mono={mono}>{children}</T>
      {sub && <T x={x + w / 2} y={y + h / 2 + 11} size={13}>{sub}</T>}
    </g>
  )
}

export function Bits({ bits, x, y, cell = 34, h = 34, tone, size = 17 }: {
  bits: string | string[]; x: number; y: number; cell?: number; h?: number; tone?: (i: number, b: string) => Tone; size?: number
}) {
  return (
    <g>
      {[...bits].map((b, i) => (
        <Block key={i} x={x + i * cell + 1.5} y={y} w={cell - 3} h={h} size={size} mono tone={tone ? tone(i, b) : b === '1' ? 'orange' : 'blue'}>{b}</Block>
      ))}
    </g>
  )
}

/** 레벨 목록을 네모파로 그린다. upto는 0에서 1 사이로, 어디까지 그릴지 정한다. */
export function SquareWave({ levels, x, y, w, amp = 34, color = 'var(--blue)', upto = 1 }: {
  levels: number[]; x: number; y: number; w: number; amp?: number; color?: string; upto?: number
}) {
  const step = w / levels.length
  const end = x + w * upto
  let d = ''
  levels.forEach((l, i) => {
    const x0 = x + i * step
    if (x0 >= end && i > 0) return
    d += `${i ? 'L' : 'M'}${x0} ${y - l * amp}L${Math.min(end, x0 + step)} ${y - l * amp}`
  })
  return <path d={d} fill="none" stroke={color} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" />
}

/** 함수 그래프. f는 0에서 1 사이를 받아 -1에서 1 사이를 돌려준다. */
export function Curve({ f, x, y, w, amp = 34, color = 'var(--blue)', upto = 1, n = 400, width = 2.5 }: {
  f: (u: number) => number; x: number; y: number; w: number; amp?: number; color?: string; upto?: number; n?: number; width?: number
}) {
  const last = Math.max(1, Math.round(n * upto))
  const d = Array.from({ length: last + 1 }, (_, i) => `${i ? 'L' : 'M'}${(x + (i / n) * w).toFixed(1)} ${(y - f(i / n) * amp).toFixed(1)}`).join('')
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" />
}

export function Line({ x1, y1, x2, y2, tone = 'gray', dashed, arrow, width = 2 }: {
  x1: number; y1: number; x2: number; y2: number; tone?: Tone; dashed?: boolean; arrow?: boolean; width?: number
}) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const tip = (k: number) => `${x2 - 11 * Math.cos(a + k)},${y2 - 11 * Math.sin(a + k)}`
  return (
    <g style={{ stroke: solid(tone), fill: solid(tone) }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={width} strokeDasharray={dashed ? '5 5' : undefined} />
      {arrow && <polygon points={`${x2},${y2} ${tip(0.45)} ${tip(-0.45)}`} stroke="none" />}
    </g>
  )
}

export function Cross({ x, y, r = 10 }: { x: number; y: number; r?: number }) {
  return <path d={`M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}`} stroke="var(--red)" strokeWidth={4.5} strokeLinecap="round" />
}

export interface Msg { from: 'L' | 'R'; a: number; b: number; text: string; tone?: Tone; lost?: boolean }
/** 위에서 아래로 시간이 흐르는 송수신 그림 */
export function Ladder({ t, msgs, notes = [], timers = [], left = '보내는 쪽', right = '받는 쪽' }: {
  t: number; msgs: Msg[]; left?: string; right?: string
  notes?: { side: 'L' | 'R'; at: number; text: string; tone?: Tone }[]
  timers?: { a: number; b: number; text: string }[]
}) {
  const L = 180, R = 460
  const Y = (v: number) => 70 + v * 350
  return (
    <g>
      <Block x={L - 60} y={18} w={120} h={34} tone="blue">{left}</Block>
      <Block x={R - 60} y={18} w={120} h={34} tone="green">{right}</Block>
      <Line x1={L} y1={54} x2={L} y2={428} />
      <Line x1={R} y1={54} x2={R} y2={428} />
      {timers.map((k, i) => t > k.a && (
        <g key={i}>
          <Line x1={L - 14} y1={Y(k.a)} x2={L - 14} y2={Y(Math.min(t, k.b))} tone="red" width={5} />
          <T x={L - 26} y={Y((k.a + k.b) / 2)} anchor="end" size={14} tone="red">{k.text}</T>
        </g>
      ))}
      {msgs.map((m, i) => {
        if (t <= m.a) return null
        const [x0, x1] = m.from === 'L' ? [L, R] : [R, L]
        const u = Math.min(1, (t - m.a) / (m.b - m.a))
        const stop = m.lost ? Math.min(u, 0.6) : u
        const ex = x0 + (x1 - x0) * stop, ey = Y(m.a + (m.b - m.a) * stop)
        return (
          <g key={i}>
            <Line x1={x0} y1={Y(m.a)} x2={ex} y2={ey} tone={m.tone ?? (m.from === 'L' ? 'blue' : 'green')} arrow width={2.5} />
            {m.lost && u >= 0.6 && <Cross x={ex} y={ey} />}
          </g>
        )
      })}
      {/* 선이 엇갈려도 읽히도록 글자는 모든 선 위에, 바탕색 테두리를 둘러 그린다 */}
      <g stroke="var(--panel)" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke">
        {msgs.map((m, i) => t > m.a + (m.b - m.a) * 0.3 && (
          <T key={i} x={m.from === 'L' ? L + (R - L) * 0.24 : R - (R - L) * 0.24} y={Y(m.a + (m.b - m.a) * 0.24) - 13} size={14} bold>{m.text}</T>
        ))}
      </g>
      {notes.map((n, i) => t > n.at && (
        <T key={i} x={n.side === 'L' ? L - 14 : R + 14} y={Y(n.at)} anchor={n.side === 'L' ? 'end' : 'start'} size={14} tone={n.tone}>{n.text}</T>
      ))}
    </g>
  )
}

export interface Bar { lane: number; a: number; b: number; text: string; tone?: Tone }
/** 여러 장치가 언제 무엇을 하는지 나란히 보여 주는 시간표 */
export function Lanes({ t, names, bars, marks = [] }: { t: number; names: string[]; bars: Bar[]; marks?: { at: number; text: string; tone?: Tone }[] }) {
  const X = (v: number) => 70 + v * 545
  const Y = (l: number) => 95 + l * (270 / names.length)
  const H = 48
  const bottom = Y(names.length - 1) + H + 16
  return (
    <g>
      {names.map((n, i) => (
        <g key={n}>
          <T x={34} y={Y(i) + H / 2} bold size={16}>{n}</T>
          <rect x={X(0)} y={Y(i)} width={545} height={H} fill="var(--slab)" opacity={0.55} />
        </g>
      ))}
      {bars.map((b, i) => t > b.a && (
        <g key={i}>
          <rect x={X(b.a)} y={Y(b.lane)} width={X(Math.min(t, b.b)) - X(b.a)} height={H} rx={2} style={{ fill: soft(b.tone ?? 'blue'), stroke: solid(b.tone ?? 'blue') }} strokeWidth={1.5} />
          {t > b.a + (b.b - b.a) * 0.6 && <T x={(X(b.a) + X(b.b)) / 2} y={Y(b.lane) + H / 2} size={14} bold>{b.text}</T>}
        </g>
      ))}
      {marks.map((m, i) => t > m.at && (
        <g key={i}>
          <Line x1={X(m.at)} y1={72} x2={X(m.at)} y2={bottom} dashed tone={m.tone ?? 'red'} />
          <T x={X(m.at)} y={56} size={14} bold tone={m.tone ?? 'red'}>{m.text}</T>
        </g>
      ))}
      <Line x1={X(t)} y1={80} x2={X(t)} y2={bottom} tone="orange" />
      <Line x1={X(0)} y1={bottom + 14} x2={X(1)} y2={bottom + 14} arrow />
      <T x={X(1)} y={bottom + 34} anchor="end" size={14} tone="gray">시간</T>
    </g>
  )
}
