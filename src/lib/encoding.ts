/** 선로 부호화: 비트열을 전압 레벨로 바꾼다. 비트 하나는 반 칸 두 개로 표현한다. */
export type Scheme = 'nrzl' | 'nrzi' | 'ami' | 'manchester' | 'diffManchester'

export const SCHEMES: { id: Scheme; name: string; rule: string }[] = [
  { id: 'nrzl', name: 'NRZ-L', rule: '1은 높은 전압, 0은 낮은 전압' },
  { id: 'nrzi', name: 'NRZ-I', rule: '1이면 전압을 뒤집고, 0이면 그대로' },
  { id: 'ami', name: 'AMI', rule: '0은 0V, 1은 +와 −를 번갈아' },
  { id: 'manchester', name: '맨체스터', rule: '비트 한가운데에서 1은 올라가고 0은 내려감' },
  { id: 'diffManchester', name: '차등 맨체스터', rule: '한가운데에서 늘 바뀌고, 0이면 시작할 때도 바뀜' },
]

export function encode(bits: string, scheme: Scheme): number[] {
  const out: number[] = []
  let level = -1
  let mark = -1
  for (const bit of bits) {
    const one = bit === '1'
    switch (scheme) {
      case 'nrzl':
        level = one ? 1 : -1
        out.push(level, level)
        break
      case 'nrzi':
        if (one) level = -level
        out.push(level, level)
        break
      case 'ami':
        if (one) mark = -mark
        out.push(one ? mark : 0, one ? mark : 0)
        break
      case 'manchester':
        out.push(one ? -1 : 1, one ? 1 : -1)
        break
      case 'diffManchester':
        if (!one) level = -level
        out.push(level, -level)
        level = -level
        break
    }
  }
  return out
}

/** 신호가 바뀌는 횟수. 수신기가 시계를 맞출 기회의 수와 같다. */
export function transitions(levels: number[]): number {
  return levels.slice(1).filter((v, i) => v !== levels[i]).length
}

export function textToBytes(text: string): number[] {
  return [...new TextEncoder().encode(text)]
}

export const toBits = (byte: number) => byte.toString(2).padStart(8, '0')
