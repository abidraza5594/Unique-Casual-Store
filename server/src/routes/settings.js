import { Router } from 'express';
import Settings from '../models/Settings.js';
import Product from '../models/Product.js';

const router = Router();

// XML sitemap for SEO
router.get('/sitemap.xml', async (req, res, next) => {
  try {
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

// Public settings — used by the storefront (footer, whatsapp, announcement bar)
router.get('/', async (_req, res, next) => {
  try {
    const s = await Settings.getOrCreate();
    res.json({
      storeName: s.storeName,
      logo: s.logo,
      announcement: s.announcement,
      freeDeliveryAbove: s.freeDeliveryAbove,
      deliveryCharge: s.deliveryCharge,
      codEnabled: s.codEnabled,
      contactPhone: s.contactPhone,
      contactEmail: s.contactEmail,
      whatsappNumber: s.whatsappNumber,
      whatsappMessage: s.whatsappMessage,
      social: s.social,
    });
  } catch (e) { next(e); }
});

export default router;
