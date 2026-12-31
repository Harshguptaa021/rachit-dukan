const money = (n) => '₹' + n.toLocaleString('en-IN');
export const fail = (message, status = 400) => Object.assign(new Error(message), { status });

// Prices always come from the database, never from the browser
export function buildOrder(input, products, shop) {
  const items = input.items.map(({ id, qty }) => {
    const p = products.find((x) => x.id === id);
    if (!p || !p.stock) throw fail('A product in your cart is no longer available');
    return { product: p._id, title: `${p.brand} ${p.name}`.trim(), price: p.price, qty, eta: p.eta };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const { delivery, booking } = shop;
  const pickup = input.receive === 'pickup';
  const charge = pickup ? 0 : delivery.free != null && subtotal >= delivery.free ? 0 : delivery.fee;
  let advance = 0;
  if (input.receive === 'advance') {
    if (!booking.amounts.includes(input.advance) || input.advance > subtotal + (charge ?? 0))
      throw fail('Choose a valid advance amount');
    advance = input.advance;
  }
  const balance = subtotal + (charge ?? 0) - advance;
  const c = input.customer;
  const how = { home: 'Home delivery', pickup: 'Store pickup', advance: `Advance booking ${money(advance)}` }[input.receive];
  const period = advance ? booking.time : [...new Set(items.map((i) => i.eta || delivery.time || 'store will confirm'))].join(', ');

  const message = [
    'New YASHO Digital order', `Receive: ${how}`, `Name: ${c.name}`, `Mobile: ${c.mobile}`,
    !pickup && `Address: ${c.address}`, `City: ${c.city}`, !pickup && `Pincode: ${c.pincode}`,
    `Payment: ${input.payment}`,
    `Items: ${items.map((i) => `${i.title} x${i.qty}`).join('; ')}`,
    `Items total: ${money(subtotal)}`,
    !pickup && `Delivery charge: ${charge == null ? 'store will confirm' : charge ? money(charge) : 'Free'}`,
    !pickup && `Delivery period: ${period}`,
    advance && `Advance: ${money(advance)} (not yet verified)`,
    advance && `Balance: ${money(balance)}${charge == null ? ' + delivery charge' : ''}`,
  ].filter(Boolean).join('\n');

  return { customer: c, receive: input.receive, payment: input.payment, items, subtotal, deliveryCharge: charge, advance, balance, message };
}
