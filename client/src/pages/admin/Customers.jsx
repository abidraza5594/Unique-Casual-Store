import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { inr } from '../../utils/format';

export default function Customers() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/admin/customers').then(({ data }) => setItems(data.customers)); }, []);

  return (
    <div>
      <h1 className="display text-3xl md:text-4xl tracking-extra mb-6 md:mb-8">Customers</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="text-xs uppercase tracking-extra text-bone-dim bg-ink-800/40 border-b border-ink-700">
            <tr><th className="py-3 px-4 text-left">Name</th><th className="text-left">Email</th><th>Phone</th><th>Orders</th><th className="text-right">Total Spend</th><th>Joined</th></tr>
          </thead>
          <tbody>
            {items.map(c => (
              <tr key={c._id} className="border-b border-ink-700/50 hover:bg-ink-800/40">
                <td className="px-4 py-3">{c.name}</td>
                <td>{c.email}</td>
                <td className="text-center">{c.phone || '—'}</td>
                <td className="text-center">{c.orderCount}</td>
                <td className="text-right text-gold">{inr(c.totalSpend)}</td>
                <td className="text-xs text-bone-dim">{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <p className="p-8 text-center text-bone-dim">No customers yet.</p>}
      </div>
    </div>
  );
}
