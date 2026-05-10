import { Router } from 'express';
import crypto from 'node:crypto';
import User from '../models/User.js';
import { signToken, authRequired } from '../middleware/auth.js';
import { sendMail, passwordResetHtml } from '../utils/mailer.js';

const router = Router();

router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password required' });
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: 'An account with this email already exists' });
    const user = new User({ name, email, phone });
    user.password = password;
    await user.save();
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await user.comparePassword(password || '');
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signToken(user);
    res.json({ token, user });
  } catch (e) { next(e); }
});

router.get('/me', authRequired, (req, res) => {
  res.json({ user: req.user });
});

// Forgot / Reset password
router.post('/forgot', async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    // Don't leak existence — always succeed
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      user.resetToken = token;
      user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();
      const base = process.env.CLIENT_URL || 'http://localhost:5173';
      const url = `${base}/reset-password?token=${token}`;
      await sendMail({
        to: user.email,
        subject: 'Reset your Unique Casual password',
        html: passwordResetHtml(user.name, url),
      }).catch(e => console.warn('[forgot] mail failed:', e.message));
      // Dev convenience: include the URL when SMTP not configured
      if (process.env.NODE_ENV !== 'production' && !process.env.SMTP_HOST) {
        return res.json({ message: 'Reset link generated', devResetUrl: url });
      }
    }
    res.json({ message: 'If an account exists, a reset email has been sent.' });
  } catch (e) { next(e); }
});

router.post('/reset', async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password || password.length < 6) return res.status(400).json({ message: 'Invalid request' });
    const user = await User.findOne({ resetToken: token, resetTokenExpires: { $gt: new Date() } });
    if (!user) return res.status(400).json({ message: 'Token invalid or expired' });
    user.password = password;
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    await user.save();
    res.json({ token: signToken(user), user });
  } catch (e) { next(e); }
});

// Demo OTP endpoints (no real SMS — returns the OTP for dev only)
const otpStore = new Map();
router.post('/otp/request', (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ message: 'Phone required' });
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(phone, { otp, exp: Date.now() + 5 * 60 * 1000 });
  res.json({ message: 'OTP sent', devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined });
});

router.post('/otp/verify', async (req, res, next) => {
  try {
    const { phone, otp, name } = req.body;
    const rec = otpStore.get(phone);
    if (!rec || rec.exp < Date.now() || rec.otp !== otp) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }
    otpStore.delete(phone);
    let user = await User.findOne({ phone });
    if (!user) {
      user = new User({ name: name || 'Guest', email: `${phone}@phone.uniquecasual.in`, phone });
      user.password = Math.random().toString(36).slice(2);
      await user.save();
    }
    res.json({ token: signToken(user), user });
  } catch (e) { next(e); }
});

export default router;
