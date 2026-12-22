import { useEffect, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { CircleCheck, ScanLine, TriangleAlert } from 'lucide-react'
import { useStore } from '../state/store.jsx'
import { PENALTY, boxStatus, returnStreak } from '../state/reducer.js'
import { SLOT_LABEL, fmtDay, fmtTime, inr } from '../lib/time.js'
import { Banner, Btn, Card, Field, Kpi, Kpis, Modal, PageHead, Row, Split, Table, Tag, inputCls } from '../components/ui.jsx'

const TONE = { 'With Student': 'blue', 'Pending Return': 'amber', Returned: 'green', 'Penalty Applied': 'red' }

export default function TiffinReturn() {
  const { state: s, dispatch, toast } = useStore()
  const out = s.boxes.filter((b) => b.status === 'out')
  const overdue = out.filter((b) => boxStatus(s, b) === 'Pending Return')
  const current = out[out.length - 1] ?? s.boxes[0]
  const [id, setId] = useState(out[out.length - 1]?.id ?? 'TIFFIN-BIT-001')
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState(null)
  const [all, setAll] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const verify = (code) => {
    const c = code.trim().toUpperCase()
    if (!/^TIFFIN-BIT-\d{3}$/.test(c)) return setResult(['error', 'That is not a tiffin code. Codes look like TIFFIN-BIT-001.'])
    const b = s.boxes.find((x) => x.id === c && x.status === 'out')
    if (!b) return setResult(['error', s.boxes.some((x) => x.id === c && x.status === 'penalty') ? `${c} was already charged as lost at month end.` : s.returns.some((r) => r.id === c) ? `${c} is already returned.` : `${c} is not issued to you.`])
    dispatch({ type: 'RETURN', id: c })
    setResult(['ok', `${c} returned at ${fmtTime(s.now)}.`])
    toast(`${c} returned. Streak updated.`)
    const next = out.find((x) => x.uid !== b.uid)
    if (next) setId(next.id)
  }
  const scan = () => { setResult(null); setScanning(true); timer.current = setTimeout(() => { setScanning(false); verify(id) }, 1500) }
  const rows = all ? s.returns : s.returns.slice(0, 8)
  return (
    <>
      <PageHead title="Tiffin Return" sub="Every steel box carries a QR tag. Scan it when you hand it back and it goes out again tomorrow." />
      <div className="space-y-6">
        <Kpis><Kpi label="Tiffins returned" value={s.returns.length} /><Kpi label="Return streak" value={`${returnStreak(s)} on time`} tone="text-success" /><Kpi label="Pending returns" value={out.length} note={overdue.length ? `${overdue.length} overdue` : out.length ? 'Not overdue yet' : 'All clear'} tone={overdue.length ? 'text-warning' : ''} /><Kpi label="At risk at month end" value={inr(out.length * PENALTY)} note={`${inr(PENALTY)} per unreturned box`} /></Kpis>
        {out.length > 0 ? <Banner tone={overdue.length ? 'amber' : 'orange'} icon={TriangleAlert}>{out.map((b) => b.id).join(' and ')} {out.length > 1 ? 'are' : 'is'} still with you. Any box not returned by month end costs {inr(PENALTY)} from your khata.</Banner> : <Banner tone="green" icon={CircleCheck}>No pending returns. You won't be charged a container penalty.</Banner>}
        <Split aside={<>
          <Card className="p-5"><h2 className="mb-1 text-base">Assigned container</h2>{current && <><dl className="divide-y divide-line"><Row k="Container ID">{current.id}</Row><Row k="Type">3-tier steel, insulated</Row><Row k="Issued">{fmtDay(current.issued)}, {SLOT_LABEL[current.slot]}</Row><Row k="Status"><Tag tone={TONE[boxStatus(s, current)]}>{boxStatus(s, current)}</Tag></Row></dl></>}</Card>
          <Card className="p-5"><h2 className="text-base">Month-end check</h2><p className="mt-1 mb-4 text-sm text-muted">See what happens when a box never comes back.</p><Btn variant="danger" disabled={!out.length} onClick={() => setConfirm(true)}>Simulate {inr(PENALTY)} penalty</Btn></Card>
        </>}>
          <Card className="grid gap-8 p-6 md:grid-cols-[260px_minmax(0,1fr)]">
            <div className="relative mx-auto grid aspect-square w-full max-w-[260px] place-items-center overflow-hidden rounded-2xl bg-ink">
              <div className="rounded-xl bg-white p-4"><QRCodeSVG value={id || 'TIFFIN'} size={132} fgColor="#202124" /></div>
              {['top-4 left-4 border-t-4 border-l-4 rounded-tl-lg', 'top-4 right-4 border-t-4 border-r-4 rounded-tr-lg', 'bottom-4 left-4 border-b-4 border-l-4 rounded-bl-lg', 'bottom-4 right-4 border-b-4 border-r-4 rounded-br-lg'].map((c) => <span key={c} className={`absolute size-9 border-brand ${c}`} />)}
              {scanning && <span className="absolute inset-x-6 h-0.5 bg-brand shadow-[0_0_12px_3px_#fc8019]" style={{ animation: 'scan 1.5s ease-in-out infinite' }} />}
            </div>
            <div><h2 className="text-lg">Scan the box at the gate</h2><p className="mt-1 mb-5 text-sm text-muted">The scanner here is simulated. It reads the code shown, or you can type an ID.</p>
              <Btn size="lg" className="mb-5 w-full" disabled={scanning || !id} onClick={scan}><ScanLine size={18} />{scanning ? 'Scanning…' : 'Scan QR code'}</Btn>
              <form onSubmit={(e) => { e.preventDefault(); verify(id) }} className="flex items-end gap-2"><div className="min-w-0 flex-1"><Field label="Container ID"><input className={inputCls} value={id} onChange={(e) => { setId(e.target.value.toUpperCase()); setResult(null) }} placeholder="TIFFIN-BIT-001" /></Field></div><Btn type="submit" variant="outline" disabled={scanning}>Verify return</Btn></form>
              {result && <p role="status" className={`mt-3 text-sm font-semibold ${result[0] === 'ok' ? 'text-green-700' : 'text-danger'}`}>{result[1]}</p>}
            </div>
          </Card>
          <Card><h2 className="border-b border-line p-4 text-lg">Return history</h2><Table head={['Container', 'Issued with', 'Returned', 'Result']}>{rows.map((r) => <tr key={r.uid}><td className="font-semibold whitespace-nowrap">{r.id}</td><td className="whitespace-nowrap">{fmtDay(r.issued)}, {SLOT_LABEL[r.slot]}</td><td className="whitespace-nowrap">{fmtDay(r.returned)}</td><td><Tag tone={r.onTime ? 'green' : 'amber'}>{r.onTime ? 'On time' : 'Late'}</Tag></td></tr>)}</Table>{s.returns.length > 8 && <div className="border-t border-line p-3 text-center"><Btn variant="ghost" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${s.returns.length} returns`}</Btn></div>}</Card>
        </Split>
      </div>
      {confirm && <Modal title="Apply month-end penalty?" onClose={() => setConfirm(false)}><p className="mb-5 text-muted">{inr(out.length * PENALTY)} will be deducted for {out.map((b) => b.id).join(' and ')}, and the penalty will appear in your khata.</p><div className="flex justify-end gap-2"><Btn variant="outline" onClick={() => setConfirm(false)}>Cancel</Btn><Btn variant="danger" onClick={() => { dispatch({ type: 'PENALTY' }); setConfirm(false); toast('Container penalty applied.', 'error') }}>Apply penalty</Btn></div></Modal>}
    </>
  )
}
