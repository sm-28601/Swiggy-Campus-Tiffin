import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftRight, Pause, Play, RotateCcw, Sunrise } from 'lucide-react'
import { useSeconds, useStore } from '../state/store.jsx'
import { isOpen } from '../state/reducer.js'
import { DISHES, KITCHENS, PLANS, resolveDish } from '../data/catalog.js'
import { CUTOFF, DELIVERY, MENU_DROP, SLOT_LABEL, fmtDay, fmtTime, inr } from '../lib/time.js'
import Photo from './Photo.jsx'
import { Btn, Card, LockTip, Modal, Rating, inputCls } from './ui.jsx'

export const lockText = (slot) => `${SLOT_LABEL[slot]} cut-off was ${fmtTime(CUTOFF[slot])}. The kitchen locked this batch at ${fmtTime(CUTOFF[slot] + 1)}, so it can't be skipped or swapped.`
export const CLOCK_PRESETS = [630, 735, 990, 1035]

/** Skip / restore + swap, with cut-off rules applied everywhere the same way. */
export function MealActions({ meal, size = 'md', full, short }) {
  const { state, skip, restore } = useStore()
  const [swapping, setSwapping] = useState(false)
  const open = isOpen(state, meal)
  const tip = open ? null : lockText(meal.slot)
  const off = ['skipped', 'hold'].includes(meal.status)
  return (
    <div className={`flex gap-2 ${short ? '' : 'flex-wrap'}`}>
      <LockTip text={tip}><Btn variant={off ? 'soft' : 'outline'} size={size} disabled={!open} onClick={() => (off ? restore(meal) : skip(meal))}>{off ? 'Restore' : 'Skip'}{short ? <span className="sr-only"> {SLOT_LABEL[meal.slot]}</span> : ` ${SLOT_LABEL[meal.slot]}`}</Btn></LockTip>
      <LockTip text={tip}><Btn variant={full ? 'primary' : 'outline'} size={size} disabled={!open} onClick={() => setSwapping(true)}>{!short && <ArrowLeftRight size={15} />}Swap{short ? <span className="sr-only"> Kitchen</span> : ' Kitchen'}</Btn></LockTip>
      {swapping && <SwapModal meal={meal} onClose={() => setSwapping(false)} />}
    </div>
  )
}

export function SwapModal({ meal, onClose }) {
  const { state, swap } = useStore()
  const today = meal.date === state.today
  return (
    <Modal title={`Swap ${SLOT_LABEL[meal.slot].toLowerCase()} on ${fmtDay(meal.date)}`} onClose={onClose} wide>
      <p className="-mt-2 mb-4 text-sm text-muted">Same {PLANS[meal.tier].name} plan, same {inr(meal.price)}. {today ? 'Pick another kitchen for this meal.' : 'That day’s dish is announced at the 8:00 AM drop.'}</p>
      <ul className="space-y-3">
        {KITCHENS.map((k) => {
          const d = resolveDish(`${meal.slot}-${k.id}-${meal.tier}`, state.dayIndex, state.menuEdits)
          const current = k.id === meal.kitchen
          return (
            <li key={k.id} className={`flex flex-wrap items-center gap-4 rounded-xl border p-3 ${current ? 'border-brand bg-tint/50' : 'border-line'}`}>
              <Photo k={today ? d.photo : k.photo} alt="" w={240} className="h-16 w-24 rounded-lg" />
              <div className="min-w-0 flex-1 basis-44"><p className="font-semibold">{today ? d.name : k.name}</p><p className="text-[13px] text-muted">{today ? k.name : k.speciality}</p></div>
              <Rating v={k.rating} />
              <Btn size="sm" variant={current ? 'soft' : 'primary'} disabled={current && meal.status !== 'skipped'} onClick={() => swap(meal.date, meal.slot, k.id, meal.tier) && onClose()}>{current && meal.status !== 'skipped' ? 'Current kitchen' : 'Swap to this'}</Btn>
            </li>
          )
        })}
      </ul>
      {today && <p className="mt-4 text-sm text-muted">Want a different plan tier today? <Link to={`/menu?slot=${meal.slot}`} onClick={onClose} className="font-semibold text-brand-ink underline">See all {DISHES.filter((d) => d.slot === meal.slot).length} {meal.slot} options</Link></p>}
    </Modal>
  )
}

function countdown(target, now, sec) {
  const left = target * 60 - now * 60 - sec
  if (left <= 0) return null
  return [left / 3600, (left / 60) % 60, left % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':')
}
export function CutoffCard() {
  const { state } = useStore()
  const sec = useSeconds()
  return (
    <Card className="p-5">
      <h2 className="mb-3 text-base">Cut-off countdown</h2>
      <div className="divide-y divide-line">
        {['lunch', 'dinner'].map((slot) => {
          const c = countdown(CUTOFF[slot], state.now, sec)
          const near = c && CUTOFF[slot] - state.now <= 60
          return (
            <div key={slot} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div><p className="font-semibold">{SLOT_LABEL[slot]}</p><p className="text-[13px] text-muted">Cut-off {fmtTime(CUTOFF[slot])}</p></div>
              <p className={`nums text-xl font-bold ${!c ? 'text-danger' : near ? 'text-warning' : ''}`}>{c ?? 'Locked'}</p>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

/** The day as one line: menu drop, cut-offs, deliveries, and where "now" is. Click an event to jump there. */
export function DayRail() {
  const { state, setClock } = useStore()
  const from = 420, to = 1320
  const pct = (m) => Math.max(0, Math.min(100, ((m - from) / (to - from)) * 100))
  const events = [[MENU_DROP, 'Menu', 'drop'], [CUTOFF.lunch, 'Lunch', 'cut-off'], [DELIVERY.lunch, 'Lunch', 'at gate'], [CUTOFF.dinner, 'Dinner', 'cut-off'], [DELIVERY.dinner, 'Dinner', 'at gate']]
  return (
    <Card className="px-6 pt-5 pb-3 max-md:hidden">
      <div className="relative h-[82px]">
        <div className="absolute top-3 right-0 left-0 h-1.5 rounded-full bg-zinc-100" />
        <div className="absolute top-3 left-0 h-1.5 rounded-full bg-brand transition-[width] duration-500" style={{ width: `${pct(state.now)}%` }} />
        {events.map(([t, a, b]) => {
          const past = state.now >= t
          return (
            <button key={t} type="button" disabled={!state.demoMode} onClick={() => setClock(t)} title={state.demoMode ? `Set demo clock to ${fmtTime(t)}` : undefined}
              className="group absolute top-0 flex w-[70px] -translate-x-1/2 flex-col items-center" style={{ left: `${pct(t)}%` }}>
              <span className={`mt-[7px] size-4 rounded-full border-[3px] ${past ? 'border-brand bg-brand' : 'border-zinc-300 bg-white group-enabled:group-hover:border-brand'}`} />
              <span className="mt-2 text-[13px] leading-tight font-semibold">{fmtTime(t)}</span><span className="text-xs leading-tight whitespace-nowrap text-muted">{a}<br />{b}</span>
            </button>
          )
        })}
        <span className="absolute top-[3px] size-6 -translate-x-1/2 rounded-full border-4 border-white bg-ink shadow-pop transition-[left] duration-500" style={{ left: `${pct(state.now)}%` }} aria-label={`Now ${fmtTime(state.now)}`} />
      </div>
    </Card>
  )
}

export function ClockControls({ onPick }) {
  const { state, setClock, nextDay, dispatch } = useStore()
  if (!state.demoMode) return <p className="text-sm text-muted">Demo Mode is off, so cut-offs follow your device's real time. <button type="button" className="font-semibold text-brand-ink underline" onClick={() => dispatch({ type: 'SET', patch: { demoMode: true } })}>Turn on Demo Mode</button></p>
  const hhmm = `${String(Math.floor(state.now / 60)).padStart(2, '0')}:${String(state.now % 60).padStart(2, '0')}`
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {CLOCK_PRESETS.map((t) => <Btn key={t} size="sm" variant={state.now === t ? 'primary' : 'outline'} onClick={() => { setClock(t); onPick?.() }}>{fmtTime(t)}</Btn>)}
      </div>
      <input type="time" aria-label="Set demo time" value={hhmm} className={inputCls} onChange={(e) => { const [h, m] = e.target.value.split(':').map(Number); if (!Number.isNaN(h + m)) setClock(h * 60 + m) }} />
      <div className="flex flex-wrap gap-2">
        <Btn size="sm" variant="soft" onClick={() => dispatch({ type: 'SET', patch: { running: !state.running } })}>{state.running ? <><Pause size={14} />Pause</> : <><Play size={14} />Run</>}</Btn>
        <Btn size="sm" variant="soft" onClick={() => setClock(630)}><RotateCcw size={14} />10:30 AM</Btn>
        <Btn size="sm" variant="soft" onClick={() => { nextDay(); onPick?.() }}><Sunrise size={14} />Next day</Btn>
      </div>
    </div>
  )
}

export function MealLine({ meal }) {
  const { state, dish } = useStore()
  const today = meal.date === state.today
  return <div className="flex items-center gap-3"><div><p className="font-semibold whitespace-nowrap">{SLOT_LABEL[meal.slot]}</p><p className="text-[13px] text-muted">{today ? dish(meal).name : `${PLANS[meal.tier].name} thali`}</p></div></div>
}
