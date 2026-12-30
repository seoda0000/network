export interface UrlParts { scheme: string; host: string; port?: string; path: string; query?: string; fragment?: string }
/** 스킴에 정해진 기본 포트. 주소에 포트가 없으면 이 번호로 찾아간다. */
export const DEFAULT_PORT: Record<string, string> = { http: '80', https: '443', ftp: '21' }

/** scheme://host:port/path?query#fragment 모양의 주소를 나눈다. 모양이 맞지 않으면 undefined */
export function splitUrl(text: string): UrlParts | undefined {
  const m = /^([a-z][a-z0-9+.-]*):\/\/(?:[^/?#@]*@)?(\[[^\]]+\]|[^/?#:@]+)(?::(\d+))?(\/[^?#]*)?(?:\?([^#]*))?(?:#(.*))?$/i.exec(text.trim())
  if (!m || /\s/.test(text.trim()) || Number(m[3] ?? 0) > 65535) return undefined
  return { scheme: m[1].toLowerCase(), host: m[2].toLowerCase(), port: m[3], path: m[4] ?? '/', query: m[5], fragment: m[6] }
}

/** 쿼리 문자열을 키와 값의 짝으로 나눈다. */
export const queryPairs = (query: string): [string, string][] => [...new URLSearchParams(query)]
