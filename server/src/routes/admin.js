import { Router } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Settings from '../models/Settings.js';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(authRequired, adminOnly);

router.get('/stats', async (_req, res, next) => {
  try {
    const startToday = new Date(); startToday.setHours(0, 0, 0, 0);
    const start30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [todaysOrders, allOrders, productCount, customerCount, lowStock] = await Promise.all([
      Order.countDocuments({ createdAt: { $gte: startToday } }),
      Order.find({ paymentStatus: { $in: ['paid', 'pending'] } }).select('total createdAt status'),
      Product.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Product.find({ 'variants.stock': { $lte: 5 } }).select('name images variants').limit(10),
    ]);

    const totalRevenue = allOrders.reduce((s, o) => s + (o.total || 0), 0);

    // 30-day revenue series
    const days = {};
    for (let i = 0; i < 30; i++) {
      const d = new Date(start30.getTime() + i * 86400000);
      const key = d.toISOString().slice(0, 10);
      days[key] = 0;
    }
    allOrders.forEach(o => {
      const key = o.createdAt.toISOString().slice(0, 10);
      if (key in days) days[key] += o.total || 0;
    });
    const series = Object.entries(days).map(([date, revenue]) => ({ date, revenue }));

    const recent = await Order.find().sort({ createdAt: -1 }).limit(8).populate('user', 'name email');

    res.json({
      kpis: {
        todaysOrders,
        totalRevenue,
        productCount,
        customerCount,
      },
      series,
      lowStock,
      recentOrders: recent,
    });
  } catch (e) { next(e); }
});

router.get('/orders', async (req, res, next) => {
  try {
    const { status, paymentMethod, from, to, q } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (paymentMethod) filter.paymentMethod = paymentMethod;
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }
    if (q) filter.orderNumber = { $regex: q, $options: 'i' };
    const orders = await Order.find(filter).sort({ createdAt: -1 }).populate('user', 'name email phone');
    res.json({ orders });
  } catch (e) { next(e); }
});

router.get('/customers', async (_req, res, next) => {
  try {
    const customers = await User.find({ role: 'customer' }).sort({ createdAt: -1 });
    const orderCounts = await Order.aggregate([
      { $match: { user: { $ne: null } } },
      { $group: { _id: '$user', count: { $sum: 1 }, spend: { $sum: '$total' } } },
    ]);
    const map = new Map(orderCounts.map(o => [String(o._id), o]));
    res.json({
      customers: customers.map(c => ({
        ...c.toJSON(),
        orderCount: map.get(String(c._id))?.count || 0,
        totalSpend: map.get(String(c._id))?.spend || 0,
      })),
    });
  } catch (e) { next(e); }
});

router.get('/customers/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Not found' });
    const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 });
    res.json({ user, orders });
  } catch (e) { next(e); }
});

router.get('/inventory', async (_req, res, next) => {
  try {
    const products = await Product.find().select('name images category variants');
    res.json({ products });
  } catch (e) { next(e); }
});

router.put('/inventory/:productId', async (req, res, next) => {
  try {
    const { variants } = req.body;
    const p = await Product.findById(req.params.productId);
    if (!p) return res.status(404).json({ message: 'Not found' });
    if (Array.isArray(variants)) p.variants = variants;
    await p.save();
    res.json({ product: p });
  } catch (e) { next(e); }
});

router.get('/analytics', async (_req, res, next) => {
  try {
    const byCategory = await Order.aggregate([
      { $unwind: '$items' },
      { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'p' } },
      { $unwind: '$p' },
      { $group: { _id: '$p.category', revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }, units: { $sum: '$items.quantity' } } },
      { $sort: { revenue: -1 } },
    ]);
    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      { $group: {
        _id: '$items.product',
        name: { $first: '$items.name' },
        units: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      }},
      { $sort: { units: -1 } },
      { $limit: 10 },
    ]);
    res.json({ byCategory, topProducts });
  } catch (e) { next(e); }
});

router.get('/settings', async (_req, res, next) => {
  try { res.json({ settings: await Settings.getOrCreate() }); } catch (e) { next(e); }
});

router.put('/settings', async (req, res, next) => {
  try {
    const s = await Settings.getOrCreate();
    Object.assign(s, req.body);
    await s.save();
    res.json({ settings: s });
  } catch (e) { next(e); }
});

// CSV export of products
router.get('/products/export', async (_req, res, next) => {
  try {
    const products = await Product.find();
    const head = ['name','slug','category','price','mrp','description','tags','isActive','colors','variants','images'];
    const escape = (v) => {
      const s = String(v ?? '').replace(/"/g, '""');
      return `"${s}"`;
    };
    const rows = products.map(p => [
      p.name, p.slug, p.category, p.price, p.mrp, p.description,
      (p.tags || []).join('|'),
      p.isActive,
      (p.colors || []).map(c => `${c.name}:${c.hex}`).join('|'),
      (p.variants || []).map(v => `${v.size}:${v.stock}`).join('|'),
      (p.images || []).join('|'),
    ].map(escape).join(','));
    const csv = [head.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');
    res.send(csv);
  } catch (e) { next(e); }
});

// CSV import
router.post('/products/import', async (req, res, next) => {
  try {
    const { csv } = req.body;
    if (!csv) return res.status(400).json({ message: 'CSV body required' });
    // Simple CSV parser (handles quoted fields)
    const lines = csv.replace(/\r/g, '').split('\n').filter(l => l.trim());
    if (!lines.length) return res.json({ created: 0, updated: 0 });
    const parseRow = (line) => {
      const out = []; let cur = ''; let inQ = false;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (inQ) {
          if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
          else if (c === '"') { inQ = false; }
          else cur += c;
        } else {
          if (c === '"') inQ = true;
          else if (c === ',') { out.push(cur); cur = ''; }
          else cur += c;
        }
      }
      out.push(cur);
      return out;
    };
    const head = parseRow(lines[0]);
    let created = 0, updated = 0;
    for (let i = 1; i < lines.length; i++) {
      const row = parseRow(lines[i]);
      const obj = Object.fromEntries(head.map((h, k) => [h, row[k]]));
      const data = {
        name: obj.name,
        slug: (obj.slug || '').toLowerCase(),
        category: obj.category,
        price: Number(obj.price) || 0,
        mrp: Number(obj.mrp) || Number(obj.price) || 0,
        description: obj.description || '',
        tags: (obj.tags || '').split('|').filter(Boolean),
        isActive: obj.isActive !== 'false',
        colors: (obj.colors || '').split('|').filter(Boolean).map(c => {
          const [name, hex] = c.split(':'); return { name, hex };
        }),
        variants: (obj.variants || '').split('|').filter(Boolean).map(v => {
          const [size, stock] = v.split(':'); return { size, stock: Number(stock) || 0 };
        }),
        images: (obj.images || '').split('|').filter(Boolean),
      };
      if (!data.slug || !data.name || !data.category) continue;
      const existing = await Product.findOne({ slug: data.slug });
      if (existing) { Object.assign(existing, data); await existing.save(); updated++; }
      else { await Product.create(data); created++; }
    }
    res.json({ created, updated });
  } catch (e) { next(e); }
});

// Bulk product actions
router.post('/products/bulk', async (req, res, next) => {
  try {
    const { ids = [], action } = req.body;
    if (!Array.isArray(ids) || !ids.length) return res.status(400).json({ message: 'ids required' });
    let result;
    switch (action) {
      case 'delete': result = await Product.deleteMany({ _id: { $in: ids } }); break;
      case 'activate': result = await Product.updateMany({ _id: { $in: ids } }, { isActive: true }); break;
      case 'deactivate': result = await Product.updateMany({ _id: { $in: ids } }, { isActive: false }); break;
      default: return res.status(400).json({ message: 'Unknown action' });
    }
    res.json({ ok: true, result });
  } catch (e) { next(e); }
});

// New orders since timestamp — for admin polling
router.get('/notifications', async (req, res, next) => {
  try {
    const since = req.query.since ? new Date(req.query.since) : new Date(Date.now() - 5 * 60 * 1000);
    const newOrders = await Order.find({ createdAt: { $gt: since } }).sort({ createdAt: -1 }).limit(20);
    res.json({ newOrders, now: new Date().toISOString() });
  } catch (e) { next(e); }
});

export default router;
