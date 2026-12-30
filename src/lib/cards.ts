export type Answer = 'yes' | 'no'
export interface Count { yes: number; no: number }
export interface Deck { cards: string[]; at: number; answers: Record<string, Answer> }
export interface Progress { counts: Record<string, Count>; all?: Deck; weak?: Deck }

const NONE: Count = { yes: 0, no: 0 }
export const countOf = (p: Progress, name: string) => p.counts[name] ?? NONE
export const newDeck = (cards: string[]): Deck => ({ cards, at: 0, answers: {} })

export function shuffle<T>(items: T[], random = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** '모르겠어요'가 '알아요'보다 많은 용어. '모르겠어요'를 많이 받은 순서로 놓는다. */
export const weakNames = (p: Progress, names: string[]) =>
  names.filter((n) => countOf(p, n).no > countOf(p, n).yes).sort((a, b) => countOf(p, b).no - countOf(p, a).no)

/** 한 바퀴 도는 동안 답을 바꾸면 앞의 답은 빼고 센다. */
export function answer(p: Progress, kind: 'all' | 'weak', name: string, a: Answer): Progress {
  const deck = p[kind]
  if (!deck || deck.answers[name] === a) return p
  const count = { ...countOf(p, name) }
  const before = deck.answers[name]
  if (before) count[before]--
  count[a]++
  return { ...p, counts: { ...p.counts, [name]: count }, [kind]: { ...deck, answers: { ...deck.answers, [name]: a } } }
}

/** 저장해 둔 묶음을 지금 사이트의 용어에 맞춘다. 사라진 용어는 빼고, add에 있는 새 용어는 뒤에 붙인다. */
export function sync(deck: Deck, names: string[], add: string[] = []): Deck {
  const keep = (n: string) => names.includes(n)
  const fresh = add.filter((n) => !deck.cards.includes(n))
  if (!fresh.length && deck.cards.every(keep)) return deck
  return { ...deck, cards: [...deck.cards.filter(keep), ...fresh], at: deck.cards.slice(0, deck.at).filter(keep).length }
}

export function parseProgress(text: string | null): Progress {
  try {
    const p = JSON.parse(text ?? '')
    if (p && typeof p.counts === 'object' && p.counts) return p
  } catch { /* 저장된 것이 없거나 깨졌으면 새로 시작한다 */ }
  return { counts: {} }
}
