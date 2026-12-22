import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Dumbbell, IndianRupee, Leaf, SearchX } from 'lucide-react'
import { useStore } from '../state/store.jsx'
import { isOpen } from '../state/reducer.js'
import { DISHES, PLANS, kitchenById, resolveDish } from '../data/catalog.js'
import { CUTOFF, DELIVERY, SLOT_LABEL, fmtLong, fmtTime, inr } from '../lib/time.js'
import Photo from '../components/Photo.jsx'
import { Banner, Btn, Card, Diet, LockTip, MealTag, PageHead, Rating, Tabs, Tag } from '../components/ui.jsx'
import { lockText } from '../components/domain.jsx'

const FILTERS = [['veg', 'Vegetarian', Leaf, (d) => d.diet === 'veg'], ['protein', 'High Protein', Dumbbell, (d) => d.tier === 'protein'], ['budget', 'Budget Friendly', IndianRupee, (d) => d.price <= 85]]

export default function Menu() {
  const { state: s, swap, skip, restore, lunch, dinner } = useStore()
  const [q, setQ] = useSearchParams()
  const slot = q.get('slot') === 'dinner' ? 'dinner' : 'lunch'
  const [on, setOn] = useState([])
  const meal = slot === 'lunch' ? lunch : dinner
  const open = isOpen(s, { date: s.today, slot })
  const isMine = (d) => meal && d.kitchen === meal.kitchen && d.tier === meal.tier
  const all = DISHES.filter((d) => d.slot === slot).map((d) => resolveDish(d.id, s.dayIndex, s.menuEdits))
  const list = all.filter((d) => FILTERS.every(([k, , , f]) => !on.includes(k) || f(d))).sort((a, b) => isMine(b) - isMine(a))
  const tip = open ? null : lockText(slot)
  return (
    <>
      <PageHead title="Today's Menu" sub={`Dropped at 8:00 AM, ${fmtLong(s.today)}. Pick a different kitchen or tier until ${fmtTime(CUTOFF[slot])}.`} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Tabs label="Meal" value={slot} onChange={(v) => setQ({ slot: v }, { replace: true })} options={[['lunch', 'Lunch'], ['dinner', 'Dinner']]} />
        <div className="flex flex-wrap gap-2">{FILTERS.map(([k, t, I]) => { const a = on.includes(k); return <button key={k} type="button" aria-pressed={a} onClick={() => setOn(a ? on.filter((x) => x !== k) : [...on, k])} className={`flex h-10 items-center gap-2 rounded-[10px] border px-3 text-sm font-semibold ${a ? 'border-brand bg-tint text-brand-ink' : 'border-line bg-white text-muted hover:border-brand'}`}><I size={15} />{t}</button> })}</div>
        <p className="ml-auto text-sm text-muted">{list.length} of {all.length} meals</p>
      </div>
      {!open && <div className="mb-5"><Banner>{lockText(slot)}</Banner></div>}
      {list.length === 0 ? <Card className="grid place-items-center gap-3 p-14 text-center"><SearchX size={30} className="text-muted" /><p className="font-semibold">No meal matches all of these filters</p><Btn variant="outline" onClick={() => setOn([])}>Clear filters</Btn></Card> : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((d) => {
            const mine = isMine(d)
            const off = mine && ['skipped', 'hold'].includes(meal.status)
            return (
              <Card as="article" key={d.id} className={`flex flex-col overflow-hidden ${mine ? 'border-brand ring-1 ring-brand' : ''}`}>
                <Photo k={d.photo} alt={d.name} className="h-48" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2"><Diet d={d.diet} />{mine ? <MealTag s={s} m={meal} /> : <Tag>{PLANS[d.tier].name}</Tag>}</div>
                  <h2 className="mt-2 text-lg">{d.name}</h2>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[13px] text-muted">{kitchenById(d.kitchen).name}<Rating v={d.rating} /></p>
                  <p className="mt-3 mb-4 text-[13px] leading-relaxed">{d.items.join(', ')}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
                    <div><p className="text-xl font-extrabold">{inr(d.price)}</p><p className="text-xs text-muted">{SLOT_LABEL[slot]} at {fmtTime(DELIVERY[slot])}</p></div>
                    <LockTip text={tip}>{mine
                      ? <Btn size="sm" variant={off ? 'primary' : 'outline'} disabled={!open} onClick={() => (off ? restore(meal) : skip(meal))}>{off ? `Restore ${SLOT_LABEL[slot]}` : `Skip ${SLOT_LABEL[slot]}`}</Btn>
                      : <Btn size="sm" disabled={!open} onClick={() => swap(s.today, slot, d.kitchen, d.tier)}>{!meal ? 'Add This Meal' : d.kitchen === meal.kitchen ? `Switch to ${PLANS[d.tier].name}` : 'Swap to This Kitchen'}</Btn>}</LockTip>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}
