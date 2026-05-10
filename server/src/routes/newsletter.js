import { Router } from 'express';
import Newsletter from '../models/Newsletter.js';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();

router.post('/subscribe', async (req, res, next) => {
  try {
    const { email, source } = req.body;
    if (!/^\S+@\S+\.\S+$/.test(email || '')) return res.status(400).json({ message: 'Invalid email' });
    await Newsletter.updateOne(
      { email: email.toLowerCase() },
      { $setOnInsert: { email: email.toLowerCase(), source: source || 'footer' } },
      { upsert: true },
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.get('/', authRequired, adminOnly, async (_req, res, next) => {
  try { res.json({ items: await Newsletter.find().sort({ createdAt: -1 }) }); } catch (e) { next(e); }
});

export default router;
