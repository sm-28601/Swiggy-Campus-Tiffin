import { useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Info } from 'lucide-react'
import EconTable from '../components/EconTable.jsx'
import { Banner, Btn, Card, Kpi, Kpis, PageHead, Table, Tabs } from '../components/ui.jsx'
import { C, Tip, axis, grid } from '../components/charts.jsx'
import { KITCHEN_PERF, MONTHS, PHASES, WEEKS } from '../data/pilot.js'
import { CT_COST, CT_NET, ECON, OD_COST, OD_NET } from '../data/economics.js'
import { inr } from '../lib/time.js'

const pct = (v) => `${v}%`
const num = (v) => v.toLocaleString('en-IN')
const label = { fill: '#202124', fontSize: 12, fontWeight: 700 }
const target = (value, position = 'insideTopRight') => ({ value, position, fill: '#202124', fontSize: 12, fontWeight: 600 })

function Chart({ title, sub, children, head, rows, action, h = 250 }) {
  const [table, setTable] = useState(false)
  return (
    <Card className="p-5"><div className="mb-4 flex items-start justify-between gap-3"><div><h2 className="text-base">{title}</h2><p className="text-[13px] text-muted">{sub}</p></div><div className="flex flex-wrap justify-end gap-2">{!table && action}<Btn size="sm" variant="ghost" onClick={() => setTable(!table)}>{table ? 'Chart' : 'Table'}</Btn></div></div>
      {table ? <div className="overflow-y-auto" style={{ height: h }}><Table head={head}>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</Table></div> : <ResponsiveContainer width="100%" height={h}>{children}</ResponsiveContainer>}</Card>
  )
}

export default function Analytics() {
  const [grow, setGrow] = useState('pilot')
  const last = WEEKS[WEEKS.length - 1]
  const econ = [...ECON.map((r) => ({ name: r.name, od: r.od, ct: r.ct })), { name: 'Total of the three', od: OD_COST, ct: CT_COST }]
  const m = { top: 22, right: 12, left: 0, bottom: 0 }
  return (
    <>
      <PageHead title="Business Analytics" sub="Phase 1 pilot in two Bengaluru clusters, week 12 view." />
      <div className="space-y-6">
        <Banner tone="orange" icon={Info}><b>Illustrative Pilot Estimates.</b> These figures model the pitch. They are not real Swiggy data.</Banner>
        <Kpis><Kpi label="Subscribed students" value={num(last.subs)} note="Phase 1 target: 500" /><Kpi label="Cut-off skip rate" value={pct(last.skip)} note="Target below 20%" tone="text-success" /><Kpi label="Container return rate" value={pct(last.ret)} note="Target above 92%" tone="text-success" /><Kpi label="Net contribution / meal" value={`+${inr(CT_NET[0])} to +${inr(CT_NET[1])}`} note={`On-demand: ${inr(OD_NET)}`} tone="text-success" /></Kpis>

        <Card className="overflow-hidden"><div className="grid xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="border-line max-xl:border-b xl:border-r"><div className="p-5 pb-2"><h2 className="text-lg">Unit economics per meal</h2><p className="text-sm text-muted">Batching and reusable boxes cut these three costs by {inr(OD_COST - CT_COST)}, from {inr(OD_COST)} to {inr(CT_COST)}.</p></div><EconTable /></div>
          <div className="p-5"><h3 className="text-base">Cost by component, ₹ per meal</h3>
            <ResponsiveContainer width="100%" height={340}><BarChart data={econ} margin={m} barGap={2} barCategoryGap="24%"><CartesianGrid {...grid} /><XAxis dataKey="name" {...axis} interval={0} tick={{ ...axis.tick, width: 90 }} height={46} /><YAxis {...axis} width={44} tickFormatter={(v) => `₹${v}`} /><Tooltip cursor={{ fill: '#FFF9F4' }} content={<Tip fmt={inr} />} /><Legend itemSorter={null} iconType="square" iconSize={10} wrapperStyle={{ fontSize: 13 }} formatter={(v) => <span style={{ color: '#202124' }}>{v}</span>} />
              <Bar dataKey="od" name="Traditional on-demand" fill={C.blue} radius={[4, 4, 0, 0]} maxBarSize={38}><LabelList dataKey="od" position="top" {...label} formatter={(v) => `₹${v}`} /></Bar><Bar dataKey="ct" name="Swiggy Campus Tiffin" fill={C.orange} radius={[4, 4, 0, 0]} maxBarSize={38}><LabelList dataKey="ct" position="top" {...label} formatter={(v) => `₹${v}`} /></Bar></BarChart></ResponsiveContainer></div>
        </div></Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Chart title="Subscription growth" sub={grow === 'pilot' ? 'Phase 1, active students by week' : 'Students at the end of each phase'} head={grow === 'pilot' ? ['Week', 'Students'] : ['Phase', 'Students']} rows={grow === 'pilot' ? WEEKS.map((w) => [w.week, w.subs]) : PHASES.map((p) => [p.phase, num(p.students)])} action={<Tabs label="Growth view" value={grow} onChange={setGrow} options={[['pilot', 'Pilot'], ['scale', 'Multi-campus']]} />}>
            {grow === 'pilot' ? <AreaChart data={WEEKS} margin={m}><CartesianGrid {...grid} /><XAxis dataKey="week" {...axis} /><YAxis {...axis} width={44} domain={[0, 600]} /><Tooltip content={<Tip fmt={num} />} /><ReferenceLine y={500} stroke="#202124" strokeDasharray="4 4" label={target('Target 500', 'insideTopLeft')} /><Area dataKey="subs" name="Students" stroke={C.orange} strokeWidth={2} fill={C.orange} fillOpacity={0.12} /></AreaChart>
              : <BarChart data={PHASES} margin={m}><CartesianGrid {...grid} /><XAxis dataKey="phase" {...axis} interval={0} /><YAxis {...axis} width={52} tickFormatter={(v) => (v ? `${v / 1000}k` : 0)} /><Tooltip cursor={{ fill: '#FFF9F4' }} content={<Tip fmt={num} />} /><Bar dataKey="students" name="Students" fill={C.orange} radius={[4, 4, 0, 0]} maxBarSize={56}><LabelList dataKey="students" position="top" {...label} formatter={num} /></Bar></BarChart>}
          </Chart>
          <Chart title="Daily meals delivered" sub="Average per serving day, after skips" head={['Week', 'Meals a day']} rows={WEEKS.map((w) => [w.week, w.meals])}>
            <BarChart data={WEEKS} margin={m}><CartesianGrid {...grid} /><XAxis dataKey="week" {...axis} /><YAxis {...axis} width={44} /><Tooltip cursor={{ fill: '#FFF9F4' }} content={<Tip fmt={num} />} /><Bar dataKey="meals" name="Meals a day" fill={C.orange} radius={[4, 4, 0, 0]} maxBarSize={28} /></BarChart>
          </Chart>
          <Chart title="Cut-off skip rate" sub="Share of booked meals skipped. Target below 20%" head={['Week', 'Skip rate']} rows={WEEKS.map((w) => [w.week, pct(w.skip)])}>
            <LineChart data={WEEKS} margin={m}><CartesianGrid {...grid} /><XAxis dataKey="week" {...axis} /><YAxis {...axis} width={44} domain={[0, 30]} tickFormatter={pct} /><Tooltip content={<Tip fmt={pct} />} /><ReferenceLine y={20} stroke="#202124" strokeDasharray="4 4" label={target('Target 20%')} /><Line dataKey="skip" name="Skip rate" stroke={C.orange} strokeWidth={2} dot={false} activeDot={{ r: 5 }} /></LineChart>
          </Chart>
          <Chart title="Container return rate" sub="Tiffins back on time. Target above 92%" head={['Week', 'Return rate']} rows={WEEKS.map((w) => [w.week, pct(w.ret)])}>
            <LineChart data={WEEKS} margin={m}><CartesianGrid {...grid} /><XAxis dataKey="week" {...axis} /><YAxis {...axis} width={48} domain={[80, 100]} tickFormatter={pct} /><Tooltip content={<Tip fmt={pct} />} /><ReferenceLine y={92} stroke="#202124" strokeDasharray="4 4" label={target('Target 92%', 'insideBottomRight')} /><Line dataKey="ret" name="Return rate" stroke={C.orange} strokeWidth={2} dot={false} activeDot={{ r: 5 }} /></LineChart>
          </Chart>
          <Chart title="Monthly revenue" sub="Meals delivered at the ₹95 average" head={['Month', 'Meals', 'Revenue']} rows={MONTHS.map((x) => [x.month, num(x.meals), inr(x.revenue)])}>
            <BarChart data={MONTHS} margin={m}><CartesianGrid {...grid} /><XAxis dataKey="month" {...axis} /><YAxis {...axis} width={52} tickFormatter={(v) => (v ? `₹${v / 100000}L` : 0)} /><Tooltip cursor={{ fill: '#FFF9F4' }} content={<Tip fmt={inr} />} /><Bar dataKey="revenue" name="Revenue" fill={C.orange} radius={[4, 4, 0, 0]} maxBarSize={56}><LabelList dataKey="revenue" position="top" {...label} formatter={(v) => `₹${(v / 100000).toFixed(1)}L`} /></Bar></BarChart>
          </Chart>
          <Chart title="Kitchen performance" sub="Average rating. Below 4.0 ★ triggers a review" head={['Kitchen', 'Rating']} rows={KITCHEN_PERF.map((k) => [k.name, `${k.rating.toFixed(1)}${k.rating < 4 ? ' (under review)' : ''}`])}>
            <BarChart data={KITCHEN_PERF} layout="vertical" margin={{ top: 18, right: 40, left: 0, bottom: 0 }}><CartesianGrid stroke={C.grid} horizontal={false} /><XAxis type="number" domain={[0, 5]} {...axis} /><YAxis type="category" dataKey="name" {...axis} width={140} /><Tooltip cursor={{ fill: '#FFF9F4' }} content={<Tip fmt={(v) => v.toFixed(1)} />} /><Bar dataKey="rating" name="Rating" radius={[0, 4, 4, 0]} maxBarSize={18}>{KITCHEN_PERF.map((k) => <Cell key={k.name} fill={k.rating < 4 ? C.danger : C.orange} />)}<LabelList dataKey="rating" position="insideLeft" {...label} fill="#fff" formatter={(v) => (v < 4 ? `${v} under review` : v.toFixed(1))} /></Bar><ReferenceLine x={4} stroke="#202124" strokeDasharray="4 4" label={target('4.0 ★', 'top')} /></BarChart>
          </Chart>
        </div>

        <Card className="p-6"><h2 className="text-lg">Three-phase rollout</h2><ol className="mt-4 grid gap-6 md:grid-cols-3">{[['Phase 1: Prove it', '2 Bengaluru clusters, 10 kitchens, 500 students and 1,200 QR-tagged tiffins, on a budget of about ₹5L.'], ['Phase 2: Fill the city', 'Add Bengaluru campuses once skip rate holds below 20% and returns stay above 92%.'], ['Phase 3: Go multi-campus', 'Repeat the cluster playbook in other student cities, with the 4.0 ★ kitchen guardrail in place.']].map(([t, d], i) => <li key={t} className={`border-t-4 pt-4 ${i === 0 ? 'border-brand' : 'border-zinc-200'}`}><h3 className="text-base">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></li>)}</ol></Card>
      </div>
    </>
  )
}
