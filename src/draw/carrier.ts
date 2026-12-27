/** 비트마다 반송파를 바꾼 값. 비트 하나에 두 번 진동한다(FSK의 1은 네 번). */
export type Mod = 'ask' | 'fsk' | 'psk'
export const carrier = (bits: string, mod: Mod) => (u: number) => {
  const i = Math.min(bits.length - 1, Math.floor(u * bits.length))
  const one = bits[i] === '1'
  const p = (u * bits.length - i) * Math.PI * 2
  if (mod === 'ask') return Math.sin(p * 2) * (one ? 1 : 0.25)
  if (mod === 'fsk') return Math.sin(p * (one ? 4 : 2))
  return Math.sin(p * 2 + (one ? Math.PI : 0))
}
