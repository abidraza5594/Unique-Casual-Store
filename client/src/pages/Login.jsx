import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../store/auth';

export default function Login() {
  const nav = useNavigate();
  const { login, requestOtp, verifyOtp } = useAuth();
  const [mode, setMode] = useState('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const onEmail = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await login(email, password);
      toast.success('Welcome back');
      nav('/account');
    } catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setBusy(false); }
  };

  const onSendOtp = async () => {
    if (!/^\d{10}$/.test(phone)) return toast.error('Enter 10-digit phone');
    setBusy(true);
    try {
      const res = await requestOtp(phone);
      setOtpSent(true);
      toast.success(res.devOtp ? `OTP: ${res.devOtp} (dev)` : 'OTP sent');
    } catch (e) { toast.error('Failed'); }
    finally { setBusy(false); }
  };

  const onVerifyOtp = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await verifyOtp(phone, otp);
      toast.success('Logged in');
      nav('/account');
    } catch (e) { toast.error(e.response?.data?.message || 'Invalid OTP'); }
    finally { setBusy(false); }
  };

  return (
    <div className="container-uc max-w-md py-10">
      <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="display text-6xl tracking-extra">
        Welcome <span className="text-gold">back</span>
      </motion.h1>
      <p className="text-bone-dim mt-2 mb-8">Login to continue your story.</p>

      <div className="flex border border-ink-700 mb-6">
        <button onClick={() => setMode('email')} className={`flex-1 py-3 text-xs uppercase tracking-extra ${mode === 'email' ? 'bg-gold text-ink-950' : ''}`}>Email</button>
        <button onClick={() => setMode('otp')} className={`flex-1 py-3 text-xs uppercase tracking-extra ${mode === 'otp' ? 'bg-gold text-ink-950' : ''}`}>Phone OTP</button>
      </div>

      {mode === 'email' ? (
        <form onSubmit={onEmail} className="space-y-4">
          <div><label className="label">Email</label><input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input" /></div>
          <div><label className="label">Password</label><input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="input" /></div>
          <button disabled={busy} className="btn-gold w-full">{busy ? 'Signing in…' : 'Sign In'}</button>
          <div className="text-right">
            <Link to="/forgot-password" className="text-xs uppercase tracking-extra text-bone-dim hover:text-gold link-underline">Forgot password?</Link>
          </div>
        </form>
      ) : (
        <form onSubmit={onVerifyOtp} className="space-y-4">
          <div><label className="label">Phone</label>
            <div className="flex gap-2">
              <input value={phone} onChange={e => setPhone(e.target.value)} maxLength={10} className="input flex-1" placeholder="9876543210" />
              <button type="button" onClick={onSendOtp} className="btn-ghost !px-5">{otpSent ? 'Resend' : 'Send OTP'}</button>
            </div>
          </div>
          {otpSent && (
            <>
              <div><label className="label">OTP</label><input value={otp} onChange={e => setOtp(e.target.value)} maxLength={6} className="input tracking-[0.5em] text-center text-xl" /></div>
              <button disabled={busy} className="btn-gold w-full">{busy ? 'Verifying…' : 'Verify & Sign In'}</button>
            </>
          )}
        </form>
      )}

      <p className="text-sm text-bone-dim mt-6 text-center">
        New here? <Link to="/signup" className="text-gold link-underline">Create account</Link>
      </p>
    </div>
  );
}
