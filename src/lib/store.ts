import { useSyncExternalStore } from 'react'

/** 주소의 # 뒤쪽을 경로로 쓴다. 예: #/signal/2 */
const onHash = (f: () => void) => {
  addEventListener('hashchange', f)
  return () => removeEventListener('hashchange', f)
}
export const useRoute = () =>
  useSyncExternalStore(onHash, () => location.hash).replace(/^#\/?/, '').split('/').filter(Boolean)
export const go = (path: string) => { location.hash = `/${path}` }

const KEY = 'visited'
const listeners = new Set<() => void>()
let visited: string[] = (() => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
})()
export function markVisited(key: string) {
  if (visited.includes(key)) return
  visited = [...visited, key]
  try { localStorage.setItem(KEY, JSON.stringify(visited)) } catch { /* 저장소를 못 쓰면 이번 방문만 기억한다 */ }
  listeners.forEach((f) => f())
}
export const useVisited = () =>
  useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => visited)
