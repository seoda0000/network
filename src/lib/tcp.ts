/** 세그먼트 하나에 든 바이트 수. 그림과 실험에서 계산하기 쉽게 100으로 둔다. */
export const SEG = 100
/** i번째(0부터) 세그먼트의 순서 번호. 첫 바이트를 1번으로 센다. */
export const seqOf = (i: number) => 1 + i * SEG

export interface AckReply { seg: number; ack: number; dup: number }
/** 도착한 순서대로 세그먼트를 받으며 답하는 누적 ACK. dup은 같은 번호가 몇 번째 반복인지 센다. */
export function cumulativeAcks(arrivals: number[]): AckReply[] {
  const have = new Set<number>()
  let next = 0, last = 0, dup = 0 // 연결을 맺을 때 이미 ACK 1을 보냈다
  return arrivals.map((seg) => {
    have.add(seg)
    while (have.has(next)) next++
    dup = next === last ? dup + 1 : 0
    last = next
    return { seg, ack: seqOf(next), dup }
  })
}

/** 수신 버퍼의 빈 공간. 이 값이 TCP 헤더의 윈도우 필드에 실린다. */
export const rwnd = (capacity: number, buffered: number) => Math.max(0, capacity - buffered)

export type Loss = 'dup' | 'timeout'
export interface CwndPoint { cwnd: number; ssthresh: number; phase: 'slow' | 'avoid' }
/** RTT마다 달라지는 혼잡 윈도우. 단위는 세그먼트다. 빠른 회복은 절반에서 바로 혼잡 회피로 가는 것으로 단순하게 다룬다. */
export function cwndTrace(rounds: number, ssthresh: number, loss: Record<number, Loss> = {}): CwndPoint[] {
  let cwnd = 1
  return Array.from({ length: rounds }, (_, r) => {
    const point: CwndPoint = { cwnd, ssthresh, phase: cwnd < ssthresh ? 'slow' : 'avoid' }
    if (loss[r]) {
      ssthresh = Math.max(2, Math.floor(cwnd / 2))
      cwnd = loss[r] === 'timeout' ? 1 : ssthresh
    } else cwnd = cwnd < ssthresh ? Math.min(cwnd * 2, ssthresh) : cwnd + 1
    return point
  })
}
