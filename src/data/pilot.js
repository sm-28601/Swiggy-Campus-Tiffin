// Illustrative pilot estimates only. Weekly subscribers are the input; everything else is computed from them.
import { CT_PRICE } from './economics.js'
const SUBS = [60, 95, 140, 190, 245, 300, 350, 395, 430, 460, 485, 500]
const SKIP = [24, 23, 21.5, 20.5, 19.5, 19, 18, 17.5, 17, 16.5, 16, 16]
const RET = [86, 87.5, 89, 90, 91, 92, 92.5, 93, 93.5, 94, 94.5, 95]
const PER_DAY = 1.7 // average meals booked per subscriber per day
export const WEEKS = SUBS.map((subs, i) => ({ week: `W${i + 1}`, subs, skip: SKIP[i], ret: RET[i], meals: Math.round(subs * PER_DAY * (1 - SKIP[i] / 100)) }))
export const MONTHS = [0, 1, 2].map((m) => { const w = WEEKS.slice(m * 4, m * 4 + 4); const meals = w.reduce((a, x) => a + x.meals * 6, 0); return { month: `Month ${m + 1}`, meals, revenue: meals * CT_PRICE } })
export const PHASES = [{ phase: 'Phase 1 pilot', students: 500 }, { phase: 'Phase 2 city', students: 5000 }, { phase: 'Phase 3 multi-campus', students: 25000 }]
export const KITCHEN_PERF = [['Annapurna Homestyle', 4.6], ["Meera's Rasoi", 4.5], ['Namma Mane', 4.4], ['Kitchen 4', 4.3], ['Kitchen 5', 4.2], ['Kitchen 6', 3.8]].map(([name, rating]) => ({ name, rating }))
