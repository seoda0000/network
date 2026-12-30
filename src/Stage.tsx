import { useEffect, useRef, useState, type ReactNode } from 'react'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** 그림 무대. 재생, 일시 정지, 시간 막대로 직접 돌려 보기를 맡는다. */
export function Stage({ scene, dur, title }: { scene: (t: number) => ReactNode; dur?: number; title: string }) {
  const [t, setT] = useState(() => (dur && calm() ? 0.6 : 0))
  const [playing, setPlaying] = useState(() => !!dur && !calm())
  const now = useRef(t)

  useEffect(() => {
    if (!playing || !dur) return
    let id = 0
    let last = performance.now()
    const tick = (ms: number) => {
      // 끝에서 잠깐 멈췄다가 다시 시작하도록 1을 조금 넘겨 센다
      // 첫 프레임의 시각은 performance.now()보다 조금 이를 수 있어서 음수가 되지 않게 막는다
      now.current += Math.min(Math.max(ms - last, 0), 100) / 1000 / dur
      last = ms
      if (now.current > 1 + 1.5 / dur) now.current = 0
      setT(Math.min(1, now.current))
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [playing, dur])

  useEffect(() => {
    if (!dur) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' || e.repeat || (e.target as HTMLElement).closest('input,button,a,select,textarea,dialog')) return
      e.preventDefault()
      setPlaying((p) => !p)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [dur])

  return (
    <div className="stage">
      <div className="stage-scroll">
        <svg viewBox="0 0 640 440" role="img" aria-label={`${title} 그림`}>{scene(t)}</svg>
      </div>
      {!!dur && (
        <div className="transport">
          <button className="btn" onClick={() => setPlaying((p) => !p)}>{playing ? '일시 정지' : '재생'}</button>
          <input type="range" min={0} max={1000} value={Math.round(t * 1000)} aria-label="그림의 시간"
            onChange={(e) => { setPlaying(false); now.current = +e.target.value / 1000; setT(now.current) }} />
        </div>
      )}
    </div>
  )
}
