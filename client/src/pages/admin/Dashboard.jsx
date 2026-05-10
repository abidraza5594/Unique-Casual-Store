import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { TrendingUp, ShoppingBag, Package, Users, Plus, AlertTriangle } from 'lucide-react';
import api from '../../utils/api';
import { inr, orderStatusLabel } from '../../utils/format';

export default function Dashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/admin/stats').then(({ data }) => setData(data)); }, []);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6 md:mb-8">
        <div>
          <h1 className="display text-3xl md:text-4xl tracking-extra">Dashboard</h1>
          <p className="text-bone-dim text-sm">Welcome back. Here's what's happening today.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/products/new" className="btn-gold !py-2 !px-4 text-xs"><Plus size={14}/>New Product</Link>
          <Link to="/admin/orders" className="btn-ghost !py-2 !px-4 text-xs">Orders</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Kpi icon={ShoppingBag} label="Today's Orders" value={data?.kpis.todaysOrders ?? '—'} />
        <Kpi icon={TrendingUp} label="Revenue (30d)" value={data ? inr(data.kpis.totalRevenue) : '—'} />
        <Kpi icon={Package} label="Products" value={data?.kpis.productCount ?? '—'} />
        <Kpi icon={Users} label="Customers" value={data?.kpis.customerCount ?? '—'} />
      </div>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
        <div className="card p-6">
          <h3 className="display tracking-extra text-xl mb-4">Revenue (last 30 days)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.series || []}>
                <CartesianGrid stroke="#26262b" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#7a7a80" fontSize={11} tickFormatter={(d) => d.slice(5)} />
                <YAxis stroke="#7a7a80" fontSize={11} />
                <Tooltip contentStyle={{ background: '#141416', border: '1px solid #26262b', color: '#F5F0E8' }} />
                <Line type="monotone" dataKey="revenue" stroke="#C9A84C" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="display tracking-extra text-xl mb-4 flex items-center gap-2">
            <AlertTriangle size={16} className="text-gold" /> Low Stock
          </h3>
          {!data?.lowStock?.length ? <p className="text-sm text-bone-dim">All good. No low stock.</p> : (
            <ul className="space-y-3">
              {data.lowStock.map(p => (
                <li key={p._id} className="flex gap-3 items-center text-sm">
                  <img src={p.images?.[0]} className="w-10 h-12 object-cover" alt="" />
                  <div className="flex-1">
                    <div>{p.name}</div>
                    <div className="text-xs text-bone-dim">{p.variants.filter(v => v.stock <= 5).map(v => `${v.size}:${v.stock}`).join(' · ')}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card p-6 mt-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="display tracking-extra text-xl">Recent Orders</h3>
          <Link to="/admin/orders" className="text-xs uppercase tracking-extra text-gold link-underline">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="text-xs uppercase tracking-extra text-bone-dim border-b border-ink-700">
              <tr><th className="py-3 text-left">Order</th><th className="text-left">Customer</th><th className="text-left">Items</th><th className="text-right">Total</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {data?.recentOrders?.map(o => (
                <motion.tr key={o._id} className="border-b border-ink-700/50 hover:bg-ink-800/40">
                  <td className="py-3 text-gold">#{o.orderNumber}</td>
                  <td>{o.user?.name || o.guestEmail || '—'}</td>
                  <td>{o.items.length}</td>
                  <td className="text-right">{inr(o.total)}</td>
                  <td className="text-center"><span className="badge bg-ink-800 text-gold">{orderStatusLabel[o.status]}</span></td>
                  <td className="text-right"><Link to={`/admin/orders/${o._id}`} className="text-xs uppercase tracking-extra text-gold link-underline">View</Link></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Kpi({ icon: I, label, value }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="card p-5"
    >
      <div className="flex items-center justify-between text-bone-dim">
        <span className="text-xs uppercase tracking-extra">{label}</span>
        <I size={16} className="text-gold" />
      </div>
      <div className="display text-3xl mt-3">{value}</div>
    </motion.div>
  );
}
