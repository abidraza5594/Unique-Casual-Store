import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart, lineKey } from '../store/cart';
import { inr } from '../utils/format';

export default function CartDrawer() {
  const { isOpen, close, items, setQty, remove, subtotal } = useCart();
  const total = subtotal();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
          />
          <motion.aside
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            className="fixed top-0 right-0 bottom-0 w-full sm:w-[460px] bg-ink-900 z-50 border-l border-ink-700 flex flex-col"
          >
            <header className="flex items-center justify-between px-6 py-5 border-b border-ink-700">
              <h3 className="display tracking-extra text-2xl">Your Bag</h3>
              <button onClick={close} aria-label="Close cart"><X /></button>
            </header>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <div className="display text-5xl text-gold mb-4">empty</div>
                <p className="text-bone-dim mb-6">Your bag is waiting for stories.</p>
                <Link to="/shop" onClick={close} className="btn-gold">Start Shopping</Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-ink-700">
                  {items.map(i => {
                    const k = lineKey(i);
                    return (
                      <li key={k} className="flex gap-4 py-4">
                        <img src={i.image} alt={i.name} className="w-20 h-24 object-cover" />
                        <div className="flex-1">
                          <div className="text-sm">{i.name}</div>
                          <div className="text-xs text-bone-dim mt-1">
                            {i.size && <>Size: {i.size}</>} {i.color && <> · {i.color}</>}
                          </div>
                          <div className="text-gold mt-1">{inr(i.price)}</div>
                          <div className="flex items-center gap-2 mt-3">
                            <button onClick={() => setQty(k, i.quantity - 1)} className="w-7 h-7 border border-ink-600 hover:border-gold flex items-center justify-center"><Minus size={12} /></button>
                            <span className="w-6 text-center text-sm">{i.quantity}</span>
                            <button onClick={() => setQty(k, i.quantity + 1)} className="w-7 h-7 border border-ink-600 hover:border-gold flex items-center justify-center"><Plus size={12} /></button>
                            <button onClick={() => remove(k)} className="ml-auto text-bone-dim hover:text-gold" aria-label="Remove"><Trash2 size={16} /></button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <footer className="p-6 border-t border-ink-700 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-bone-dim uppercase tracking-extra">Subtotal</span>
                    <span className="display text-2xl text-gold">{inr(total)}</span>
                  </div>
                  <p className="text-[11px] text-bone-dim">Taxes & shipping calculated at checkout.</p>
                  <Link to="/checkout" onClick={close} className="btn-gold w-full">Proceed to Checkout</Link>
                  <button onClick={close} className="w-full text-xs uppercase tracking-extra text-bone-dim hover:text-bone">Continue Shopping</button>
                </footer>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
