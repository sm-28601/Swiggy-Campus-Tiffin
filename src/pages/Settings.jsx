import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { useStore } from '../state/store.jsx'
import { COLLEGES, ZONES } from '../data/catalog.js'
import { Btn, Card, Field, Modal, PageHead, Switch, inputCls } from '../components/ui.jsx'
import { ClockControls } from '../components/domain.jsx'

export default function Settings() {
  const { state: s, dispatch, toast } = useStore()
  const [f, setF] = useState(s.profile)
  const [ask, setAsk] = useState(false)
  const valid = f.name.trim() && +f.budget >= 500
  const dirty = ['name', 'college', 'zone', 'budget'].some((k) => String(f[k]) !== String(s.profile[k]))
  const save = (e) => { e.preventDefault(); const patch = { name: f.name.trim(), college: f.college, zone: f.zone, budget: Math.round(+f.budget) }; dispatch({ type: 'PROFILE', patch }); setF({ ...f, ...patch }); toast('Changes saved.') }
  const Pref = ({ k, t, d }) => <div className="flex items-center justify-between gap-6 py-3"><div><p className="font-semibold">{t}</p><p className="text-[13px] text-muted">{d}</p></div><Switch label={t} on={s.profile[k]} onChange={(v) => { dispatch({ type: 'PROFILE', patch: { [k]: v } }); setF((x) => ({ ...x, [k]: v })) }} /></div>
  return (
    <>
      <PageHead title="Settings" />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card className="p-6"><h2 className="mb-5 text-lg">Profile and delivery</h2>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field label="Name"><input className={inputCls} value={f.name} maxLength={40} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
            <Field label="Student Rewards ID"><input className={`${inputCls} bg-zinc-50 text-muted`} value={s.profile.rewardsId} readOnly /></Field>
            <Field label="College"><select className={inputCls} value={f.college} onChange={(e) => setF({ ...f, college: e.target.value })}>{COLLEGES.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Campus drop zone"><select className={inputCls} value={f.zone} onChange={(e) => setF({ ...f, zone: e.target.value })}>{ZONES.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Monthly food budget (₹)" hint="Sahayak uses this. Minimum ₹500."><input type="number" min="500" step="100" className={inputCls} value={f.budget} onChange={(e) => setF({ ...f, budget: e.target.value })} /></Field>
            <div className="flex items-end justify-end sm:col-span-2"><Btn type="submit" disabled={!valid || !dirty}>Save changes</Btn></div>
          </form></Card>
        <div className="space-y-6">
          <Card className="p-6"><h2 className="mb-2 text-lg">Reminders</h2><div className="divide-y divide-line"><Pref k="notifyMenu" t="8:00 AM menu drop" d="When the day's menu goes live" /><Pref k="notifyCutoff" t="Cut-off approaching" d="30 minutes before lunch and dinner lock" /></div></Card>
          <Card className="p-6"><h2 className="mb-4 text-lg">Demo controls</h2><div className="mb-4 flex items-center justify-between gap-6"><div><p className="font-semibold">Demo Mode</p><p className="text-[13px] text-muted">Simulated clock. Turn it off to follow real time.</p></div><Switch label="Demo Mode" on={s.demoMode} onChange={(v) => dispatch({ type: 'SET', patch: { demoMode: v } })} /></div>{s.demoMode && <ClockControls />}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5"><div><p className="font-semibold">Reset Demo Data</p><p className="text-[13px] text-muted">Back to ₹2,500, 18 meals and 10:30 AM.</p></div><Btn variant="danger" onClick={() => setAsk(true)}><RotateCcw size={15} />Reset Demo Data</Btn></div></Card>
        </div>
      </div>
      {ask && <Modal title="Reset demo data?" onClose={() => setAsk(false)}><p className="mb-5 text-muted">Your skips, swaps, khata entries, chats and profile changes will be cleared from this browser.</p><div className="flex justify-end gap-2"><Btn variant="outline" onClick={() => setAsk(false)}>Cancel</Btn><Btn variant="danger" onClick={() => { dispatch({ type: 'RESET' }); setAsk(false); setF({ ...f, name: 'Sahil', college: COLLEGES[0], zone: ZONES[0], budget: 5500 }); toast('Demo data reset.') }}>Reset Demo Data</Btn></div></Modal>}
    </>
  )
}
