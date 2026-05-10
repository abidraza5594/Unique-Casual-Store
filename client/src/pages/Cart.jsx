import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Plus, Minus, Trash2, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart, lineKey } from '../store/cart';
import { inr } from '../utils/format';
import api from '../utils/api';

export default function CartPage() {
  const { items, setQty, remove, subtotal } = useCart();
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState(0);

  const sub = subtotal();
  const delivery = sub === 0 ? 0 : sub >= 999 ? 0 : 79;
  const total = Math.max(0, sub + delivery - discount);

  const apply = async () => {
    if (!code) return;
    try {
      const { data } = await api.post('/coupons/validate', { code, subtotal: sub });
      if (data.valid) {
        setDiscount(data.discount);
        toast.success(`Coupon applied — saved ${inr(data.discount)}`);
      } else toast.error(data.message || 'Invalid');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Invalid coupon');
    }
  };

  if (items.length === 0) {
    return (
      <div className="container-uc text-center py-20">
        <h1 className="display text-6xl tracking-extra mb-4">Your bag is empty</h1>
        <p className="text-bone-dim mb-8">Time to find your story.</p>
        <Link to="/shop" className="btn-gold">Shop the Drop</Link>
      </div>
    );
  }

  return (
    <div className="container-uc">
      <h1 className="display text-5xl md:text-7xl tracking-extra mb-10">Your <span className="text-gold">Bag</span></h1>

      <div className="grid lg:grid-cols-[1fr_400px] gap-10">
        <ul className="divide-y divide-ink-700">
          {items.map(i => {
            const k = lineKey(i);
            return (
              <li key={k} className="flex gap-4 md:gap-6 py-6">
                <img src={i.image} alt={i.name} className="w-24 md:w-32 aspect-[4/5] object-cover" />
                <div className="flex-1">
                  <h3 className="text-lg">{i.name}</h3>
                  <p className="text-xs text-bone-dim mt-1">{i.size} {i.color && `· ${i.color}`}</p>
                  <p className="text-gold mt-1">{inr(i.price)}</p>
                  <div className="flex items-center gap-3 mt-4">
                    <button onClick={() => setQty(k, i.quantity - 1)} className="w-8 h-8 border border-ink-600 hover:border-gold"><Minus size={12} className="mx-auto" /></button>
                    <span className="w-6 text-center">{i.quantity}</span>
                    <button onClick={() => setQty(k, i.quantity + 1)} className="w-8 h-8 border border-ink-600 hover:border-gold"><Plus size={12} className="mx-auto" /></button>
                    <button onClick={() => remove(k)} className="ml-4 text-bone-dim hover:text-gold flex items-center gap-1 text-xs uppercase tracking-extra"><Trash2 size={14} /> Remove</button>
                  </div>
                </div>
                <div className="text-right">
                  <div className="display text-2xl">{inr(i.price * i.quantity)}</div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="card p-6 self-start">
          <h2 className="display text-2xl tracking-extra mb-6">Order Summary</h2>

          <div className="flex gap-2 mb-6">
            <div className="flex-1 relative">
              <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gold" />
              <input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="Coupon code" className="input pl-9 uppercase tracking-extra" />
            </div>
            <button onClick={apply} className="btn-ghost !px-4">Apply</button>
          </div>

          <div className="space-y-3 text-sm">
            <Row label="Subtotal" value={inr(sub)} />
            <Row label="Delivery" value={delivery === 0 ? <span className="text-green-400">FREE</span> : inr(delivery)} />
            {discount > 0 && <Row label="Discount" value={`− ${inr(discount)}`} />}
            <hr className="border-ink-700 my-3" />
            <Row label={<span className="text-base">Total</span>} value={<span className="display text-3xl text-gold">{inr(total)}</span>} />
          </div>

          <Link to="/checkout" className="btn-gold w-full mt-6">Proceed to Checkout</Link>
          <p className="text-[11px] text-bone-dim text-center mt-3">Secure checkout · UPI · COD · Cards</p>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return <div className="flex justify-between items-baseline"><span className="text-bone-dim">{label}</span><span>{value}</span></div>;
}
