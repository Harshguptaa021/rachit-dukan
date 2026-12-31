import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStore } from '../context/Store';
import { money, off, wa, lines } from '../utils/format';

export default function Product() {
  const { id } = useParams();
  const { products, shop, add } = useStore();
  const [pick, setPick] = useState('');
  const p = products.find((x) => x._id === id);
  if (!p) return <p>Product not found.</p>;
  const photos = [p.img, ...(p.imgs || [])].filter(Boolean);
  const reviews = lines(p.reviews).map((x) => { const [n, s, ...t] = x.split('|'); return { n, s: Math.min(5, Math.round(+s)), t: t.join('|') }; }).filter((r) => r.s >= 1);
  const avg = reviews.length && (reviews.reduce((a, r) => a + r.s, 0) / reviews.length).toFixed(1);
  const name = `${p.brand} ${p.name}`;
  const specs = [`Brand: ${p.brand}`, `Category: ${p.cat}`, ...lines(p.specs)];
  return (
    <div className="max-w-3xl mx-auto space-y-3">
      <div className="box space-y-2">
        {photos.length ? <img src={pick && photos.includes(pick) ? pick : photos[0]} alt={name} className="h-72 w-full object-contain" /> : <div className="text-8xl text-center">{p.icon || '📦'}</div>}
        <div className="flex gap-2">{photos.map((x) => <img key={x} src={x} alt="" onClick={() => setPick(x)} className="size-16 object-contain cursor-pointer border rounded" />)}</div>
        <h1 className="text-2xl font-extrabold">{name}</h1>
        {reviews.length > 0 && <p>★ {avg} ({reviews.length} reviews)</p>}
        <p className="text-3xl font-extrabold">{money(p.price)}</p>
        {off(p) > 0 && <p><s>{money(p.mrp)}</s> <b className="text-green-700">{off(p)}% off</b></p>}
        {p.stock ? <><button className="btn mr-2" onClick={() => add(p._id)}>Add to cart</button><Link className="btn btn2" to={`/checkout?buy=${p._id}`}>Buy now</Link></> : <p>Out of stock</p>}
        <p><a className="underline" href={wa(`I have a question about ${name}`)} target="_blank" rel="noopener">Ask a question</a></p>
      </div>
      {p.points && <div className="box"><h2 className="font-bold">Highlights</h2><ul className="list-disc pl-5">{lines(p.points).map((x) => <li key={x}>{x}</li>)}</ul></div>}
      {p.about && <div className="box"><h2 className="font-bold">Description</h2><p className="whitespace-pre-line">{p.about}</p></div>}
      <div className="box"><h2 className="font-bold">Specifications</h2>{specs.map((x) => <p key={x} className="border-b py-1">{x}</p>)}</div>
      <div className="box"><h2 className="font-bold">Delivery and warranty</h2><p>Delivery: {p.eta || shop.delivery?.time || 'store will confirm'}</p><p>Warranty: {p.warranty || 'Please ask the store'}</p></div>
      <div className="box space-y-2"><h2 className="font-bold">Customer reviews</h2>
        {reviews.length ? reviews.map((r, i) => <p key={i}>{'★'.repeat(r.s)} <b>{r.n}</b><br />{r.t}</p>) : <p>No reviews yet.</p>}
        <a className="btn" href={wa(`My review for ${name}\nName: \nStars (1 to 5): \nReview: `)} target="_blank" rel="noopener">Send your review on WhatsApp</a>
      </div>
    </div>
  );
}
