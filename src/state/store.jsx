import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { reducer, seed, VERSION, balanceOf, isOpen, todayMeal } from './reducer.js'
import { PLANS, kitchenById, resolveDish } from '../data/catalog.js'
import { CUTOFF, SLOT_LABEL, STAGE_TIMES, STAGES, fmtDay, fmtTime, inr, stageAt } from '../lib/time.js'

const KEY = 'campus-tiffin-demo'
const Store = createContext(null)
const Seconds = createContext(0)
export const useStore = () => useContext(Store)
export const useSeconds = () => useContext(Seconds)

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s?.version === VERSION) return s
  } catch { /* storage blocked or corrupt: start fresh */ }
  return seed()
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, load)
  const [sec, setSec] = useState(0)
  const [toasts, setToasts] = useState([])
  const [verify, setVerify] = useState(null) // path to open after Student Rewards verification
  const secRef = useRef(0)
  const toastId = useRef(0)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode: state stays in memory */ }
  }, [state])

  // Clock: simulated in Demo Mode, the device's real time otherwise.
  const { demoMode, running } = state
  useEffect(() => {
    const tick = () => {
      if (!demoMode) {
        const n = new Date()
        secRef.current = n.getSeconds()
        dispatch({ type: 'SET_CLOCK', now: n.getHours() * 60 + n.getMinutes() })
      } else if (running) {
        secRef.current += 1
        if (secRef.current >= 60) { secRef.current = 0; dispatch({ type: 'TICK', minutes: 1 }) }
      }
      setSec(secRef.current)
    }
    if (!demoMode) tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [demoMode, running])

  const toast = useCallback((text, tone = 'success') => {
    const id = ++toastId.current
    setToasts((t) => [...t.slice(-2), { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200)
  }, [])

  const api = useMemo(() => {
    const s = state
    const setClock = (now) => { secRef.current = 0; setSec(0); dispatch({ type: 'SET_CLOCK', now }) }
    const locked = (m) => {
      if (isOpen(s, m)) return false
      toast(`${SLOT_LABEL[m.slot]} is locked. Cut-off was ${fmtTime(CUTOFF[m.slot])}.`, 'error')
      return true
    }
    const short = (need) => {
      if (balanceOf(s) >= need) return false
      toast(`You need ${inr(need - balanceOf(s))} more in your khata for this.`, 'error')
      return true
    }
    return {
      state: s, dispatch, toast, setClock, verify, setVerify,
      balance: balanceOf(s),
      dish: (m) => resolveDish(`${m.slot}-${m.kitchen}-${m.tier}`, s.dayIndex, m.date === s.today ? s.menuEdits : {}),
      skip(m) {
        if (locked(m)) return
        dispatch({ type: 'SKIP', id: m.id })
        toast(m.charged ? `${SLOT_LABEL[m.slot]} skipped. ${inr(m.price)} credited, no penalty.` : `${SLOT_LABEL[m.slot]} on ${fmtDay(m.date)} skipped. You won't be charged.`)
      },
      restore(m) {
        if (locked(m) || (m.date === s.today && short(m.price))) return
        dispatch({ type: 'RESTORE', id: m.id })
        toast(`${SLOT_LABEL[m.slot]} is back on.`)
      },
      swap(date, slot, kitchen, tier) {
        const old = s.meals.find((x) => x.date === date && x.slot === slot)
        if (locked({ date, slot }) || (date === s.today && short(PLANS[tier].price - (old?.charged ? old.price : 0)))) return false
        dispatch({ type: 'SWAP', date, slot, kitchen, tier })
        toast(`${SLOT_LABEL[slot]} swapped to ${kitchenById(kitchen).name}.`)
        return true
      },
      /** Move the batch to its next stage by moving the demo clock there. */
      advance(slot) {
        const next = stageAt(slot, s.now) + 1
        if (next >= STAGES.length) return
        if (!s.demoMode) return toast('Turn on Demo Mode to advance the batch by hand.', 'error')
        setClock(STAGE_TIMES[slot][next])
        toast(`${SLOT_LABEL[slot]}: ${STAGES[next].title}. Demo clock is now ${fmtTime(STAGE_TIMES[slot][next])}.`)
      },
      nextDay() {
        secRef.current = 0; setSec(0)
        dispatch({ type: 'NEXT_DAY' })
        toast('New day started. The 8:00 AM menu is live.')
      },
      lunch: todayMeal(s, 'lunch'), dinner: todayMeal(s, 'dinner'),
    }
  }, [state, toast, verify])

  return (
    <Store.Provider value={api}>
      <Seconds.Provider value={sec}>
        {children}
        <div role="status" aria-live="polite" className="no-print fixed top-20 right-5 z-[70] flex w-[min(360px,calc(100vw-40px))] flex-col gap-2">
          {toasts.map((t) => (
            <div key={t.id} className={`animate-pop rounded-xl border border-line border-l-4 bg-white px-4 py-3 text-sm font-medium shadow-pop ${t.tone === 'error' ? 'border-l-danger' : 'border-l-success'}`}>{t.text}</div>
          ))}
        </div>
      </Seconds.Provider>
    </Store.Provider>
  )
}
