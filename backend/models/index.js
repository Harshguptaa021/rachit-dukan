import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const str = { type: String, default: '' };

export const Product = model('Product', new Schema({
  brand: str, name: { type: String, required: true }, cat: { type: String, required: true },
  price: { type: Number, required: true, min: 1 }, mrp: Number, eta: str, icon: str,
  img: str, imgs: [String], points: str, about: str, specs: str, reviews: str, warranty: str,
  stock: { type: Boolean, default: true },
}, { timestamps: true }));

// Single document holding all shop settings
export const Shop = model('Shop', new Schema({
  address: { type: String, default: 'Narsinghpur, Madhya Pradesh' }, hours: str,
  delivery: { time: str, area: str, fee: { type: Number, default: null }, free: { type: Number, default: null } },
  booking: { amounts: { type: [Number], default: [500, 1000] }, time: { type: String, default: '24–36 hours' }, upi: str, terms: str },
  offers: [{ text: str, img: str }],
  icons: { type: Map, of: String, default: {} },
}));

export const Order = model('Order', new Schema({
  customer: { name: String, mobile: String, address: String, city: String, pincode: String },
  receive: String, payment: String,
  items: [{ product: { type: Schema.Types.ObjectId, ref: 'Product' }, title: String, price: Number, qty: Number }],
  subtotal: Number, deliveryCharge: Number, advance: Number, balance: Number, message: String,
  status: { type: String, enum: ['New', 'Confirmed', 'Delivered', 'Cancelled'], default: 'New' },
}, { timestamps: true }));

export const Admin = model('Admin', new Schema({ email: { type: String, unique: true }, passwordHash: String }));
