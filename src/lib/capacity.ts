export const LIGHT_IN_CABLE = 2e8 // m/s, 케이블 속 신호의 대략적인 속도

export const transmissionDelay = (bytes: number, bps: number) => (bytes * 8) / bps
export const propagationDelay = (meters: number) => meters / LIGHT_IN_CABLE
export const nyquist = (hz: number, levels: number) => 2 * hz * Math.log2(levels)
export const shannon = (hz: number, snrDb: number) => hz * Math.log2(1 + 10 ** (snrDb / 10))

export function formatTime(s: number): string {
  if (s >= 1) return `${trim(s)}초`
  if (s >= 1e-3) return `${trim(s * 1e3)}ms`
  if (s >= 1e-6) return `${trim(s * 1e6)}µs`
  return `${trim(s * 1e9)}ns`
}
export function formatRate(bps: number): string {
  if (bps >= 1e9) return `${trim(bps / 1e9)}Gbps`
  if (bps >= 1e6) return `${trim(bps / 1e6)}Mbps`
  if (bps >= 1e3) return `${trim(bps / 1e3)}kbps`
  return `${trim(bps)}bps`
}
const trim = (n: number) => Number(n.toPrecision(3)).toLocaleString('ko-KR')
