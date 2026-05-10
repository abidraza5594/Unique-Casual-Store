import { useEffect, useRef, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { inr } from '../utils/format';

export default function AdminNotifications() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [seen, setSeen] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('uc_seen_orders') || '[]')); }
    catch { return new Set(); }
  });
  const sinceRef = useRef(new Date(Date.now() - 30 * 60 * 1000).toISOString());
  const audioRef = useRef(null);

  useEffect(() => {
    let stopped = false;
    const tick = async () => {
      try {
        const { data } = await api.get('/admin/notifications', { params: { since: sinceRef.current } });
        if (data.newOrders?.length) {
          setItems(prev => {
            const merged = [...data.newOrders, ...prev];
            // dedupe by _id, keep most-recent first, cap at 30
            const uniq = []; const ids = new Set();
            for (const o of merged) {
              if (!ids.has(o._id)) { uniq.push(o); ids.add(o._id); }
            }
            return uniq.slice(0, 30);
          });
          // beep on truly new (not yet seen)
          const fresh = data.newOrders.filter(o => !seen.has(o._id));
          if (fresh.length && audioRef.current) {
            try { audioRef.current.play().catch(() => {}); } catch {}
          }
        }
        sinceRef.current = data.now || sinceRef.current;
      } catch {}
      if (!stopped) setTimeout(tick, 30000);
    };
    tick();
    return () => { stopped = true; };
  }, []); // eslint-disable-line

  const markAllSeen = () => {
    const ids = new Set([...seen, ...items.map(i => i._id)]);
    setSeen(ids);
    localStorage.setItem('uc_seen_orders', JSON.stringify([...ids]));
  };

  const unseenCount = items.filter(i => !seen.has(i._id)).length;

  return (
    <>
      <button onClick={() => { setOpen(o => !o); if (!open) markAllSeen(); }} className="relative p-2 hover:text-gold" aria-label="Notifications">
        <Bell size={18} />
        {unseenCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold text-ink-950 text-[10px] rounded-full flex items-center justify-center font-semibold">
            {unseenCount > 9 ? '9+' : unseenCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} className="fixed inset-0 z-40" />
          <div className="absolute right-2 mt-2 w-80 max-h-[70vh] overflow-y-auto bg-ink-900 border border-ink-700 shadow-2xl z-50">
            <div className="flex items-center justify-between px-4 py-3 border-b border-ink-700">
              <span className="display tracking-extra text-sm">Recent Orders</span>
              <button onClick={() => setOpen(false)} className="text-bone-dim hover:text-bone"><X size={14} /></button>
            </div>
            {items.length === 0 ? (
              <p className="p-6 text-sm text-bone-dim text-center">No new orders yet.</p>
            ) : (
              <ul className="divide-y divide-ink-700">
                {items.map(o => (
                  <li key={o._id}>
                    <Link to={`/admin/orders/${o._id}`} onClick={() => setOpen(false)} className="block p-4 hover:bg-ink-800/40">
                      <div className="flex justify-between items-baseline">
                        <span className="display text-gold">#{o.orderNumber}</span>
                        <span className="text-sm">{inr(o.total)}</span>
                      </div>
                      <div className="text-xs text-bone-dim mt-1">
                        {o.items?.length} items · {o.paymentMethod} · {new Date(o.createdAt).toLocaleString('en-IN')}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {/* Soft chime — base64 encoded short tone */}
      <audio ref={audioRef} src="data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQ==" />
    </>
  );
}
