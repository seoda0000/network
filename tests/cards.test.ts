import { test } from 'node:test'
import assert from 'node:assert/strict'
import { answer, countOf, newDeck, parseProgress, shuffle, sync, weakNames, type Progress } from '../src/lib/cards.ts'

const start = (counts: Progress['counts'] = {}): Progress => ({ counts, all: newDeck(['A', 'B', 'C']) })

test('같은 카드에 다시 답하면 한 번만 센다', () => {
  let p = answer(start(), 'all', 'A', 'no')
  p = answer(p, 'all', 'A', 'no')
  assert.deepEqual(countOf(p, 'A'), { yes: 0, no: 1 })
  p = answer(p, 'all', 'A', 'yes')
  assert.deepEqual(countOf(p, 'A'), { yes: 1, no: 0 })
})

test('다음 바퀴의 답은 쌓인다', () => {
  let p = answer(start(), 'all', 'A', 'no')
  p = answer({ ...p, all: newDeck(['A', 'B', 'C']) }, 'all', 'A', 'no')
  assert.equal(countOf(p, 'A').no, 2)
})

test('모르는 용어는 모르겠어요가 많은 순서로 나온다', () => {
  const p = start({ A: { yes: 0, no: 1 }, B: { yes: 1, no: 4 }, C: { yes: 2, no: 2 } })
  assert.deepEqual(weakNames(p, ['A', 'B', 'C']), ['B', 'A'])
})

test('용어가 바뀌어도 보던 자리를 지킨다', () => {
  const deck = { cards: ['A', 'B', 'C'], at: 2, answers: {} }
  const next = sync(deck, ['B', 'C', 'D'], ['B', 'C', 'D'])
  assert.deepEqual(next.cards, ['B', 'C', 'D'])
  assert.equal(next.cards[next.at], 'C')
  assert.equal(sync(deck, ['A', 'B', 'C']), deck)
})

test('섞어도 카드는 그대로 있고, 깨진 기록은 버린다', () => {
  assert.deepEqual(shuffle([1, 2, 3, 4]).sort(), [1, 2, 3, 4])
  for (const s of [null, '', 'null', '[]', '{"counts":null}']) assert.deepEqual(parseProgress(s), { counts: {} })
})
