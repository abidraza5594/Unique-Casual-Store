import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../utils/api';

export default function Inventory() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/admin/inventory').then(({ data }) => setItems(data.products)); }, []);

  const update = async (productId, variants) => {
    await api.put(`/admin/inventory/${productId}`, { variants });
    toast.success('Stock updated');
  };

  const setVariantStock = (pid, idx, val) => {
    setItems(prev => prev.map(p => {
      if (p._id !== pid) return p;
      const variants = [...p.variants];
      variants[idx] = { ...variants[idx], stock: Number(val) };
      return { ...p, variants };
    }));
  };

  return (
    <div>
      <h1 className="display text-3xl md:text-4xl tracking-extra mb-6 md:mb-8">Inventory</h1>
      <div className="space-y-3">
        {items.map(p => {
          const total = p.variants.reduce((s, v) => s + v.stock, 0);
          const low = total < 10;
          return (
            <div key={p._id} className={`card p-4 ${low ? 'border-red-500/40' : ''}`}>
              <div className="flex gap-4 items-start">
                <img src={p.images?.[0]} className="w-16 h-20 object-cover shrink-0" alt="" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{p.name}</div>
                  <div className="text-xs text-bone-dim">{p.category} · Total: <span className={low ? 'text-red-400' : 'text-gold'}>{total}</span></div>
                </div>
                <button onClick={() => update(p._id, p.variants)} className="btn-gold !py-2 !px-3 text-xs shrink-0">Save</button>
              </div>
              <div className="flex gap-2 flex-wrap mt-4 pt-4 border-t border-ink-700/50">
                {p.variants.map((v, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <span className="text-xs uppercase tracking-extra w-10 text-bone-dim">{v.size}</span>
                    <input
                      type="number" value={v.stock}
                      onChange={e => setVariantStock(p._id, i, e.target.value)}
                      className={`input !w-20 !py-1 ${v.stock <= 5 ? 'border-red-500/40' : ''}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
