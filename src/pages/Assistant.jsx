import { useEffect, useRef, useState } from 'react'
import { Bot, Minus, Plus, SendHorizontal, ShoppingBag, Trash2 } from 'lucide-react'
import { useStore } from '../state/store.jsx'
import { totals } from '../state/reducer.js'
import { ALTERNATIVES } from '../data/catalog.js'
import { askSahayak } from '../lib/assistant.js'
import { daysLeftInMonth, inr } from '../lib/time.js'
import Photo from '../components/Photo.jsx'
import { Btn, Card, PageHead, Tag, inputCls } from '../components/ui.jsx'

const DEMO = 'I skipped dinner. Suggest something under ₹100.'
const STARTERS = [DEMO, 'High protein options under ₹150', 'Can I still skip lunch?', "What's my khata balance?", 'Do I have a tiffin to return?']

const Thumb = ({ a, className }) => a.photo ? <Photo k={a.photo} alt="" w={240} className={className} /> : <div className={`grid place-items-center bg-tint text-brand-dark ${className}`}><ShoppingBag size={20} /></div>

export default function Assistant() {
  const { state: s, dispatch, balance, toast } = useStore()
  const [active, setActive] = useState(s.chats[0]?.id ?? null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef(null)
  const chat = s.chats.find((c) => c.id === active)
  const spent = totals(s, s.today.slice(0, 7)).spent
  const cart = s.cart.reduce((a, c) => a + c.price * c.qty, 0)
  const left = s.profile.budget - spent - cart
  const dailyLeft = Math.max(0, Math.floor(left / daysLeftInMonth(s.today)))
  const pct = Math.min(100, ((spent + cart) / s.profile.budget) * 100)
  useEffect(() => { const box = end.current?.parentElement; if (box) box.scrollTop = box.scrollHeight }, [chat?.messages.length, busy, active])

  const send = async (raw) => {
    const q = raw.trim()
    if (!q || busy) return
    setText(''); setBusy(true)
    const msg = { role: 'user', text: q }
    let id = active
    if (chat) dispatch({ type: 'CHAT_PUSH', id, message: msg })
    else { id = `C${s.seq}`; dispatch({ type: 'CHAT_NEW', title: q, message: msg }); setActive(id) }
    const skipped = s.meals.filter((m) => m.date === s.today && m.status === 'skipped')
    let reply
    try {
      reply = await askSahayak(q, { now: s.now, balance, spent, monthly: s.profile.budget, dailyLeft, tier: s.sub.tier, skippedToday: skipped.map((m) => m.slot), savedToday: skipped.reduce((a, m) => a + m.price, 0), boxesOut: s.boxes.filter((b) => b.status === 'out').map((b) => b.id) })
    } catch { reply = { text: 'Sahayak could not be reached. Check your connection and send that again.', items: [] } }
    dispatch({ type: 'CHAT_PUSH', id, message: { role: 'bot', text: reply.text, items: reply.items.map((i) => i.id) } })
    setBusy(false)
  }
  const add = (a) => { dispatch({ type: 'CART_ADD', item: { id: a.id, name: a.name, price: a.price } }); toast(`${a.name} added to your cart (simulated).`) }
  return (
    <>
      <PageHead title="Campus Meal Sahayak" sub="Skipped a meal or still hungry? Ask for something that fits your budget."><Tag tone="orange">Swiggy MCP Copilot concept, rule-based demo</Tag></PageHead>
      <div className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-5 lg:grid-cols-[220px_minmax(0,1fr)] xl:h-[calc(100vh-210px)] xl:min-h-[600px] xl:grid-cols-[240px_minmax(0,1fr)_minmax(290px,25%)]">
        <Card className="flex min-h-0 min-w-0 flex-col p-4 max-lg:order-2">
          <Btn variant="soft" className="w-full" disabled={busy} onClick={() => setActive(null)}><Plus size={16} />New chat</Btn>
          <h2 className="mt-5 mb-2 text-sm">Conversations</h2>
          <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">{s.chats.length === 0 && <li className="text-[13px] text-muted">Your chats will be listed here.</li>}
            {s.chats.map((c) => <li key={c.id} className={`flex items-center rounded-lg ${c.id === active ? 'bg-tint' : 'hover:bg-zinc-50'}`}><button type="button" disabled={busy} onClick={() => setActive(c.id)} className="min-w-0 flex-1 truncate px-2.5 py-2 text-left text-[13px] font-medium">{c.title}</button><button type="button" disabled={busy} aria-label={`Delete chat: ${c.title}`} onClick={() => { dispatch({ type: 'CHAT_DELETE', id: c.id }); if (c.id === active) setActive(null) }} className="p-2 text-zinc-400 hover:text-danger"><Trash2 size={14} /></button></li>)}</ul>
          <h2 className="mt-5 mb-2 text-sm">Quick prompts</h2>
          <div className="space-y-1.5">{STARTERS.map((q) => <button key={q} type="button" disabled={busy} onClick={() => send(q)} className="block w-full rounded-lg border border-line px-2.5 py-2 text-left text-[13px] leading-snug hover:border-brand hover:bg-tint">{q}</button>)}</div>
        </Card>
        <Card className="flex min-h-[520px] min-w-0 flex-col overflow-hidden xl:min-h-0">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 max-xl:max-h-[620px]" aria-live="polite">
            {!chat && <div className="grid h-full min-h-72 place-content-center justify-items-center gap-3 text-center"><span className="grid size-14 place-items-center rounded-2xl bg-tint text-brand-dark"><Bot size={26} /></span><h2 className="text-xl">What do you feel like eating?</h2><p className="max-w-[44ch] text-muted">Tell me your budget and mood. I'll find Swiggy Food and Instamart options that fit.</p><Btn variant="outline" className="!h-auto min-h-10 py-2 whitespace-normal" onClick={() => send(DEMO)}>{DEMO}</Btn></div>}
            {chat?.messages.map((m, i) => m.role === 'user' ? <div key={i} className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-tint px-4 py-2.5">{m.text}</div> : (
              <div key={i} className="flex gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-tint text-brand-dark"><Bot size={18} /></span><div className="min-w-0 flex-1"><p className="w-fit max-w-[62ch] rounded-2xl rounded-tl-md bg-zinc-100 px-4 py-2.5">{m.text}</p>
                {m.items?.length > 0 && <div className="mt-3 grid gap-3 sm:grid-cols-3">{m.items.map((id) => ALTERNATIVES.find((a) => a.id === id)).filter(Boolean).map((a) => <div key={a.id} className="flex flex-col overflow-hidden rounded-xl border border-line"><Thumb a={a} className="h-28" /><div className="flex flex-1 flex-col p-3"><p className="leading-snug font-semibold">{a.name}</p><p className="text-xs text-muted">{a.from === a.source ? a.source : `${a.from}, ${a.source}`}, {a.eta}</p><p className="mt-2 mb-3 text-lg font-extrabold">{inr(a.price)}</p><Btn size="sm" className="mt-auto w-full" onClick={() => add(a)}>Add to cart</Btn></div></div>)}</div>}</div></div>))}
            {busy && <div className="flex gap-3" aria-label="Sahayak is typing"><span className="grid size-9 place-items-center rounded-[10px] bg-tint text-brand-dark"><Bot size={18} /></span><div className="space-y-2 pt-2"><div className="skeleton h-3 w-56 rounded" /><div className="skeleton h-3 w-40 rounded" /></div></div>}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="flex gap-2 border-t border-line p-4"><input aria-label="Message Sahayak" className={`${inputCls} !h-11`} placeholder="Ask for a meal, a budget or a cut-off" value={text} onChange={(e) => setText(e.target.value)} /><Btn type="submit" className="!h-11" disabled={busy || !text.trim()} aria-label="Send"><SendHorizontal size={18} /></Btn></form>
        </Card>
        <div className="min-h-0 min-w-0 space-y-4 overflow-y-auto max-xl:grid max-xl:gap-4 max-xl:space-y-0 max-lg:order-3 md:max-xl:grid-cols-3 lg:col-span-2 xl:col-span-1">
          <Card className="p-4"><h2 className="text-sm">Food budget left</h2><p className="mt-1 text-2xl font-extrabold">{inr(left)}</p><p className="text-[13px] text-muted">About {inr(dailyLeft)} a day until month end</p><div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100"><div className={`h-full rounded-full ${pct > 90 ? 'bg-danger' : 'bg-brand'}`} style={{ width: `${pct}%` }} /></div><p className="mt-1.5 text-xs text-muted">{inr(spent)} on tiffins{cart > 0 && `, ${inr(cart)} in cart`}, of {inr(s.profile.budget)}</p></Card>
          <Card className="p-4"><h2 className="text-sm">Cart (simulated)</h2>{s.cart.length === 0 ? <p className="mt-1 text-[13px] text-muted">Add a suggestion to see how it affects your budget.</p> : <><ul className="mt-2 divide-y divide-line">{s.cart.map((c) => <li key={c.id} className="flex items-center gap-2 py-2 text-sm"><span className="min-w-0 flex-1 truncate">{c.qty} x {c.name}</span><b>{inr(c.price * c.qty)}</b><button type="button" aria-label={`Remove one ${c.name}`} onClick={() => dispatch({ type: 'CART_REMOVE', id: c.id })} className="rounded p-1 text-muted hover:bg-tint"><Minus size={14} /></button></li>)}</ul><p className="flex justify-between border-t border-line pt-2 text-sm font-bold"><span>Total</span>{inr(cart)}</p></>}</Card>
          <Card className="p-4"><h2 className="mb-2 text-sm">Popular nearby</h2><ul className="space-y-3">{ALTERNATIVES.filter((a) => a.source === 'Instamart').map((a) => <li key={a.id} className="flex items-center gap-3"><Thumb a={a} className="size-12 shrink-0 rounded-lg" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{a.name}</p><p className="text-xs text-muted">{a.source}, {inr(a.price)}</p></div><button type="button" aria-label={`Add ${a.name} to cart`} onClick={() => add(a)} className="grid size-8 shrink-0 place-items-center rounded-lg bg-tint text-brand-ink hover:bg-brand hover:text-white"><Plus size={16} /></button></li>)}</ul></Card>
        </div>
      </div>
    </>
  )
}
