import Badge from '../../components/common/Badge'
import MenuList from '../../components/common/MenuList'
import AddOnList from '../../components/common/AddOnList'
import { M } from '../../utils/format'
import { tot, perHead, addonTotal } from '../../utils/pricing'

export default function Confirmation({ last: b }) {
  const dp = b.pay[0] || b.pending[0]          // the down payment (waiting for admin confirmation if cash)
  const waiting = !b.pay.length
  const rows = [['Event', b.t], ['Date', b.d], ['Venue', b.v], ...(b.cm ? [['Color motif', b.cm]] : []), ['Guests', b.g], ['Rate per head', M(perHead(b))], ...(addonTotal(b) > 0 ? [['Add-ons', M(addonTotal(b))]] : []), ['Total', M(tot(b))],
    [`Down payment (${dp.m})${waiting ? ', awaiting confirmation' : ''}`, M(dp.a)], ['Balance', M(tot(b) - dp.a)]]
  return (
    <div className="wrap" style={{ maxWidth: 560 }}>
      <div className="card">
        <h2>Booking submitted</h2>
        <p>Your reference number</p>
        <div className="big">{b.id}</div><Badge s={b.s} />
        {rows.map(([k, v]) => <div className="row" key={k}><span>{k}</span><b>{v}</b></div>)}
        <h3 style={{ marginTop: 16 }}>Your menu</h3>
        <MenuList menu={b.menu} />
        <AddOnList b={b} />
        {b.out && <p className="lg">Your venue is outside Calbayog City proper. Pastora’s will quote the transportation fee.</p>}
        {waiting && <p className="lg">Your down payment will be marked as received once Pastora’s confirms it.</p>}
        <p className="lg">Pastora’s will review your request and confirm it. You can check the status anytime.</p>
        <a className="btn" href="#my-bookings">View my bookings</a>{' '}<a className="btn alt" href="#home">Back home</a>
      </div>
    </div>
  )
}
