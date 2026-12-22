// Unit economics from the pitch deck, per meal.
export const ECON = [
  { name: 'Food Preparation', od: 65, ct: 58, odNote: '', ctNote: '' },
  { name: 'Packaging', od: 15, ct: 3, odNote: 'single-use', ctNote: 'amortized reusable' },
  { name: 'Last-Mile Delivery', od: 35, ct: 8, odNote: '1 rider = 1 order', ctNote: '1 rider = 30 orders' },
]
export const OD_PRICE = 199, CT_PRICE = 95, OD_NET = -16, CT_NET = [20, 26]
const sum = (k) => ECON.reduce((a, r) => a + r[k], 0)
export const OD_COST = sum('od'), CT_COST = sum('ct')
/** What the on-demand net implies beyond the three listed rows. */
export const OD_OTHER = OD_PRICE - OD_COST - OD_NET
