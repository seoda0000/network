export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** t가 a에서 b로 가는 동안 0에서 1로 부드럽게 커진다. */
export const seg = (t: number, a: number, b: number) => {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
/** 등속 버전. 신호나 시간축처럼 일정한 속도가 중요한 곳에 쓴다. */
export const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const during = (t: number, a: number, b: number) => t >= a && t < b

export type Pt = readonly number[]
/** 꺾은선 위에서 전체 길이의 u 비율만큼 간 지점 */
export function along(points: Pt[], u: number): number[] {
  const len = (a: Pt, b: Pt) => Math.hypot(...a.map((v, i) => v - b[i]))
  const lens = points.slice(1).map((p, i) => len(p, points[i]))
  let rest = clamp(u) * lens.reduce((a, b) => a + b, 0)
  for (let i = 0; i < lens.length; i++) {
    if (rest <= lens[i] || i === lens.length - 1) {
      const k = lens[i] ? rest / lens[i] : 0
      return points[i].map((v, j) => v + (points[i + 1][j] - v) * k)
    }
    rest -= lens[i]
  }
  return [...points[0]]
}
