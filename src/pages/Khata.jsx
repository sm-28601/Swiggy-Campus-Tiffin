import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Download, Lock, Plus, Printer, RefreshCcw } from 'lucide-react'
import { useStore } from '../state/store.jsx'
import { PENALTY, totals } from '../state/reducer.js'
import { fmtDate, fmtDay, fmtTime, inr } from '../lib/time.js'
import { Btn, Card, Kpi, Kpis, Modal, PageHead, Table, Tag, inputCls } from '../components/ui.jsx'
import { C, Tip, axis, grid } from '../components/charts.jsx'

const TONE = { Deposit: 'green', 'Skip Credit': 'orange', 'Container Penalty': 'red', 'Swap Adjustment': 'blue', Refund: 'blue', Rollover: 'blue' }
const FILTERS = { all: 'All types', Deposit: 'Deposits', deduct: 'Meal deductions', 'Skip Credit': 'Skip credits', 'Container Penalty': 'Penalties' }

export default function Khata() {
  const { state: s, balance, dispatch, toast } = useStore()
  const [modal, setModal] = useState(null)
  const [filter, setFilter] = useState('all')
  const [limit, setLimit] = useState(12)
  const t = totals(s)
  let run = 0
  const ledger = s.ledger.map((x) => ({ ...x, after: (run += x.amount) })).reverse()
  const list = ledger.filter((x) => filter === 'all' || x.type === filter || (filter === 'deduct' && x.type.endsWith('Deduction')))
  const byDay = {}
  for (const x of s.ledger) if (!['Deposit', 'Refund', 'Rollover'].includes(x.type)) byDay[x.date] = (byDay[x.date] ?? 0) - x.amount
  const chart = Object.entries(byDay).map(([date, spent]) => ({ date, spent }))
  const top = Math.ceil(Math.max(50, ...chart.map((c) => c.spent)) / 50) * 50
  const out = s.boxes.filter((b) => b.status === 'out')

  const csv = () => {
    const cell = (v) => { const x = String(v); return `"${(/^[=+\-@]/.test(x) && Number.isNaN(+x) ? `'${x}` : x).replaceAll('"', '""')}"` }
    const rows = [['ID', 'Date', 'Time', 'Type', 'Details', 'Amount (INR)', 'Balance (INR)'], ...[...ledger].reverse().map((x) => [x.id, x.date, fmtTime(x.time), x.type, x.note, x.amount, x.after])]
    const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `campus-tiffin-statement-${s.today}.csv` })
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('Statement downloaded as CSV.')
  }
  const monthEnd = (mode) => { dispatch({ type: 'MONTH_END', mode }); setModal(null); toast(mode === 'refund' ? 'Refund simulated. No real money moved.' : 'Balance rolled over to next month.') }
  const afterPenalty = balance - out.length * PENALTY
  return (
    <>
      <PageHead title="Digital Khata" sub="Every rupee in and out of your tiffin wallet.">
        <Btn variant="outline" className="no-print" onClick={() => window.print()}><Printer size={16} />Print</Btn><Btn variant="outline" className="no-print" onClick={csv}><Download size={16} />Download Statement</Btn>
      </PageHead>
      <div className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-[minmax(340px,30%)_minmax(0,1fr)]">
          <div className="flex flex-col rounded-2xl bg-ink p-7 text-white">
            <p className="flex items-center gap-2 text-sm font-semibold text-zinc-300"><Lock size={15} />Tiffin Wallet, locked to meals</p>
            <p className="mt-3 text-[52px] leading-none font-extrabold tracking-tight">{inr(balance)}</p>
            <p className="mt-3 text-sm text-zinc-300">Simulated Ledger — No Real Payments</p>
            <div className="no-print mt-auto flex flex-wrap gap-2 pt-8"><Btn onClick={() => setModal('add')}><Plus size={16} />Add Demo Balance</Btn><Btn variant="outline" className="border-transparent" onClick={() => setModal('month')}><RefreshCcw size={15} />Month-End Rollover / Refund</Btn></div>
          </div>
          <Card className="p-5"><h2 className="text-base">Daily spending this month</h2><p className="mb-3 text-[13px] text-muted">Net of skip credits, in rupees</p>
            <ResponsiveContainer width="100%" height={220}><BarChart data={chart} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}><CartesianGrid {...grid} /><XAxis dataKey="date" {...axis} tickFormatter={(d) => +d.slice(8)} /><YAxis {...axis} width={52} tickFormatter={(v) => `₹${v}`} domain={[0, top]} ticks={Array.from({ length: top / 50 + 1 }, (_, i) => i * 50)} /><Tooltip cursor={{ fill: '#FFF2E6' }} content={<Tip fmt={inr} title={fmtDay} />} /><Bar dataKey="spent" name="Spent" fill={C.orange} radius={[4, 4, 0, 0]} maxBarSize={28} /></BarChart></ResponsiveContainer>
          </Card>
        </div>
        <Kpis><Kpi label="Total Deposited" value={inr(t.deposited)} /><Kpi label="Total Spent" value={inr(t.spent)} note="Includes today's booked meals" /><Kpi label="Meals Consumed" value={t.consumed} /><Kpi label="Remaining Balance" value={inr(balance)} note={t.refunded ? `${inr(t.refunded)} refunded` : null} /></Kpis>
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4"><h2 className="text-lg">Transactions</h2><select aria-label="Filter transactions" className={`${inputCls} no-print !w-48`} value={filter} onChange={(e) => setFilter(e.target.value)}>{Object.entries(FILTERS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          {list.length ? <Table head={['Date', 'Type', 'Details', 'Amount', 'Balance']} right={[3, 4]}>{list.slice(0, limit).map((x) => <tr key={x.id}><td className="whitespace-nowrap">{fmtDate(x.date)}<span className="block text-xs text-muted">{fmtTime(x.time)}</span></td><td><Tag tone={TONE[x.type]}>{x.type}</Tag></td><td className="min-w-48">{x.note}</td><td className={`text-right font-semibold whitespace-nowrap ${x.amount > 0 ? 'text-success' : ''}`}>{x.amount > 0 ? '+' : ''}{inr(x.amount)}</td><td className="text-right whitespace-nowrap text-muted">{inr(x.after)}</td></tr>)}</Table> : <p className="p-10 text-center text-muted">No {FILTERS[filter].toLowerCase()} yet.</p>}
          {list.length > limit && <div className="no-print border-t border-line p-3 text-center"><Btn variant="ghost" onClick={() => setLimit(999)}>Show all {list.length} transactions</Btn></div>}
        </Card>
      </div>
      {modal === 'add' && <Modal title="Add Demo Balance" onClose={() => setModal(null)}><p className="-mt-2 mb-4 text-sm text-muted">Simulated top-up. No payment is taken.</p><div className="grid grid-cols-3 gap-2">{[500, 1000, 2500].map((a) => <Btn key={a} variant="outline" size="lg" onClick={() => { dispatch({ type: 'DEPOSIT', amount: a }); setModal(null); toast(`${inr(a)} added to your khata.`) }}>+{inr(a)}</Btn>)}</div></Modal>}
      {modal === 'month' && <Modal title="Month-End Rollover / Refund" onClose={() => setModal(null)}>
        {s.monthClosed ? <><p className="mb-5 text-muted">This month is already closed ({s.monthClosed === 'refund' ? 'refunded' : 'rolled over'}). Start the next demo day to run it again.</p><Btn className="w-full" onClick={() => setModal(null)}>Got it</Btn></> : <>
          <dl className="divide-y divide-line text-sm"><div className="flex justify-between py-2"><dt className="text-muted">Balance now</dt><dd className="font-semibold">{inr(balance)}</dd></div>{out.map((b) => <div key={b.uid} className="flex justify-between py-2 text-danger"><dt>{b.id} not returned</dt><dd className="font-semibold">-{inr(PENALTY)}</dd></div>)}<div className="flex justify-between py-2 text-base"><dt className="font-semibold">Closing balance</dt><dd className="font-bold">{inr(afterPenalty)}</dd></div></dl>
          <div className="mt-5 grid gap-2 sm:grid-cols-2"><Btn onClick={() => monthEnd('rollover')}>Roll over</Btn><Btn variant="outline" disabled={afterPenalty <= 0} onClick={() => monthEnd('refund')}>Refund {inr(Math.max(0, afterPenalty))}</Btn></div><p className="mt-3 text-xs text-muted">Simulation only. After a refund, meals go on hold until you add balance.</p></>}
      </Modal>}
    </>
  )
}
