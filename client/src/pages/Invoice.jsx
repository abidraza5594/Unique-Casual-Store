import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { useSettings } from '../store/settings';
import { inr } from '../utils/format';

export default function Invoice() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const settings = useSettings(s => s.data);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order));
  }, [id]);

  useEffect(() => {
    if (order) setTimeout(() => window.print(), 600);
  }, [order]);

  if (!order) return <div className="p-10">Loading invoice…</div>;

  return (
    <div className="bg-white text-black min-h-screen p-6 md:p-12 print:p-8 max-w-4xl mx-auto">
      <style>{`
        @media print {
          body { background: white; }
          @page { size: A4; margin: 12mm; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="flex justify-between items-start border-b-2 border-black pb-6 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-widest" style={{ fontFamily: 'Bebas Neue, Impact, sans-serif' }}>
            UNIQUE CASUAL
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            Shop No C4, F260, Sector-19, Airoli, Navi Mumbai 400708<br />
            Phone: {settings.contactPhone || '07738744275'} · Email: {settings.contactEmail || 'hello@uniquecasual.in'}
          </p>
          {settings.gstNumber && <p className="text-xs text-gray-600 mt-1">GSTIN: {settings.gstNumber}</p>}
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold">INVOICE</div>
          <div className="text-sm mt-1">#{order.orderNumber}</div>
          <div className="text-xs text-gray-600">{new Date(order.createdAt).toLocaleString('en-IN')}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8 text-sm">
        <div>
          <div className="font-bold mb-1 uppercase tracking-wider text-xs">Bill To</div>
          <div>{order.shipping?.name}</div>
          <div className="text-gray-600">{order.shipping?.phone}</div>
          <div className="text-gray-600">{order.shipping?.email}</div>
        </div>
        <div>
          <div className="font-bold mb-1 uppercase tracking-wider text-xs">Ship To</div>
          <div>{order.shipping?.line1}</div>
          {order.shipping?.line2 && <div>{order.shipping.line2}</div>}
          <div>{order.shipping?.city}, {order.shipping?.state} {order.shipping?.pincode}</div>
        </div>
      </div>

      <table className="w-full text-sm mb-6 border-collapse">
        <thead>
          <tr className="border-b-2 border-black">
            <th className="text-left py-2 uppercase tracking-wider text-xs">Item</th>
            <th className="text-center py-2 uppercase tracking-wider text-xs">Size</th>
            <th className="text-center py-2 uppercase tracking-wider text-xs">Qty</th>
            <th className="text-right py-2 uppercase tracking-wider text-xs">Price</th>
            <th className="text-right py-2 uppercase tracking-wider text-xs">Total</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((i, k) => (
            <tr key={k} className="border-b border-gray-200">
              <td className="py-2">{i.name}{i.color ? ` · ${i.color}` : ''}</td>
              <td className="text-center py-2">{i.size}</td>
              <td className="text-center py-2">{i.quantity}</td>
              <td className="text-right py-2">{inr(i.price)}</td>
              <td className="text-right py-2">{inr(i.price * i.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end mb-8">
        <table className="text-sm w-72">
          <tbody>
            <tr><td className="py-1 text-gray-600">Subtotal</td><td className="text-right py-1">{inr(order.subtotal)}</td></tr>
            <tr><td className="py-1 text-gray-600">Delivery</td><td className="text-right py-1">{inr(order.deliveryCharge)}</td></tr>
            {order.discount > 0 && <tr><td className="py-1 text-gray-600">Discount {order.couponCode && `(${order.couponCode})`}</td><td className="text-right py-1">− {inr(order.discount)}</td></tr>}
            {order.tax > 0 && <tr><td className="py-1 text-gray-600">GST ({settings.gstPercent || 5}%)</td><td className="text-right py-1">{inr(order.tax)}</td></tr>}
            <tr className="border-t-2 border-black font-bold text-base">
              <td className="py-2">TOTAL</td>
              <td className="text-right py-2">{inr(order.total)}</td>
            </tr>
            <tr><td className="py-1 text-gray-600">Payment</td><td className="text-right py-1 capitalize">{order.paymentMethod} ({order.paymentStatus})</td></tr>
          </tbody>
        </table>
      </div>

      <div className="text-xs text-gray-600 border-t border-gray-300 pt-4 mt-12">
        <p>Thank you for shopping with Unique Casual.</p>
        <p>Returns & exchanges within 7 days. Visit our store at Sector 19, Airoli for any assistance.</p>
      </div>

      <button onClick={() => window.print()} className="no-print mt-8 px-6 py-3 bg-black text-white">
        Print / Save PDF
      </button>
    </div>
  );
}
