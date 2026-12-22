import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarX } from 'lucide-react'
import { useStore } from '../state/store.jsx'
import { isOpen, totals } from '../state/reducer.js'
import { kitchenById } from '../data/catalog.js'
import { CUTOFF, fmtDay, fmtTime, inr } from '../lib/time.js'
import { Banner, Card, Kpi, Kpis, MealTag, PageHead, Split, Table, Tabs } from '../components/ui.jsx'
import { ClockControls, CutoffCard, DayRail, MealActions, MealLine, lockText } from '../components/domain.jsx'

export default function SkipSwap() {
  const { state: s, balance } = useStore()
  const [tab, setTab] = useState('upcoming')
  const upcoming = s.meals.filter((m) => m.date >= s.today)
  const past = s.meals.filter((m) => m.date < s.today).reverse()
  const month = s.meals.filter((m) => m.date.slice(0, 7) === s.today.slice(0, 7) && m.date <= s.today)
  const skipped = month.filter((m) => m.status === 'skipped')
  const locked = ['lunch', 'dinner'].filter((x) => s.now >= CUTOFF[x])
  const rows = tab === 'upcoming' ? upcoming : past
  return (
    <>
      <PageHead title="Skip / Swap Meals" sub="Before 12:00 PM for lunch and 5:00 PM for dinner, skipping costs ₹0 and swapping takes one click." />
      <div className="space-y-6">
        <DayRail />
        <Kpis>
          <Kpi label="Khata balance" value={inr(balance)} note="Updates with every skip" /><Kpi label="Meals skipped this month" value={skipped.length} note={`${month.length ? Math.round((skipped.length / month.length) * 100) : 0}% of ${month.length} bookings`} />
          <Kpi label="Kept by skipping" value={inr(skipped.reduce((a, m) => a + m.price, 0))} note="No penalty charged" tone="text-success" /><Kpi label="Net spent" value={inr(totals(s).spent)} note="After skip credits" />
        </Kpis>
        {locked.length > 0 && <Banner>{locked.map(lockText).join(' ')} Later days are still open.</Banner>}
        <Split late aside={<><Card className="p-5"><h2 className="text-base">Demo clock</h2><p className="mb-3 text-[13px] text-muted">It is {fmtTime(s.now)}. Try a time on each side of a cut-off.</p><ClockControls /></Card><CutoffCard /></>}>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4"><h2 className="text-lg">{tab === 'upcoming' ? 'Upcoming meals' : 'Past meals'}</h2><Tabs label="Meals" value={tab} onChange={setTab} options={[['upcoming', 'Upcoming'], ['past', 'Past']]} /></div>
            {rows.length === 0 ? <div className="grid place-items-center gap-2 p-12 text-center"><CalendarX className="text-muted" /><p className="font-semibold">Nothing booked</p><Link to="/subscription" className="text-sm font-semibold text-brand-ink underline">Activate your subscription</Link></div> :
              <Table head={['Date', 'Meal', 'Kitchen', 'Price', 'Cut-Off', 'Status', ...(tab === 'upcoming' ? ['Action'] : [])]}>
                {rows.map((m) => <tr key={m.id} className={m.date === s.today ? 'bg-canvas' : ''}>
                  <td className="whitespace-nowrap"><b>{m.date === s.today ? 'Today' : fmtDay(m.date)}</b></td><td><MealLine meal={m} /></td><td className="min-w-32">{kitchenById(m.kitchen).name}</td><td className="font-semibold">{inr(m.price)}</td>
                  <td className={`whitespace-nowrap ${isOpen(s, m) ? '' : 'text-muted'}`}>{fmtTime(CUTOFF[m.slot])}</td><td><MealTag s={s} m={m} /></td>{tab === 'upcoming' && <td><MealActions meal={m} size="sm" short /></td>}</tr>)}
              </Table>}
          </Card>
        </Split>
      </div>
    </>
  )
}
