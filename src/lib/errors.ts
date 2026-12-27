export const evenParity = (bits: string) => ([...bits].filter((b) => b === '1').length % 2 ? '1' : '0')

export interface DivisionStep {
  at: number
  before: string
  divisor: string
  after: string
}

/** 모듈로 2 나눗셈. 나머지와 풀이 과정을 함께 돌려준다. */
export function mod2Divide(dividend: string, divisor: string) {
  const work = [...dividend]
  const steps: DivisionStep[] = []
  for (let i = 0; i + divisor.length <= work.length; i++) {
    if (work[i] !== '1') continue
    const before = work.slice(i, i + divisor.length).join('')
    for (let j = 0; j < divisor.length; j++) {
      work[i + j] = work[i + j] === divisor[j] ? '0' : '1'
    }
    steps.push({ at: i, before, divisor, after: work.slice(i, i + divisor.length).join('') })
  }
  return { remainder: work.slice(work.length - divisor.length + 1).join(''), steps }
}

/** 데이터 뒤에 0을 붙여 나눈 나머지가 CRC다. */
export const crc = (data: string, divisor: string) =>
  mod2Divide(data + '0'.repeat(divisor.length - 1), divisor)

export const isValidDivisor = (d: string) => /^1[01]*1$/.test(d)

/** 1의 보수 덧셈 체크섬 */
export function checksum(words: number[], width = 4): number {
  const mask = 2 ** width - 1
  let sum = words.reduce((a, b) => a + b, 0)
  while (sum > mask) sum = (sum & mask) + (sum >> width)
  return mask - sum
}
