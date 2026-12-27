import type { ReactNode } from 'react'
import { along, type Pt } from './anim'

/** 등각 투영 도구. 바닥 좌표 (0,0)이 화면 (320,215)에 온다. x는 오른쪽 아래, y는 왼쪽 아래로 뻗는다. */
const U = 24
const CX = 0.866
const SY = 0.5
export const P = (x: number, y: number, z = 0): [number, number] => [
  320 + (x - y) * CX * U,
  215 + (x + y) * SY * U - z * U,
]
const poly = (...pts: [number, number][]) => pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')
const shade = (c: string, k: number) => `color-mix(in oklab, ${c} ${k}%, var(--shade))`

interface BoxProps {
  x: number; y: number; z?: number
  w: number; d: number; h: number
  fill?: string; opacity?: number
  label?: string; top?: string; size?: number
}
/** x, y는 뒤쪽 모서리 기준 */
export function Box({ x, y, z = 0, w, d, h, fill = 'var(--slab)', opacity, label, top, size = 13 }: BoxProps) {
  const [lx, ly] = P(x + w / 2, y + d, z + h / 2)
  const [tx, ty] = P(x + w / 2, y + d / 2, z + h)
  // 진한 색 위의 글자는 화면 테마와 상관없이 어둡게 써야 읽힌다
  const ink = /blue|orange|green/.test(fill) ? 'on-color' : undefined
  return (
    <g opacity={opacity} className="iso">
      <polygon points={poly(P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h))} style={{ fill }} />
      <polygon points={poly(P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z))} style={{ fill: shade(fill, 90) }} />
      <polygon points={poly(P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z))} style={{ fill: shade(fill, 78) }} />
      {label && (
        <text className={ink} transform={`matrix(${CX},${SY},0,1,${lx},${ly})`} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={600}>
          {label}
        </text>
      )}
      {top && (
        <text className={ink} transform={`matrix(${CX},${SY},${-CX},${SY},${tx},${ty})`} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={700}>
          {top}
        </text>
      )}
    </g>
  )
}

/** 앞면(y가 큰 쪽)에 붙는 평면 사각형 */
function Front({ x, y, z, w, h, fill }: { x: number; y: number; z: number; w: number; h: number; fill: string }) {
  return <polygon points={poly(P(x, y, z + h), P(x + w, y, z + h), P(x + w, y, z), P(x, y, z))} style={{ fill }} />
}

/** 받침 위의 컴퓨터. at은 받침의 중심 */
export function Pc({ at: [x, y], label, screen, color = 'var(--blue)', dim }: { at: Pt; label: string; screen?: string; color?: string; dim?: boolean }) {
  const [sx, sy] = P(x, y - 0.15, 2.25)
  return (
    <g opacity={dim ? 0.35 : 1}>
      <Box x={x - 1.7} y={y - 1.7} w={3.4} d={3.4} h={0.75} label={label} />
      <Box x={x - 0.3} y={y - 0.5} z={0.75} w={0.6} d={0.3} h={0.5} fill="var(--metal)" />
      <Box x={x - 1.25} y={y - 0.35} z={1.2} w={2.5} d={0.2} h={1.8} fill="var(--metal)" />
      <Front x={x - 1.1} y={y - 0.15} z={1.35} w={2.2} h={1.5} fill={color} />
      {screen && (
        <text className="on-color" transform={`matrix(${CX},${SY},0,1,${sx},${sy - 3})`} textAnchor="middle" dominantBaseline="central" fontSize={14} fontWeight={700}>
          {screen}
        </text>
      )}
      <Box x={x - 1} y={y + 0.5} z={0.75} w={2} d={0.7} h={0.12} fill="var(--metal)" />
    </g>
  )
}

/** 포트가 달린 상자형 장비: 스위치, 허브, 라우터 */
export function Device({ at: [x, y], label, lit = [], color = 'var(--slab)', ports = 4 }: { at: Pt; label: string; lit?: number[]; color?: string; ports?: number }) {
  return (
    <g>
      <Box x={x - 1.9} y={y - 1.3} w={3.8} d={2.6} h={1} fill={color} top={label} size={15} />
      {Array.from({ length: ports }, (_, i) => {
        const px = x - 1.65 + i * (3.4 / ports)
        return (
          <g key={i}>
            <Front x={px} y={y + 1.3} z={0.15} w={0.55} h={0.42} fill="var(--hole)" />
            <Front x={px + 0.12} y={y + 1.3} z={0.68} w={0.3} h={0.15} fill={lit.includes(i + 1) ? 'var(--led)' : 'var(--hole)'} />
          </g>
        )
      })}
    </g>
  )
}

export function Cable({ pts, color = 'var(--blue)', dashed, cut }: { pts: Pt[]; color?: string; dashed?: boolean; cut?: boolean }) {
  const line = poly(...pts.map((p) => P(p[0], p[1], p[2] ?? 0.1)))
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={cut ? 0.35 : 1}>
      {!dashed && <polyline points={line} stroke="var(--line)" strokeWidth={8} />}
      <polyline points={line} stroke={color} strokeWidth={dashed ? 3 : 5} strokeDasharray={dashed || cut ? '3 9' : undefined} />
    </g>
  )
}

/** 경로를 따라 움직이는 데이터 상자 */
export function Packet({ pts, u, color = 'var(--orange)', label, size = 0.9 }: { pts: Pt[]; u: number; color?: string; label?: string; size?: number }) {
  if (u <= 0 || u >= 1) return null
  const [x, y] = along(pts, u)
  return <Box x={x - size / 2} y={y - size / 2} z={0.3} w={size} d={size} h={size * 0.8} fill={color} top={label} size={12} />
}

export function Burst({ at, text }: { at: Pt; text?: string }) {
  const [x, y] = P(at[0], at[1], 0.8)
  const pts = Array.from({ length: 20 }, (_, i) => {
    const r = i % 2 ? 13 : 27
    const a = (i * Math.PI) / 10
    return [x + r * Math.cos(a), y + r * Math.sin(a)] as [number, number]
  })
  return (
    <g>
      <polygon points={poly(...pts)} fill="var(--red)" stroke="var(--line)" />
      {text && <text x={x} y={y - 36} textAnchor="middle" fontSize={15} fontWeight={700} style={{ fill: 'var(--red)' }}>{text}</text>}
    </g>
  )
}

export function Floor() {
  const lines: ReactNode[] = []
  for (let i = -10; i <= 10; i += 2) {
    const a = P(i, -10), b = P(i, 10), c = P(-10, i), d = P(10, i)
    lines.push(<path key={i} d={`M${a}L${b}M${c}L${d}`} />)
  }
  return <g stroke="var(--grid)" strokeWidth={1}>{lines}</g>
}
