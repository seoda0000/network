/** 응답을 그대로 다시 써도 되는 시간(초). Cache-Control: max-age에 적는 값 */
export const MAX_AGE = 60
/** 서버에 있는 파일의 판(version)과 브라우저가 저장해 둔 사본 */
export interface CacheState { now: number; version: number; copy?: { version: number; at: number } }
/** miss: 사본이 없음 / fresh: 묻지 않고 사용 / same: 물어봤더니 그대로(304) / changed: 물어봤더니 바뀜(200) */
export type CacheResult = 'miss' | 'fresh' | 'same' | 'changed'

export const age = (s: CacheState) => (s.copy ? s.now - s.copy.at : 0)

export function request(s: CacheState): { result: CacheResult; state: CacheState } {
  if (s.copy && age(s) < MAX_AGE) return { result: 'fresh', state: s }
  const result = !s.copy ? 'miss' : s.copy.version === s.version ? 'same' : 'changed'
  return { result, state: { ...s, copy: { version: s.version, at: s.now } } }
}
