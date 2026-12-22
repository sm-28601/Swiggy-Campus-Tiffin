// Shared chart styling: thin marks, quiet grid, text in ink, colour only on marks.
export const C = { orange: '#E66E0E', blue: '#2F6DB5', grid: '#EFEFF1', axis: '#71717A', danger: '#DC2626', success: '#16A34A' }
export const axis = { tick: { fill: C.axis, fontSize: 12 }, tickLine: false, axisLine: false }
export const grid = { stroke: C.grid, vertical: false }
export function Tip({ active, payload, label, fmt = (v) => v, title = (l) => l }) {
  if (!active || !payload?.length) return null
  return <div className="rounded-lg border border-line bg-white px-3 py-2 text-[13px] shadow-pop"><p className="mb-1 font-semibold">{title(label)}</p>{payload.map((p) => <p key={p.dataKey} className="flex items-center gap-2 text-muted"><span className="size-2.5 rounded-[3px]" style={{ background: p.color ?? p.fill }} />{p.name}<b className="ml-auto pl-3 text-ink">{fmt(p.value, p.dataKey)}</b></p>)}</div>
}
