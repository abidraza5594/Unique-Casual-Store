import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { inr, orderStatusLabel, STATUS_FLOW } from '../../utils/format';

const STATUSES = ['', ...STATUS_FLOW, 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filters, setFilters] = useState({ status: '', paymentMethod: '', q: '' });

  const load = () => api.get('/admin/orders', { params: filters }).then(({ data }) => setOrders(data.orders));
  useEffect(() => { load(); }, [filters]);

  return (
    <div>
      <h1 className="display text-3xl md:text-4xl tracking-extra mb-6 md:mb-8">Orders</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        <input className="input flex-1 min-w-[180px]" placeholder="Search order #" value={filters.q} onChange={e => setFilters({ ...filters, q: e.target.value })} />
        <select className="bg-ink-900 border border-ink-700 px-3 py-2 text-sm" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
          {STATUSES.map(s => <option key={s} value={s}>{s ? orderStatusLabel[s] : 'All Status'}</option>)}
        </select>
        <select className="bg-ink-900 border border-ink-700 px-3 py-2 text-sm" value={filters.paymentMethod} onChange={e => setFilters({ ...filters, paymentMethod: e.target.value })}>
          <option value="">All Payments</option>
          {['COD', 'UPI', 'CARD', 'RAZORPAY'].map(p => <option key={p}>{p}</option>)}
        </select>
        <div className="flex gap-2 items-center">
          <label className="text-xs uppercase tracking-extra text-bone-dim">From</label>
          <input type="date" className="bg-ink-900 border border-ink-700 px-2 py-2 text-sm"
            value={filters.from || ''} onChange={e => setFilters({ ...filters, from: e.target.value })} />
        </div>
        <div className="flex gap-2 items-center">
          <label className="text-xs uppercase tracking-extra text-bone-dim">To</label>
          <input type="date" className="bg-ink-900 border border-ink-700 px-2 py-2 text-sm"
            value={filters.to || ''} onChange={e => setFilters({ ...filters, to: e.target.value })} />
        </div>
        {(filters.from || filters.to) && (
          <button onClick={() => setFilters({ ...filters, from: '', to: '' })} className="text-xs uppercase tracking-extra text-bone-dim hover:text-gold px-2">
            Clear dates
          </button>
        )}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[800px]">
          <thead className="text-xs uppercase tracking-extra text-bone-dim border-b border-ink-700 bg-ink-800/40">
            <tr>
              <th className="py-3 px-4 text-left">Order</th>
              <th className="text-left">Customer</th>
              <th>Items</th>
              <th className="text-right">Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o._id} className="border-b border-ink-700/50 hover:bg-ink-800/40">
                <td className="px-4 py-3 text-gold">#{o.orderNumber}</td>
                <td>
                  <div>{o.user?.name || o.guestEmail || o.shipping?.name}</div>
                  <div className="text-xs text-bone-dim">{o.user?.email || o.shipping?.phone}</div>
                </td>
                <td className="text-center">{o.items.length}</td>
                <td className="text-right">{inr(o.total)}</td>
                <td className="text-center"><span className="badge bg-ink-800 text-bone-dim">{o.paymentMethod}</span></td>
                <td className="text-center"><span className="badge bg-gold/10 text-gold">{orderStatusLabel[o.status]}</span></td>
                <td className="text-xs text-bone-dim">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                <td className="px-2"><Link to={`/admin/orders/${o._id}`} className="text-xs uppercase tracking-extra text-gold link-underline">View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!orders.length && <p className="p-8 text-center text-bone-dim">No orders.</p>}
      </div>
    </div>
  );
}
