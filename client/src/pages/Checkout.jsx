import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, CreditCard, Wallet, Banknote } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useCart } from '../store/cart';
import { useAuth } from '../store/auth';
import { inr } from '../utils/format';

const STEPS = ['Address', 'Payment', 'Confirmation'];

export default function Checkout() {
  const { items, clear, subtotal } = useCart();
  const { user } = useAuth();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [shipping, setShipping] = useState({
    name: user?.name || '', phone: user?.phone || '', email: user?.email || '',
    line1: '', line2: '', city: '', state: 'Maharashtra', pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState(null);

  const sub = subtotal();
  const delivery = sub >= 999 ? 0 : 79;
  const total = sub + delivery;

  useEffect(() => {
    if (items.length === 0 && !order) nav('/shop');
  }, [items.length, order, nav]);

  const place = async () => {
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map(i => ({ product: i.product, size: i.size, color: i.color, quantity: i.quantity })),
        shipping,
        paymentMethod,
        guestEmail: shipping.email,
      });

      if (paymentMethod === 'RAZORPAY') {
        const { data: cfg } = await api.get('/payment/config');
        if (!cfg.enabled) {
          toast.error('Online payment not configured. Use COD.');
          setPlacing(false);
          return;
        }
        const { data: rzp } = await api.post('/payment/razorpay/order', { orderId: data.order._id });
        const opts = {
          key: rzp.keyId,
          amount: rzp.rzpOrder.amount,
          currency: 'INR',
          name: 'Unique Casual',
          description: data.order.orderNumber,
          order_id: rzp.rzpOrder.id,
          handler: async (resp) => {
            await api.post('/payment/razorpay/verify', {
              orderId: data.order._id,
              ...resp,
            });
            setOrder(data.order);
            clear();
            nav(`/order/${data.order._id}/success`);
          },
          theme: { color: '#C9A84C' },
          prefill: { name: shipping.name, email: shipping.email, contact: shipping.phone },
        };
        const w = window;
        if (!w.Razorpay) {
          await new Promise((res, rej) => {
            const s = document.createElement('script');
            s.src = 'https://checkout.razorpay.com/v1/checkout.js';
            s.onload = res; s.onerror = rej;
            document.body.appendChild(s);
          });
        }
        new w.Razorpay(opts).open();
      } else {
        setOrder(data.order);
        clear();
        nav(`/order/${data.order._id}/success`);
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to place order');
    } finally { setPlacing(false); }
  };

  return (
    <div className="container-uc">
      <h1 className="display text-5xl md:text-6xl tracking-extra mb-8">Checkout</h1>

      <div className="flex items-center gap-2 md:gap-4 mb-12">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 md:gap-4 flex-1">
            <div className={`w-8 h-8 flex items-center justify-center text-sm rounded-full transition ${i <= step ? 'bg-gold text-ink-950' : 'bg-ink-800 text-bone-dim'}`}>
              {i < step ? <Check size={14} /> : i + 1}
            </div>
            <span className={`text-xs uppercase tracking-extra ${i <= step ? 'text-bone' : 'text-bone-dim'}`}>{s}</span>
            {i < STEPS.length - 1 && <span className={`flex-1 h-px ${i < step ? 'bg-gold' : 'bg-ink-700'}`} />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_400px] gap-10">
        <div>
          {step === 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className="display tracking-extra text-2xl mb-6">Shipping Address</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Full Name" v={shipping.name} on={v => setShipping({ ...shipping, name: v })} />
                <Field label="Phone" v={shipping.phone} on={v => setShipping({ ...shipping, phone: v })} />
                <Field label="Email" v={shipping.email} on={v => setShipping({ ...shipping, email: v })} className="md:col-span-2" />
                <Field label="Address Line 1" v={shipping.line1} on={v => setShipping({ ...shipping, line1: v })} className="md:col-span-2" />
                <Field label="Address Line 2 (optional)" v={shipping.line2} on={v => setShipping({ ...shipping, line2: v })} className="md:col-span-2" />
                <Field label="City" v={shipping.city} on={v => setShipping({ ...shipping, city: v })} />
                <Field label="State" v={shipping.state} on={v => setShipping({ ...shipping, state: v })} />
                <Field label="Pincode" v={shipping.pincode} on={v => setShipping({ ...shipping, pincode: v })} />
              </div>
              <button
                onClick={() => {
                  if (!shipping.name || !shipping.phone || !shipping.line1 || !shipping.city || !/^\d{6}$/.test(shipping.pincode))
                    return toast.error('Please fill all required fields');
                  setStep(1);
                }}
                className="btn-gold mt-8"
              >Continue to Payment</button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className="display tracking-extra text-2xl mb-6">Payment Method</h2>
              <div className="space-y-3">
                <PayOption icon={Banknote} value="COD" label="Cash on Delivery" desc="Pay when your order is delivered. India-wide." selected={paymentMethod} onSelect={setPaymentMethod} />
                <PayOption icon={Wallet} value="RAZORPAY" label="UPI / GPay / PhonePe / Paytm" desc="Pay securely via Razorpay" selected={paymentMethod} onSelect={setPaymentMethod} />
                <PayOption icon={CreditCard} value="CARD" label="Credit / Debit Card" desc="Visa, Mastercard, Rupay" selected={paymentMethod} onSelect={setPaymentMethod} />
              </div>
              <div className="flex gap-3 mt-8">
                <button onClick={() => setStep(0)} className="btn-ghost">Back</button>
                <button onClick={place} disabled={placing} className="btn-gold flex-1">
                  {placing ? 'Placing order…' : `Place Order — ${inr(total)}`}
                </button>
              </div>
            </motion.div>
          )}
        </div>

        <aside className="card p-6 self-start">
          <h3 className="display tracking-extra text-xl mb-4">Summary</h3>
          <ul className="space-y-3 max-h-72 overflow-y-auto">
            {items.map(i => (
              <li key={`${i.product}-${i.size}`} className="flex gap-3">
                <img src={i.image} className="w-12 h-14 object-cover" alt="" />
                <div className="flex-1 text-sm">
                  <div>{i.name}</div>
                  <div className="text-xs text-bone-dim">Size {i.size} · Qty {i.quantity}</div>
                </div>
                <div className="text-sm">{inr(i.price * i.quantity)}</div>
              </li>
            ))}
          </ul>
          <hr className="border-ink-700 my-5" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-bone-dim">Subtotal</span><span>{inr(sub)}</span></div>
            <div className="flex justify-between"><span className="text-bone-dim">Delivery</span><span>{delivery === 0 ? <span className="text-green-400">FREE</span> : inr(delivery)}</span></div>
            <div className="flex justify-between pt-3 border-t border-ink-700"><span>Total</span><span className="display text-2xl text-gold">{inr(total)}</span></div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, v, on, className = '' }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      <input value={v} onChange={e => on(e.target.value)} className="input" />
    </div>
  );
}

function PayOption({ icon: Icon, value, label, desc, selected, onSelect }) {
  return (
    <button
      onClick={() => onSelect(value)}
      className={`w-full flex items-center gap-4 p-4 border text-left transition
        ${selected === value ? 'border-gold bg-gold/5' : 'border-ink-700 hover:border-bone/40'}`}
    >
      <Icon size={20} className={selected === value ? 'text-gold' : 'text-bone-dim'} />
      <div className="flex-1">
        <div className="text-sm font-medium uppercase tracking-extra">{label}</div>
        <div className="text-xs text-bone-dim">{desc}</div>
      </div>
      <span className={`w-4 h-4 rounded-full border ${selected === value ? 'border-gold bg-gold' : 'border-ink-500'}`} />
    </button>
  );
}
