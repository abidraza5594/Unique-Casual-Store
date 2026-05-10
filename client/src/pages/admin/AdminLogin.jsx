import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../store/auth';

export default function AdminLogin() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('admin@uniquecasual.in');
  const [password, setPassword] = useState('Admin@123');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const u = await login(email, password);
      if (u.role !== 'admin') {
        toast.error('Not an admin account');
      } else {
        toast.success('Welcome, admin');
        nav('/admin');
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center p-6">
      <form onSubmit={submit} className="card p-8 w-full max-w-md">
        <div className="display text-3xl tracking-extra mb-2"><span className="text-bone">UC</span> <span className="text-gold">Admin</span></div>
        <p className="text-bone-dim mb-6 text-sm">Sign in to manage your store.</p>

        <div className="space-y-4">
          <div><label className="label">Email</label><input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
          <div><label className="label">Password</label><input className="input" type="password" required value={password} onChange={e => setPassword(e.target.value)} /></div>
        </div>
        <button disabled={busy} className="btn-gold w-full mt-6">{busy ? 'Signing in…' : 'Sign In'}</button>
        <p className="text-[11px] text-bone-dim mt-4 text-center">Default: admin@uniquecasual.in / Admin@123</p>
      </form>
    </div>
  );
}
