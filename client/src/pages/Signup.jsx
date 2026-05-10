import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../store/auth';

export default function Signup() {
  const nav = useNavigate();
  const { signup } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be 6+ chars');
    setBusy(true);
    try {
      await signup(form);
      toast.success('Welcome to Unique Casual');
      nav('/account');
    } catch (err) { toast.error(err.response?.data?.message || 'Signup failed'); }
    finally { setBusy(false); }
  };

  return (
    <div className="container-uc max-w-md py-10">
      <h1 className="display text-6xl tracking-extra">Join the <span className="text-gold">family</span></h1>
      <p className="text-bone-dim mt-2 mb-8">Create your account in 30 seconds.</p>

      <form onSubmit={onSubmit} className="space-y-4">
        <div><label className="label">Full Name</label><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input" /></div>
        <div><label className="label">Email</label><input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="input" /></div>
        <div><label className="label">Phone</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} maxLength={10} className="input" /></div>
        <div><label className="label">Password</label><input type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="input" /></div>
        <button disabled={busy} className="btn-gold w-full">{busy ? 'Creating…' : 'Create Account'}</button>
      </form>

      <p className="text-sm text-bone-dim mt-6 text-center">
        Already have an account? <Link to="/login" className="text-gold link-underline">Sign in</Link>
      </p>
    </div>
  );
}
