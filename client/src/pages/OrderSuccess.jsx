import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Package, Truck } from 'lucide-react';
import api from '../utils/api';
import { inr } from '../utils/format';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order)).catch(() => {});
  }, [id]);

  return (
    <div className="container-uc text-center py-20">
      <motion.div
        initial={{ scale: 0 }} animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200 }}
        className="w-24 h-24 mx-auto rounded-full bg-gold/10 border-2 border-gold flex items-center justify-center"
      >
        <motion.span
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3, duration: 0.6 }}
        >
          <Check size={42} className="text-gold" strokeWidth={3} />
        </motion.span>
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="display text-5xl md:text-7xl mt-8 tracking-extra"
      >Order <span className="text-gold">Placed</span></motion.h1>
      <p className="text-bone-dim mt-4 max-w-md mx-auto">
        Thank you. Your order has been received. We'll send updates to your phone and email.
      </p>

      {order && (
        <div className="max-w-xl mx-auto mt-10 card p-6 text-left">
          <div className="flex justify-between items-baseline mb-4">
            <span className="text-xs uppercase tracking-extra text-bone-dim">Order #</span>
            <span className="display text-xl text-gold">{order.orderNumber}</span>
          </div>
          <div className="space-y-2 text-sm">
            <Row label="Total" value={inr(order.total)} />
            <Row label="Payment" value={order.paymentMethod} />
            <Row label="Items" value={order.items.length} />
            <Row label="Delivery to" value={`${order.shipping?.city}, ${order.shipping?.pincode}`} />
          </div>

          <div className="mt-6 grid grid-cols-3 text-xs uppercase tracking-extra">
            {[
              { icon: Check, label: 'Confirmed', active: true },
              { icon: Package, label: 'Packed', active: false },
              { icon: Truck, label: 'Shipped', active: false },
            ].map((s, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <s.icon size={20} className={s.active ? 'text-gold' : 'text-bone-dim'} />
                <span className={s.active ? 'text-bone' : 'text-bone-dim'}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 justify-center mt-10">
        <Link to="/" className="btn-ghost">Back Home</Link>
        <Link to="/account/orders" className="btn-gold">Track Order</Link>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return <div className="flex justify-between"><span className="text-bone-dim">{label}</span><span>{value}</span></div>;
}
