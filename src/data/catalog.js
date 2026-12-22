export const PLANS = {
  essential: { id: 'essential', name: 'Essential', price: 85, line: 'The daily basics, done properly.', items: ['3 Rotis', 'Dal', 'Dry Sabzi', 'Steamed Rice'] },
  standard: { id: 'standard', name: 'Standard', price: 105, line: 'A full thali, twice a day.', items: ['4 Rotis', 'Dal', 'Paneer / Gravy Sabzi', 'Rice', 'Curd & Salad'] },
  protein: { id: 'protein', name: 'High Protein', price: 135, line: 'For gym days and long labs.', items: ['Everything in Standard', 'One protein side: Boiled Eggs, Chicken, Soya or Sprouts'] },
}
export const TIERS = Object.keys(PLANS)

export const KITCHENS = [
  { id: 'annapurna', name: 'Annapurna Homestyle Kitchen', area: 'Basavanagudi', type: 'Home kitchen', rating: 4.6, audit: 96, audited: '4 Dec 2026', speciality: 'North Indian ghar ka khana', photo: 'steelThali' },
  { id: 'meera', name: "Meera's Rasoi", area: 'Jayanagar', type: 'Home kitchen', rating: 4.5, audit: 94, audited: '1 Dec 2026', speciality: 'Slow-cooked dals and gravies', photo: 'dalThali' },
  { id: 'namma', name: 'Namma Mane Kitchen', area: 'Chamarajpet', type: 'Cloud kitchen', rating: 4.4, audit: 92, audited: '7 Dec 2026', speciality: 'Karnataka palya and chapati meals', photo: 'fullThali' },
]
export const kitchenById = (id) => KITCHENS.find((k) => k.id === id) ?? KITCHENS[0]

const base = {
  essential: (sabzi) => ['3 Rotis (120 g)', 'Dal (150 g)', `${sabzi} (120 g)`, 'Steamed Rice (150 g)'],
  standard: (sabzi) => ['4 Rotis (160 g)', 'Dal (150 g)', `${sabzi} (180 g)`, 'Rice (150 g)', 'Curd (80 g)', 'Salad (40 g)'],
  protein: (sabzi) => ['4 Rotis (160 g)', 'Dal (150 g)', `${sabzi} (200 g)`, 'Rice (150 g)', 'Curd (80 g)', 'Salad (40 g)'],
}
const dish = (slot, kitchen, tier, name, sabzi, photo, diet, rating) => ({
  id: `${slot}-${kitchen}-${tier}`, slot, kitchen, tier, name, items: base[tier](sabzi), photo, diet, rating,
})

// 3 kitchens x 3 tiers x 2 slots. Names rotate between kitchens each demo day (see resolveDish).
export const DISHES = [
  dish('lunch', 'annapurna', 'essential', 'Aloo Tamatar Thali', 'Aloo Tamatar', 'steelThali', 'veg', 4.4),
  dish('lunch', 'annapurna', 'standard', 'Paneer Butter Masala Thali', 'Paneer Butter Masala', 'paneer', 'veg', 4.7),
  dish('lunch', 'annapurna', 'protein', 'Dhaba Chicken Curry Thali', 'Chicken Curry', 'chicken', 'nonveg', 4.6),
  dish('lunch', 'meera', 'essential', 'Dal Tadka & Roti Thali', 'Jeera Aloo', 'dalThali', 'veg', 4.3),
  dish('lunch', 'meera', 'standard', 'Mixed Veg Makhani Thali', 'Mixed Veg Makhani', 'vegCurry', 'veg', 4.5),
  dish('lunch', 'meera', 'protein', 'Soya Keema Masala Thali', 'Soya Keema', 'soya', 'veg', 4.5),
  dish('lunch', 'namma', 'essential', 'Cabbage Palya & Chapati Meal', 'Cabbage Palya', 'fullThali', 'veg', 4.4),
  dish('lunch', 'namma', 'standard', 'Palak Dal & Chana Thali', 'Chana Masala', 'greenThali', 'veg', 4.3),
  dish('lunch', 'namma', 'protein', 'Chickpea & Sprouts Bowl', 'Chickpeas and Sprouts', 'bowl', 'veg', 4.4),
  dish('dinner', 'annapurna', 'essential', 'Masala Aloo & Phulka Thali', 'Masala Aloo', 'trayThali', 'veg', 4.4),
  dish('dinner', 'annapurna', 'standard', 'Gobi Matar Makhani Thali', 'Gobi Matar Makhani', 'vegCurry', 'veg', 4.6),
  dish('dinner', 'annapurna', 'protein', 'Paneer Tikka Protein Thali', 'Paneer Tikka', 'tikka', 'veg', 4.7),
  dish('dinner', 'meera', 'essential', 'Veg Pulao & Dal Meal', 'Beans Carrot Sabzi', 'pulao', 'veg', 4.2),
  dish('dinner', 'meera', 'standard', 'Kadai Paneer Thali', 'Kadai Paneer', 'paneer', 'veg', 4.6),
  dish('dinner', 'meera', 'protein', 'Chicken Biryani Protein Meal', 'Chicken Masala', 'biryani', 'nonveg', 4.6),
  dish('dinner', 'namma', 'essential', 'Potato Palya & Chapati Meal', 'Potato Palya', 'fullThali', 'veg', 4.3),
  dish('dinner', 'namma', 'standard', 'Dal Makhani & Roti Thali', 'Dal Makhani', 'dalThali', 'veg', 4.4),
  dish('dinner', 'namma', 'protein', 'Chicken Sukka & Chapati Meal', 'Chicken Sukka', 'chicken', 'nonveg', 4.5),
]

/** Dish as served on a given demo day: contents rotate across kitchens, then kitchen edits apply. */
export function resolveDish(id, dayIndex = 0, edits = {}) {
  const [slot, kitchen, tier] = id.split('-')
  const k = KITCHENS.findIndex((x) => x.id === kitchen)
  const src = DISHES.find((x) => x.id === `${slot}-${KITCHENS[(k + dayIndex) % KITCHENS.length].id}-${tier}`)
  return { ...src, id, kitchen, price: PLANS[tier].price, ...(edits[id] ?? {}) }
}

// Food / Instamart fallbacks used by Campus Meal Sahayak. Illustrative prices.
export const ALTERNATIVES = [
  { id: 'sandwich', name: 'Vegetable Sandwich', price: 49, source: 'Swiggy Food', from: 'Campus Corner Cafe', eta: '20 min', photo: 'sandwich', tags: ['veg', 'light'] },
  { id: 'ricebowl', name: 'Veg Rice Bowl', price: 79, source: 'Swiggy Food', from: 'Bowl Adda', eta: '25 min', photo: 'pulao', tags: ['veg', 'filling'] },
  { id: 'paneerroll', name: 'Paneer Roll', price: 99, source: 'Swiggy Food', from: 'Roll Junction', eta: '25 min', photo: 'roll', tags: ['veg', 'filling', 'protein'] },
  { id: 'curdbanana', name: 'Curd Cup & Bananas', price: 45, source: 'Instamart', from: 'Instamart', eta: '12 min', photo: null, tags: ['veg', 'light', 'instamart'] },
  { id: 'sproutcup', name: 'Sprouts Salad Cup', price: 65, source: 'Instamart', from: 'Instamart', eta: '12 min', photo: 'bowl', tags: ['veg', 'light', 'protein', 'instamart'] },
  { id: 'milkeggs', name: 'Milk & 6 Eggs', price: 88, source: 'Instamart', from: 'Instamart', eta: '12 min', photo: null, tags: ['egg', 'protein', 'instamart'] },
  { id: 'chickenbowl', name: 'Grilled Chicken Rice Bowl', price: 149, source: 'Swiggy Food', from: 'Bowl Adda', eta: '30 min', photo: 'chicken', tags: ['nonveg', 'protein', 'filling'] },
]

export const ZONES = ['Hostel Main Gate, Zone A', 'Boys Hostel Block C, Zone B', 'Girls Hostel Gate, Zone C', 'Academic Block Porch, Zone D']
export const COLLEGES = ['Bangalore Institute of Technology', 'BMS College of Engineering', 'RV College of Engineering', 'PES University']

// Confirmed orders from other students, per kitchen. Sahil's own meal is added live.
export const BASE_ORDERS = {
  annapurna: { lunch: { essential: 46, standard: 71, protein: 24 }, dinner: { essential: 41, standard: 66, protein: 27 } },
  meera: { lunch: { essential: 38, standard: 52, protein: 17 }, dinner: { essential: 35, standard: 49, protein: 21 } },
  namma: { lunch: { essential: 44, standard: 39, protein: 12 }, dinner: { essential: 40, standard: 36, protein: 15 } },
}
