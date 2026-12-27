export function BitRow({ bits, onFlip, name }: { bits: string; onFlip: (i: number) => void; name: string }) {
  return (
    <div className="bits" role="group" aria-label={name}>
      {[...bits].map((b, i) => (
        <button key={i} className={b === '1' ? 'bit one' : 'bit'} aria-label={`${i + 1}번째 비트 ${b}, 눌러서 뒤집기`} onClick={() => onFlip(i)}>{b}</button>
      ))}
    </div>
  )
}
export const flip = (bits: string, i: number) => bits.slice(0, i) + (bits[i] === '1' ? '0' : '1') + bits.slice(i + 1)
export const onlyBits = (s: string, max: number) => s.replace(/[^01]/g, '').slice(0, max)
