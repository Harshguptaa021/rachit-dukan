import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/Store';
import { money, off } from '../utils/format';
export default function ProductCard({ p }) {
  const { add, shop } = useStore();
  const go = useNavigate();
  return (
    <article className="box flex flex-col gap-2">
      <Link to={`/product/${p._id}`}>
        {p.img ? <img src={p.img} alt={p.name} className="h-40 w-full object-contain" /> : <div className="h-40 grid place-items-center text-6xl">{p.icon || '📦'}</div>}
        <h3 className="font-semibold">{p.brand} {p.name}</h3>
      </Link>
      <small className="text-slate-500">{p.cat} | Delivery: {p.eta || shop.delivery?.time || 'store will confirm'}</small>
      <div className="mt-auto text-2xl font-extrabold">{money(p.price)}</div>
      {off(p) > 0 && <div><s className="text-slate-500">{money(p.mrp)}</s> <b className="text-green-700">{off(p)}% off</b></div>}
      <button className="btn" disabled={!p.stock} onClick={() => add(p._id)}>{p.stock ? 'Add to cart' : 'Out of stock'}</button>
      {p.stock && <button className="btn btn2" onClick={() => go(`/checkout?buy=${p._id}`)}>Buy now</button>}
    </article>
  );
}
