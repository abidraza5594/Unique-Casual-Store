import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../../utils/api';
import { inr } from '../../utils/format';

const COLORS = ['#C9A84C', '#a78a3a', '#7c662a', '#dabd4d', '#f1e4b3', '#5e1f24'];

export default function Analytics() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/admin/analytics').then(({ data }) => setData(data)); }, []);

  return (
    <div>
      <h1 className="display text-3xl md:text-4xl tracking-extra mb-6 md:mb-8">Analytics</h1>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h3 className="display tracking-extra text-xl mb-4">Revenue by Category</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.byCategory || []}>
                <CartesianGrid stroke="#26262b" strokeDasharray="3 3" />
                <XAxis dataKey="_id" stroke="#7a7a80" fontSize={11} />
                <YAxis stroke="#7a7a80" fontSize={11} />
                <Tooltip contentStyle={{ background: '#141416', border: '1px solid #26262b' }} formatter={(v) => inr(v)} />
                <Bar dataKey="revenue" fill="#C9A84C" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="display tracking-extra text-xl mb-4">Units by Category</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data?.byCategory || []} dataKey="units" nameKey="_id" outerRadius={100}>
                  {(data?.byCategory || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#141416', border: '1px solid #26262b' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card p-6 overflow-x-auto">
        <h3 className="display tracking-extra text-xl mb-4">Top Selling Products</h3>
        <table className="w-full text-sm min-w-[480px]">
          <thead className="text-xs uppercase tracking-extra text-bone-dim border-b border-ink-700">
            <tr><th className="py-3 text-left">Product</th><th>Units Sold</th><th className="text-right">Revenue</th></tr>
          </thead>
          <tbody>
            {(data?.topProducts || []).map(p => (
              <tr key={p._id} className="border-b border-ink-700/50">
                <td className="py-2">{p.name}</td>
                <td className="text-center">{p.units}</td>
                <td className="text-right text-gold">{inr(p.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
