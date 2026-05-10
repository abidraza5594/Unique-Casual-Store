export const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export const orderStatusLabel = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const STATUS_FLOW = ['pending', 'confirmed', 'packed', 'shipped', 'delivered'];

export const cls = (...xs) => xs.filter(Boolean).join(' ');
