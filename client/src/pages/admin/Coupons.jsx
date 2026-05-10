import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const empty = { code: '', type: 'percent', value: 10, minOrderValue: 0, maxDiscount: 0, expiresAt: '', usageLimit: 0, isActive: true };

export default function Coupons() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);

  const load = () => api.get('/coupons').then(({ data }) => setItems(data.items));
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.code) return toast.error('Code required');
    await api.post('/coupons', form);
    setForm(empty);
    load();
    toast.success('Coupon created');
  };
  const remove = async (id) => {
    if (!confirm('Delete coupon?')) return;
    await api.delete(`/coupons/${id}`);
    load();
  };

  return (
    <div>
      <h1 className="display text-3xl md:text-4xl tracking-extra mb-6 md:mb-8">Coupons</h1>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="card overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead className="text-xs uppercase tracking-extra text-bone-dim bg-ink-800/40 border-b border-ink-700">
              <tr><th className="py-3 px-4 text-left">Code</th><th>Type</th><th>Value</th><th>Min Order</th><th>Used</th><th>Expires</th><th></th></tr>
            </thead>
            <tbody>
              {items.map(c => (
                <tr key={c._id} className="border-b border-ink-700/50 hover:bg-ink-800/40">
                  <td className="px-4 py-3 text-gold display">{c.code}</td>
                  <td className="text-center">{c.type}</td>
                  <td className="text-center">{c.type === 'flat' ? `₹${c.value}` : `${c.value}%`}</td>
                  <td className="text-center">₹{c.minOrderValue}</td>
                  <td className="text-center">{c.usedCount}{c.usageLimit ? `/${c.usageLimit}` : ''}</td>
                  <td className="text-center text-xs text-bone-dim">{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : '—'}</td>
                  <td><button onClick={() => remove(c._id)} className="hover:text-red-400 px-3"><Trash2 size={14}/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!items.length && <p className="p-8 text-center text-bone-dim">No coupons.</p>}
        </div>

        <div className="card p-6 self-start">
          <h3 className="display tracking-extra text-xl mb-4">Create Coupon</h3>
          <div className="space-y-3">
            <div><label className="label">Code</label><input className="input uppercase tracking-extra" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Type</label>
                <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="percent">Percent %</option>
                  <option value="flat">Flat ₹</option>
                </select>
              </div>
              <div><label className="label">Value</label><input type="number" className="input" value={form.value} onChange={e => setForm({ ...form, value: Number(e.target.value) })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Min Order ₹</label><input type="number" className="input" value={form.minOrderValue} onChange={e => setForm({ ...form, minOrderValue: Number(e.target.value) })} /></div>
              <div><label className="label">Max Discount ₹</label><input type="number" className="input" value={form.maxDiscount} onChange={e => setForm({ ...form, maxDiscount: Number(e.target.value) })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Usage Limit</label><input type="number" className="input" value={form.usageLimit} onChange={e => setForm({ ...form, usageLimit: Number(e.target.value) })} /></div>
              <div><label className="label">Expires</label><input type="date" className="input" value={form.expiresAt?.slice(0, 10) || ''} onChange={e => setForm({ ...form, expiresAt: e.target.value })} /></div>
            </div>
            <button onClick={create} className="btn-gold w-full"><Plus size={14}/> Create</button>
          </div>
        </div>
      </div>
    </div>
  );
}
