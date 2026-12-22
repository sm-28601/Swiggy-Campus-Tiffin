// All schedule rules live here. Times are minutes since midnight.
export const CUTOFF = { lunch: 720, dinner: 1020 }
export const DELIVERY = { lunch: 780, dinner: 1200 }
export const MENU_DROP = 480
export const SLOT_LABEL = { lunch: 'Lunch', dinner: 'Dinner' }

export const STAGES = [
  { title: 'Meal Confirmed', note: 'Cut-off locked' },
  { title: 'Preparing in Batch', note: 'Kitchen cooking' },
  { title: 'Ready for Dispatch', note: 'Packed and sealed' },
  { title: 'Out for Delivery', note: 'Insulated crate' },
  { title: 'Campus Gate Arrival', note: 'Single-point drop' },
  { title: 'Collected', note: 'Tiffin with student' },
]
export const STAGE_TIMES = {
  lunch: [720, 730, 760, 770, 780, 790],
  dinner: [1020, 1030, 1170, 1185, 1200, 1210],
}

/** -1 before cut-off, then 0..5. The batch stage is always derived from the clock. */
export function stageAt(slot, now) {
  let s = -1
  STAGE_TIMES[slot].forEach((t, i) => { if (now >= t) s = i })
  return s
}

export function fmtTime(min) {
  const h = Math.floor(min / 60) % 24
  const m = Math.floor(min % 60)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

// Dates are plain YYYY-MM-DD strings handled in UTC, so no timezone can shift a day.
const d = (s) => new Date(`${s}T00:00:00Z`)
export const addDays = (s, n) => new Date(d(s).getTime() + n * 86400000).toISOString().slice(0, 10)
export const isServing = (s) => d(s).getUTCDay() !== 0 // Sundays off
export function nextServing(s) {
  let n = addDays(s, 1)
  while (!isServing(n)) n = addDays(n, 1)
  return n
}
const fmt = (opts) => {
  const f = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', ...opts })
  return (s) => f.format(d(s))
}
export const fmtDay = fmt({ weekday: 'short', day: 'numeric', month: 'short' })
export const fmtDate = fmt({ day: '2-digit', month: 'short', year: 'numeric' })
export const fmtLong = fmt({ weekday: 'long', day: 'numeric', month: 'long' })
export const daysLeftInMonth = (s) => {
  const x = d(s)
  return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate() - x.getUTCDate() + 1
}
export const inr = (n) => `${n < 0 ? '-' : ''}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`
