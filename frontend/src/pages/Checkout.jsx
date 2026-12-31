import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useStore } from '../context/Store';
import { money, deliveryFee, feeText } from '../utils/format';

export default function Checkout() {
  const { items, products, shop } = useStore();
  const buy = useSearchParams()[0].get('buy');
  const go = useNavigate();
  const list = buy ? products.filter((p) => p._id === buy).map((p) => ({ ...p, qty: 1 })) : items;
  const [receive, setReceive] = useState('home');
  const [advance, setAdvance] = useState(0);
  const [sent, setSent] = useState(null);
  const [busy, setBusy] = useState(false);
  const total = list.reduce((s, p) => s + p.price * p.qty, 0);
  const pickup = receive === 'pickup';
  const fee = pickup ? 0 : deliveryFee(shop.delivery, total);
  const b = shop.booking || {};

  async function submit(e) {
    e.preventDefault();
    const { payment, ...customer } = Object.fromEntries(new FormData(e.target));
    if (pickup) { delete customer.address; delete customer.pincode; }
    setBusy(true);
    try {
      const { data } = await api.post('/orders', { receive, payment, customer, advance: receive === 'advance' ? advance : undefined, items: list.map((p) => ({ id: p._id, qty: p.qty })) });
      setSent(data);
    } catch (err) { toast.error(err.response?.data?.message || 'Could not save your order. Try again.'); }
    setBusy(false);
  }

  if (sent) return (
    <div className="box max-w-xl mx-auto space-y-3">
      <b>Your order is not sent yet. Tap below, then press Send in WhatsApp.</b>
      <pre className="whitespace-pre-wrap">{sent.message}</pre>
      <a className="btn" href={sent.whatsappUrl} target="_blank" rel="noopener">Send on WhatsApp</a>
    </div>
  );
  if (!list.length) return <p>Your cart is empty.</p>;
  const field = (name, label, props) => <label className="block">{label}<input className="input" name={name} required {...props} /></label>;
  return (
    <form onSubmit={submit} className="box max-w-xl mx-auto space-y-3">
      <button type="button" className="underline" onClick={() => go(-1)}>Back</button>
      <label className="block">How would you like your order?
        <select className="input" value={receive === 'advance' ? `a${advance}` : receive} onChange={(e) => {
          const v = e.target.value;
          if (v[0] === 'a') { setReceive('advance'); setAdvance(+v.slice(1)); } else setReceive(v);
        }}>
          <option value="home">Home delivery</option><option value="pickup">Store pickup</option>
          {b.amounts?.map((n) => <option key={n} value={`a${n}`}>Advance booking ₹{n}</option>)}
        </select>
      </label>
      {receive === 'advance' && <p className="bg-slate-100 p-3 rounded">Delivery: {b.time} after the advance is verified. {b.upi ? `UPI ID: ${b.upi}.` : 'The store will share payment details on WhatsApp.'} {b.terms}</p>}
      {field('name', 'Full name')}
      {field('mobile', 'Mobile number', { inputMode: 'numeric', pattern: '[6-9][0-9]{9}', title: '10-digit mobile number' })}
      {!pickup && field('address', 'Address (house, street, landmark)')}
      {field('city', 'City', { defaultValue: 'Narsinghpur' })}
      {!pickup && field('pincode', 'PIN code', { inputMode: 'numeric', pattern: '[0-9]{6}', title: '6-digit PIN code' })}
      <label className="block">Payment (for the balance, if booking with advance)
        <select className="input" name="payment"><option>Pay at store</option><option>Cash on delivery (subject to approval)</option><option>UPI (store will share details)</option></select>
      </label>
      <p><b>Items: {money(total)}</b> | Delivery: {feeText(fee)}{receive === 'advance' && ` | Balance: ${money(total + (fee ?? 0) - advance)}${fee == null ? ' + delivery charge' : ''}`}</p>
      <button className="btn" disabled={busy}>{busy ? 'Saving order…' : 'Review order'}</button>
    </form>
  );
}
