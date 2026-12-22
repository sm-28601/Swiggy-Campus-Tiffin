import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { BadgeCheck, Check, IndianRupee, MessageCircle, QrCode, Recycle, ShieldCheck, Shuffle, Timer, Wallet } from 'lucide-react'
import { useStore } from '../state/store.jsx'
import { KITCHENS, PLANS } from '../data/catalog.js'
import { inr } from '../lib/time.js'
import Photo from '../components/Photo.jsx'
import EconTable from '../components/EconTable.jsx'
import { Logo, TopBar } from '../components/Shell.jsx'
import { Btn, Card, Rating, Tag } from '../components/ui.jsx'

const Section = ({ id, title, sub, children, className = '' }) => (
  <section id={id} className={`scroll-mt-16 py-16 lg:py-20 ${className}`}><div className="mx-auto max-w-[1280px] px-5 lg:px-8"><h2 className="text-[28px] lg:text-[34px]">{title}</h2>{sub && <p className="mt-2 max-w-[62ch] text-base text-muted">{sub}</p>}<div className="mt-9">{children}</div></div></section>
)
const GAP = [
  ['₹120–₹150', 'The Affordability Ceiling', 'That is what an on-demand order costs once GST, packaging and delivery are added. It does not fit a ₹4,500–₹6,000 monthly allowance.'],
  ['78% vs 12%', 'Mess Fatigue vs. App Burnout', '78% of hostellers skip mess meals 3+ times a week, yet only 12% use Swiggy daily.'],
  ['No audits', 'Unorganized Local Tiffins', 'Fixed pricing works, but informal vendors lack hygiene audits, reliable tracking and kitchen flexibility.'],
]
const STEPS = [
  [BadgeCheck, 'Verify and choose', 'Verify your student ID and choose your kitchen.'],
  [Wallet, 'Load your khata', 'Select a tier and load a refundable ₹2,500–₹3,000 deposit.'],
  [Shuffle, 'Check the 8:00 AM drop', 'See the menu, then skip or swap before cut-off.'],
  [QrCode, 'Collect and return', "Pick up a hot tiffin at the hostel gate and return yesterday's box by QR."],
]
const BENEFITS = [
  [IndianRupee, 'Affordable daily meals', '₹85 to ₹135, delivery included.'], [Timer, 'Free cut-off skipping', 'Skip before 12 PM or 5 PM and pay nothing.'],
  [Wallet, 'Pay-as-you-eat Digital Khata', 'Every deduction and credit, line by line.'], [Recycle, 'Zero-waste reusable tiffins', 'QR-tagged steel boxes, returned daily.'],
  [ShieldCheck, 'Audited home and cloud kitchens', 'Hygiene checked, 4.0 ★ minimum rating.'], [MessageCircle, 'Swiggy MCP AI fallback', 'Skipped a meal? Get options that fit your budget.'],
]

export default function Landing() {
  const { state, setVerify } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useSearchParams()
  const want = q.get('verify')
  useEffect(() => {
    if (!want) return
    // Only ever return to a path inside this app.
    if (!state.loggedIn) setVerify(/^\/[a-z]/.test(want) ? want : '/dashboard')
    setQ({}, { replace: true })
  }, [want]) // eslint-disable-line react-hooks/exhaustive-deps
  const enter = (to) => (state.loggedIn ? nav(to) : setVerify(to))
  return (
    <>
      <TopBar />
      <main>
        <section id="overview" className="scroll-mt-16"><div className="mx-auto grid max-w-[1380px] items-center gap-12 px-5 py-12 lg:grid-cols-[minmax(0,10fr)_minmax(0,11fr)] lg:px-8 lg:py-16">
          <div>
            <h1 className="text-[40px] leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-[52px] xl:text-[62px]">Your Daily Meals. Smarter, Simpler, Affordable.</h1>
            <p className="mt-5 max-w-[46ch] text-lg text-muted">Homestyle meals from vetted kitchens, delivered in scheduled campus batches at student-friendly prices.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Btn size="lg" onClick={() => document.getElementById('plans').scrollIntoView({ behavior: 'smooth' })}>Explore Meal Plans</Btn><Btn size="lg" variant="outline" onClick={() => enter('/dashboard')}>Get Started</Btn></div>
          </div>
          <div className="relative">
            <Photo k="fullThali" w={1400} alt="Homestyle Indian thali with rice, chapati, dal, potato and cabbage sabzi, salad and curd" className="aspect-[5/4] rounded-[28px]" />
            {[['₹85–₹135/meal', IndianRupee, 'top-6 -left-4 max-sm:left-3'], ['12 PM / 5 PM Cut-Off', Timer, 'right-4 bottom-24 xl:-right-5'], ['Reusable Tiffins', Recycle, 'bottom-6 left-6']].map(([t, I, pos]) => <span key={t} className={`absolute flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-bold shadow-pop ${pos}`}><I size={17} className="text-brand-dark" />{t}</span>)}
          </div>
        </div></section>

        <Section title="The Unmet Daily Meal Gap" sub="Hostel students choose between food they are tired of, food they can't afford and food nobody has checked." className="border-y border-line bg-white">
          <div className="grid gap-5 md:grid-cols-3">{GAP.map(([n, t, d]) => <div key={t} className="rounded-[14px] bg-canvas p-6"><p className="text-3xl font-extrabold tracking-tight text-brand-dark">{n}</p><h3 className="mt-4 text-lg">{t}</h3><p className="mt-2 text-muted">{d}</p></div>)}</div>
        </Section>

        <Section id="how" title="How It Works">
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{STEPS.map(([I, t, d], i) => (
            <li key={t} className="relative">{i < 3 && <span className="absolute top-6 right-0 left-16 h-px bg-[#f3cfae] max-lg:hidden" />}
              <span className="grid size-12 place-items-center rounded-xl bg-brand text-white"><I size={22} /></span><h3 className="mt-4 text-lg">{i + 1}. {t}</h3><p className="mt-1.5 max-w-[30ch] text-muted">{d}</p></li>))}</ol>
        </Section>

        <Section id="plans" title="Standardized Meal Plans" sub="Fixed portions and fixed prices at every partner kitchen. Change your tier whenever you like." className="border-y border-line bg-white">
          <div className="grid items-stretch gap-5 md:grid-cols-3">{Object.values(PLANS).map((p) => {
            const pop = p.id === 'standard'
            return <div key={p.id} className={`flex flex-col overflow-hidden rounded-2xl border bg-white ${pop ? 'border-brand ring-1 ring-brand' : 'border-line'}`}>
              <Photo k={{ essential: 'steelThali', standard: 'paneer', protein: 'chicken' }[p.id]} alt={`${p.name} meal`} w={720} className="h-44" />
              <div className="flex flex-1 flex-col p-6"><div className="flex items-center justify-between gap-2"><h3 className="text-lg">{p.name}</h3>{pop && <Tag tone="orange">Most Popular</Tag>}</div>
                <p className="mt-2"><span className="text-4xl font-extrabold tracking-tight">{inr(p.price)}</span><span className="text-muted">/meal</span></p>
                <ul className="mt-5 mb-6 space-y-2">{p.items.map((x) => <li key={x} className="flex gap-2.5"><Check size={17} className="mt-1 shrink-0 text-success" />{x}</li>)}</ul>
                <Btn variant={pop ? 'primary' : 'outline'} className="mt-auto w-full" onClick={() => enter(`/subscription?plan=${p.id}`)}>Choose {p.name}</Btn></div></div>
          })}</div>
        </Section>

        <Section id="kitchens" title="Partner Kitchens" sub="Three vetted kitchens serve the demo campus. Swap between them any day before cut-off.">
          <div className="grid gap-5 md:grid-cols-3">{KITCHENS.map((k) => <Card as="div" key={k.id} className="flex gap-4 p-4"><Photo k={k.photo} alt="" w={300} className="size-24 shrink-0 rounded-xl" /><div className="min-w-0"><h3 className="text-base">{k.name}</h3><p className="mt-1 text-[13px] text-muted">{k.type}, {k.area}</p><p className="mt-2 flex flex-wrap items-center gap-2"><Rating v={k.rating} /><Tag tone="green"><ShieldCheck size={13} />Audit {k.audit}/100</Tag></p></div></Card>)}</div>
        </Section>

        <Section id="economics" title="One rider, thirty tiffins" sub="Scheduled batches and reusable boxes turn a loss-making meal into a profitable one, at less than half the price." className="border-y border-line bg-white">
          <div className="overflow-hidden rounded-[14px] border border-line"><EconTable /></div>
        </Section>

        <Section title="Built into the Swiggy ecosystem">
          <ul className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">{BENEFITS.map(([I, t, d]) => <li key={t} className="flex gap-4"><I size={22} className="mt-0.5 shrink-0 text-brand-dark" /><div><h3 className="text-base">{t}</h3><p className="mt-1 text-muted">{d}</p></div></li>)}</ul>
        </Section>

        <div className="mx-auto max-w-[1280px] px-5 pb-20 lg:px-8"><div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-ink px-8 py-12 text-white lg:px-14"><h2 className="max-w-[16ch] text-3xl lg:text-[40px]">Make every campus meal smarter.</h2><Btn size="lg" onClick={() => enter('/subscription')}>Start Your Subscription</Btn></div></div>
      </main>
      <footer className="border-t border-line bg-white"><div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-6 px-5 py-8 lg:px-8"><Logo /><p className="max-w-[72ch] text-[13px] text-muted">Student concept prototype for the Swiggy Food for Thought Challenge 2.0 (2026–27). Not an official Swiggy product. Kitchens, balances and figures are illustrative, and no real payments are made. Food photos from Unsplash.</p></div></footer>
    </>
  )
}
