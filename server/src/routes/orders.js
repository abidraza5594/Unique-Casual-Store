import { Router } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Settings from '../models/Settings.js';
import { authRequired, optionalAuth, adminOnly } from '../middleware/auth.js';
import { sendMail, orderConfirmationHtml } from '../utils/mailer.js';

const router = Router();

async function computeTotals(items, couponCode) {
  const productIds = items.map(i => i.product);
  const products = await Product.find({ _id: { $in: productIds } });
  const map = new Map(products.map(p => [String(p._id), p]));

  const enriched = items.map(i => {
    const p = map.get(String(i.product));
    if (!p) throw Object.assign(new Error('Product not found'), { status: 400 });
    const variant = (p.variants || []).find(v => v.size === i.size);
    if (!variant || variant.stock <= 0) throw Object.assign(new Error(`${p.name} (${i.size}) is out of stock`), { status: 400 });
    const qty = Math.max(1, Math.min(variant.stock, Math.min(10, Number(i.quantity) || 1)));
    return {
      product: p._id,
      name: p.name,
      image: p.images?.[0],
      size: i.size,
      color: i.color,
      price: p.price,
      quantity: qty,
    };
  });

  const subtotal = enriched.reduce((s, i) => s + i.price * i.quantity, 0);
  const settings = await Settings.getOrCreate();
  const deliveryCharge = subtotal >= settings.freeDeliveryAbove ? 0 : settings.deliveryCharge;

  let discount = 0;
  let coupon = null;
  if (couponCode) {
    coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (coupon && coupon.isValidNow()) discount = coupon.applyTo(subtotal);
  }

  // GST calculation
  let tax = 0;
  let taxableAmount = subtotal - discount;
  if (settings.gstEnabled && settings.gstPercent > 0) {
    if (settings.gstInclusive) {
      // price already includes GST — extract for invoice display only
      tax = Math.round((taxableAmount * settings.gstPercent) / (100 + settings.gstPercent));
    } else {
      tax = Math.round((taxableAmount * settings.gstPercent) / 100);
    }
  }

  const total = settings.gstEnabled && !settings.gstInclusive
    ? Math.max(0, taxableAmount + tax + deliveryCharge)
    : Math.max(0, taxableAmount + deliveryCharge);

  return { items: enriched, subtotal, deliveryCharge, discount, tax, total, coupon, settings };
}

router.post('/quote', async (req, res, next) => {
  try {
    const { items = [], couponCode } = req.body;
    const r = await computeTotals(items, couponCode);
    res.json({
      items: r.items, subtotal: r.subtotal, deliveryCharge: r.deliveryCharge,
      discount: r.discount, tax: r.tax, total: r.total,
      gstEnabled: r.settings.gstEnabled, gstPercent: r.settings.gstPercent, gstInclusive: r.settings.gstInclusive,
      couponApplied: r.coupon ? { code: r.coupon.code, type: r.coupon.type, value: r.coupon.value } : null,
    });
  } catch (e) { next(e); }
});

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { items = [], shipping, paymentMethod = 'COD', couponCode, guestEmail } = req.body;
    if (!shipping?.pincode || !shipping?.phone) return res.status(400).json({ message: 'Shipping address incomplete' });
    if (!items.length) return res.status(400).json({ message: 'Cart is empty' });

    const r = await computeTotals(items, couponCode);

    const order = await Order.create({
      user: req.user?._id,
      guestEmail: req.user ? undefined : guestEmail,
      items: r.items,
      shipping,
      subtotal: r.subtotal,
      deliveryCharge: r.deliveryCharge,
      discount: r.discount,
      tax: r.tax,
      total: r.total,
      couponCode: r.coupon?.code,
      paymentMethod,
      paymentStatus: 'pending',
      status: 'pending',
      statusHistory: [{ status: 'pending', note: 'Order placed' }],
    });

    if (r.coupon) { r.coupon.usedCount += 1; await r.coupon.save(); }

    // decrement stock (best-effort)
    for (const it of r.items) {
      await Product.updateOne(
        { _id: it.product, 'variants.size': it.size },
        { $inc: { 'variants.$.stock': -it.quantity } },
      );
    }

    // Send confirmation email (best-effort)
    const recipientEmail = req.user?.email || guestEmail || shipping?.email;
    if (recipientEmail) {
      sendMail({
        to: recipientEmail,
        subject: `Order placed — ${order.orderNumber}`,
        html: orderConfirmationHtml(order),
      }).catch(e => console.warn('[orders] confirmation email failed:', e.message));
    }
    // Notify store admin if configured
    if (r.settings?.notificationEmail) {
      sendMail({
        to: r.settings.notificationEmail,
        subject: `New order — ${order.orderNumber} (${r.total})`,
        html: orderConfirmationHtml(order),
      }).catch(() => {});
    }

    res.status(201).json({ order });
  } catch (e) { next(e); }
});

router.get('/mine', authRequired, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (e) { next(e); }
});

router.get('/:id', authRequired, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.user.role !== 'admin' && String(order.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    res.json({ order });
  } catch (e) { next(e); }
});

// Customer cancel
router.post('/:id/cancel', authRequired, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.user.role !== 'admin' && String(order.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ message: 'Order can only be cancelled before it is packed' });
    }
    order.status = 'cancelled';
    order.statusHistory.push({ status: 'cancelled', note: req.body.reason || 'Cancelled by customer' });
    // restore stock
    for (const it of order.items) {
      await Product.updateOne(
        { _id: it.product, 'variants.size': it.size },
        { $inc: { 'variants.$.stock': it.quantity } },
      );
    }
    await order.save();
    res.json({ order });
  } catch (e) { next(e); }
});

router.put('/:id/status', authRequired, adminOnly, async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.status = status;
    order.statusHistory.push({ status, note });
    if (status === 'delivered' && order.paymentMethod === 'COD') order.paymentStatus = 'paid';
    await order.save();
    res.json({ order });
  } catch (e) { next(e); }
});

export default router;
