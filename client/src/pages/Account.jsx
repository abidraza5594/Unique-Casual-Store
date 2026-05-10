import { useEffect, useState } from 'react';
import { Link, NavLink, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Package, MapPin, User, Heart, LogOut, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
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
            <li key={o._id}>
              <Link to={`/order/${o._id}`} className="card p-5 block hover:border-gold/40 transition">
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
                <div className="mt-2 text-xs uppercase tracking-extra flex justify-between">
                  <span>{orderStatusLabel[o.status]}</span>
                  <span className="text-gold">View →</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Addresses() {
  const [items, setItems] = useState([]);
  const blankForm = { label: 'Home', name: '', phone: '', line1: '', line2: '', city: '', state: 'Maharashtra', pincode: '', isDefault: false };
  const [form, setForm] = useState(blankForm);
  const [editId, setEditId] = useState(null);

  const load = () => api.get('/users/addresses').then(({ data }) => setItems(data.addresses));
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.name || !form.line1 || !form.pincode) return toast.error('Fill name, address and pincode');
    if (editId) await api.put(`/users/addresses/${editId}`, form);
    else await api.post('/users/addresses', form);
    setForm(blankForm); setEditId(null);
    load();
    toast.success('Address saved');
  };
  const edit = (a) => { setForm(a); setEditId(a._id); };
  const remove = async (id) => {
    if (!confirm('Remove this address?')) return;
    await api.delete(`/users/addresses/${id}`); load();
  };
  const setDefault = async (a) => {
    await api.put(`/users/addresses/${a._id}`, { ...a, isDefault: true });
    load(); toast.success('Default address set');
  };

  return (
    <section>
      <h2 className="display text-3xl md:text-4xl tracking-extra mb-6">Saved Addresses</h2>
      {items.length === 0 ? <p className="text-bone-dim text-sm mb-6">No addresses yet.</p> : (
        <ul className="grid md:grid-cols-2 gap-4 mb-8">
          {items.map(a => (
            <li key={a._id} className={`card p-5 ${a.isDefault ? 'border-gold/40' : ''}`}>
              <div className="flex items-start justify-between">
                <div className="display text-gold">{a.label}</div>
                {a.isDefault && <span className="badge bg-gold/10 text-gold">Default</span>}
              </div>
              <div className="text-sm mt-2">{a.name}</div>
              <div className="text-xs text-bone-dim">{a.phone}</div>
              <div className="text-sm text-bone-dim mt-1">
                {a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />
                {a.city}, {a.state} – {a.pincode}
              </div>
              <div className="flex gap-3 mt-4 text-xs uppercase tracking-extra">
                <button onClick={() => edit(a)} className="text-bone-dim hover:text-gold">Edit</button>
                {!a.isDefault && <button onClick={() => setDefault(a)} className="text-bone-dim hover:text-gold">Set Default</button>}
                <button onClick={() => remove(a._id)} className="text-bone-dim hover:text-red-400 ml-auto">Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="card p-5 max-w-xl">
        <h3 className="display tracking-extra text-xl mb-4">{editId ? 'Edit Address' : 'Add Address'}</h3>
        <div className="grid grid-cols-2 gap-3">
          <input className="input" placeholder="Label (e.g. Home)" value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} />
          <input className="input" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input className="input col-span-2" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <input className="input col-span-2" placeholder="Address line 1" value={form.line1} onChange={e => setForm({ ...form, line1: e.target.value })} />
          <input className="input col-span-2" placeholder="Address line 2 (optional)" value={form.line2} onChange={e => setForm({ ...form, line2: e.target.value })} />
          <input className="input" placeholder="City" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
          <input className="input" placeholder="Pincode" value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value })} />
        </div>
        <label className="flex items-center gap-2 mt-3 cursor-pointer text-sm">
          <input type="checkbox" className="accent-gold" checked={form.isDefault} onChange={e => setForm({ ...form, isDefault: e.target.checked })} />
          Set as default address
        </label>
        <div className="flex gap-2 mt-4">
          <button onClick={save} className="btn-gold">{editId ? 'Update' : 'Add'}</button>
          {editId && <button onClick={() => { setForm(blankForm); setEditId(null); }} className="btn-ghost">Cancel</button>}
        </div>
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
