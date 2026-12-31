import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
const Ctx = createContext();
export const useStore = () => useContext(Ctx);
const saved = () => { try { return JSON.parse(localStorage.getItem('cart')) || {}; } catch { return {}; } };

export function StoreProvider({ children }) {
  const [data, setData] = useState({ products: [], shop: {}, loading: true, error: false });
  const [cart, setCart] = useState(saved);
  useEffect(() => {
    Promise.all([api.get('/products'), api.get('/shop')])
      .then(([p, s]) => setData({ products: p.data, shop: s.data, loading: false }))
      .catch(() => setData((d) => ({ ...d, loading: false, error: true })));
  }, []);
  useEffect(() => { try { localStorage.setItem('cart', JSON.stringify(cart)); } catch {} }, [cart]);
  const change = (id, d) => setCart((c) => {
    const next = { ...c, [id]: Math.min(20, (c[id] || 0) + d) };
    if (next[id] < 1) delete next[id];
    return next;
  });
  const add = (id) => { change(id, 1); toast.success('Added to cart'); };
  const items = data.products.filter((p) => cart[p._id]).map((p) => ({ ...p, qty: cart[p._id] }));
  return <Ctx.Provider value={{ ...data, items, add, change }}>{children}</Ctx.Provider>;
}
