import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { money, lines } from '../utils/format';

const auth = () => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` } });
const errText = (e) => e.response?.data?.message || 'Nahi hua. Internet/server check karein.';

// Shrinks a phone photo so it can be saved with the product
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = bmp.width * k; c.height = bmp.height * k;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.75);
}

const Field = ({ label, big, value, onChange, ...p }) => {
  const Tag = big ? 'textarea' : 'input';
  return <label className="block font-semibold">{label}<Tag className="input font-normal" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...p} /></label>;
};

export default function Admin() {
  const [logged, setLogged] = useState(!!sessionStorage.getItem('token'));
  const [tab, setTab] = useState('Saman');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [shop, setShop] = useState(null);
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState('');

  const logout = () => { sessionStorage.removeItem('token'); setLogged(false); };
  const run = async (fn, ok) => {
    try { await fn(); if (ok) toast.success(ok); return true; }
    catch (e) { if (e.response?.status === 401) logout(); toast.error(errText(e)); return false; }
  };
  const load = () => run(async () => {
    const [p, s, o] = await Promise.all([api.get('/products'), api.get('/shop'), api.get('/orders', auth())]);
    setProducts(p.data); setShop(s.data); setOrders(o.data);
  });
  useEffect(() => { if (logged) load(); }, [logged]);

  if (!logged) return (
    <form className="box max-w-sm mx-auto space-y-3" onSubmit={(e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(e.target));
      run(async () => { const { data } = await api.post('/auth/login', body); sessionStorage.setItem('token', data.token); setLogged(true); });
    }}>
      <h1 className="text-2xl font-extrabold">Dukan Login</h1>
      <input className="input" name="email" type="email" placeholder="Email" required />
      <input className="input" name="password" type="password" placeholder="Password" required />
      <button className="btn w-full">Login</button>
    </form>
  );

  const bind = (k) => ({ value: edit[k], onChange: (v) => setEdit({ ...edit, [k]: v }) });
  const sb = (group, k) => ({ value: shop[group]?.[k], onChange: (v) => setShop({ ...shop, [group]: { ...shop[group], [k]: v } }) });
  const addPhotos = (e) => {
    const files = [...e.target.files].slice(0, 4);
    run(async () => {
      const pics = await Promise.all(files.map(shrink));
      setEdit((p) => { const all = [p.img, ...(p.imgs || []), ...pics].filter(Boolean).slice(0, 5); return { ...p, img: all[0], imgs: all.slice(1) }; });
    });
  };
  const save = async (e) => {
    e.preventDefault();
    const body = { ...edit, mrp: edit.mrp || null };
    if (await run(() => edit._id ? api.put(`/products/${edit._id}`, body, auth()) : api.post('/products', body, auth()), 'Saman save ho gaya')) { setEdit(null); load(); }
  };
  const saveShop = (e) => {
    e.preventDefault();
    const num = (x) => (x === '' || x == null ? null : Number(x));
    const amounts = String(shop.booking.amounts).split(',').map(Number).filter((n) => n > 0);
    run(() => api.put('/shop', { ...shop, delivery: { ...shop.delivery, fee: num(shop.delivery?.fee), free: num(shop.delivery?.free) }, booking: { ...shop.booking, amounts } }, auth()), 'Settings save ho gayi');
  };

  if (edit) return (
    <form onSubmit={save} className="box max-w-xl mx-auto space-y-3">
      <Field label="Company (brand)" {...bind('brand')} />
      <Field label="Saman ka naam *" required {...bind('name')} />
      <Field label="Category * (jaise TV, Fridge)" required list="cats" {...bind('cat')} />
      <datalist id="cats">{[...new Set(products.map((p) => p.cat))].map((c) => <option key={c} value={c} />)}</datalist>
      <Field label="Bechne ka daam ₹ *" type="number" min="1" required {...bind('price')} />
      <Field label="MRP ₹" type="number" {...bind('mrp')} />
      <label className="block font-semibold">Photo (5 tak)<input className="input" type="file" accept="image/*" multiple onChange={addPhotos} /></label>
      <div className="flex gap-2 flex-wrap">{[edit.img, ...(edit.imgs || [])].filter(Boolean).map((src, i) => <img key={i} src={src} alt="" className="size-20 object-contain border" />)}</div>
      {edit.img && <button type="button" className="underline" onClick={() => setEdit({ ...edit, img: '', imgs: [] })}>Saari photo hatao</button>}
      <details className="space-y-2"><summary className="cursor-pointer font-bold">Aur jaankari (optional)</summary>
        <Field label="Description" big {...bind('about')} />
        <Field label="Khaas baatein (har line mein ek)" big {...bind('points')} />
        <Field label="Specifications (har line mein ek)" big {...bind('specs')} />
        <Field label="Warranty" {...bind('warranty')} />
        <Field label="Delivery time" {...bind('eta')} />
        <Field label="Reviews (Naam|Stars|Review)" big {...bind('reviews')} />
        <Field label="Icon (photo na ho to emoji)" {...bind('icon')} />
      </details>
      <button className="btn mr-2">Save karo</button>
      <button type="button" className="btn btn2" onClick={() => setEdit(null)}>Wapas</button>
    </form>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      <div className="flex gap-2 flex-wrap">
        {['Saman', 'Orders', 'Settings'].map((t) => <button key={t} className={`btn ${tab === t ? '' : 'btn2'}`} onClick={() => setTab(t)}>{t}</button>)}
        <a className="btn btn2" href="/">Dukan dekho</a><button className="underline" onClick={logout}>Logout</button>
      </div>
      {tab === 'Saman' && <>
        <button className="btn w-full" onClick={() => setEdit({ stock: true })}>+ Naya saman jodo</button>
        <input className="input" placeholder="Saman dhundo..." value={q} onChange={(e) => setQ(e.target.value)} />
        {products.filter((p) => `${p.brand} ${p.name} ${p.cat}`.toLowerCase().includes(q.toLowerCase())).map((p) => (
          <div key={p._id} className="box flex flex-wrap gap-2 items-center">
            <span className="flex-1"><b>{p.brand} {p.name}</b><br />{money(p.price)}</span>
            <button className={`btn ${p.stock ? 'bg-green-700!' : 'bg-red-700!'}`} onClick={async () => { if (await run(() => api.put(`/products/${p._id}`, { stock: !p.stock }, auth()), 'Stock badal gaya')) load(); }}>{p.stock ? 'Stock mein hai' : 'Khatam'}</button>
            <button className="btn btn2" onClick={() => setEdit(p)}>Badlo</button>
            <button className="underline text-red-700" onClick={async () => { if (window.confirm(`${p.name} hata dein?`) && await run(() => api.delete(`/products/${p._id}`, auth()), 'Hata diya')) load(); }}>Hatao</button>
          </div>
        ))}
      </>}
      {tab === 'Orders' && (orders.length ? orders.map((o) => (
        <div key={o._id} className="box space-y-2">
          <small>{new Date(o.createdAt).toLocaleString('en-IN')}</small>
          <pre className="whitespace-pre-wrap">{lines(o.message).join('\n')}</pre>
          <select className="input" value={o.status} onChange={async (e) => { if (await run(() => api.patch(`/orders/${o._id}`, { status: e.target.value }, auth()), 'Status badal gaya')) load(); }}>
            {['New', 'Confirmed', 'Delivered', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      )) : <p>Abhi koi order nahi.</p>)}
      {tab === 'Settings' && shop && (
        <form onSubmit={saveShop} className="box space-y-3">
          <Field label="Dukan ka pata" value={shop.address} onChange={(v) => setShop({ ...shop, address: v })} />
          <Field label="Khulne ka samay" value={shop.hours} onChange={(v) => setShop({ ...shop, hours: v })} />
          <Field label="Delivery time" {...sb('delivery', 'time')} />
          <Field label="Delivery area" {...sb('delivery', 'area')} />
          <Field label="Delivery charge ₹ (pata na ho to khali)" type="number" min="0" {...sb('delivery', 'fee')} />
          <Field label="Free delivery kitne ₹ se upar" type="number" min="0" {...sb('delivery', 'free')} />
          <Field label="Advance amounts (comma se: 500,1000)" {...sb('booking', 'amounts')} />
          <Field label="Booking delivery time" {...sb('booking', 'time')} />
          <Field label="UPI ID" {...sb('booking', 'upi')} />
          <Field label="Cancel/refund ki shartein" big {...sb('booking', 'terms')} />
          <Field label="Offer banner (har line mein ek)" big value={(shop.offers || []).map((o) => o.text).join('\n')} onChange={(v) => setShop({ ...shop, offers: v.split('\n').map((text, i) => ({ text, img: shop.offers?.[i]?.img })) })} />
          <button className="btn">Save karo</button>
        </form>
      )}
    </div>
  );
}
