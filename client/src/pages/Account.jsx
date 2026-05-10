import { useEffect, useState } from 'react';
import { Link, NavLink, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Package, MapPin, User, Heart, LogOut, Lock } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../store/auth';
import { inr, orderStatusLabel, STATUS_FLOW } from '../utils/format';

export default function Account() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  if (!user) return <Navigate to="/login" replace />;

  const navItems = [
    { to: '/account', icon: User, label: 'Profile' },
    { to: '/account/orders', icon: Package, label: 'Orders' },
    { to: '/account/addresses', icon: MapPin, label: 'Addresses' },
    { to: '/account/wishlist', icon: Heart, label: 'Wishlist' },
    { to: '/account/security', icon: Lock, label: 'Security' },
  ];

  return (
    <div className="container-uc grid md:grid-cols-[260px_1fr] gap-6 md:gap-10">
      <aside className="card p-5 md:p-6 self-start">
        <div className="display text-xl md:text-2xl tracking-extra truncate">{user.name}</div>
        <div className="text-xs text-bone-dim mt-1 truncate">{user.email}</div>
        <hr className="border-ink-700 my-4 md:my-6" />

        {/* Mobile: horizontal scroll tabs */}
        <nav className="md:hidden flex gap-1 overflow-x-auto no-scrollbar -mx-1 pb-1">
          {navItems.map(n => (
            <NavLink key={n.to} to={n.to} end={n.to === '/account'}
              className={({ isActive }) => `flex items-center gap-2 px-3 py-2 text-xs uppercase tracking-extra whitespace-nowrap shrink-0 transition ${isActive ? 'bg-gold text-ink-950' : 'border border-ink-700 text-bone-dim'}`}
            >
              <n.icon size={14} /> {n.label}
            </NavLink>
          ))}
          <button onClick={() => { logout(); nav('/'); }} className="flex items-center gap-2 px-3 py-2 text-xs uppercase tracking-extra whitespace-nowrap shrink-0 border border-ink-700 text-bone-dim">
            <LogOut size={14} /> Logout
          </button>
        </nav>

        {/* Desktop: vertical list */}
        <nav className="hidden md:block space-y-2 text-sm">
          {navItems.map(n => (
            <NavLink key={n.to} to={n.to} end={n.to === '/account'}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2 transition ${isActive ? 'bg-ink-800 text-gold' : 'hover:text-gold'}`}
            >
              <n.icon size={16} /> {n.label}
            </NavLink>
          ))}
          <button onClick={() => { logout(); nav('/'); }} className="flex w-full items-center gap-3 px-3 py-2 text-bone-dim hover:text-gold">
            <LogOut size={16} /> Logout
          </button>
        </nav>
      </aside>

      <div>
        <Routes>
          <Route index element={<Profile />} />
          <Route path="orders" element={<Orders />} />
          <Route path="addresses" element={<Addresses />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="security" element={<Security />} />
        </Routes>
      </div>
    </div>
  );
}

function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '' });
  const save = async () => {
    const { data } = await api.put('/users/me', form);
    setUser(data.user);
  };
  return (
    <section>
      <h2 className="display text-4xl tracking-extra mb-6">Profile</h2>
      <div className="card p-6 max-w-lg space-y-4">
        <div><label className="label">Name</label><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label">Email</label><input className="input" value={user.email} disabled /></div>
        <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
        <button onClick={save} className="btn-gold">Save</button>
      </div>
    </section>
  );
}

function Orders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => { api.get('/orders/mine').then(({ data }) => setOrders(data.orders)); }, []);
  return (
    <section>
      <h2 className="display text-4xl tracking-extra mb-6">Your Orders</h2>
      {!orders.length ? (
        <p className="text-bone-dim">No orders yet. <Link to="/shop" className="text-gold link-underline">Start shopping</Link></p>
      ) : (
        <ul className="space-y-4">
          {orders.map(o => (
            <li key={o._id} className="card p-5">
              <div className="flex flex-wrap justify-between items-baseline gap-2">
                <div>
                  <div className="display text-xl text-gold">#{o.orderNumber}</div>
                  <div className="text-xs text-bone-dim">{new Date(o.createdAt).toLocaleString()}</div>
                </div>
                <div className="display text-xl">{inr(o.total)}</div>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {o.items.slice(0, 4).map((i, k) => <img key={k} src={i.image} className="w-12 h-14 object-cover" alt="" />)}
                {o.items.length > 4 && <div className="w-12 h-14 bg-ink-800 flex items-center justify-center text-xs">+{o.items.length - 4}</div>}
              </div>
              <div className="mt-4 flex gap-2 items-center">
                {STATUS_FLOW.map(s => (
                  <span key={s} className={`flex-1 h-1 ${STATUS_FLOW.indexOf(o.status) >= STATUS_FLOW.indexOf(s) ? 'bg-gold' : 'bg-ink-700'}`} />
                ))}
              </div>
              <div className="mt-2 text-xs uppercase tracking-extra">{orderStatusLabel[o.status]}</div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Addresses() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ label: 'Home', name: '', phone: '', line1: '', city: '', state: 'Maharashtra', pincode: '' });
  const load = () => api.get('/users/addresses').then(({ data }) => setItems(data.addresses));
  useEffect(() => { load(); }, []);
  const add = async () => {
    if (!form.line1 || !form.pincode) return;
    await api.post('/users/addresses', form);
    setForm({ ...form, line1: '', city: '', pincode: '' });
    load();
  };
  return (
    <section>
      <h2 className="display text-4xl tracking-extra mb-6">Saved Addresses</h2>
      <ul className="grid md:grid-cols-2 gap-4">
        {items.map(a => (
          <li key={a._id} className="card p-5">
            <div className="display text-gold mb-2">{a.label}</div>
            <div className="text-sm">{a.name}</div>
            <div className="text-sm text-bone-dim">{a.line1}, {a.city} – {a.pincode}</div>
            <button onClick={() => api.delete(`/users/addresses/${a._id}`).then(load)} className="text-xs uppercase tracking-extra text-bone-dim hover:text-gold mt-3">Remove</button>
          </li>
        ))}
      </ul>

      <div className="card p-5 mt-6 max-w-xl">
        <h3 className="display tracking-extra text-xl mb-4">Add Address</h3>
        <div className="grid grid-cols-2 gap-3">
          <input className="input" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <input className="input col-span-2" placeholder="Address" value={form.line1} onChange={e => setForm({ ...form, line1: e.target.value })} />
          <input className="input" placeholder="City" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
          <input className="input" placeholder="Pincode" value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value })} />
        </div>
        <button onClick={add} className="btn-gold mt-4">Add</button>
      </div>
    </section>
  );
}

function WishlistPage() {
  // delegates to the public wishlist page
  return <Navigate to="/wishlist" replace />;
}

function Security() {
  const [form, setForm] = useState({ current: '', next: '' });
  const change = async () => {
    try {
      await api.put('/users/me/password', form);
      setForm({ current: '', next: '' });
    } catch {}
  };
  return (
    <section>
      <h2 className="display text-4xl tracking-extra mb-6">Security</h2>
      <div className="card p-6 max-w-lg space-y-4">
        <div><label className="label">Current Password</label><input type="password" className="input" value={form.current} onChange={e => setForm({ ...form, current: e.target.value })} /></div>
        <div><label className="label">New Password</label><input type="password" className="input" value={form.next} onChange={e => setForm({ ...form, next: e.target.value })} /></div>
        <button onClick={change} className="btn-gold">Update</button>
      </div>
    </section>
  );
}
