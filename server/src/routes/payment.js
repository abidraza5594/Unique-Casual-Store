import { Router } from 'express';
import crypto from 'node:crypto';
import Order from '../models/Order.js';

const router = Router();

let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  try {
    const Razorpay = (await import('razorpay')).default;
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  } catch (e) {
    console.warn('Razorpay init failed:', e.message);
  }
}

router.get('/config', (_req, res) => {
  res.json({
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || null,
    enabled: !!razorpay,
  });
});

router.post('/razorpay/order', async (req, res, next) => {
  try {
    if (!razorpay) return res.status(503).json({ message: 'Razorpay not configured' });
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(order.total * 100),
      currency: 'INR',
      receipt: order.orderNumber,
    });
    order.razorpayOrderId = rzpOrder.id;
    await order.save();
    res.json({ rzpOrder, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (e) { next(e); }
});

router.post('/razorpay/verify', async (req, res, next) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ message: 'Signature mismatch' });
    }
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.paymentStatus = 'paid';
    order.razorpayPaymentId = razorpay_payment_id;
    order.status = 'confirmed';
    order.statusHistory.push({ status: 'confirmed', note: 'Payment received' });
    await order.save();
    res.json({ ok: true, order });
  } catch (e) { next(e); }
});

export default router;
