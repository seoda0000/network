import { useEffect, useRef, useState, type ReactNode } from 'react'

/** 그림 한 장. 좁은 화면에서는 폭에 맞춰 통째로 보여 주고, ‘크게 보기’를 누르면 화면 전체에 눕혀서 보여 준다.
    controls는 크게 볼 때도 옆에 함께 나오는 단추다. */
export function Figure({ viewBox, label, children, controls }: {
  viewBox: string; label: string; children: ReactNode; controls?: ReactNode
}) {
  const [big, setBig] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (big) dialog.current?.showModal() }, [big])
  const svg = <svg viewBox={viewBox} role="img" aria-label={label}>{children}</svg>

  return (
    <>
      {svg}
      <div className={controls ? 'transport' : 'transport only-enlarge'}>
        {controls}
        <button className="btn enlarge" onClick={() => setBig(true)}>크게 보기</button>
      </div>
      {big && (
        <dialog ref={dialog} className="zoom" aria-label={label} onClose={() => setBig(false)}>
          <div className="zoom-inner">
            <div className="zoom-figure">{svg}</div>
            <div className="zoom-side">
              {controls}
              <button className="btn close" onClick={() => dialog.current?.close()}>닫기</button>
            </div>
          </div>
        </dialog>
      )}
    </>
  )
}
