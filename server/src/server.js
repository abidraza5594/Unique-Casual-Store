import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import userRoutes from './routes/users.js';
import couponRoutes from './routes/coupons.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/upload.js';
import paymentRoutes from './routes/payment.js';
import settingsRoutes from './routes/settings.js';
import newsletterRoutes from './routes/newsletter.js';
import { errorHandler, notFound } from './middleware/error.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
  origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(','),
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 600 });
app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'unique-casual-api' }));

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/newsletter', newsletterRoutes);

// Public SEO endpoints
app.get('/robots.txt', (req, res) => {
  const base = process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(`User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
});

app.get('/sitemap.xml', async (req, res, next) => {
  try {
    const Product = (await import('./models/Product.js')).default;
    const base = process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`;
    const products = await Product.find({ isActive: true }).select('slug updatedAt');
    const staticPaths = ['/', '/shop', '/about', '/contact', '/size-guide', '/policy/shipping', '/policy/privacy'];
    const urls = [
      ...staticPaths.map(p => `<url><loc>${base}${p}</loc></url>`),
      ...['T-Shirts','Shirts','Jeans','Trousers','Ethnic','Accessories'].map(c => `<url><loc>${base}/shop/${c}</loc></url>`),
      ...products.map(p => `<url><loc>${base}/product/${p.slug}</loc><lastmod>${p.updatedAt.toISOString()}</lastmod></url>`),
    ];
    res.setHeader('Content-Type', 'application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
  } catch (e) { next(e); }
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n  Unique Casual API running at http://localhost:${PORT}\n`);
  });
}).catch((err) => {
  console.error('DB connection failed:', err.message);
  process.exit(1);
});
