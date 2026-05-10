import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { inr, orderStatusLabel, STATUS_FLOW } from '../../utils/format';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order));
  useEffect(() => { load(); }, [id]);

  const setStatus = async (status) => {
    setBusy(true);
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status, note: `Updated to ${status} by admin` });
      setOrder(data.order);
      toast.success('Status updated');
    } finally { setBusy(false); }
  };

  if (!order) return <p className="text-bone-dim">Loading...</p>;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-3 mb-6 md:mb-8">
        <div>
          <Link to="/admin/orders" className="text-xs uppercase tracking-extra text-bone-dim link-underline">← All orders</Link>
          <h1 className="display text-3xl md:text-4xl tracking-extra mt-2 break-all">#{order.orderNumber}</h1>
          <p className="text-bone-dim text-sm">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
        </div>
        <button onClick={() => window.print()} className="btn-ghost self-start sm:self-auto"><Printer size={14}/> Print Invoice</button>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="display tracking-extra text-xl mb-4">Items</h3>
            <ul className="divide-y divide-ink-700">
              {order.items.map((i, k) => (
                <li key={k} className="flex gap-4 py-3">
                  <img src={i.image} className="w-14 h-16 object-cover" alt="" />
                  <div className="flex-1">
                    <div className="text-sm">{i.name}</div>
                    <div className="text-xs text-bone-dim">Size {i.size} · Qty {i.quantity}</div>
                  </div>
                  <div>{inr(i.price * i.quantity)}</div>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-ink-700 space-y-2 text-sm">
              <Row label="Subtotal" value={inr(order.subtotal)} />
              <Row label="Delivery" value={inr(order.deliveryCharge)} />
              {order.discount > 0 && <Row label={`Discount (${order.couponCode || ''})`} value={`− ${inr(order.discount)}`} />}
              <Row label="Total" value={<span className="display text-2xl text-gold">{inr(order.total)}</span>} />
            </div>
          </div>

          <div className="card p-6">
            <h3 className="display tracking-extra text-xl mb-4">Status Timeline</h3>
            <ul className="space-y-3">
              {order.statusHistory.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="w-2 h-2 rounded-full bg-gold mt-2 shrink-0" />
                  <div>
                    <div className="uppercase tracking-extra text-xs text-gold">{orderStatusLabel[s.status]}</div>
                    <div className="text-bone-dim text-xs">{new Date(s.at).toLocaleString('en-IN')} — {s.note}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="space-y-6 self-start">
          <div className="card p-6">
            <h3 className="display tracking-extra text-xl mb-4">Update Status</h3>
            <div className="flex flex-wrap gap-2">
              {[...STATUS_FLOW, 'cancelled'].map(s => (
                <button key={s} disabled={busy} onClick={() => setStatus(s)}
                  className={`px-3 py-2 text-xs uppercase tracking-extra border ${order.status === s ? 'border-gold text-gold bg-gold/10' : 'border-ink-600 hover:border-bone'}`}
                >{orderStatusLabel[s]}</button>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="display tracking-extra text-xl mb-4">Customer</h3>
            <div className="text-sm space-y-1">
              <div>{order.shipping?.name}</div>
              <div className="text-bone-dim">{order.shipping?.email}</div>
              <div className="text-bone-dim">{order.shipping?.phone}</div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="display tracking-extra text-xl mb-4">Shipping</h3>
            <div className="text-sm text-bone-dim">
              {order.shipping?.line1}<br/>
              {order.shipping?.line2 && <>{order.shipping.line2}<br/></>}
              {order.shipping?.city}, {order.shipping?.state} {order.shipping?.pincode}
            </div>
          </div>

          <div className="card p-6 text-sm">
            <h3 className="display tracking-extra text-xl mb-4">Payment</h3>
            <Row label="Method" value={order.paymentMethod} />
            <Row label="Status" value={<span className={order.paymentStatus === 'paid' ? 'text-green-400' : 'text-yellow-400'}>{order.paymentStatus}</span>} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return <div className="flex justify-between"><span className="text-bone-dim">{label}</span><span>{value}</span></div>;
}
