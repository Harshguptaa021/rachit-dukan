import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/Store';
import { off, feeText } from '../utils/format';

export default function Home() {
  const { products, shop } = useStore();
  const [params] = useSearchParams();
  const q = (params.get('q') || '').toLowerCase();
  const blank = { cat: '', brand: '', min: '', max: '', stock: false, deal: false, sort: '' };
  const [f, setF] = useState(blank);
  const [at, setAt] = useState(0);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const slides = shop.offers?.length ? shop.offers : [{ text: 'Upgrade your home.' }, { text: 'Home delivery or store pickup' }];
  useEffect(() => { const t = setInterval(() => setAt((a) => a + 1), 4000); return () => clearInterval(t); }, []);
  const slide = slides[at % slides.length];

  const list = products.filter((p) => `${p.brand} ${p.name} ${p.cat}`.toLowerCase().includes(q)
    && (!f.cat || p.cat === f.cat) && (!f.brand || p.brand === f.brand)
    && p.price >= +f.min && p.price <= (+f.max || Infinity) && (!f.stock || p.stock) && (!f.deal || off(p)));
  if (f.sort) list.sort((a, b) => f.sort === 'low' ? a.price - b.price : f.sort === 'high' ? b.price - a.price : off(b) - off(a));
  const deals = products.filter((p) => p.stock && off(p)).sort((a, b) => off(b) - off(a)).slice(0, 4);
  const select = (k, label) => (
    <select className="input" aria-label={label} value={f[k]} onChange={set(k)}>
      <option value="">{label}</option>
      {[...new Set(products.map((p) => p[k]).filter(Boolean))].map((x) => <option key={x}>{x}</option>)}
    </select>
  );
  const grid = (l) => <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{l.map((p) => <ProductCard key={p._id} p={p} />)}</div>;

  return (
    <>
      <section className="rounded-3xl min-h-60 p-8 grid place-items-center text-center text-white bg-linear-to-br from-slate-950 to-blue-900">
        {slide.img && <img src={slide.img} alt="" className="max-h-48" />}
        <h1 className="text-4xl font-extrabold">{slide.text}</h1>
      </section>
      <div className="grid md:grid-cols-3 gap-3 my-4">
        <div className="box"><b>Delivery period</b><p>{shop.delivery?.time || 'The store will confirm'}</p></div>
        <div className="box"><b>Delivery area</b><p>{shop.delivery?.area || 'Ask the store'}</p></div>
        <div className="box"><b>Delivery charge</b><p>{feeText(shop.delivery?.fee)}{shop.delivery?.free != null && `, free from ₹${shop.delivery.free}`}</p></div>
      </div>
      {deals.length > 0 && <><h2 className="text-2xl font-extrabold my-3">Top deals</h2>{grid(deals)}</>}
      <h2 className="text-2xl font-extrabold my-3">Products ({list.length})</h2>
      <div className="box grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
        {select('cat', 'All categories')}{select('brand', 'All brands')}
        <input className="input" type="number" placeholder="Min price" value={f.min} onChange={set('min')} />
        <input className="input" type="number" placeholder="Max price" value={f.max} onChange={set('max')} />
        <label><input type="checkbox" checked={f.stock} onChange={set('stock')} /> In stock only</label>
        <label><input type="checkbox" checked={f.deal} onChange={set('deal')} /> Discounted only</label>
        <select className="input" aria-label="Sort" value={f.sort} onChange={set('sort')}>
          <option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="off">Biggest discount</option>
        </select>
        <button className="btn btn2" onClick={() => setF(blank)}>Reset filters</button>
      </div>
      {list.length ? grid(list) : <p>No matching products. Try resetting the filters.</p>}
    </>
  );
}
