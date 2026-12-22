// Campus Meal Sahayak.
//
// A provider is any async function: (message, context) => { text, items: Alternative[] }.
// The app only calls askSahayak(), so moving to Gemini or Groq means writing one provider that
// POSTs { message, context } to your own backend and returns that same shape. Keep the API key on
// the backend: anything shipped in this bundle is public.
import { ALTERNATIVES, PLANS } from '../data/catalog.js'
import { CUTOFF, SLOT_LABEL, fmtTime, inr } from './time.js'

const pick = (max, tags = []) => ALTERNATIVES.filter((a) => a.price <= max && tags.every((t) => a.tags.includes(t)))

export function ruleBased(message, ctx) {
  const m = message.toLowerCase()
  const has = (...w) => w.some((x) => new RegExp(`\\b${x}`).test(m))
  const cap = m.match(/(?:under|below|within|less than|max|upto|up to|budget(?: of)?)\s*(?:₹|rs\.?|inr)?\s*(\d{2,4})/) ?? m.match(/(?:₹|rs\.?)\s*(\d{2,4})/)
  const wantsFood = has('suggest', 'eat', 'hungry', 'food', 'recommend', 'snack', 'alternative', 'something', 'option', 'order', 'protein', 'instamart', 'light', 'chicken', 'egg', 'veg')

  if (cap || wantsFood) {
    const max = cap ? +cap[1] : Math.max(49, Math.min(150, ctx.dailyLeft))
    const tags = []
    if (has('protein', 'gym')) tags.push('protein')
    if (has('light', 'snack')) tags.push('light')
    if (has('chicken', 'non-veg', 'nonveg')) tags.push('nonveg')
    else if (has('egg')) tags.push('egg')
    if (has('instamart', 'grocer')) tags.push('instamart')
    let items = pick(max, tags)
    // A plain "under ₹X" ask means a cooked meal, so Swiggy Food comes before Instamart.
    if (!tags.length) items = items.filter((a) => a.source === 'Swiggy Food' && a.tags.includes('veg'))
    items = items.slice(0, 3)
    if (!items.length) {
      const low = Math.min(...(pick(9999, tags).length ? pick(9999, tags) : ALTERNATIVES).map((a) => a.price))
      return { text: `Nothing matches at ${inr(max)} or less. The closest option starts at ${inr(low)}. Want me to raise the limit?`, items: [] }
    }
    const intro = ctx.skippedToday.length && has('skip')
      ? `Your ${ctx.skippedToday.join(' and ')} skip saved ${inr(ctx.savedToday)}.`
      : `You have about ${inr(ctx.dailyLeft)} a day left this month.`
    return { text: `${intro} Here ${items.length === 1 ? 'is 1 option' : `are ${items.length} options`} at ${inr(max)} or less:`, items }
  }
  if (has('skip', 'cut-?off', 'cutoff', 'late', 'cancel', 'swap')) {
    const line = ['lunch', 'dinner'].map((s) => (ctx.now < CUTOFF[s] ? `${SLOT_LABEL[s]} is open until ${fmtTime(CUTOFF[s])}` : `${SLOT_LABEL[s]} is locked`)).join(' and ')
    return { text: `It's ${fmtTime(ctx.now)}. ${line}. Before cut-off, a skip returns the full price to your khata with no penalty. You can do both from Skip / Swap Meals.`, items: [] }
  }
  if (has('balance', 'khata', 'wallet', 'money', 'left', 'spent', 'budget')) {
    return { text: `Your khata holds ${inr(ctx.balance)}, enough for ${Math.floor(Math.max(0, ctx.balance) / PLANS[ctx.tier].price)} more ${PLANS[ctx.tier].name} meals. You've used ${inr(ctx.spent)} of your ${inr(ctx.monthly)} monthly food budget.`, items: [] }
  }
  if (has('box', 'tiffin', 'return', 'qr', 'penalty', 'container')) {
    return { text: ctx.boxesOut.length ? `You still have ${ctx.boxesOut.join(' and ')}. Return it by QR at the gate before month end to avoid the ₹150 penalty.` : 'You have no tiffins to return. Nice work.', items: [] }
  }
  if (has('plan', 'subscription', 'price', 'cost')) {
    return { text: `You're on ${PLANS[ctx.tier].name} at ${inr(PLANS[ctx.tier].price)} a meal. Essential is ₹85 and High Protein is ₹135. You can switch from My Subscription.`, items: [] }
  }
  return { text: 'I can suggest meals within a budget, check cut-offs, explain your khata balance or remind you about tiffin returns. Try "Suggest something under ₹100".', items: [] }
}

const PROVIDERS = {
  rules: async (message, ctx) => { await new Promise((r) => setTimeout(r, 700)); return ruleBased(message, ctx) },
  // gemini: (message, context) => fetch('/api/sahayak', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, context }) }).then((r) => r.json()),
}
export const askSahayak = (message, ctx, provider = 'rules') => PROVIDERS[provider](message, ctx)
