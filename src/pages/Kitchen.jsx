import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Eye, Leaf, Lock, Moon, PackageCheck, RotateCcw, ShieldCheck, Sun } from 'lucide-react'
import { useStore } from '../state/store.jsx'
import { BASE_ORDERS, KITCHENS, PLANS, TIERS, kitchenById, resolveDish } from '../data/catalog.js'
import { CUTOFF, DELIVERY, SLOT_LABEL, STAGES, fmtLong, fmtTime, inr, stageAt } from '../lib/time.js'
import Photo from '../components/Photo.jsx'
import { TopBar } from '../components/Shell.jsx'
import { Btn, Card, Diet, Field, Kpi, Kpis, PageHead, Rating, Table, Tabs, Tag, inputCls } from '../components/ui.jsx'
import { DayRail } from '../components/domain.jsx'
import { batchId } from './Dashboard.jsx'

const NEXT = ['Start preparing', 'Pack in Insulated Crates', 'Dispatch to Hostel Gate']
const label = (st) => (st < 0 ? 'Orders open' : ['Locked', 'Preparing', 'Packed in Insulated Crates', 'Dispatched to Hostel Gate', 'At campus gate', 'Collected'][st])

function Editor({ dish }) {
  const { state, dispatch, toast } = useStore()
  const [name, setName] = useState(dish.name)
  const [items, setItems] = useState(dish.items.join('\n'))
  const list = items.split('\n').map((x) => x.trim()).filter(Boolean)
  const ok = name.trim() && list.length > 0
  const dirty = name !== dish.name || items !== dish.items.join('\n')
  const mine = state.meals.some((m) => m.date === state.today && `${m.slot}-${m.kitchen}-${m.tier}` === dish.id)
  return (
    <div className="grid gap-6 p-6 lg:grid-cols-2">
      <form onSubmit={(e) => { e.preventDefault(); dispatch({ type: 'EDIT_DISH', id: dish.id, patch: { name: name.trim(), items: list } }); toast('Menu published. Students see it now.') }} className="space-y-4">
        <Field label="Dish name"><input className={inputCls} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Portions" hint="One item per line, with grams"><textarea rows={6} className={`${inputCls} !h-auto py-2`} value={items} onChange={(e) => setItems(e.target.value)} /></Field>
        <div className="flex flex-wrap gap-2"><Btn type="submit" disabled={!ok || !dirty}>Publish to students</Btn>{state.menuEdits[dish.id] && <Btn variant="outline" onClick={() => { dispatch({ type: 'CLEAR_EDIT', id: dish.id }); toast('Original dish restored.') }}><RotateCcw size={15} />Undo edits</Btn>}</div>
      </form>
      <div><p className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-muted"><Eye size={15} />Student Portal preview</p>
        <div className="overflow-hidden rounded-[14px] border border-line"><Photo k={dish.photo} alt="" className="h-40" /><div className="p-4"><div className="flex items-center justify-between"><Diet d={dish.diet} /><Tag>{PLANS[dish.tier].name}</Tag></div><p className="mt-1.5 text-lg font-bold break-words">{name || 'Dish name'}</p><p className="mt-1 text-[13px] break-words">{list.join(', ') || 'Add at least one portion'}</p><p className="mt-3 text-xl font-extrabold">{inr(dish.price)}</p></div></div>
        {mine && <p className="mt-2 text-[13px] text-muted">{state.profile.name} is booked on this meal, so it also shows on their dashboard.</p>}</div>
    </div>
  )
}

export default function Kitchen() {
  const { state: s, advance } = useStore()
  const [q, setQ] = useSearchParams()
  const k = kitchenById(q.get('k'))
  const [slot, setSlot] = useState('lunch')
  const [tier, setTier] = useState('standard')
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const count = (sl, t) => BASE_ORDERS[k.id][sl][t] + s.meals.filter((m) => m.date === s.today && m.slot === sl && m.kitchen === k.id && m.tier === t && !['skipped', 'hold'].includes(m.status)).length
  const total = (sl) => TIERS.reduce((a, t) => a + count(sl, t), 0)
  const locked = ['lunch', 'dinner'].filter((x) => s.now >= CUTOFF[x])
  const id = `${slot}-${k.id}-${tier}`
  const dish = resolveDish(id, s.dayIndex, s.menuEdits)
  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-[1440px] p-4 lg:p-8">
        <PageHead title="Kitchen Partner Console" sub={`${fmtLong(s.today)}. Cook exact numbers once each cut-off locks.`}>
          <select aria-label="Partner kitchen" className={`${inputCls} !w-72 font-semibold`} value={k.id} onChange={(e) => setQ({ k: e.target.value }, { replace: true })}>{KITCHENS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          <span className="flex h-10 items-center gap-2 rounded-[10px] bg-green-50 px-3 text-sm font-semibold text-green-800"><ShieldCheck size={16} />Hygiene Audit Score {k.rating} ★</span>
        </PageHead>
        <div className="space-y-6">
          <Kpis><Kpi icon={Sun} label="Total Lunch Orders" value={total('lunch')} note={locked.includes('lunch') ? 'Locked' : `Open until ${fmtTime(CUTOFF.lunch)}`} /><Kpi icon={Moon} label="Total Dinner Orders" value={total('dinner')} note={locked.includes('dinner') ? 'Locked' : `Open until ${fmtTime(CUTOFF.dinner)}`} />
            <Kpi icon={Lock} label="Confirmed Meal Count" value={locked.reduce((a, x) => a + total(x), 0)} note={locked.length ? `${locked.map((x) => SLOT_LABEL[x]).join(' + ')} locked` : 'Nothing locked yet'} /><Kpi icon={Leaf} label="Waste Saved vs. On-Demand" value="~18%" note="Illustrative pilot estimate" tone="text-success" /></Kpis>
          <DayRail />
          <Card>
            <div className="border-b border-line p-5"><h2 className="text-lg">Orders and batches</h2><p className="text-sm text-muted">Counts include live student skips and swaps until cut-off.</p></div>
            <Table head={['Batch', 'Gate time', ...TIERS.map((t) => PLANS[t].name), 'Total', 'Status', 'Action']} right={[2, 3, 4, 5]}>
              {['lunch', 'dinner'].map((sl) => { const st = stageAt(sl, s.now); return (
                <tr key={sl}><td className="whitespace-nowrap"><b>{SLOT_LABEL[sl]}</b><span className="block text-xs text-muted">{batchId(s, sl)}</span></td><td className="whitespace-nowrap">{fmtTime(DELIVERY[sl])}</td>{TIERS.map((t) => <td key={t} className="text-right text-base font-semibold">{count(sl, t)}</td>)}<td className="text-right text-base font-extrabold">{total(sl)}</td>
                  <td><Tag tone={st < 0 ? 'orange' : st >= 3 ? 'green' : 'blue'}>{label(st)}</Tag></td>
                  <td>{st < 0 ? <Btn size="sm" variant="outline" disabled={!s.demoMode} onClick={() => advance(sl)}><Lock size={14} />Jump to {fmtTime(CUTOFF[sl])} lock</Btn> : st < 3 ? <Btn size="sm" disabled={!s.demoMode} onClick={() => advance(sl)}><PackageCheck size={15} />{NEXT[st]}</Btn> : <span className="text-[13px] text-muted">{st < 5 ? `${STAGES[st].note}` : 'Batch complete'}</span>}</td></tr>) })}
            </Table>
            <p className="border-t border-line px-5 py-3 text-[13px] text-muted">In this demo, moving a batch forward also moves the demo clock, so the student's tracking page follows.</p>
          </Card>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5"><div><h2 className="text-lg">Daily menu editor</h2><p className="flex items-center gap-2 text-sm text-muted">{k.name}<Rating v={k.rating} /></p></div><div className="flex flex-wrap gap-2"><Tabs label="Meal" value={slot} onChange={setSlot} options={[['lunch', 'Lunch'], ['dinner', 'Dinner']]} /><Tabs label="Tier" value={tier} onChange={setTier} options={TIERS.map((t) => [t, PLANS[t].name])} /></div></div>
            <Editor key={`${id}-${s.dayIndex}-${JSON.stringify(s.menuEdits[id] ?? 0)}`} dish={dish} />
          </Card>
        </div>
      </main>
    </>
  )
}
