import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Trash2, Plus, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { inr } from '../../utils/format';

export default function AdminProducts() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');

  const load = () => api.get('/products', { params: { q, category: cat, limit: 200 } })
    .then(({ data }) => setItems(data.items));

  useEffect(() => { load(); }, [q, cat]);

  const remove = async (id) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    toast.success('Deleted');
    load();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6 md:mb-8">
        <h1 className="display text-3xl md:text-4xl tracking-extra">Products</h1>
        <Link to="/admin/products/new" className="btn-gold !py-2 !px-4 text-xs self-start sm:self-auto"><Plus size={14}/>New Product</Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-bone-dim" />
          <input className="input pl-9" value={q} onChange={e => setQ(e.target.value)} placeholder="Search products..." />
        </div>
        <select className="bg-ink-900 border border-ink-700 px-3 py-2 text-sm" value={cat} onChange={e => setCat(e.target.value)}>
          <option value="">All Categories</option>
          {['T-Shirts', 'Shirts', 'Jeans', 'Trousers', 'Ethnic', 'Accessories'].map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="text-xs uppercase tracking-extra text-bone-dim bg-ink-800/40 border-b border-ink-700">
            <tr>
              <th className="py-3 px-4 text-left">Product</th>
              <th className="text-left">Category</th>
              <th className="text-right">Price</th>
              <th className="text-center">Stock</th>
              <th className="text-center">Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map(p => {
              const stock = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p._id} className="border-b border-ink-700/50 hover:bg-ink-800/40">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img src={p.images?.[0]} className="w-10 h-12 object-cover" alt="" />
                    <div>
                      <div>{p.name}</div>
                      <div className="text-xs text-bone-dim">{p.slug}</div>
                    </div>
                  </td>
                  <td><span className="badge bg-ink-800 text-bone-dim">{p.category}</span></td>
                  <td className="text-right text-gold">{inr(p.price)}</td>
                  <td className={`text-center ${stock < 10 ? 'text-red-400' : ''}`}>{stock}</td>
                  <td className="text-center">{p.isActive ? <span className="text-green-400">Active</span> : <span className="text-bone-dim">Hidden</span>}</td>
                  <td className="text-right pr-4">
                    <div className="inline-flex gap-2">
                      <Link to={`/admin/products/${p._id}`} className="hover:text-gold" aria-label="Edit"><Edit2 size={14} /></Link>
                      <button onClick={() => remove(p._id)} className="hover:text-red-400" aria-label="Delete"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!items.length && <p className="p-8 text-center text-bone-dim">No products found.</p>}
      </div>
    </div>
  );
}
