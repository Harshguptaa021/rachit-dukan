import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { Product, Shop, Order, Admin } from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { buildOrder, fail } from '../services/checkout.js';

const r = Router();
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
const limit = (max) => rateLimit({ windowMs: 15 * 60 * 1000, limit: max });
const getShop = async () => (await Shop.findOne()) || Shop.create({});

const orderSchema = z.object({
  receive: z.enum(['home', 'pickup', 'advance']),
  advance: z.number().optional(),
  payment: z.enum(['Pay at store', 'Cash on delivery (subject to approval)', 'UPI (store will share details)']),
  customer: z.object({
    name: z.string().trim().min(1).max(80),
    mobile: z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit Indian mobile number'),
    address: z.string().trim().max(300).default(''),
    city: z.string().trim().min(1).max(60),
    pincode: z.string().regex(/^(\d{6})?$/, 'Enter a 6-digit PIN code').default(''),
  }),
  items: z.array(z.object({ id: z.string().regex(/^[a-f\d]{24}$/i), qty: z.number().int().min(1).max(20) })).min(1).max(30),
}).refine((o) => o.receive === 'pickup' || (o.customer.address && o.customer.pincode), 'Address and PIN code are required');

r.post('/auth/login', limit(10), wrap(async (req, res) => {
  const admin = await Admin.findOne({ email: String(req.body.email).toLowerCase() });
  if (!admin || !(await bcrypt.compare(String(req.body.password), admin.passwordHash))) throw fail('Sign in failed', 401);
  res.json({ token: jwt.sign({ id: admin.id }, process.env.JWT_SECRET, { expiresIn: '8h' }) });
}));

r.get('/shop', wrap(async (req, res) => res.json(await getShop())));
r.put('/shop', requireAdmin, wrap(async (req, res) => {
  const shop = await getShop();
  const { address, hours, delivery, booking, offers, icons } = req.body;
  shop.set(JSON.parse(JSON.stringify({ address, hours, delivery, booking, offers, icons })));
  res.json(await shop.save());
}));

r.get('/products', wrap(async (req, res) => res.json(await Product.find().sort('-createdAt'))));
r.post('/products', requireAdmin, wrap(async (req, res) => res.status(201).json(await Product.create(req.body))));
r.put('/products/:id', requireAdmin, wrap(async (req, res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!p) throw fail('Product not found', 404);
  res.json(p);
}));
r.delete('/products/:id', requireAdmin, wrap(async (req, res) => { await Product.findByIdAndDelete(req.params.id); res.status(204).end(); }));

r.post('/orders', limit(20), wrap(async (req, res) => {
  const input = orderSchema.parse(req.body);
  const products = await Product.find({ _id: { $in: input.items.map((i) => i.id) } });
  const order = await Order.create(buildOrder(input, products, await getShop()));
  res.status(201).json({
    message: order.message,
    whatsappUrl: `https://wa.me/${process.env.STORE_WHATSAPP}?text=${encodeURIComponent(order.message)}`,
  });
}));
r.get('/orders', requireAdmin, wrap(async (req, res) => res.json(await Order.find().sort('-createdAt').limit(100))));
r.patch('/orders/:id', requireAdmin, wrap(async (req, res) =>
  res.json(await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true }))));

export default r;
