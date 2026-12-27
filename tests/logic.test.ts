import { test } from 'node:test'
import assert from 'node:assert/strict'
import { encode, transitions, textToBytes } from '../src/lib/encoding.ts'
import { bitStuff, bitUnstuff } from '../src/lib/framing.ts'
import { checksum, crc, evenParity, mod2Divide } from '../src/lib/errors.ts'
import { nyquist, propagationDelay, shannon, transmissionDelay } from '../src/lib/capacity.ts'
import { switchFrame } from '../src/lib/switching.ts'

test('선로 부호화', () => {
  assert.deepEqual(encode('10', 'nrzl'), [1, 1, -1, -1])
  assert.deepEqual(encode('1101', 'nrzi'), [1, 1, -1, -1, -1, -1, 1, 1])
  assert.deepEqual(encode('1011', 'ami'), [1, 1, 0, 0, -1, -1, 1, 1])
  assert.deepEqual(encode('10', 'manchester'), [-1, 1, 1, -1])
  // 0은 비트 시작에서 바뀌고 1은 바뀌지 않는다
  const d = encode('0101', 'diffManchester')
  assert.notEqual(d[3], d[4])
  assert.equal(d[1], d[2])
  assert.equal(d[5], d[6])
})

test('0이 이어지면 NRZ-L은 변화가 없고 맨체스터는 비트마다 변한다', () => {
  assert.equal(transitions(encode('00000000', 'nrzl')), 0)
  assert.ok(transitions(encode('00000000', 'manchester')) >= 8)
})

test('한글 한 글자는 UTF-8로 3바이트', () => assert.equal(textToBytes('안').length, 3))

test('비트 스터핑은 되돌릴 수 있고 플래그를 만들지 않는다', () => {
  for (let n = 0; n < 4096; n++) {
    const bits = n.toString(2).padStart(12, '0')
    const stuffed = bitStuff(bits).map((b) => b.bit).join('')
    assert.equal(bitUnstuff(stuffed), bits)
    assert.ok(!stuffed.includes('111111'))
  }
})

test('CRC 교과서 예제와 검증', () => {
  assert.equal(crc('1001', '1011').remainder, '110')
  assert.equal(crc('1101011011', '10011').remainder, '1110')
  assert.equal(mod2Divide('1001110', '1011').remainder, '000')
  assert.notEqual(mod2Divide('1000110', '1011').remainder, '000')
})

test('패리티와 체크섬', () => {
  assert.equal(evenParity('1011001'), '0')
  assert.equal(evenParity('1011000'), '1')
  // 7+11+12+0+6 = 36 → 자리올림을 더해 6 → 보수 9
  assert.equal(checksum([7, 11, 12, 0, 6]), 9)
  assert.equal(checksum([7, 11, 12, 0, 6, 9]), 0)
})

test('지연과 용량', () => {
  assert.equal(transmissionDelay(1500, 1e8), 0.00012)
  assert.equal(propagationDelay(200_000), 0.001)
  assert.equal(nyquist(3000, 4), 12000)
  assert.equal(Math.round(shannon(3000, 30) / 100), 299)
})

test('스위치 학습과 플러딩', () => {
  const a = switchFrame({}, 'A', 'D')
  assert.deepEqual([a.flooded, a.out, a.table], [true, ['B', 'C', 'D'], { A: 1 }])
  const b = switchFrame(a.table, 'D', 'A')
  assert.deepEqual([b.flooded, b.out], [false, ['A']])
  assert.equal(switchFrame(b.table, 'A', '*').flooded, true)
})
