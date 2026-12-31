export const STORE = { whatsapp: '916262443805', phone: '62624 43805' };
export const money = (n) => '₹' + n.toLocaleString('en-IN');
export const off = (p) => (p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0);
export const wa = (text) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;
export const lines = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean);
export const deliveryFee = (d = {}, total) => (d.free != null && total >= d.free ? 0 : d.fee ?? null);
export const feeText = (f) => (f == null ? 'store will confirm' : f ? money(f) : 'Free');
