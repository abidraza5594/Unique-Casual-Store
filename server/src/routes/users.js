import { Router } from 'express';
import User from '../models/User.js';
import Product from '../models/Product.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.put('/me', authRequired, async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    if (name) req.user.name = name;
    if (phone) req.user.phone = phone;
    await req.user.save();
    res.json({ user: req.user });
  } catch (e) { next(e); }
});

router.put('/me/password', authRequired, async (req, res, next) => {
  try {
    const { current, next: nextPwd } = req.body;
    const ok = await req.user.comparePassword(current || '');
    if (!ok) return res.status(401).json({ message: 'Current password incorrect' });
    req.user.password = nextPwd;
    await req.user.save();
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.get('/addresses', authRequired, (req, res) => {
  res.json({ addresses: req.user.addresses });
});

router.post('/addresses', authRequired, async (req, res, next) => {
  try {
    if (req.body.isDefault) req.user.addresses.forEach(a => (a.isDefault = false));
    req.user.addresses.push(req.body);
    await req.user.save();
    res.status(201).json({ addresses: req.user.addresses });
  } catch (e) { next(e); }
});

router.put('/addresses/:id', authRequired, async (req, res, next) => {
  try {
    const addr = req.user.addresses.find(a => String(a._id) === req.params.id);
    if (!addr) return res.status(404).json({ message: 'Address not found' });
    if (req.body.isDefault) req.user.addresses.forEach(a => (a.isDefault = false));
    Object.assign(addr, req.body);
    await req.user.save();
    res.json({ addresses: req.user.addresses });
  } catch (e) { next(e); }
});

router.delete('/addresses/:id', authRequired, async (req, res, next) => {
  try {
    req.user.addresses = req.user.addresses.filter(a => String(a._id) !== req.params.id);
    await req.user.save();
    res.json({ addresses: req.user.addresses });
  } catch (e) { next(e); }
});

router.get('/wishlist', authRequired, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    res.json({ items: user.wishlist });
  } catch (e) { next(e); }
});

router.post('/wishlist/:productId', authRequired, async (req, res, next) => {
  try {
    const { productId } = req.params;
    const exists = req.user.wishlist.some(id => String(id) === productId);
    if (exists) {
      req.user.wishlist = req.user.wishlist.filter(id => String(id) !== productId);
    } else {
      const p = await Product.findById(productId);
      if (!p) return res.status(404).json({ message: 'Product not found' });
      req.user.wishlist.push(productId);
    }
    await req.user.save();
    res.json({ wishlist: req.user.wishlist, added: !exists });
  } catch (e) { next(e); }
});

// Pincode delivery checker (mock — accepts anything 6 digits, ETA based on prefix)
router.get('/deliverable/:pincode', (req, res) => {
  const { pincode } = req.params;
  if (!/^\d{6}$/.test(pincode)) return res.status(400).json({ deliverable: false, message: 'Invalid pincode' });
  const mumbaiPrefix = pincode.startsWith('40');
  res.json({
    deliverable: true,
    pincode,
    etaDays: mumbaiPrefix ? '1-2' : '3-5',
    cod: true,
  });
});

export default router;
