import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [devUrl, setDevUrl] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/auth/forgot', { email });
      setSent(true);
      if (data.devResetUrl) setDevUrl(data.devResetUrl);
      toast.success('Check your inbox.');
    } catch (e) {
      toast.error('Something went wrong');
    } finally { setBusy(false); }
  };

  return (
    <div className="container-uc max-w-md py-10">
      <h1 className="display text-5xl tracking-extra">Forgot <span className="text-gold">Password</span></h1>
      <p className="text-bone-dim mt-2 mb-8">Enter your email — we'll send you a reset link.</p>

      {sent ? (
        <div className="card p-6">
          <p className="text-sm">If an account exists with that email, a reset link has been sent.</p>
          {devUrl && (
            <div className="mt-4 p-3 bg-ink-800 border border-gold/30">
              <p className="text-xs text-bone-dim mb-2">DEV ONLY (no SMTP configured):</p>
              <a href={devUrl} className="text-gold link-underline text-xs break-all">{devUrl}</a>
            </div>
          )}
          <Link to="/login" className="btn-ghost mt-6 w-full">Back to Login</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input" />
          </div>
          <button disabled={busy} className="btn-gold w-full">{busy ? 'Sending…' : 'Send Reset Link'}</button>
          <Link to="/login" className="block text-center text-xs text-bone-dim hover:text-gold uppercase tracking-extra">← Back to Login</Link>
        </form>
      )}
    </div>
  );
}
