import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, ShieldCheck } from 'lucide-react'
import { useStore } from '../state/store.jsx'
import { KITCHENS, PLANS, kitchenById } from '../data/catalog.js'
import { fmtDate, fmtDay, inr, nextServing } from '../lib/time.js'
import Photo from '../components/Photo.jsx'
import { Btn, Card, Modal, PageHead, Rating, Row, Split, Tag } from '../components/ui.jsx'

const DAYS = 26 // serving days in a typical month, Sundays off
const SCHED = [['lunch', 'Lunch Only', 1], ['dinner', 'Dinner Only', 1], ['both', 'Lunch + Dinner', 2]]

export default function Subscription() {
  const { state: s, dispatch, toast, balance } = useStore()
  const [q] = useSearchParams()
  const [f, setF] = useState(() => ({ tier: PLANS[q.get('plan')] ? q.get('plan') : s.sub.tier, kitchen: s.sub.kitchen, schedule: s.sub.schedule }))
  const [skips, setSkips] = useState(6)
  const [ask, setAsk] = useState(null)
  const meals = DAYS * SCHED.find((x) => x[0] === f.schedule)[2]
  const skip = Math.min(skips, meals)
  const price = PLANS[f.tier].price
  const same = s.sub.active && ['tier', 'kitchen', 'schedule'].every((k) => f[k] === s.sub[k])
  const start = nextServing(s.today)
  const save = () => { dispatch({ type: 'SUBSCRIBE', sub: f }); setAsk(null); toast(`${PLANS[f.tier].name} plan saved. It starts ${fmtDay(start)}.`) }
  const pause = () => { dispatch({ type: 'PAUSE' }); setAsk(null); toast('Subscription paused. Nothing is booked after today.') }
  return (
    <>
      <PageHead title="My Subscription" sub="Change your tier, kitchen or schedule any time. Changes start with the next 8:00 AM drop.">
        <Tag tone={s.sub.active ? 'green' : 'grey'}>{s.sub.active ? `Active since ${fmtDate(s.sub.since)}` : 'Paused'}</Tag>
        {s.sub.active && <Btn variant="outline" onClick={() => setAsk('pause')}>Pause subscription</Btn>}
      </PageHead>
      <Split aside={
        <Card className="p-6 md:col-span-2 xl:sticky xl:top-22 xl:col-span-1">
          <h2 className="text-base">Estimated monthly cost</h2>
          <p className="mt-3 text-[38px] leading-none font-extrabold tracking-tight">{inr((meals - skip) * price)}</p>
          <p className="mt-2 text-sm text-muted">{meals - skip} meals at {inr(price)} each</p>
          <label className="mt-5 block text-sm"><span className="flex justify-between font-semibold"><span>Meals you expect to skip</span><span>{skip}</span></span><input type="range" min="0" max="20" value={skip} onChange={(e) => setSkips(+e.target.value)} className="range mt-3 w-full" style={{ '--p': `${(skip / 20) * 100}%` }} /></label>
          <dl className="mt-3 divide-y divide-line border-t border-line"><Row k="All meals">{inr(meals * price)}</Row><Row k="Skip savings"><span className="text-success">-{inr(skip * price)}</span></Row><Row k="Refundable deposit">{inr(2500)}</Row></dl>
          <p className="mt-2 text-xs text-muted">Based on {DAYS} serving days. The ₹2,500 deposit sits in your khata, pays for meals, and any unused part is refundable. You hold {inr(balance)} now.</p>
          <Btn className="mt-5 w-full" size="lg" disabled={same} onClick={() => setAsk('save')}>{same ? 'This is your current plan' : s.sub.active ? 'Update Subscription' : 'Activate Subscription'}</Btn>
        </Card>}>
        <section><h2 className="mb-3 text-lg">Plan tier</h2>
          <div className="grid gap-4 md:grid-cols-3" role="radiogroup" aria-label="Plan tier">{Object.values(PLANS).map((p) => { const a = f.tier === p.id; return (
            <button key={p.id} type="button" role="radio" aria-checked={a} onClick={() => setF({ ...f, tier: p.id })} className={`flex flex-col rounded-[14px] border bg-white p-5 text-left transition-colors ${a ? 'border-brand ring-1 ring-brand' : 'border-line hover:border-brand'}`}>
              <span className="flex min-h-6 items-center justify-between gap-2"><span className="font-bold">{p.name}</span>{p.id === 'standard' && <Tag tone="orange">Most Popular</Tag>}</span>
              <span className="mt-1"><b className="text-3xl font-extrabold tracking-tight">{inr(p.price)}</b><span className="text-muted">/meal</span></span><span className="mt-1 text-sm text-muted">{p.line}</span>
              <span className="mt-4 space-y-1.5 text-sm">{p.items.map((x) => <span key={x} className="flex gap-2"><Check size={15} className="mt-1 shrink-0 text-success" />{x}</span>)}</span></button>) })}</div></section>
        <section><h2 className="mb-3 text-lg">Partner kitchen</h2>
          <div className="space-y-3" role="radiogroup" aria-label="Partner kitchen">{KITCHENS.map((k) => { const a = f.kitchen === k.id; return (
            <button key={k.id} type="button" role="radio" aria-checked={a} onClick={() => setF({ ...f, kitchen: k.id })} className={`flex w-full flex-wrap items-center gap-4 rounded-[14px] border bg-white p-3 text-left ${a ? 'border-brand ring-1 ring-brand' : 'border-line hover:border-brand'}`}>
              <Photo k={k.photo} alt="" w={240} className="h-16 w-24 rounded-lg" /><span className="min-w-0 flex-1 basis-48"><b className="block">{k.name}</b><span className="text-[13px] text-muted">{k.type}, {k.area}. {k.speciality}.</span></span><Rating v={k.rating} /><Tag tone="green"><ShieldCheck size={13} />Hygiene audit {k.audit}/100</Tag></button>) })}</div></section>
        <section><h2 className="mb-3 text-lg">Meal schedule</h2>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Meal schedule">{SCHED.map(([v, t, n]) => <button key={v} type="button" role="radio" aria-checked={f.schedule === v} onClick={() => setF({ ...f, schedule: v })} className={`rounded-[14px] border bg-white p-4 text-left ${f.schedule === v ? 'border-brand ring-1 ring-brand' : 'border-line hover:border-brand'}`}><b className="block">{t}</b><span className="text-[13px] text-muted">{n * DAYS} meals a month</span></button>)}</div></section>
      </Split>
      {ask && <Modal title={ask === 'save' ? 'Confirm your plan' : 'Pause subscription?'} onClose={() => setAsk(null)}>
        {ask === 'save' ? <dl className="mb-5 divide-y divide-line"><Row k="Plan">{PLANS[f.tier].name}, {inr(price)}/meal</Row><Row k="Kitchen">{kitchenById(f.kitchen).name}</Row><Row k="Schedule">{SCHED.find((x) => x[0] === f.schedule)[1]}</Row><Row k="Starts">{fmtDay(start)}, 8:00 AM</Row></dl>
          : <p className="mb-5 text-muted">Today's meals still arrive. Nothing is booked or charged from {fmtDay(start)} until you activate again.</p>}
        <div className="flex justify-end gap-2"><Btn variant="outline" onClick={() => setAsk(null)}>Cancel</Btn>{ask === 'save' ? <Btn onClick={save}>{s.sub.active ? 'Update Subscription' : 'Activate Subscription'}</Btn> : <Btn variant="danger" onClick={pause}>Pause subscription</Btn>}</div>
      </Modal>}
    </>
  )
}
