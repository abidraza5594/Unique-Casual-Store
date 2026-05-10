import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../store/auth';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const { setUser } = useAuth();

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 6) return toast.error('Min 6 characters');
    setBusy(true);
    try {
      const { data } = await api.post('/auth/reset', { token, password });
      localStorage.setItem('uc_token', data.token);
      setUser(data.user);
      toast.success('Password updated');
      nav('/account');
    } catch (e) { toast.error(e.response?.data?.message || 'Reset failed'); }
    finally { setBusy(false); }
  };

  if (!token) {
    return (
      <div className="container-uc max-w-md py-10 text-center">
        <h1 className="display text-4xl tracking-extra mb-4">Invalid link</h1>
        <Link to="/forgot-password" className="btn-gold">Request a new link</Link>
      </div>
    );
  }

  return (
    <div className="container-uc max-w-md py-10">
      <h1 className="display text-5xl tracking-extra">Reset <span className="text-gold">Password</span></h1>
      <p className="text-bone-dim mt-2 mb-8">Enter a new password.</p>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">New Password</label>
          <input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} className="input" />
        </div>
        <button disabled={busy} className="btn-gold w-full">{busy ? 'Updating…' : 'Update Password'}</button>
      </form>
    </div>
  );
}
