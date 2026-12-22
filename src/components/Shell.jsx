import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeftRight, BadgeCheck, Bell, CalendarCheck, ChartColumn, ChefHat, ChevronDown, Clock, GraduationCap, LayoutDashboard, LogOut, Menu as MenuIcon, MessageCircle, QrCode, Settings, Truck, UtensilsCrossed, Wallet, X } from 'lucide-react'
import { useSeconds, useStore } from '../state/store.jsx'
import { fmtDay, fmtTime, inr } from '../lib/time.js'
import { Btn, Field, Modal, inputCls } from './ui.jsx'
import { ClockControls } from './domain.jsx'
import { COLLEGES } from '../data/catalog.js'

export const Logo = ({ short }) => (
  <span className="flex items-center gap-2.5">
    <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-brand"><svg viewBox="7 5 18 21" className="h-6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 10a4 4 0 0 1 8 0" /><rect x="8" y="11" width="16" height="13" rx="2.5" /><path d="M8 17.5h16" /></svg></span>
    <span className={`text-[15px] leading-tight font-bold whitespace-nowrap ${short ? 'max-sm:hidden' : ''}`}>Swiggy Campus Tiffin</span>
  </span>
)

function Pop({ label, trigger, children, className = '', w = 'w-72', onOpen }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => {
    if (!open) return
    const out = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', out); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', out); document.removeEventListener('keydown', esc) }
  }, [open])
  return (
    <div className="relative" ref={ref}>
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => { setOpen(!open); if (open) return; onOpen?.() }} className={`flex h-10 items-center gap-2 rounded-[10px] border border-line bg-white px-3 text-sm font-semibold transition-colors hover:border-brand ${className}`}>{trigger}</button>
      {open && <div className={`animate-pop absolute right-0 z-50 mt-2 rounded-xl border border-line bg-white p-4 shadow-pop max-sm:fixed max-sm:inset-x-4 max-sm:w-auto ${w}`}>{typeof children === 'function' ? children(() => setOpen(false)) : children}</div>}
    </div>
  )
}

function ClockPop() {
  const { state } = useStore()
  const sec = useSeconds()
  return (
    <Pop label={`Demo clock, ${fmtTime(state.now)}`} w="w-80" trigger={<><Clock size={16} className="text-brand-dark" /><span className="nums max-md:hidden">{fmtTime(state.now)}</span><span className="nums font-medium text-muted max-2xl:hidden">{String(sec).padStart(2, '0')}s</span></>}>
      <p className="font-semibold">{state.demoMode ? 'Demo clock' : 'Live clock'}</p>
      <p className="mb-3 text-[13px] text-muted">{fmtDay(state.today)}. {state.demoMode && 'Jump around the day to test the cut-off rules.'}</p>
      <ClockControls />
    </Pop>
  )
}

function Bells() {
  const { state, dispatch } = useStore()
  const unread = state.notes.filter((n) => !n.read).length
  return (
    <Pop label={`Notifications, ${unread} unread`} w="w-96" trigger={<span className="relative"><Bell size={17} />{unread > 0 && <span className="absolute -top-2 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] leading-none font-bold text-white">{unread}</span>}</span>}>
      <div className="mb-2 flex items-center justify-between"><p className="font-semibold">Notifications</p>{unread > 0 && <button type="button" className="text-[13px] font-semibold text-brand-ink hover:underline" onClick={() => dispatch({ type: 'READ_NOTES' })}>Mark all read</button>}</div>
      <ul className="-mx-2 max-h-80 overflow-y-auto">
        {state.notes.map((n) => <li key={n.id} className={`rounded-lg px-2 py-2 text-sm ${n.read ? 'text-muted' : ''}`}><p className="flex gap-2"><span className={`mt-2 size-1.5 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-brand'}`} />{n.text}</p><p className="pl-3.5 text-xs text-muted">{fmtDay(n.date)}, {fmtTime(n.time)}</p></li>)}
      </ul>
    </Pop>
  )
}

function Profile() {
  const { state, dispatch } = useStore()
  const nav = useNavigate()
  const kitchen = useLocation().pathname.startsWith('/kitchen')
  const go = (to) => () => nav(to)
  const item = 'flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm font-medium hover:bg-tint'
  return (
    <Pop label="Profile menu" trigger={<><span className="grid size-6 place-items-center rounded-full bg-ink text-[11px] font-bold text-white">{state.profile.name.trim()[0]?.toUpperCase() ?? 'S'}</span><span className="max-w-24 truncate max-lg:hidden">{state.profile.name}</span><ChevronDown size={15} className="text-muted max-sm:hidden" /></>}>
      <p className="font-semibold">{state.profile.name}</p>
      <p className="text-[13px] text-muted">{state.profile.college}</p>
      <p className="mb-3 text-[13px] text-muted">Rewards ID {state.profile.rewardsId}</p>
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-[10px] bg-tint p-1 text-[13px] font-semibold">
        <button type="button" onClick={go('/dashboard')} className={`flex h-9 items-center justify-center gap-1.5 rounded-[7px] ${!kitchen ? 'bg-white shadow-card' : 'text-brand-ink'}`}><GraduationCap size={15} />Student</button>
        <button type="button" onClick={go('/kitchen')} className={`flex h-9 items-center justify-center gap-1.5 rounded-[7px] ${kitchen ? 'bg-white shadow-card' : 'text-brand-ink'}`}><ChefHat size={15} />Kitchen</button>
      </div>
      <button type="button" className={item} onClick={go('/settings')}><Settings size={16} />Settings</button>
      <button type="button" className={item} onClick={() => { nav('/'); dispatch({ type: 'SET', patch: { loggedIn: false } }) }}><LogOut size={16} />Log out</button>
    </Pop>
  )
}

const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
const PUBLIC = [['overview', 'Overview'], ['how', 'How It Works'], ['kitchens', 'Partner Kitchens'], ['economics', 'Unit Economics']]

export function TopBar({ onMenu }) {
  const { state, balance, setVerify } = useStore()
  const { pathname } = useLocation()
  const nav = useNavigate()
  const landing = pathname === '/'
  const kitchen = pathname.startsWith('/kitchen')
  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[1680px] items-center gap-3 px-4 lg:px-6">
        {onMenu && <button type="button" aria-label="Open menu" onClick={onMenu} className="rounded-lg p-2 hover:bg-tint lg:hidden"><MenuIcon size={20} /></button>}
        <Link to="/" aria-label="Swiggy Campus Tiffin home"><Logo short={!landing || state.loggedIn} /></Link>
        {state.loggedIn && !kitchen && !landing && <span className="flex items-center gap-1 rounded-md bg-green-50 px-2 py-1 text-xs font-semibold whitespace-nowrap text-green-800 max-xl:hidden"><BadgeCheck size={14} />Student Rewards Verified</span>}
        {landing && <nav aria-label="Page sections" className={`mx-auto flex gap-1 ${state.loggedIn ? 'max-xl:hidden' : 'max-lg:hidden'}`}>{PUBLIC.map(([id, t]) => <button key={id} type="button" onClick={() => jump(id)} className="rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap text-muted hover:text-ink">{t}</button>)}</nav>}
        <div className="ml-auto flex items-center gap-2">
          {state.loggedIn || kitchen ? <>
            {!kitchen && <Link to="/khata" title="Digital Khata balance (simulated)" className="flex h-10 items-center gap-2 rounded-[10px] bg-tint px-3 text-sm font-bold text-brand-ink hover:bg-[#ffe6d1]"><Wallet size={16} /><span className="nums">{inr(balance)}</span></Link>}
            <ClockPop />{!kitchen && <Bells />}<Profile />
            {landing && <Btn className="max-md:hidden" onClick={() => nav('/dashboard')}>Open dashboard</Btn>}
          </> : <><Btn variant="ghost" className="max-sm:hidden" onClick={() => nav('/kitchen')}>For kitchens</Btn><Btn onClick={() => setVerify('/dashboard')}>Get Started</Btn></>}
        </div>
      </div>
    </header>
  )
}

const NAV = [
  ['/dashboard', LayoutDashboard, 'Overview'], ['/menu', UtensilsCrossed, "Today's Menu", '8:00 AM drop'], ['/subscription', CalendarCheck, 'My Subscription'],
  ['/skip-swap', ArrowLeftRight, 'Skip / Swap Meals'], ['/khata', Wallet, 'Digital Khata'], ['/tracking', Truck, 'Order Tracking'], ['/tiffin-return', QrCode, 'Tiffin Return', 'QR loop'],
  ['/assistant', MessageCircle, 'Campus Meal Sahayak', 'AI copilot'], ['/analytics', ChartColumn, 'Business Analytics', 'Pilot'], ['/settings', Settings, 'Settings'],
]
function SideNav({ rail, onGo }) {
  return (
    <nav aria-label="Student portal" className="space-y-1 p-3">
      {NAV.map(([to, I, t, sub]) => (
        <NavLink key={to} to={to} onClick={onGo} title={rail ? t : undefined} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-sm font-semibold transition-colors ${rail ? 'max-xl:justify-center' : ''} ${isActive ? 'bg-tint text-brand' : 'text-[#55555e] hover:bg-zinc-50 hover:text-ink'}`}>
          <I size={19} className="shrink-0" /><span className={`leading-tight ${rail ? 'max-xl:sr-only' : ''}`}>{t}{sub && <span className="block text-[11px] font-medium text-muted">{sub}</span>}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export function StudentShell() {
  const { state } = useStore()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  if (!state.loggedIn) return <Navigate to={`/?verify=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  return (
    <>
      <TopBar onMenu={() => setOpen(true)} />
      <div className="mx-auto flex max-w-[1680px]">
        <aside className="no-print sticky top-16 h-[calc(100vh-64px)] w-[72px] shrink-0 overflow-y-auto border-r border-line bg-white max-lg:hidden xl:w-60"><SideNav rail /></aside>
        <main className="min-w-0 flex-1 p-4 lg:p-6 xl:p-8"><Outlet /></main>
      </div>
      {open && <div className="fixed inset-0 z-50 bg-ink/45 lg:hidden" onClick={() => setOpen(false)}><div className="h-full w-72 overflow-y-auto bg-white" onClick={(e) => e.stopPropagation()}><div className="flex items-center justify-between border-b border-line p-4"><Logo /><button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="p-1"><X size={20} /></button></div><SideNav onGo={() => setOpen(false)} /></div></div>}
    </>
  )
}

export function VerifyModal() {
  const { state, dispatch, verify, setVerify, toast } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState(state.profile)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  if (!verify) return null
  const submit = (e) => {
    e.preventDefault()
    if (!f.name.trim()) return setErr('Enter your name.')
    if (!/^SRID-[A-Z]{3}-\d{6}$/.test(f.rewardsId.trim())) return setErr('Use the format SRID-BLR-204817.')
    setErr(''); setBusy(true)
    setTimeout(() => {
      dispatch({ type: 'PROFILE', patch: { name: f.name.trim(), college: f.college, rewardsId: f.rewardsId.trim() } })
      dispatch({ type: 'SET', patch: { loggedIn: true } })
      setBusy(false); setVerify(null); nav(verify)
      toast('Student Rewards ID verified.')
    }, 900)
  }
  return (
    <Modal title="Verify your Student Rewards ID" onClose={() => !busy && setVerify(null)}>
      <form onSubmit={submit} className="space-y-4">
        <p className="-mt-2 text-sm text-muted">Campus Tiffin opens for verified students. This demo is filled in for you and checks only the ID format.</p>
        <Field label="Name"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="College"><select className={inputCls} value={f.college} onChange={(e) => setF({ ...f, college: e.target.value })}>{COLLEGES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Student Rewards ID"><input className={inputCls} value={f.rewardsId} onChange={(e) => setF({ ...f, rewardsId: e.target.value.toUpperCase() })} /></Field>
        {err && <p role="alert" className="text-sm font-medium text-danger">{err}</p>}
        <Btn type="submit" className="w-full" disabled={busy}>{busy ? 'Verifying…' : 'Verify and continue'}</Btn>
      </form>
    </Modal>
  )
}
