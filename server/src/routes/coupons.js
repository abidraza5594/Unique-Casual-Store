import { Router } from 'express';
import Coupon from '../models/Coupon.js';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();

router.post('/validate', async (req, res, next) => {
  try {
    const { code, subtotal = 0 } = req.body;
    const coupon = await Coupon.findOne({ code: String(code || '').toUpperCase() });
    if (!coupon || !coupon.isValidNow()) return res.status(400).json({ valid: false, message: 'Invalid or expired coupon' });
    if (subtotal < coupon.minOrderValue) {
      return res.status(400).json({ valid: false, message: `Minimum order value ₹${coupon.minOrderValue} required` });
    }
    const discount = coupon.applyTo(subtotal);
    res.json({ valid: true, discount, code: coupon.code, type: coupon.type, value: coupon.value });
  } catch (e) { next(e); }
});

router.get('/', authRequired, adminOnly, async (_req, res, next) => {
  try { res.json({ items: await Coupon.find().sort({ createdAt: -1 }) }); } catch (e) { next(e); }
});

router.post('/', authRequired, adminOnly, async (req, res, next) => {
  try { res.status(201).json({ coupon: await Coupon.create(req.body) }); } catch (e) { next(e); }
});

router.put('/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    const c = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ coupon: c });
  } catch (e) { next(e); }
});

router.delete('/:id', authRequired, adminOnly, async (req, res, next) => {
  try { await Coupon.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (e) { next(e); }
});

export default router;
