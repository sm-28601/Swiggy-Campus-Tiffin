import { Table } from './ui.jsx'
import { CT_NET, CT_PRICE, ECON, OD_NET, OD_OTHER, OD_PRICE } from '../data/economics.js'
import { inr } from '../lib/time.js'

export default function EconTable() {
  return (
    <>
      <Table wrap head={['Per meal', `Traditional on-demand (${inr(OD_PRICE)})`, `Swiggy Campus Tiffin (${inr(CT_PRICE)} avg)`, 'Saved']} right={[1, 2, 3]}>
        {ECON.map((r) => <tr key={r.name}><td className="font-semibold">{r.name}</td>
          <td className="text-right">{inr(r.od)}{r.odNote && <span className="block text-xs text-muted">{r.odNote}</span>}</td>
          <td className="text-right font-semibold">{inr(r.ct)}{r.ctNote && <span className="block text-xs font-normal text-muted">{r.ctNote}</span>}</td>
          <td className="text-right font-semibold text-success">{inr(r.od - r.ct)}</td></tr>)}
        <tr className="bg-canvas text-base font-bold"><td>Net contribution / meal</td><td className="text-right text-danger">{inr(OD_NET)} <span className="text-sm">(loss)</span></td><td className="text-right text-success">+{inr(CT_NET[0])} to +{inr(CT_NET[1])} <span className="text-sm">(profit)</span></td><td /></tr>
      </Table>
      <p className="px-4 py-3 text-xs text-muted">Illustrative pilot estimates. The on-demand net also carries about {inr(OD_OTHER)} of costs not itemised here.</p>
    </>
  )
}
