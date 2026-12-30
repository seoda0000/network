import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MAX_AGE, request, type CacheState } from '../src/lib/cache.ts'
import { queryPairs, splitUrl } from '../src/lib/url.ts'

test('URL을 여섯 부분으로 나눈다', () => {
  assert.deepEqual(splitUrl('https://www.example.com:8080/books/net?page=2&sort=new#review'),
    { scheme: 'https', host: 'www.example.com', port: '8080', path: '/books/net', query: 'page=2&sort=new', fragment: 'review' })
})

test('빠진 부분은 비워 두고, 경로가 없으면 /로 본다', () => {
  assert.deepEqual(splitUrl('HTTP://Example.com'), { scheme: 'http', host: 'example.com', port: undefined, path: '/', query: undefined, fragment: undefined })
  assert.equal(splitUrl('http://example.com?q=1')?.query, 'q=1')
  assert.equal(splitUrl('http://example.com/#a?b')?.fragment, 'a?b')
  assert.equal(splitUrl('http://user:pw@[2001:db8::1]:80/')?.host, '[2001:db8::1]')
})

test('URL 모양이 아니면 나누지 않는다', () => {
  for (const s of ['', 'example.com', 'http://', 'http:///a', 'http://a b.com', 'http://a.com:99999', 'http://a.com:x']) assert.equal(splitUrl(s), undefined, s)
})

test('쿼리 문자열', () => {
  assert.deepEqual(queryPairs('q=%EC%B1%85&page=2'), [['q', '책'], ['page', '2']])
})

test('캐시는 유효 기간 안에서는 묻지 않고, 지나면 물어본다', () => {
  let s: CacheState = { now: 0, version: 1 }
  const ask = () => { const r = request(s); s = r.state; return r.result }
  assert.equal(ask(), 'miss')
  s = { ...s, now: MAX_AGE - 1, version: 2 }
  assert.equal(ask(), 'fresh') // 서버의 파일이 바뀌어도 아직 모른다
  assert.equal(s.copy?.version, 1)
  s = { ...s, now: MAX_AGE }
  assert.equal(ask(), 'changed')
  assert.equal(ask(), 'fresh')
  s = { ...s, now: MAX_AGE * 2 }
  assert.equal(ask(), 'same') // 확인받으면 유효 기간이 다시 시작된다
  assert.equal(ask(), 'fresh')
})
