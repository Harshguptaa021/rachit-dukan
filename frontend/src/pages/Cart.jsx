import { Link } from 'react-router-dom';
import { useStore } from '../context/Store';
import { money, deliveryFee, feeText } from '../utils/format';
export default function Cart() {
  const { items, change, shop } = useStore();
  const total = items.reduce((s, p) => s + p.price * p.qty, 0);
  if (!items.length) return <p>Your cart is empty. <Link className="underline" to="/">Browse products</Link></p>;
  return (
    <div className="box max-w-xl mx-auto space-y-3">
      {items.map((p) => (
        <div key={p._id} className="flex gap-2 items-center">
          <span className="flex-1">{p.brand} {p.name}<br />{money(p.price)} × {p.qty}</span>
          <button className="btn btn2" aria-label="Remove one" onClick={() => change(p._id, -1)}>−</button>
          <button className="btn btn2" aria-label="Add one" onClick={() => change(p._id, 1)}>+</button>
          <button className="underline" onClick={() => change(p._id, -p.qty)}>Remove</button>
        </div>
      ))}
      <b className="block">Subtotal: {money(total)} | Home delivery: {feeText(deliveryFee(shop.delivery, total))}</b>
      <Link className="btn" to="/checkout">Proceed to checkout</Link>
    </div>
  );
}
