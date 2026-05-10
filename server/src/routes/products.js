import { Router } from 'express';
import Product from '../models/Product.js';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const {
      q, category, size, color, minPrice, maxPrice, tag, sort = 'newest',
      page = 1, limit = 12,
    } = req.query;

    const filter = { isActive: true };
    if (q) filter.$text = { $search: q };
    if (category) filter.category = { $in: String(category).split(',') };
    if (size) filter['variants.size'] = { $in: String(size).split(',') };
    if (color) filter['colors.name'] = { $in: String(color).split(',') };
    if (tag) filter.tags = { $in: String(tag).split(',') };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const sortMap = {
      newest: { createdAt: -1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      popular: { ratingAvg: -1, ratingCount: -1 },
    };

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Product.find(filter).sort(sortMap[sort] || sortMap.newest).skip(skip).limit(Number(limit)),
      Product.countDocuments(filter),
    ]);

    res.json({ items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (e) { next(e); }
});

router.get('/suggest', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json({ items: [] });
    const items = await Product.find({
      isActive: true,
      name: { $regex: q, $options: 'i' },
    }).limit(6).select('name slug images price');
    res.json({ items });
  } catch (e) { next(e); }
});

router.get('/slug/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (e) { next(e); }
});

router.get('/:id/related', async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.json({ items: [] });
    const items = await Product.find({
      _id: { $ne: p._id },
      category: p.category,
      isActive: true,
    }).limit(6);
    res.json({ items });
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Not found' });
    res.json({ product: p });
  } catch (e) { next(e); }
});

router.post('/', authRequired, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ product });
  } catch (e) { next(e); }
});

router.put('/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: 'Not found' });
    res.json({ product });
  } catch (e) { next(e); }
});

router.delete('/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default router;
