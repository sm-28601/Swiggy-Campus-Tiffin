import { useEffect, useRef, useId } from 'react'
import { Drumstick, Egg, Leaf, Lock, Star, X } from 'lucide-react'
import { STAGES, stageAt } from '../lib/time.js'

const VARIANT = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  outline: 'border border-line bg-white text-ink hover:border-brand hover:text-brand-ink',
  soft: 'bg-tint text-brand-ink hover:bg-[#ffe6d1]',
  ghost: 'text-muted hover:bg-tint hover:text-ink',
  danger: 'border border-line bg-white text-danger hover:border-danger hover:bg-red-50',
}
export function Btn({ variant = 'primary', size = 'md', className = '', ...p }) {
  const sz = size === 'sm' ? 'h-9 px-3 text-[13px]' : size === 'lg' ? 'h-12 px-6 text-[15px]' : 'h-10 px-4 text-sm'
  return <button type="button" {...p} className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:border-line disabled:bg-[#f1f1f2] disabled:text-[#8b8b93] ${sz} ${VARIANT[variant]} ${className}`} />
}
export const Card = ({ as: T = 'section', className = '', ...p }) => <T {...p} className={`rounded-[14px] border border-line bg-white shadow-card ${className}`} />

export const PageHead = ({ title, sub, children }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div><h1 className="text-[26px]">{title}</h1>{sub && <p className="mt-1 max-w-[70ch] text-muted">{sub}</p>}</div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
)
/** Main column plus the 25-30% contextual panel. */
/** `late` keeps wide tables full width on laptops and moves the panel above them. */
export const Split = ({ aside, children, late }) => (
  <div className={`grid items-start gap-6 ${late ? 'min-[1400px]:grid-cols-[minmax(0,1fr)_minmax(290px,25%)]' : 'xl:grid-cols-[minmax(0,1fr)_minmax(300px,27%)]'}`}>
    <div className="min-w-0 space-y-6">{children}</div>
    <aside className={`grid min-w-0 gap-4 md:grid-cols-2 ${late ? 'max-[1399px]:order-first min-[1400px]:!grid-cols-1' : 'xl:grid-cols-1'}`}>{aside}</aside>
  </div>
)
export const Kpi = ({ icon: I, label, value, note, tone }) => (
  <Card as="div" className="flex items-start gap-3 p-4">
    {I && <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-tint text-brand-dark"><I size={19} /></span>}
    <div className="min-w-0"><p className="text-[13px] text-muted">{label}</p><p className={`text-[22px] leading-tight font-bold ${tone ?? ''}`}>{value}</p>{note && <p className="mt-0.5 text-xs text-muted">{note}</p>}</div>
  </Card>
)
export const Kpis = ({ children }) => <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>

const TONE = {
  green: 'bg-green-50 text-green-800', amber: 'bg-amber-50 text-amber-800', red: 'bg-red-50 text-red-700',
  orange: 'bg-tint text-brand-ink', grey: 'bg-zinc-100 text-zinc-700', blue: 'bg-blue-50 text-blue-800',
}
export const Tag = ({ tone = 'grey', children }) => <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${TONE[tone]}`}>{children}</span>

export function mealTag(s, m) {
  if (m.status === 'skipped') return ['Skipped', 'grey']
  if (m.status === 'hold') return ['On hold', 'red']
  if (m.date < s.today) return ['Collected', 'green']
  if (m.date === s.today) { const st = stageAt(m.slot, s.now); if (st >= 0) return [STAGES[st].title, st === 5 ? 'green' : 'blue'] }
  return m.status === 'swapped' ? ['Swapped', 'orange'] : ['Scheduled', 'green']
}
export const MealTag = ({ s, m }) => { const [t, tone] = mealTag(s, m); return <Tag tone={tone}>{t}</Tag> }

const DIET = { veg: [Leaf, 'Vegetarian', 'text-success'], egg: [Egg, 'Contains egg', 'text-warning'], nonveg: [Drumstick, 'Non-vegetarian', 'text-danger'] }
export const Diet = ({ d }) => { const [I, t, c] = DIET[d]; return <span className={`inline-flex items-center gap-1 text-xs font-semibold ${c}`}><I size={13} />{t}</span> }
export const Rating = ({ v }) => <span className="inline-flex items-center gap-1 text-[13px] font-semibold"><Star size={13} className="fill-brand text-brand" />{v.toFixed(1)}</span>

/** Disabled controls stay explained: hover or focus shows why. */
export function LockTip({ text, children }) {
  const id = useId()
  if (!text) return children
  return (
    <span className="group relative inline-flex" tabIndex={0} aria-describedby={id}>
      {children}
      <span id={id} role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-60 -translate-x-1/2 rounded-lg bg-ink px-3 py-2 text-xs leading-snug font-medium text-white opacity-0 shadow-pop transition-opacity group-hover:opacity-100 group-focus:opacity-100">{text}</span>
    </span>
  )
}
export const Banner = ({ tone = 'amber', icon: I = Lock, children, action }) => (
  <div className={`flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 text-sm ${TONE[tone]}`}><I size={17} className="shrink-0" /><p className="min-w-0 flex-1 basis-60">{children}</p>{action}</div>
)

export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const el = ref.current
    if (!el.open) el.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = ''; el.close() }
  }, [])
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); close.current() }} onMouseDown={(e) => e.target === ref.current && close.current()}
      className={`m-auto max-h-[90vh] w-[calc(100vw-32px)] rounded-2xl bg-white p-0 text-ink shadow-pop backdrop:bg-ink/45 open:animate-pop ${wide ? 'max-w-3xl' : 'max-w-md'}`}>
      <div className="p-6">
        <div className="mb-4 flex items-start justify-between gap-4"><h2 className="text-lg">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-m-1.5 rounded-lg p-1.5 text-muted hover:bg-tint hover:text-ink"><X size={18} /></button></div>
        {children}
      </div>
    </dialog>
  )
}
export const Tabs = ({ value, onChange, options, label }) => (
  <div role="tablist" aria-label={label} className="inline-flex rounded-[10px] border border-line bg-white p-1">
    {options.map(([v, t]) => <button key={v} type="button" role="tab" aria-selected={v === value} onClick={() => onChange(v)}
      className={`h-8 rounded-[7px] px-4 text-sm font-semibold transition-colors ${v === value ? 'bg-brand text-white' : 'text-muted hover:text-ink'}`}>{t}</button>)}
  </div>
)
export const Field = ({ label, children, hint }) => <label className="block"><span className="mb-1.5 block text-[13px] font-semibold">{label}</span>{children}{hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}</label>
export const inputCls = 'h-10 w-full rounded-[10px] border border-line bg-white px-3 text-sm focus:border-brand'
export const Row = ({ k, children }) => <div className="flex items-start justify-between gap-4 py-2 text-sm"><dt className="shrink-0 text-muted">{k}</dt><dd className="min-w-0 text-right font-semibold text-balance">{children}</dd></div>
export const Table = ({ head, children, right = [], wrap }) => (
  <div className="relative overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-line text-left text-[13px] text-muted">{head.map((h, i) => <th key={h || i} className={`px-3 py-3 font-semibold first:pl-4 last:pr-4 ${wrap ? '' : 'whitespace-nowrap'} ${right.includes(i) ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
    <tbody className="divide-y divide-line [&_td]:px-3 [&_td]:py-3 [&_td:first-child]:pl-4 [&_td:last-child]:pr-4">{children}</tbody></table></div>
)
export function Switch({ on, onChange, label }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${on ? 'bg-brand' : 'bg-zinc-300'}`}><span className={`absolute top-1 left-1 size-4 rounded-full bg-white transition-transform ${on ? 'translate-x-4' : ''}`} /></button>
}
