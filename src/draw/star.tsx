import { HOSTS, PORT, type Host, type MacTable } from '../lib/switching'
import { lin } from './anim'
import { Block, T, type Tone } from './flat'
import { Cable, Device, Floor, Packet, Pc } from './iso'

export const SEAT: Record<Host, number[]> = { A: [-6.5, 0], B: [0, -6.5], C: [0, 6.5], D: [6.5, 0] }

/** 가운데 장비에 컴퓨터 네 대가 꽂힌 그림. t의 앞 절반은 들어오는 길, 뒤 절반은 나가는 길 */
export function Star({ table, t = 0, shot, name = '스위치', colors, note, color }: {
  table?: MacTable; t?: number; name?: string; note?: string; color?: string
  colors?: Partial<Record<Host, Tone>>
  shot?: { src: Host; out: Host[]; dst: Host | '*' }
}) {
  const wire = (h: Host) => (colors?.[h] ? `var(--${colors[h]})` : 'var(--metal)')
  const pc = (h: Host) => {
    const got = shot && t >= 1 && shot.out.includes(h)
    const mine = got && (shot.dst === h || shot.dst === '*')
    return <Pc key={h} at={SEAT[h]} label={`${h} 컴퓨터`} color={got ? (mine ? 'var(--green)' : 'var(--metal)') : wire(h) === 'var(--metal)' ? 'var(--blue)' : wire(h)} screen={got ? (mine ? '받음' : '버림') : h} />
  }
  return (
    <g>
      <g transform="translate(-60,15)">
        <Floor />
        {HOSTS.map((h) => <Cable key={h} pts={[SEAT[h], [0, 0]]} color={wire(h)} />)}
        {pc('A')}{pc('B')}
        <Device at={[0, 0]} label={name} color={color} lit={shot ? [PORT[shot.src], ...(t > 0.5 ? shot.out.map((h) => PORT[h]) : [])] : []} />
        {pc('C')}{pc('D')}
        {shot && <Packet pts={[SEAT[shot.src], [0, 0]]} u={lin(t, 0, 0.45)} label={shot.dst === '*' ? '모두' : shot.dst} size={1.3} />}
        {shot && t > 0.5 && shot.out.map((h) => <Packet key={h} pts={[[0, 0], SEAT[h]]} u={lin(t, 0.52, 0.98)} label={shot.dst === '*' ? '모두' : shot.dst} size={1.3} />)}
      </g>
      {table && (
        <g>
          <T x={562} y={92} bold size={14}>MAC 주소 테이블</T>
          <Block x={500} y={108} w={62} h={28} size={14}>주소</Block>
          <Block x={562} y={108} w={62} h={28} size={14}>포트</Block>
          {HOSTS.filter((h) => table[h] !== undefined).map((h, i) => (
            <g key={h}>
              <Block x={500} y={140 + i * 30} w={62} h={28} tone="orange">{h}</Block>
              <Block x={562} y={140 + i * 30} w={62} h={28} tone="blue">{table[h]}번</Block>
            </g>
          ))}
          {Object.keys(table).length === 0 && <T x={562} y={156} size={14} tone="gray">비어 있음</T>}
        </g>
      )}
      {note && <T x={320} y={422} bold>{note}</T>}
    </g>
  )
}
