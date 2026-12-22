import { Link } from 'react-router-dom'
import { CalendarCheck, MapPin, Truck, UtensilsCrossed, Wallet } from 'lucide-react'
import { useStore } from '../state/store.jsx'
import { isOpen, mealsThisMonth } from '../state/reducer.js'
import { PLANS, kitchenById } from '../data/catalog.js'
import { DELIVERY, SLOT_LABEL, fmtDay, fmtLong, fmtTime, inr, nextServing, stageAt } from '../lib/time.js'
import Photo from '../components/Photo.jsx'
import { Card, Diet, Kpi, Kpis, MealTag, PageHead, Rating, Row, Split, Switch, Tag } from '../components/ui.jsx'
import { CutoffCard, DayRail, MealActions, lockText } from '../components/domain.jsx'

export const batchId = (s, slot) => `BATCH-BLR-${104 + s.dayIndex * 2 + (slot === 'dinner' ? 1 : 0)}`

function MealCard({ slot, meal }) {
  const { state, dish } = useStore()
  if (!meal) return <Card className="flex flex-wrap items-center justify-between gap-4 p-6"><div><h2 className="text-lg">No {slot} booked today</h2><p className="text-muted">Your plan doesn't include {slot}. You can still add a meal before cut-off.</p></div><Link to={`/menu?slot=${slot}`} className="font-semibold text-brand-ink underline">See the {slot} menu</Link></Card>
  const d = dish(meal)
  const off = ['skipped', 'hold'].includes(meal.status)
  return (
    <Card className="grid overflow-hidden md:grid-cols-[42%_minmax(0,1fr)]">
      <Photo k={d.photo} alt={d.name} w={900} className={`min-h-56 max-md:h-56 ${off ? 'opacity-45 grayscale' : ''}`} />
      <div className="flex flex-col p-6">
        <div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-muted">Today's {SLOT_LABEL[slot]}, {fmtTime(DELIVERY[slot])}</p><MealTag s={state} m={meal} /></div>
        <h2 className="mt-2 text-[22px]">{d.name}</h2>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">{kitchenById(meal.kitchen).name}<Rating v={d.rating} /><Diet d={d.diet} /></p>
        <p className="mt-3 text-sm">{d.items.join(', ')}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5"><p className="text-2xl font-extrabold">{inr(meal.price)}</p><MealActions meal={meal} /></div>
        {!isOpen(state, meal) && !off && <p className="mt-3 text-[13px] text-muted">{lockText(slot)}</p>}
        {meal.status === 'hold' && <p className="mt-3 text-[13px] text-danger">On hold because your khata was below {inr(meal.price)}. Add balance, then restore.</p>}
      </div>
    </Card>
  )
}

export default function Dashboard() {
  const { state: s, balance, lunch, dinner, dispatch, toast } = useStore()
  const live = (m) => m && !['skipped', 'hold'].includes(m.status)
  const slot = live(lunch) && stageAt('lunch', s.now) < 5 ? 'lunch' : live(dinner) && stageAt('dinner', s.now) < 5 ? 'dinner' : null
  const greet = s.now < 720 ? 'Good Morning' : s.now < 1020 ? 'Good Afternoon' : 'Good Evening'
  const setDemo = (v) => { dispatch({ type: 'SET', patch: { demoMode: v } }); toast(v ? 'Demo Mode on. You control the clock.' : "Demo Mode off. Cut-offs follow your device's time.") }
  return (
    <>
      <PageHead title={`${greet}, ${s.profile.name}!`} sub={`Here's what's happening with your meals today, ${fmtLong(s.today)}.`}>
        <div className="flex h-10 items-center gap-3 rounded-[10px] border border-line bg-white px-3 text-sm font-semibold">Demo Mode<Switch on={s.demoMode} onChange={setDemo} label="Demo Mode" /></div>
      </PageHead>
      <div className="space-y-6">
        <Kpis>
          <Kpi icon={Wallet} label="Wallet Balance" value={inr(balance)} note="Simulated khata" />
          <Kpi icon={UtensilsCrossed} label="Meals This Month" value={mealsThisMonth(s)} note="Collected so far" />
          <Kpi icon={CalendarCheck} label="Active Subscription" value={s.sub.active ? PLANS[s.sub.tier].name : 'Paused'} note={`${inr(PLANS[s.sub.tier].price)}/meal`} />
          <Kpi icon={Truck} label="Next Delivery" value={slot ? fmtTime(DELIVERY[slot]) : s.sub.active ? 'Tomorrow' : 'None'} note={slot ? `${SLOT_LABEL[slot]} batch` : s.sub.active ? fmtDay(nextServing(s.today)) : 'Subscription paused'} />
        </Kpis>
        <DayRail />
        <Split aside={<>
          <CutoffCard />
          <Card className="p-5"><h2 className="mb-1 text-base">Subscription summary</h2><dl className="divide-y divide-line"><Row k="Plan">{PLANS[s.sub.tier].name}, {inr(PLANS[s.sub.tier].price)}/meal</Row><Row k="Kitchen">{kitchenById(s.sub.kitchen).name}</Row><Row k="Schedule">{{ both: 'Lunch + Dinner', lunch: 'Lunch Only', dinner: 'Dinner Only' }[s.sub.schedule]}</Row><Row k="Status"><Tag tone={s.sub.active ? 'green' : 'grey'}>{s.sub.active ? 'Active' : 'Paused'}</Tag></Row></dl><Link to="/subscription" className="mt-3 inline-block text-sm font-semibold text-brand-ink hover:underline">Manage subscription</Link></Card>
          <Card className="p-5"><h2 className="mb-1 text-base">Upcoming batch drop</h2>
            {slot ? <><dl className="divide-y divide-line"><Row k="Window">{fmtTime(DELIVERY[slot])} {slot}</Row><Row k="Drop zone"><span className="inline-flex items-start gap-1"><MapPin size={14} className="mt-1 shrink-0 text-brand-dark" />{s.profile.zone}</span></Row><Row k="Batch ID">{batchId(s, slot)}</Row></dl><Link to={`/tracking?slot=${slot}`} className="mt-3 inline-block text-sm font-semibold text-brand-ink hover:underline">Track this batch</Link></>
              : <p className="mt-2 text-sm text-muted">Nothing left to deliver today.</p>}</Card>
        </>}>
          <MealCard slot="lunch" meal={lunch} />
          <MealCard slot="dinner" meal={dinner} />
        </Split>
      </div>
    </>
  )
}
