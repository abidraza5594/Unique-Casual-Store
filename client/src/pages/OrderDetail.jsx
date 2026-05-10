import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Printer, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import SafeImage from '../components/SafeImage';
import { inr, orderStatusLabel, STATUS_FLOW } from '../utils/format';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order));
  useEffect(() => { load(); }, [id]);

  const cancel = async () => {
    if (!confirm('Cancel this order? This cannot be undone.')) return;
    setBusy(true);
    try {
      const { data } = await api.post(`/orders/${id}/cancel`, { reason: 'Customer cancelled' });
      setOrder(data.order);
      toast.success('Order cancelled');
    } catch (e) { toast.error(e.response?.data?.message || 'Cancel failed'); }
    finally { setBusy(false); }
  };

  if (!order) return <div className="container-uc"><p className="text-bone-dim">Loading...</p></div>;

  const canCancel = ['pending', 'confirmed'].includes(order.status);

  return (
    <div className="container-uc">
      <Link to="/account/orders" className="text-xs uppercase tracking-extra text-bone-dim hover:text-gold link-underline">← All orders</Link>
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-3 mt-3 mb-8">
        <h1 className="display text-3xl md:text-5xl tracking-extra break-all">#{order.orderNumber}</h1>
        <div className="flex gap-2">
          <Link to={`/order/${id}/invoice`} target="_blank" className="btn-ghost"><Printer size={14} /> Invoice</Link>
          {canCancel && (
            <button disabled={busy} onClick={cancel} className="btn-ghost text-red-400 border-red-500/30 hover:!border-red-400">
              <X size={14} /> Cancel
            </button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-6">
          <div className="card p-5 md:p-6">
            <h3 className="display tracking-extra text-xl mb-4">Items</h3>
            <ul className="divide-y divide-ink-700">
              {order.items.map((i, k) => (
                <li key={k} className="flex gap-4 py-3">
                  <SafeImage src={i.image} className="w-14 h-16 object-cover" alt="" />
                  <div className="flex-1">
                    <div className="text-sm">{i.name}</div>
                    <div className="text-xs text-bone-dim">Size {i.size} · Qty {i.quantity}</div>
                  </div>
                  <div className="text-sm">{inr(i.price * i.quantity)}</div>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-ink-700 space-y-2 text-sm">
              <Row label="Subtotal" value={inr(order.subtotal)} />
              <Row label="Delivery" value={inr(order.deliveryCharge)} />
              {order.discount > 0 && <Row label={`Discount (${order.couponCode || ''})`} value={`− ${inr(order.discount)}`} />}
              {order.tax > 0 && <Row label="GST" value={inr(order.tax)} />}
              <Row label="Total" value={<span className="display text-2xl text-gold">{inr(order.total)}</span>} />
            </div>
          </div>

          <div className="card p-5 md:p-6">
            <h3 className="display tracking-extra text-xl mb-4">Status Timeline</h3>
            <div className="flex gap-2 items-center mb-6">
              {STATUS_FLOW.map(s => (
                <span key={s} className={`flex-1 h-1 ${STATUS_FLOW.indexOf(order.status) >= STATUS_FLOW.indexOf(s) ? 'bg-gold' : 'bg-ink-700'}`} />
              ))}
            </div>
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
          <div className="card p-5">
            <h3 className="display tracking-extra text-lg mb-3">Shipping</h3>
            <div className="text-sm text-bone-dim">
              <div className="text-bone">{order.shipping?.name}</div>
              <div>{order.shipping?.phone}</div>
              <div className="mt-2">
                {order.shipping?.line1}<br />
                {order.shipping?.line2 && <>{order.shipping.line2}<br /></>}
                {order.shipping?.city}, {order.shipping?.state} {order.shipping?.pincode}
              </div>
            </div>
          </div>
          <div className="card p-5 text-sm">
            <h3 className="display tracking-extra text-lg mb-3">Payment</h3>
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
