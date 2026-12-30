import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cumulativeAcks, cwndTrace, rwnd } from '../src/lib/tcp.ts'

const acks = (a: number[]) => cumulativeAcks(a).map((r) => r.ack)
const dups = (a: number[]) => cumulativeAcks(a).map((r) => r.dup)

test('순서대로 오면 ACK 번호가 계속 커진다', () => {
  assert.deepEqual(acks([0, 1, 2]), [101, 201, 301])
  assert.deepEqual(dups([0, 1, 2]), [0, 0, 0])
})

test('하나가 사라지면 중복 ACK가 쌓이고, 채워지면 한 번에 넘어간다', () => {
  assert.deepEqual(acks([0, 2, 3, 4, 1]), [101, 101, 101, 101, 501])
  assert.deepEqual(dups([0, 2, 3, 4, 1]), [0, 1, 2, 3, 0])
})

test('순서만 바뀌면 중복 ACK는 한 번으로 끝난다', () => {
  assert.deepEqual(acks([0, 2, 1, 3]), [101, 101, 301, 401])
  assert.deepEqual(dups([0, 2, 1, 3]), [0, 1, 0, 0])
})

test('첫 세그먼트가 사라지면 연결할 때 보낸 ACK 1과 겹쳐서 곧바로 중복이다', () => {
  assert.deepEqual(dups([1, 2, 3, 4]), [1, 2, 3, 4])
})

test('수신 윈도우는 버퍼의 빈 공간이다', () => {
  assert.deepEqual([rwnd(500, 0), rwnd(500, 300), rwnd(500, 500)], [500, 200, 0])
})

test('혼잡 윈도우', () => {
  const trace = cwndTrace(20, 16, { 8: 'dup', 13: 'timeout' })
  assert.deepEqual(trace.map((p) => p.cwnd), [1, 2, 4, 8, 16, 17, 18, 19, 20, 10, 11, 12, 13, 14, 1, 2, 4, 7, 8, 9])
  assert.deepEqual([trace[9].ssthresh, trace[9].phase, trace[14].ssthresh, trace[14].phase], [10, 'avoid', 7, 'slow'])
})
