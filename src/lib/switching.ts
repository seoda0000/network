export type Host = 'A' | 'B' | 'C' | 'D'
export const HOSTS: Host[] = ['A', 'B', 'C', 'D']
export const PORT: Record<Host, number> = { A: 1, B: 2, C: 3, D: 4 }
export type MacTable = Partial<Record<Host, number>>

/** 스위치가 프레임 하나를 처리한다: 출발지를 배우고, 목적지를 찾고, 없으면 플러딩한다. */
export function switchFrame(table: MacTable, src: Host, dst: Host | '*') {
  const learned = table[src] === undefined
  const next: MacTable = { ...table, [src]: PORT[src] }
  const known = dst !== '*' && next[dst] !== undefined
  const out = known ? [dst as Host] : HOSTS.filter((h) => h !== src)
  return { table: next, learned, flooded: !known, out }
}
