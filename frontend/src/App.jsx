import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import Home from './pages/Home';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Admin from './pages/Admin';
import { useStore } from './context/Store';
import { STORE } from './utils/format';

export default function App() {
  const { items, shop, loading, error } = useStore();
  const go = useNavigate();
  return (
    <>
      <header className="sticky top-0 z-10 bg-slate-950 text-white flex flex-wrap gap-3 items-center p-3">
        <Link to="/" className="text-2xl font-extrabold">YASHO Digital</Link>
        <input className="input flex-1 min-w-48" placeholder="Search TVs, refrigerators, AC..." aria-label="Search products" onChange={(e) => go(`/?q=${encodeURIComponent(e.target.value)}`, { replace: true })} />
        <Link to="/cart" className="btn">Cart ({items.reduce((s, p) => s + p.qty, 0)})</Link>
      </header>
      <main className="max-w-6xl mx-auto p-4">
        {loading ? <p>Loading products…</p> : error ? <p>Could not reach the store server. Refresh to try again.</p> : (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        )}
      </main>
      <footer className="bg-slate-950 text-slate-200 text-center p-6 mt-8">
        <p>{shop.address} {shop.hours}</p>
        <a href={`tel:+91${STORE.phone.replace(' ', '')}`}>Call: {STORE.phone}</a> | <a href={`https://wa.me/${STORE.whatsapp}`}>Chat on WhatsApp</a>
      </footer>
    </>
  );
}
