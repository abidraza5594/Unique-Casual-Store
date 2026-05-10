import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Trash2, Plus, Search, Download, Upload, MoreVertical } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { inr } from '../../utils/format';

export default function AdminProducts() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [selected, setSelected] = useState(new Set());
  const fileRef = useRef(null);

  const load = () => api.get('/products', { params: { q, category: cat, limit: 200 } })
    .then(({ data }) => setItems(data.items));

  useEffect(() => { load(); }, [q, cat]);

  const remove = async (id) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    toast.success('Deleted');
    load();
  };

  const toggleAll = () => {
    if (selected.size === items.length) setSelected(new Set());
    else setSelected(new Set(items.map(p => p._id)));
  };
  const toggleOne = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const bulk = async (action) => {
    if (!selected.size) return toast.error('Select products first');
    const verb = { delete: 'delete', activate: 'activate', deactivate: 'deactivate' }[action];
    if (action === 'delete' && !confirm(`Delete ${selected.size} products?`)) return;
    try {
      await api.post('/admin/products/bulk', { ids: [...selected], action });
      toast.success(`${selected.size} products ${verb}d`);
      setSelected(new Set());
      load();
    } catch (e) { toast.error('Bulk action failed'); }
  };

  const exportCsv = async () => {
    try {
      const res = await api.get('/admin/products/export', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url; a.download = 'products.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Exported');
    } catch { toast.error('Export failed'); }
  };

  const importCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const csv = await file.text();
    try {
      const { data } = await api.post('/admin/products/import', { csv });
      toast.success(`Created ${data.created}, updated ${data.updated}`);
      load();
    } catch { toast.error('Import failed'); }
    e.target.value = '';
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6 md:mb-8">
        <h1 className="display text-3xl md:text-4xl tracking-extra">Products</h1>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportCsv} className="btn-ghost !py-2 !px-3 text-xs"><Download size={14}/> Export CSV</button>
          <button onClick={() => fileRef.current?.click()} className="btn-ghost !py-2 !px-3 text-xs"><Upload size={14}/> Import CSV</button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={importCsv} />
          <Link to="/admin/products/new" className="btn-gold !py-2 !px-4 text-xs"><Plus size={14}/>New</Link>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-bone-dim" />
          <input className="input pl-9" value={q} onChange={e => setQ(e.target.value)} placeholder="Search products..." />
        </div>
        <select className="bg-ink-900 border border-ink-700 px-3 py-2 text-sm" value={cat} onChange={e => setCat(e.target.value)}>
          <option value="">All Categories</option>
          {['T-Shirts', 'Shirts', 'Jeans', 'Trousers', 'Ethnic', 'Accessories'].map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {selected.size > 0 && (
        <div className="bg-gold/10 border border-gold/30 px-4 py-3 mb-4 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-gold">{selected.size} selected</span>
          <button onClick={() => bulk('activate')} className="text-xs uppercase tracking-extra hover:text-gold">Activate</button>
          <button onClick={() => bulk('deactivate')} className="text-xs uppercase tracking-extra hover:text-gold">Deactivate</button>
          <button onClick={() => bulk('delete')} className="text-xs uppercase tracking-extra hover:text-red-400">Delete</button>
          <button onClick={() => setSelected(new Set())} className="ml-auto text-xs uppercase tracking-extra text-bone-dim hover:text-bone">Clear</button>
        </div>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[720px]">
          <thead className="text-xs uppercase tracking-extra text-bone-dim bg-ink-800/40 border-b border-ink-700">
            <tr>
              <th className="py-3 pl-4 w-8">
                <input type="checkbox" className="accent-gold" checked={selected.size === items.length && items.length > 0} onChange={toggleAll} />
              </th>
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
                <tr key={p._id} className={`border-b border-ink-700/50 hover:bg-ink-800/40 ${selected.has(p._id) ? 'bg-gold/5' : ''}`}>
                  <td className="pl-4">
                    <input type="checkbox" className="accent-gold" checked={selected.has(p._id)} onChange={() => toggleOne(p._id)} />
                  </td>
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

      <details className="mt-6 text-xs text-bone-dim">
        <summary className="cursor-pointer hover:text-bone">CSV Format</summary>
        <pre className="mt-2 p-3 bg-ink-900 overflow-x-auto">
{`name,slug,category,price,mrp,description,tags,isActive,colors,variants,images
"Onyx Tee","onyx-tee","T-Shirts",1299,1799,"...","new|best-seller",true,"Onyx:#0A0A0A|Bone:#F5F0E8","S:5|M:8|L:6","url1|url2"`}
        </pre>
      </details>
    </div>
  );
}
