// Pure state engine: no React, no browser APIs, so it can be unit-tested (tests/reducer.test.mjs).
import { PLANS, kitchenById, ZONES, COLLEGES } from '../data/catalog.js'
import { CUTOFF, DELIVERY, MENU_DROP, STAGE_TIMES, SLOT_LABEL, addDays, isServing, nextServing, fmtDay, fmtTime, inr } from '../lib/time.js'

export const VERSION = 1
export const PENALTY = 150
export const SEED_DAY = '2026-12-22'
export const UPCOMING_DAYS = 6
const SLOTS = ['lunch', 'dinner']

// ---------- selectors ----------
export const balanceOf = (s) => s.ledger.reduce((a, t) => a + t.amount, 0)
export const isOpen = (s, m) => m.date > s.today || (m.date === s.today && s.now < CUTOFF[m.slot])
export const todayMeal = (s, slot) => s.meals.find((m) => m.date === s.today && m.slot === slot)
export const isEaten = (s, m) => m.status !== 'skipped' && m.status !== 'hold' && (m.date < s.today || (m.date === s.today && !!m.box))
export const mealsThisMonth = (s) => s.meals.filter((m) => m.date.slice(0, 7) === s.today.slice(0, 7) && isEaten(s, m)).length
export const slotsOf = (sub) => (sub.schedule === 'both' ? SLOTS : [sub.schedule])
export function totals(s, month = '') {
  const sum = (types) => s.ledger.filter((t) => types.includes(t.type) && t.date.startsWith(month)).reduce((a, t) => a + t.amount, 0)
  return {
    deposited: sum(['Deposit']),
    spent: -sum(['Lunch Deduction', 'Dinner Deduction', 'Skip Credit', 'Swap Adjustment', 'Container Penalty']),
    refunded: -sum(['Refund']),
    consumed: s.meals.filter((m) => isEaten(s, m)).length,
  }
}
export function boxStatus(s, b) {
  if (b.status !== 'out') return b.status === 'returned' ? 'Returned' : 'Penalty Applied'
  const overdue = b.issued < s.today && (s.now >= DELIVERY.lunch || addDays(b.issued, 1) < s.today && nextServing(b.issued) < s.today)
  return overdue ? 'Pending Return' : 'With Student'
}
export function returnStreak(s) {
  let n = 0
  for (const r of s.returns) { if (!r.onTime) break; n++ }
  return n
}

// ---------- helpers ----------
const entry = (s, type, note, amount, date = s.today, time = Math.floor(s.now)) => ({ id: `T${s.seq}`, type, note, amount, date, time })
const withEntry = (s, type, note, amount) => ({ ...s, seq: s.seq + 1, ledger: [...s.ledger, entry(s, type, note, amount)] })
const notify = (s, text) => ({ ...s, seq: s.seq + 1, notes: [{ id: `N${s.seq}`, text, date: s.today, time: Math.floor(s.now), read: false }, ...s.notes].slice(0, 25) })
const patchMeal = (s, id, patch) => ({ ...s, meals: s.meals.map((m) => (m.id === id ? { ...m, ...patch } : m)) })
const deductionType = (slot) => `${SLOT_LABEL[slot]} Deduction`
const boxId = (n) => `TIFFIN-BIT-${String(((n - 1) % 240) + 1).padStart(3, '0')}`
const mealFor = (sub, date, slot, old) => (old?.status === 'swapped' ? old : {
  id: `${date}-${slot}`, date, slot, kitchen: sub.kitchen, tier: sub.tier, price: PLANS[sub.tier].price,
  status: old?.status === 'skipped' ? 'skipped' : 'scheduled', charged: false, box: null,
})

/** Rebuild every meal after today from the subscription, keeping advance skips and swaps. */
function rebuildUpcoming(s) {
  const kept = s.meals.filter((m) => m.date <= s.today)
  const old = Object.fromEntries(s.meals.filter((m) => m.date > s.today).map((m) => [m.id, m]))
  const next = []
  let date = s.today
  if (s.sub.active) for (let i = 0; i < UPCOMING_DAYS; i++) {
    date = nextServing(date)
    for (const slot of slotsOf(s.sub)) next.push(mealFor(s.sub, date, slot, old[`${date}-${slot}`]))
  }
  return { ...s, meals: [...kept, ...next] }
}

/** Collection is derived from the clock: moving it back un-collects, so reviewers can replay the day. */
function syncBoxes(s) {
  for (const slot of SLOTS) {
    const m = todayMeal(s, slot)
    if (!m) continue
    const live = m.status !== 'skipped' && m.status !== 'hold'
    const collected = live && s.now >= STAGE_TIMES[slot][5]
    if (collected && !m.box) {
      const uid = `B${s.seq}`
      s = {
        ...patchMeal(s, m.id, { box: uid }), seq: s.seq + 1, boxSeq: s.boxSeq + 13,
        boxes: [{ uid, id: boxId(s.boxSeq), issued: s.today, slot, status: 'out' }, ...s.boxes],
      }
    } else if (!collected && m.box) {
      const uid = m.box
      s = { ...patchMeal(s, m.id, { box: null }), boxes: s.boxes.filter((b) => b.uid !== uid), returns: s.returns.filter((r) => r.uid !== uid), boxSeq: s.boxSeq - 13 }
    }
  }
  return s
}

/** Move the clock, raising the cut-off reminder when it enters the last 30 minutes. */
function moveClock(s, to) {
  const now = Math.max(0, Math.min(1439, to))
  let n = syncBoxes({ ...s, now })
  if (s.profile.notifyCutoff) for (const slot of SLOTS) {
    const from = CUTOFF[slot] - 30
    const m = todayMeal(n, slot)
    if (s.now < from && now >= from && now < CUTOFF[slot] && m && !['skipped', 'hold'].includes(m.status)) n = notify(n, `${SLOT_LABEL[slot]} locks at ${fmtTime(CUTOFF[slot])}. Skip or swap before then.`)
  }
  return n
}

// ---------- seed ----------
export function seed() {
  const today = SEED_DAY
  const sub = { active: true, tier: 'standard', kitchen: 'annapurna', schedule: 'both', since: '2026-12-10' }
  let s = {
    version: VERSION, today, now: 630, dayIndex: 0, seq: 1, demoMode: true, running: true, loggedIn: false,
    profile: { name: 'Sahil', college: COLLEGES[0], rewardsId: 'SRID-BLR-204817', zone: ZONES[0], budget: 5500, notifyMenu: true, notifyCutoff: true },
    sub, meals: [], ledger: [], boxes: [], returns: [], notes: [], menuEdits: {}, cart: [], chats: [], monthClosed: null,
    boxSeq: 14,
  }
  const add = (type, note, amount, date, time) => { s.ledger.push(entry(s, type, note, amount, date, time)); s.seq++ }
  add('Deposit', 'Refundable security deposit', 3000, '2026-12-10', 450)
  // Ten serving days x 2 meals = 20 bookings, 2 skipped, 18 eaten; 5 of them on the Essential tier.
  const skipped = new Set(['2026-12-12-dinner', '2026-12-17-lunch'])
  const essential = new Set(['2026-12-11-lunch', '2026-12-14-dinner', '2026-12-15-lunch', '2026-12-18-dinner', '2026-12-19-lunch'])
  let n = 0
  for (let date = '2026-12-10'; date <= today; date = addDays(date, 1)) {
    if (!isServing(date)) continue
    if (date === '2026-12-15') add('Deposit', 'Demo top-up', 1000, date, 475)
    if (date === '2026-12-19') add('Deposit', 'Demo top-up', 500, date, 470)
    for (const slot of SLOTS) {
      const id = `${date}-${slot}`
      const tier = essential.has(id) ? 'essential' : 'standard'
      const kitchen = essential.has(id) ? 'meera' : 'annapurna'
      const price = PLANS[tier].price
      const m = { id, date, slot, kitchen, tier, price, status: 'scheduled', charged: true, box: null }
      add(deductionType(slot), `${PLANS[tier].name}, ${kitchenById(kitchen).name}`, -price, date, MENU_DROP)
      if (skipped.has(id)) {
        m.status = 'skipped'; m.charged = false
        add('Skip Credit', `${SLOT_LABEL[slot]} skipped before cut-off`, price, date, slot === 'lunch' ? 655 : 940)
      } else if (date < today) {
        const uid = `B${s.seq++}`
        const last = date === '2026-12-21' && slot === 'dinner'
        const id2 = last ? 'TIFFIN-BIT-001' : boxId(20 + n * 7)
        n++
        m.box = uid
        s.boxes.unshift({ uid, id: id2, issued: date, slot, status: last ? 'out' : 'returned' })
        if (!last) s.returns.unshift({ uid, id: id2, slot, issued: date, returned: nextServing(date), onTime: n !== 6 })
      }
      s.meals.push(m)
    }
  }
  s.notes = [
    { id: 'n3', text: "Today's menu is live. Lunch cut-off is 12:00 PM, dinner is 5:00 PM.", date: today, time: 480, read: false },
    { id: 'n2', text: 'TIFFIN-BIT-001 is still with you. Hand it back when you collect lunch.', date: today, time: 485, read: false },
    { id: 'n1', text: '₹500 demo top-up added to your khata.', date: '2026-12-19', time: 470, read: true },
  ]
  return rebuildUpcoming(s)
}

// ---------- reducer ----------
export function reducer(s, a) {
  switch (a.type) {
    case 'TICK': return s.now >= 1439 ? s : moveClock(s, s.now + a.minutes)
    case 'SET_CLOCK': return a.now === s.now ? s : moveClock(s, a.now)
    case 'SET': return { ...s, ...a.patch }
    case 'PROFILE': return { ...s, profile: { ...s.profile, ...a.patch } }
    case 'RESET': return { ...seed(), loggedIn: s.loggedIn }

    case 'SKIP': {
      const m = s.meals.find((x) => x.id === a.id)
      if (!m || !isOpen(s, m) || m.status === 'skipped') return s
      let n = patchMeal(s, m.id, { status: 'skipped', prev: m.status, charged: false })
      if (m.charged) n = withEntry(n, 'Skip Credit', `${SLOT_LABEL[m.slot]} skipped before cut-off`, m.price)
      return notify(n, `${SLOT_LABEL[m.slot]} on ${fmtDay(m.date)} skipped. ${m.charged ? `${inr(m.price)} is back in your khata.` : 'You will not be charged.'}`)
    }
    case 'RESTORE': {
      const m = s.meals.find((x) => x.id === a.id)
      if (!m || !isOpen(s, m) || !['skipped', 'hold'].includes(m.status)) return s
      const isToday = m.date === s.today
      if (isToday && balanceOf(s) < m.price) return s
      let n = patchMeal(s, m.id, { status: m.prev === 'swapped' ? 'swapped' : 'scheduled', charged: isToday })
      if (isToday) n = withEntry(n, deductionType(m.slot), `${PLANS[m.tier].name}, ${kitchenById(m.kitchen).name}`, -m.price)
      return notify(n, `${SLOT_LABEL[m.slot]} on ${fmtDay(m.date)} is back on.`)
    }
    case 'SWAP': {
      const id = `${a.date}-${a.slot}`
      const old = s.meals.find((x) => x.id === id)
      const price = PLANS[a.tier].price
      const isToday = a.date === s.today
      if (!isOpen(s, { date: a.date, slot: a.slot })) return s
      const paid = old?.charged ? old.price : 0
      if (isToday && balanceOf(s) < price - paid) return s
      const isDefault = a.kitchen === s.sub.kitchen && a.tier === s.sub.tier
      const m = { id, date: a.date, slot: a.slot, box: null, ...old, kitchen: a.kitchen, tier: a.tier, price, charged: isToday, status: isDefault ? 'scheduled' : 'swapped' }
      let n = { ...s, meals: old ? s.meals.map((x) => (x.id === id ? m : x)) : [...s.meals, m].sort((x, y) => (x.date + (x.slot === 'lunch' ? 0 : 1)).localeCompare(y.date + (y.slot === 'lunch' ? 0 : 1))) }
      const k = kitchenById(a.kitchen).name
      if (isToday && !paid) n = withEntry(n, deductionType(a.slot), `${PLANS[a.tier].name}, ${k}`, -price)
      else if (isToday && paid !== price) n = withEntry(n, 'Swap Adjustment', `${SLOT_LABEL[a.slot]} swapped to ${PLANS[a.tier].name}`, paid - price)
      return notify(n, `${SLOT_LABEL[a.slot]} on ${fmtDay(a.date)} now comes from ${k}.`)
    }

    case 'DEPOSIT': return notify(withEntry(s, 'Deposit', 'Demo top-up', a.amount), `${inr(a.amount)} demo top-up added to your khata.`)
    case 'SUBSCRIBE': {
      const n = rebuildUpcoming({ ...s, sub: { ...s.sub, ...a.sub, active: true } })
      return notify(n, `${PLANS[n.sub.tier].name} plan with ${kitchenById(n.sub.kitchen).name} starts ${fmtDay(nextServing(s.today))}.`)
    }
    case 'PAUSE': return notify(rebuildUpcoming({ ...s, sub: { ...s.sub, active: false } }), 'Subscription paused. Nothing is booked after today.')

    case 'RETURN': {
      const b = s.boxes.find((x) => x.id === a.id && x.status === 'out')
      if (!b) return s
      const onTime = boxStatus(s, b) === 'With Student'
      return notify({
        ...s,
        boxes: s.boxes.map((x) => (x.uid === b.uid ? { ...x, status: 'returned' } : x)),
        returns: [{ uid: b.uid, id: b.id, slot: b.slot, issued: b.issued, returned: s.today, time: Math.floor(s.now), onTime }, ...s.returns],
      }, `${b.id} returned. Thank you for keeping the loop going.`)
    }
    case 'PENALTY': {
      for (const b of s.boxes.filter((x) => x.status === 'out')) {
        s = withEntry(s, 'Container Penalty', `${b.id} not returned by month end`, -PENALTY)
        s = { ...s, boxes: s.boxes.map((x) => (x.uid === b.uid ? { ...x, status: 'penalty' } : x)) }
        s = notify(s, `${inr(PENALTY)} container penalty applied for ${b.id}.`)
      }
      return s
    }
    case 'MONTH_END': {
      s = reducer(s, { type: 'PENALTY' })
      const bal = balanceOf(s)
      if (a.mode === 'refund') {
        if (bal > 0) s = withEntry(s, 'Refund', 'Month-end refund to source (simulated)', -bal)
        return notify({ ...s, monthClosed: 'refund' }, `${inr(Math.max(0, bal))} refunded (simulated). Add balance to keep your meals running.`)
      }
      s = withEntry(s, 'Rollover', `${inr(bal)} carried into next month`, 0)
      return notify({ ...s, monthClosed: 'rollover' }, `${inr(bal)} rolled over to next month.`)
    }

    case 'NEXT_DAY': {
      s = syncBoxes({ ...s, now: 1439 })
      const today = nextServing(s.today)
      s = rebuildUpcoming({ ...s, today, now: MENU_DROP, dayIndex: s.dayIndex + 1, menuEdits: {}, monthClosed: null })
      for (const slot of SLOTS) {
        const m = todayMeal(s, slot)
        if (!m || m.status === 'skipped') continue
        if (balanceOf(s) < m.price) { s = patchMeal(s, m.id, { status: 'hold' }); s = notify(s, `${SLOT_LABEL[slot]} is on hold: khata balance is below ${inr(m.price)}.`); continue }
        s = withEntry(patchMeal(s, m.id, { charged: true }), deductionType(slot), `${PLANS[m.tier].name}, ${kitchenById(m.kitchen).name}`, -m.price)
      }
      return !s.profile.notifyMenu ? s : notify(s, `Good morning. The ${fmtTime(MENU_DROP)} menu for ${fmtDay(today)} is live.`)
    }

    case 'EDIT_DISH': return { ...s, menuEdits: { ...s.menuEdits, [a.id]: a.patch } }
    case 'CLEAR_EDIT': { const { [a.id]: _, ...rest } = s.menuEdits; return { ...s, menuEdits: rest } }
    case 'READ_NOTES': return { ...s, notes: s.notes.map((n) => ({ ...n, read: true })) }

    case 'CART_ADD': {
      const has = s.cart.find((c) => c.id === a.item.id)
      return { ...s, cart: has ? s.cart.map((c) => (c.id === a.item.id ? { ...c, qty: c.qty + 1 } : c)) : [...s.cart, { ...a.item, qty: 1 }] }
    }
    case 'CART_REMOVE': return { ...s, cart: s.cart.flatMap((c) => (c.id !== a.id ? [c] : c.qty > 1 ? [{ ...c, qty: c.qty - 1 }] : [])) }

    case 'CHAT_NEW': return { ...s, seq: s.seq + 1, chats: [{ id: `C${s.seq}`, title: a.title, messages: [a.message] }, ...s.chats] }
    case 'CHAT_PUSH': return { ...s, chats: s.chats.map((c) => (c.id === a.id ? { ...c, messages: [...c.messages, a.message] } : c)) }
    case 'CHAT_DELETE': return { ...s, chats: s.chats.filter((c) => c.id !== a.id) }
    default: return s
  }
}
