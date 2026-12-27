export const FLAG_BITS = '01111110'

/** 1이 다섯 번 이어지면 0을 끼워 넣는다. stuffed는 끼워 넣은 비트인지 표시한다. */
export function bitStuff(bits: string): { bit: string; stuffed: boolean }[] {
  const out: { bit: string; stuffed: boolean }[] = []
  let ones = 0
  for (const bit of bits) {
    out.push({ bit, stuffed: false })
    ones = bit === '1' ? ones + 1 : 0
    if (ones === 5) {
      out.push({ bit: '0', stuffed: true })
      ones = 0
    }
  }
  return out
}

export function bitUnstuff(bits: string): string {
  let out = ''
  let ones = 0
  for (let i = 0; i < bits.length; i++) {
    out += bits[i]
    ones = bits[i] === '1' ? ones + 1 : 0
    if (ones === 5) {
      i++
      ones = 0
    }
  }
  return out
}
