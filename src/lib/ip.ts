/** IPv4 주소를 32비트 정수로 다룬다. 모양이 틀리면 undefined */
export function parseIp(text: string): number | undefined {
  const parts = text.trim().split('.')
  if (parts.length !== 4 || !parts.every((p) => /^\d{1,3}$/.test(p) && +p <= 255)) return undefined
  return parts.reduce((n, p) => n * 256 + +p, 0)
}
export const toIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.')
export const toBits32 = (n: number) => (n >>> 0).toString(2).padStart(32, '0')
/** 앞에서부터 prefix개가 1인 서브넷 마스크 */
export const maskOf = (prefix: number) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0)

export function subnet(ip: number, prefix: number) {
  const mask = maskOf(prefix)
  const network = (ip & mask) >>> 0
  const broadcast = (network | ~mask) >>> 0
  const size = 2 ** (32 - prefix)
  return { mask, network, broadcast, hosts: size - 2, first: network + 1, last: broadcast - 1 }
}

export type AddressKind = 'private' | 'loopback' | 'other'
export function kindOf(ip: number): AddressKind {
  const inside = (net: string, prefix: number) => subnet(ip, prefix).network === parseIp(net)
  if (inside('10.0.0.0', 8) || inside('172.16.0.0', 12) || inside('192.168.0.0', 16)) return 'private'
  return inside('127.0.0.0', 8) ? 'loopback' : 'other'
}

export interface Route { net: string; prefix: number; via: string }
/** 맞는 경로 가운데 접두사가 가장 긴 것을 고른다. */
export function matchRoutes(routes: Route[], ip: number) {
  const matched = routes.filter((r) => subnet(ip, r.prefix).network === parseIp(r.net))
  return { matched, best: matched.toSorted((a, b) => b.prefix - a.prefix)[0] as Route | undefined }
}

/** 패킷을 MTU에 맞게 나눈다. 오프셋은 8바이트 단위다. */
export function fragment(total: number, mtu: number, header = 20) {
  const room = Math.floor((mtu - header) / 8) * 8
  const data = total - header
  return Array.from({ length: Math.ceil(data / room) }, (_, i) => ({
    size: Math.min(room, data - i * room), offset: (i * room) / 8, more: (i + 1) * room < data,
  }))
}
