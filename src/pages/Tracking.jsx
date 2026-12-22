import { Link, useSearchParams } from 'react-router-dom'
import { Bike, Check, CookingPot, DoorOpen, Hand, MapPin, PackageCheck, Lock } from 'lucide-react'
import { useStore } from '../state/store.jsx'
import { PLANS, kitchenById } from '../data/catalog.js'
import { CUTOFF, DELIVERY, SLOT_LABEL, STAGES, STAGE_TIMES, fmtTime, stageAt } from '../lib/time.js'
import Photo from '../components/Photo.jsx'
import { Banner, Btn, Card, PageHead, Rating, Row, Split, Tabs, Tag } from '../components/ui.jsx'
import { batchId } from './Dashboard.jsx'

const ICONS = [Lock, CookingPot, PackageCheck, Bike, DoorOpen, Hand]

export default function Tracking() {
  const { state: s, dish, advance, lunch, dinner } = useStore()
  const [q, setQ] = useSearchParams()
  const slot = q.get('slot') ?? (stageAt('lunch', s.now) === 5 ? 'dinner' : 'lunch')
  const meal = slot === 'dinner' ? dinner : lunch
  const live = meal && !['skipped', 'hold'].includes(meal.status)
  const st = stageAt(slot, s.now)
  const d = meal && dish(meal)
  return (
    <>
      <PageHead title="Order Tracking" sub="One batch, one rider, one drop point. Every tiffin moves together.">
        <Tabs label="Meal" value={slot} onChange={(v) => setQ({ slot: v }, { replace: true })} options={[['lunch', 'Lunch'], ['dinner', 'Dinner']]} />
      </PageHead>
      {!live ? <Card className="p-12 text-center"><p className="text-lg font-semibold">{meal?.status === 'skipped' ? `You skipped ${slot} today` : meal ? `${SLOT_LABEL[slot]} is on hold` : `No ${slot} booked today`}</p><p className="mt-1 mb-4 text-muted">There is no tiffin to track in this batch.</p><Link to="/skip-swap" className="font-semibold text-brand-ink underline">Manage today's meals</Link></Card> : (
        <div className="space-y-6">
          <Card className="p-6">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <div><h2 className="text-xl">{st < 0 ? 'Waiting for cut-off' : STAGES[st].title}</h2><p className="text-sm text-muted">{st < 0 ? `This meal locks at ${fmtTime(CUTOFF[slot])}. You can still skip or swap it.` : st === 5 ? 'Enjoy your meal. Return the box by tomorrow.' : `${batchId(s, slot)}, expected at the gate by ${fmtTime(DELIVERY[slot])}.`}</p></div>
              {st < 5 && <Btn disabled={!s.demoMode} title={s.demoMode ? undefined : 'Turn on Demo Mode to use this'} onClick={() => advance(slot)}>Advance Demo Status →</Btn>}
            </div>
            <ol className="grid gap-5 md:grid-cols-6 md:gap-0">{STAGES.map((x, i) => { const I = ICONS[i], done = i < st || st === 5, now = i === st && st < 5; return (
              <li key={x.title} aria-current={now ? 'step' : undefined} className="relative flex gap-4 md:flex-col md:items-center md:gap-3 md:text-center">
                {i > 0 && <span className={`absolute top-6 right-1/2 -z-0 h-1 w-full max-md:hidden ${i <= st ? 'bg-brand' : 'bg-zinc-200'}`} />}
                <span className={`relative z-10 grid size-12 shrink-0 place-items-center rounded-full border-4 border-white ${done ? 'bg-brand text-white' : now ? 'bg-brand text-white outline-3 outline-brand/30' : 'bg-zinc-100 text-zinc-400'}`}>{done ? <Check size={20} strokeWidth={3} /> : <I size={19} />}</span>
                <span className="md:px-2"><b className={`block text-sm leading-tight ${i > st ? 'text-muted' : ''}`}>{x.title}</b><span className="text-xs text-muted">{x.note}, {fmtTime(STAGE_TIMES[slot][i])}</span></span></li>) })}</ol>
          </Card>
          <Split aside={<>
            <Card className="p-5"><h2 className="mb-1 text-base">Delivery</h2><dl className="divide-y divide-line"><Row k="Batch number">{batchId(s, slot)}</Row><Row k="Delivery time">{fmtTime(DELIVERY[slot])}</Row><Row k="Drop zone">{s.profile.zone}</Row><Row k="Tiffins in crate">30</Row></dl></Card>
            <Card className="p-5"><h2 className="text-base">At the gate</h2><p className="mt-2 flex gap-2 text-sm text-muted"><MapPin size={16} className="mt-1 shrink-0 text-brand-dark" />Show your Rewards ID, collect the box with your name and hand over yesterday's empty tiffin.</p><Link to="/tiffin-return" className="mt-3 inline-block text-sm font-semibold text-brand-ink hover:underline">Return a tiffin</Link></Card>
          </>}>
            {st < 0 && <Banner tone="orange" action={<Link to="/skip-swap" className="font-semibold underline">Skip or swap</Link>}>Cut-off is {fmtTime(CUTOFF[slot])}. Advancing the demo locks this meal.</Banner>}
            <Card className="grid overflow-hidden sm:grid-cols-[240px_minmax(0,1fr)]"><Photo k={d.photo} alt={d.name} className="min-h-52" /><div className="p-6"><div className="flex flex-wrap items-center gap-2"><Tag tone="orange">{PLANS[meal.tier].name}</Tag></div><h2 className="mt-2 text-xl">{d.name}</h2><ul className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">{d.items.map((x) => <li key={x}>{x}</li>)}</ul></div></Card>
            <Card className="flex flex-wrap items-center gap-4 p-5"><Photo k={kitchenById(meal.kitchen).photo} alt="" w={200} className="size-16 rounded-xl" /><div className="min-w-0 flex-1 basis-52"><h2 className="text-base">{kitchenById(meal.kitchen).name}</h2><p className="text-sm text-muted">{kitchenById(meal.kitchen).type}, {kitchenById(meal.kitchen).area}. Audited {kitchenById(meal.kitchen).audited}.</p></div><Rating v={kitchenById(meal.kitchen).rating} /></Card>
          </Split>
        </div>
      )}
    </>
  )
}
