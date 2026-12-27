import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fragment, kindOf, maskOf, matchRoutes, parseIp, subnet, toIp } from '../src/lib/ip.ts'

const ip = (s: string) => parseIp(s)!

test('주소 읽고 쓰기', () => {
  for (const s of ['0.0.0.0', '192.168.0.1', '255.255.255.255']) assert.equal(toIp(ip(s)), s)
  for (const s of ['1.2.3', '1.2.3.256', '1.2.3.4.5', 'a.b.c.d', '1..2.3', '']) assert.equal(parseIp(s), undefined)
})

test('서브넷 계산', () => {
  assert.deepEqual([0, 8, 24, 25, 30, 32].map((p) => toIp(maskOf(p))),
    ['0.0.0.0', '255.0.0.0', '255.255.255.0', '255.255.255.128', '255.255.255.252', '255.255.255.255'])
  const s = subnet(ip('192.168.219.103'), 25)
  assert.deepEqual([toIp(s.network), toIp(s.broadcast), toIp(s.first), toIp(s.last), s.hosts],
    ['192.168.219.0', '192.168.219.127', '192.168.219.1', '192.168.219.126', 126])
  assert.equal(subnet(ip('10.0.0.1'), 8).hosts, 16_777_214)
})

test('사설 주소 범위의 경계', () => {
  const kinds = ['10.255.255.255', '11.0.0.0', '172.15.255.255', '172.16.0.0', '172.31.255.255', '172.32.0.0', '192.168.0.0', '192.169.0.0', '127.0.0.1']
  assert.deepEqual(kinds.map((s) => kindOf(ip(s))),
    ['private', 'other', 'other', 'private', 'private', 'other', 'private', 'other', 'loopback'])
})

test('가장 길게 맞는 경로', () => {
  const routes = [{ net: '0.0.0.0', prefix: 0, via: 'A' }, { net: '10.0.0.0', prefix: 8, via: 'B' }, { net: '10.1.0.0', prefix: 16, via: 'C' }]
  assert.deepEqual(['10.1.2.3', '10.2.0.1', '8.8.8.8'].map((s) => matchRoutes(routes, ip(s)).best?.via), ['C', 'B', 'A'])
  assert.equal(matchRoutes(routes.slice(1), ip('8.8.8.8')).best, undefined)
})

test('단편화', () => {
  assert.deepEqual(fragment(4000, 1500), [
    { size: 1480, offset: 0, more: true }, { size: 1480, offset: 185, more: true }, { size: 1020, offset: 370, more: false },
  ])
  assert.equal(fragment(1500, 1500).length, 1)
})
